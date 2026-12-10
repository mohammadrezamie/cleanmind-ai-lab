import importlib.util
import json
import subprocess
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "packaging/portable_build_evidence.py"
SPEC = importlib.util.spec_from_file_location("portable_build_evidence", SCRIPT)
assert SPEC is not None and SPEC.loader is not None
evidence = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(evidence)


def put(root: Path, relative: str, data: bytes) -> None:
    target = root / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


def git(root: Path, *args: str) -> str:
    return subprocess.check_output(
        ["git", "-C", str(root), *args], encoding="utf-8", stderr=subprocess.DEVNULL,
    ).strip()


@pytest.fixture
def prepared(tmp_path):
    root, bundle = tmp_path / "source", tmp_path / "portable"
    for relative in evidence.SOURCE_FILES:
        put(root, relative, b"review input")
    for relative in evidence.BUNDLE_FILES:
        put(bundle, relative, b"packed review payload")
    git(root, "init", "--quiet")
    git(root, "add", ".")
    git(
        root, "-c", "user.name=Local QA", "-c", "user.email=qa@example.invalid",
        "-c", "commit.gpgsign=false", "commit", "-qm", "Synthetic source",
    )
    return root, bundle


def test_record_binds_exact_files_and_source_without_machine_paths(prepared):
    root, bundle = prepared
    commit, tree = git(root, "rev-parse", "HEAD"), git(root, "rev-parse", "HEAD^{tree}")
    evidence.write_record(root, bundle)
    record = (bundle / evidence.RECORD).read_text(encoding="utf-8")
    assert str(root) not in record
    assert json.loads(record)["source"] == {
        "commit": commit, "tree": tree, "trackedFilesClean": True,
    }
    assert set(json.loads(record)["sourceInputSha256"]) == set(evidence.SOURCE_FILES)
    evidence.verify_record(root, bundle, commit)
    evidence.write_record(root, bundle)
    assert (bundle / evidence.RECORD).read_text(encoding="utf-8") == record


@pytest.mark.parametrize("relative", evidence.BUNDLE_FILES)
def test_mutation_after_packaging_invalidates_provenance(prepared, relative):
    root, bundle = prepared
    evidence.write_record(root, bundle)
    put(bundle, relative, b"changed")
    with pytest.raises(ValueError, match="does not match"):
        evidence.verify_record(root, bundle)


def test_wrong_or_dirty_source_cannot_pass_ci_verification(prepared):
    root, bundle = prepared
    commit = git(root, "rev-parse", "HEAD")
    evidence.write_record(root, bundle)
    with pytest.raises(ValueError, match="clean CI checkout"):
        evidence.verify_record(root, bundle, "0" * len(commit))
    put(root, evidence.SOURCE_FILES[0], b"modified input")
    evidence.write_record(root, bundle)
    assert json.loads((bundle / evidence.RECORD).read_text())["source"]["trackedFilesClean"] is False
    with pytest.raises(ValueError, match="clean CI checkout"):
        evidence.verify_record(root, bundle, commit)


def test_source_archive_inside_another_checkout_cannot_claim_its_identity(prepared):
    root, bundle = prepared
    archive = root / "unzipped source"
    for relative in evidence.SOURCE_FILES:
        put(archive, relative, b"from a source ZIP")
    evidence.write_record(archive, bundle)
    assert json.loads((bundle / evidence.RECORD).read_text())["source"] is None
    evidence.verify_record(archive, bundle)
    with pytest.raises(ValueError, match="clean CI checkout"):
        evidence.verify_record(archive, bundle, git(root, "rev-parse", "HEAD"))
