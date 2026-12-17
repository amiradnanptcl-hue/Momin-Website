"""Bake transparent views and corresponding hotspot coordinates from rig.ts.

Requires Chromium, Playwright for Python and the esbuild CLI. Run from any
directory. Set CHROMIUM and ESBUILD for non-default executable locations.
An optional list of exact iPhone names limits regeneration to those models.
"""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
from playwright.sync_api import sync_playwright

app = Path(__file__).resolve().parents[2]
src = app / "src/app/momin/guide"
out = app / "public/checkup/spatial"
out.mkdir(exist_ok=True, parents=True)
catalog = json.loads((src / "devices.json").read_text())
coords = src / "points.json"
poses = {
    "exploded": ["screen", "battery", "lens", "board", "port"],
    "inside": ["battery", "lens", "board", "port"],
    "back": ["lens", "back", "side"],
    "front": ["up", "down", "side", "home", "screen", "sensor"],
    "port": ["port", "sound"],
}
names = sys.argv[1:] or list(catalog)
points = json.loads(coords.read_text()) if sys.argv[1:] and coords.exists() else {}
bundle = subprocess.check_output([
    os.getenv("ESBUILD", "esbuild"), str(src / "rig.ts"),
    "--bundle", "--global-name=lab"
], text=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
    for name in names:
        code = catalog[name]["docs"][0]
        page = browser.new_page()
        page.set_content('<canvas width="1092" height="700" id="screenCanvas"></canvas>')
        page.add_script_tag(content=bundle)
        page.evaluate("(name) => { window.rig = lab.makeRig(screenCanvas, name) }", name)
        views = {}
        for pose, keys in poses.items():
            anchors, pixels = page.evaluate("""pose => [
                rig.render(pose),screenCanvas.toDataURL("image/webp",.92).split(",")[1]
            ]""", pose)
            image = base64.b64decode(pixels)
            assert image[8:12] == b"WEBP" and len(image) > 3500, (name, pose)
            (out / f"{code}-{pose}.webp").write_bytes(image)
            views[pose] = {k: v for k, v in anchors.items() if k in keys}
        page.evaluate("rig.dispose()")
        page.close()
        points[str(code)] = views
        print(name, flush=True)
    browser.close()

coords.write_text(json.dumps(points, separators=(",", ":"), sort_keys=True) + "\n")
