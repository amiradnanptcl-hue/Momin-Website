"""Generate only the small texture sheets used for rotation on touch devices."""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
from playwright.sync_api import sync_playwright

app = Path(__file__).resolve().parents[2]
catalog = json.loads((app / "src/app/momin/guide/devices.json").read_text())
out = app / "public/checkup/turn"
out.mkdir(exist_ok=True, parents=True)
bundle = subprocess.check_output([
    os.getenv("ESBUILD", "esbuild"), str(Path(__file__).with_suffix(".ts")),
    "--bundle", "--global-name=lab"
], text=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
    page = browser.new_page()
    page.route('https://studio.test/**', lambda r: r.fulfill(path=out.parent / r.request.url.split('/')[-1].split('?')[0], headers={'Access-Control-Allow-Origin':'*'}))
    page.set_content('<canvas width="1152" height="1536" id="plate"></canvas>')
    page.add_script_tag(content=bundle)
    page.evaluate("() => { window.bake = lab.baker(plate) }")
    for name in sys.argv[1:] or catalog:
        code = catalog[name]["docs"][0]
        pixels = base64.b64decode(page.evaluate("([name,id]) => bake(name,id)", [name,code]))
        assert pixels[8:12] == b"WEBP" and len(pixels) > 12000, name
        (out / f"{code}.webp").write_bytes(pixels)
        print(name, len(pixels), flush=True)
    browser.close()
