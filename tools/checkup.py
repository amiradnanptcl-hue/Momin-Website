"""Mobile and desktop checks. Use URL to point at a static build. No messages sent."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
import json
import os
import sys

root = Path(__file__).resolve().parents[1] / "src/app/momin/guide"
models = json.loads((root / "devices.json").read_text())
chapters = json.loads((root / "chapters.json").read_text())
url = os.getenv("URL", "http://127.0.0.1:3280/")
webkit = "WK" in os.environ
support = "https://support.apple.com/en-us/"


def run(b, width, urdu):
    mobile = width < 740
    page = b.new_page(viewport={"width": width, "height": 814 if mobile else 830},
                      has_touch=mobile, is_mobile=mobile, reduced_motion="reduce")
    errors = []
    page.set_default_timeout(9500)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append("unexpected external request " + r.url)
            if "wa.me/" in r.url or "support.apple.com/" in r.url else None)
    page.goto(url + ("?lang=ur" if urdu else "") + "#checkup", wait_until="domcontentloaded")
    loc = page.locator
    page.wait_for_selector(".head nav a[aria-current]", state="attached")
    page.evaluate("document.fonts.ready")
    page.wait_for_function("""() => {
        const section = document.querySelector('#checkup')
        const offset = parseFloat(getComputedStyle(section).scrollMarginTop)
        return Math.abs(section.getBoundingClientRect().top - offset) <= 5
    }""")
    click = lambda s: loc(s).tap() if mobile else loc(s).click()
    symptom = lambda key: click('[data-path="' + key + '"]')
    def choose(name):
        click(".model-trigger")
        loc(".device-filter input").fill(name)
        click(f'.device-row[data-model="{name}"]')
        expect(loc(".model-trigger")).to_contain_text(name)

    assert loc("#checkup + #process + #faq").count() == 1
    expect(loc(".studio")).to_have_attribute("dir", "rtl" if urdu else "ltr")
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    expect(loc(".symptom-list button")).to_have_count(6)
    expect(loc("#checkup .find-model")).to_have_count(1)
    expect(loc(".check-foot .find-model")).to_have_attribute("href", support + "108044")
    expect(loc(".check-foot .find-model")).to_have_accessible_name("ماڈل پہچانیں" if urdu else "Find my model")
    assert loc(".check-foot .find-model").bounding_box()["height"] >= 44
    if mobile:
        assert abs(loc(".model-trigger").bounding_box()["width"] - loc(".check-heading").bounding_box()["width"]) < 1
    click(".burger")
    expect(loc(".mobile-links nav a")).to_have_count(6)
    target = '.mobile-links a[href="#checkup"]'
    expect(loc(target)).to_have_text("خرابی کی جانچ کا طریقہ" if urdu else "Troubleshooting Guide")
    click(target)
    expect(loc("dialog")).to_have_count(0)

    page.wait_for_function("""() => {
        const y = document.querySelector('#checkup').getBoundingClientRect().top
        return y >= 0 && y < 120
    }""")
    expect(loc(".spatial-view")).to_have_attribute("data-pose","exploded")
    # The same battery has different callout numbers on the two 16 Pro diagrams.
    expect(loc(".expand-figure")).to_contain_text("اندر دیکھیں" if urdu else "See Inside")
    expect(loc(".figure-preview img")).to_have_attribute("src", "/checkup/thumb-inside-301047.webp")
    assert loc(".expand-figure").bounding_box()["height"] >= 44
    click(".expand-figure")
    expect(loc(".atlas-scroll img")).to_have_attribute("src", "/checkup/inside-301047.webp")
    for i in (12, 13, 14, 15, 16):
        click(f".atlas-key li:nth-child({i}) button")
        expect(loc(".atlas-scroll")).to_have_attribute("data-part", str(i))
        expect(loc(".map-target text")).to_have_text(str(i))
        expect(loc(".atlas-key button[aria-pressed=true] b")).to_have_text(str(i))
    click('.figure-tabs button:has(img[src*="layers-301047"])')
    expect(loc(".map-target text")).to_have_text("13")
    click(".atlas-turn button:first-child")
    expect(loc(".map-target text")).to_have_text("16")
    click(".zoom-toggle")
    expect(loc(".map-target")).to_have_count(0)
    click(".atlas-header .sheet-dismiss")
    for pose in ["front","back","inside","exploded"]:
        click(f'.pose-tabs [data-view="{pose}"]')
        assert loc(".render-still").evaluate("img => new URL(img.src).pathname") == f"/checkup/spatial/301047-{pose}.webp"
        assert loc(".render-still").evaluate("img => new URL(img.src).searchParams.has('v')")
    click('.part-pin[data-part="battery"]')
    click(".part-jump")
    expect(loc(".spatial-view")).to_have_attribute("data-pose", "inside")
    click(".check-close")
    click(".model-trigger")
    expect(loc(".device-row")).to_have_count(len(models))
    expect(loc(".device-row img")).to_have_count(len(models))
    field = loc(".device-filter input")
    for term, match in [("۱۰" if urdu else "10", "iPhone X"), ("A1901", "iPhone X"), ("iPhone 11", "iPhone 11"), ("Duo", "iPhone Duo")]:
        field.fill(term)
        row = loc(".device-row").first
        expect(row).to_have_attribute("data-model", match)
        photo = row.locator("img")
        assert photo.evaluate("img => new URL(img.src).pathname") == "/checkup/mini-%s.webp" % models[match]["docs"][0]
        assert photo.evaluate("async img => { await img.decode(); return img.naturalWidth === 256 && img.naturalHeight === 256 }")
    click(".device-head .sheet-dismiss")
    symptom("power")
    expect(loc(".model-needed")).to_be_visible()
    expect(loc(".model-needed .find-model")).to_have_count(0)
    expect(loc(".check-foot .find-model")).to_have_count(1)
    choose("iPhone 7 Plus")
    expect(loc(".press-dot")).to_have_count(2)
    expect(loc(".render-still")).to_have_attribute("src", "/checkup/spatial/502287-front.webp")
    click(".clip-button")
    expect(loc(".atlas-view video")).to_have_attribute("src", "/checkup/restart-1.mp4")
    click(".atlas-header .sheet-dismiss")
    click(".relief")
    expect(loc(".check-reading .advance")).to_have_count(0)
    click(".check-back")
    click(".check-close")
    choose("iPhone SE (1st)")
    symptom("power")
    expect(loc(".press-dot")).to_have_count(2)
    click(".expand-figure")
    expect(loc(".atlas-scroll img")).to_have_attribute("src", "/checkup/ref-oldbuttons.webp")
    click(".atlas-header .sheet-dismiss")
    choose("iPhone SE (2nd)")
    expect(loc(".press-dot")).to_have_count(3)
    click(".sequence-cues button:nth-child(2)")
    expect(loc(".press-dot").nth(1)).to_have_attribute("data-on", "true")
    click(".clip-button")
    expect(loc(".atlas-view video")).to_have_attribute("src", "/checkup/restart-0.mp4")
    click(".atlas-header .sheet-dismiss")
    click(".check-close")
    click(".guide-ref summary")
    choose("iPhone 4")
    expect(loc(".ref-list a")).to_have_count(4)
    expect(loc(".chapter-browser")).to_have_count(0)
    choose("iPhone 15 Pro Max")
    manual = models["iPhone 15 Pro Max"]["manual"]
    chapter = list(chapters[str(manual)].values())[-1]
    loc(".chapter-browser select").select_option(index=len(chapters[str(manual)])-1)
    expect(loc(".chapter-browser a")).to_have_attribute("href", support + str(chapter))
    click(".guide-ref summary")

    symptom("charge")
    expect(loc(".check-copy p")).to_contain_text("USB-C")
    expect(loc(".disconnect .cable")).to_be_visible()
    expect(loc(".spatial-view")).to_have_attribute("data-pose", "port")
    click(".expand-figure")
    click('.figure-tabs button:has(img[src*="inside-"])')
    expect(loc(".atlas-key li").first).to_be_visible()
    expect(loc('.atlas-key li[data-related="true"]')).to_be_in_viewport()
    click(".zoom-toggle")
    expect(loc(".atlas-scroll")).to_have_attribute("data-zoomed", "true")
    click(".atlas-header .sheet-dismiss")
    click(".bench-notes summary")
    expect(loc(".bench-notes[open]")).to_be_visible()
    click(".bench-notes summary")
    click(".wet-guide")
    expect(loc(".check-source")).to_have_attribute("href", support+"102643")
    click(".advance")
    click(".check-close")
    click(".check-danger")
    expect(loc(".check-actions .advance, .ask-bench")).to_have_count(0)
    click(".check-close")
    click(".check-more")
    images = loc(".symptom-list .symptom-visual img")
    expect(images).to_have_count(loc(".symptom-list button").count())
    assert images.evaluate_all("""async imgs => {
        await Promise.all(imgs.map(img => { img.loading = 'eager'; return img.decode() }))
        return imgs.every(img => img.naturalWidth && img.alt === '')
    }""")
    expect(loc('[data-path="face"]')).to_have_count(1)
    expect(loc('[data-path="touch"]')).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.eval_on_selector_all(".symptom-list button", "bs => bs.every(b=>b.scrollWidth<=b.clientWidth+1)")
    choose("iPhone 6s")
    expect(loc('[data-path="wireless"],[data-path="face"]')).to_have_count(0)
    expect(loc('[data-path="touch"]')).to_have_count(1)
    choose("iPhone 14 Pro")
    symptom("charge")
    expect(loc(".check-copy p")).to_contain_text("Lightning")
    for _ in range(4):
        click(".advance")
    active_manual = models["iPhone 14 Pro"]["manual"]
    expect(loc(".check-internal")).to_have_attribute(
        "href", support + str(chapters[str(active_manual)]["Internal View"]))
    click(".ask-bench")
    expect(loc(".enquiry select").first).to_have_value("iPhone 14 Pro")
    expect(loc(".enquiry select").last).to_have_value("4")
    assert loc(".enquiry textarea").input_value()
    loc(".enquiry textarea").fill("Existing draft")
    click(".close")
    click(".check-close")
    choose("iPhone 13 mini")
    symptom("battery")
    click(".advance")
    click(".advance")
    click(".ask-bench")
    expect(loc(".enquiry textarea")).to_have_value("Existing draft")
    expect(loc(".enquiry select").first).to_have_value("iPhone 14 Pro")
    click(".close")
    # Select each Duo angle and open the same subject in the gallery.
    if loc(".check-close").count():
        click(".check-close")
    choose("iPhone Duo")
    if not urdu:
        expect(loc(".figure-action")).to_contain_text("View Photos")
    click(".expand-figure")
    for i, key in enumerate(["detail", "open", "hinge", "rear", "cover"]):
        click(f".figure-tabs button:nth-child({i + 1})")
        expect(loc(".atlas-scroll svg image").last).to_have_attribute(
            "href", f"/checkup/{key}-301318.webp")
        if not urdu:
            heading = loc(".atlas-header h3").inner_text()
            assert heading == heading.title()
    click(".atlas-header .sheet-dismiss")
    for pose, key in [("front", "cover"), ("back", "rear"),
                      ("inside", "inside"), ("exploded", "layersInner")]:
        click(f'.pose-tabs [data-view="{pose}"]')
        click(".expand-figure")
        expect(loc(".figure-tabs button")).to_have_count(11)
        if pose in ("front", "back"):
            expect(loc(".atlas-scroll svg image").last).to_have_attribute(
                "href", f"/checkup/{key}-301318.webp")
            expect(loc(".photo-specs")).to_contain_text("A20 Pro")
            expect(loc(".photo-specs a")).to_have_count(0)
        else:
            expect(loc(".atlas-scroll img")).to_have_attribute(
                "src", f"/checkup/{key}-301318.webp")
        click(".atlas-header .sheet-dismiss")
    # A selected part must leave all the other markers tappable.
    for part in ["screen", "lens", "port", "battery"]:
        selector = f'.part-pin[data-part="{part}"]'
        click(selector)
        expect(loc(selector)).to_have_attribute("aria-pressed", "true")
        tabs = loc(".pose-tabs").bounding_box()
        spin = loc(".orbit-switch").bounding_box()
        assert spin["y"] + spin["height"] <= tabs["y"]
        assert tabs["y"] + tabs["height"] <= loc(".part-card").bounding_box()["y"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    print("passed", b.browser_type.name, width, "ur" if urdu else "en", flush=True)
    page.close()


with sync_playwright() as pw:
    browser = pw.webkit.launch(executable_path=pw.webkit.executable_path) if webkit else pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox", "--disable-webgl"])
    for arg in sys.argv[1:] or ["390", "375ur", "1366"]:
        run(browser, int(arg.removesuffix("ur")), arg.endswith("ur"))
    browser.close()
