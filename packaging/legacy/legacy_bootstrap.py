"""Python 3.8 compatibility loader for the frozen v1.0.1 classroom sources.

Original files remain byte-for-byte identical, including source-inspection lines.
Only Python language/runtime compatibility is adapted during compilation.
"""
import __future__
import ast
import importlib.abc
import importlib.machinery
import itertools
import pathlib
import sys
import typing

ROOT = pathlib.Path(__file__).resolve().parent
SOURCE = ROOT / "backend" / "src"


def strict_zip(*iterables, strict=False):
    if not strict:
        yield from zip(*iterables)
        return
    sentinel = object()
    for row in itertools.zip_longest(*iterables, fillvalue=sentinel):
        if any(value is sentinel for value in row):
            raise ValueError("zip() arguments have different lengths")
        yield row


def remove_prefix(value, prefix):
    return value[len(prefix):] if value.startswith(prefix) else value


class LegacySyntax(ast.NodeTransformer):
    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, ast.Name):
            if node.func.id == "dataclass":
                # slots affects storage layout, not field values or algorithms.
                node.keywords = [k for k in node.keywords if k.arg != "slots"]
            elif node.func.id == "zip" and any(k.arg == "strict" for k in node.keywords):
                node.func = ast.copy_location(ast.Name(id="_legacy_strict_zip", ctx=ast.Load()), node.func)
        elif isinstance(node.func, ast.Attribute) and node.func.attr == "removeprefix":
            return ast.copy_location(ast.Call(
                func=ast.Name(id="_legacy_remove_prefix", ctx=ast.Load()),
                args=[node.func.value] + node.args, keywords=node.keywords,
            ), node)
        return node

    def visit_Assign(self, node):
        self.generic_visit(node)
        if any(isinstance(t, ast.Name) and t.id == "Cell" for t in node.targets):
            if isinstance(node.value, ast.Subscript) and isinstance(node.value.value, ast.Name) and node.value.value.id == "tuple":
                node.value.value = ast.copy_location(ast.Name(id="_legacy_tuple", ctx=ast.Load()), node.value.value)
        return node


class LegacyLoader(importlib.machinery.SourceFileLoader):
    def get_code(self, fullname):
        path = self.get_filename(fullname)
        source = self.get_data(path)
        tree = LegacySyntax().visit(ast.parse(source, filename=path))
        ast.fix_missing_locations(tree)
        return compile(tree, path, "exec", flags=__future__.annotations.compiler_flag,
                       dont_inherit=True)

    def exec_module(self, module):
        module.__dict__.update(_legacy_strict_zip=strict_zip,
                               _legacy_remove_prefix=remove_prefix,
                               _legacy_tuple=typing.Tuple)
        super().exec_module(module)


class LegacyFinder(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname, path=None, target=None):
        if fullname != "cleanmind" and not fullname.startswith("cleanmind."):
            return None
        spec = importlib.machinery.PathFinder.find_spec(fullname, path)
        if spec is not None and isinstance(spec.loader, importlib.machinery.SourceFileLoader):
            origin = pathlib.Path(spec.origin).resolve()
            if SOURCE.resolve() not in origin.parents:
                raise ImportError("Unexpected CleanMind source location: " + str(origin))
            spec.loader = LegacyLoader(fullname, spec.origin)
        return spec


def install():
    if sys.version_info[:2] != (3, 8):
        raise RuntimeError("Legacy launcher requires the packaged Python 3.8 runtime.")
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(SOURCE))
    sys.path.insert(0, str(ROOT))
    sys.meta_path.insert(0, LegacyFinder())


if __name__ == "__main__":
    install()
    from portable_entry import main
    sys.exit(main())
