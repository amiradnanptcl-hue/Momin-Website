"""Capture the local 1200 × 630 social card. No remote fonts or images."""

from pathlib import Path
import base64
import mimetypes
import os
import re
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent


def embed(match):
    path = here / match.group(0)
    mime = mimetypes.guess_type(path)[0]
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


html = (here / "card.html").read_text()
card = re.sub(r"\.\./\.\./[a-zA-Z0-9/_.@-]+", embed, html)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.set_content(card)
    page.wait_for_function("document.querySelectorAll('svg.scene image').length === 2")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("Array.from(document.images).every(i => i.naturalWidth > 0)")
    assert page.evaluate("Array.from(document.fonts).every(f => f.status === 'loaded')")
    page.screenshot(
        path=here.parents[1] / "public/studio/ifix-momin-ali.jpg", quality=90
    )
    browser.close()
