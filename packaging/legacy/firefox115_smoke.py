"""Exercise the *published* legacy ZIP in Firefox ESR 115 x86 on a hosted Windows OS.

This qualifies browser behavior, not Windows 7 itself or physical graphics hardware.
No application source or presentation files are modified.
"""
import json
import os
import pathlib
import socket
import subprocess
import sys
import time
import urllib.request
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.firefox.service import Service
from selenium.webdriver.support.ui import WebDriverWait, Select

bundle, firefox, gecko, evidence = [pathlib.Path(x).resolve() for x in sys.argv[1:]]
evidence.mkdir(parents=True, exist_ok=True)
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
url = "http://127.0.0.1:" + str(port)
env = dict(os.environ)
env["PATH"] = str(pathlib.Path(os.environ["SystemRoot"]) / "System32")
env.pop("PYTHONHOME", None)
env.pop("PYTHONPATH", None)
proc = subprocess.Popen([str(bundle / "runtime/python.exe"), str(bundle / "legacy_bootstrap.py"),
                         "--no-browser", "--port", str(port), "--log-file", str(evidence / "server.log")],
                        cwd=bundle, env=env)
driver = None
results = []
try:
    for _ in range(120):
        if proc.poll() is not None:
            raise RuntimeError("Published legacy server exited")
        try:
            with urllib.request.urlopen(url + "/api/health", timeout=2) as response:
                if json.load(response)["status"] == "ok":
                    break
        except (OSError, ValueError):
            time.sleep(.5)
    else:
        raise RuntimeError("Legacy server unavailable")
    options = Options()
    options.binary_location = str(firefox)
    options.add_argument("-headless")
    # Keep browser access local. An unusable proxy blocks non-loopback HTTP(S).
    for k, v in {
        "network.proxy.type": 1, "network.proxy.http": "127.0.0.1", "network.proxy.http_port": 9,
        "network.proxy.ssl": "127.0.0.1", "network.proxy.ssl_port": 9,
        "network.proxy.no_proxies_on": "127.0.0.1,localhost",
        "app.update.auto": False, "app.update.enabled": False,
        "network.trr.mode": 5, "layout.css.prefers-reduced-motion": 1,
        "browser.shell.checkDefaultBrowser": False, "browser.safebrowsing.downloads.enabled": False,
    }.items():
        options.set_preference(k, v)
    driver = webdriver.Firefox(service=Service(str(gecko), log_output=str(evidence / "geckodriver.log")),
                               options=options)
    version = driver.capabilities["browserVersion"]
    assert version.startswith("115."), version
    driver.set_window_size(1280, 800)
    driver.get(url)
    wait = WebDriverWait(driver, 60)
    stage_sel = ".guided-deck > .deck-stage"
    wait.until(lambda d: d.find_element(By.CSS_SELECTOR, stage_sel).is_displayed())
    driver.execute_script("window.__legacyErrors=[];addEventListener('error',e=>{if(e.message)window.__legacyErrors.push(e.message)});addEventListener('unhandledrejection',e=>window.__legacyErrors.push(String(e.reason)));")
    for n in range(1, 55):
        wait.until(lambda d: d.find_element(By.CSS_SELECTOR, '[aria-label="Slide number"]').get_attribute("data-slide-number") == str(n))
        stage = driver.find_element(By.CSS_SELECTOR, stage_sel)
        chapter = stage.get_attribute("aria-label")
        assert chapter, n
        if chapter == "Route planning tournament":
            wait.until(lambda d: "PYTHON RESULTS READY" in d.find_element(By.CSS_SELECTOR, stage_sel).text)
        if chapter == "Algorithm code walkthrough":
            wait.until(lambda d: d.find_element(By.CSS_SELECTOR, '[aria-label="Actual classroom Python excerpt"]').is_displayed())
        if chapter == "Algorithm Battle":
            wait.until(lambda d: d.find_element(By.CSS_SELECTOR, '[aria-label="Benchmark protocol"]').is_displayed())
        if chapter == "Final live simulation":
            wait.until(lambda d: "PYTHON CONNECTED" in d.find_element(By.CSS_SELECTOR, stage_sel).text)
            Select(driver.find_element(By.CSS_SELECTOR, '[aria-label="Live room"]')).select_by_value("iranian-home")
            wait.until(lambda d: "PYTHON CONNECTED" in d.find_element(By.CSS_SELECTOR, stage_sel).text)
            Select(driver.find_element(By.CSS_SELECTOR, '[aria-label="Live algorithm"]')).select_by_value("astar")
            wait.until(lambda d: "PYTHON CONNECTED" in d.find_element(By.CSS_SELECTOR, stage_sel).text)
            driver.find_element(By.CSS_SELECTOR, '[aria-label="Step live run"]').click()
            wait.until(lambda d: d.find_element(By.CSS_SELECTOR, '[aria-label="Live simulation tick"]').text.strip() == "1")
        dims = driver.execute_script("""
          const s=document.querySelector('.guided-deck > .deck-stage'), root=s.parentElement;
          const b=root.getBoundingClientRect();
          return {width:b.width,height:b.height,viewportWidth:innerWidth,viewportHeight:innerHeight,
            overflowX:s.scrollWidth-s.clientWidth,overflowY:s.scrollHeight-s.clientHeight,
            canvases:s.querySelectorAll('canvas').length,scrollY:scrollY};
        """)
        results.append({"slide": n, "chapter": chapter, **dims})
        if n in (1, 11, 23, 30, 44, 53, 54):
            driver.execute_async_script("const done=arguments[0];document.fonts.ready.then(()=>done());")
            driver.save_screenshot(str(evidence / f"slide-{n:02}.png"))
        assert dims["width"] <= dims["viewportWidth"]+1 and dims["height"] <= dims["viewportHeight"]+1, (n,dims)
        assert max(dims["overflowX"],dims["overflowY"]) <= 1, (n,dims)
        assert dims["scrollY"] == 0, (n,dims)
        if n < 54:
            driver.find_element(By.XPATH, '//button[normalize-space(.)="بعدی"]').click()
    assert results[-1]["chapter"] == "Thank you"
    errors = driver.execute_script("return window.__legacyErrors")
    assert not errors, errors
    print("PASS: Firefox",version,"all 54 reveals, fit, source teaching, and live Python step")
finally:
    (evidence / "reveals.json").write_text(json.dumps({"reveals":results,"qualification":"Hosted Windows; not Windows 7 OS qualification"},ensure_ascii=False,indent=2),encoding="utf-8")
    if driver is not None:
        try:
            driver.save_screenshot(str(evidence / "last-frame.png"))
        finally:
            driver.quit()
    if proc.poll() is None:
        proc.terminate()
        proc.wait(timeout=20)
