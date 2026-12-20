"""Exercise a real auto-turn, its controls, and the low-power viewer without WebGL.
Set URL to a static build, WK=1 for WebKit. No device credentials needed."""
import os
from playwright.sync_api import sync_playwright, expect

url = os.getenv("URL","http://127.0.0.1:3335/")
webkit = "WK" in os.environ
desktop = "DESKTOP" in os.environ
rtl = "RTL" in os.environ
with sync_playwright() as pw:
    b = pw.webkit.launch(executable_path=pw.webkit.executable_path) if webkit else pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox","--disable-webgl"])
    p = b.new_page(viewport={"width":1366 if desktop else 390,"height":844},is_mobile=not desktop,has_touch=not desktop,device_scale_factor=1 if desktop else 2)
    p.set_default_timeout(30000)
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("response",lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    p.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{value:4})")
    p.goto(url+("?lang=ur" if rtl else "")+"#checkup",wait_until="domcontentloaded",timeout=45000)
    view=p.locator(".spatial-view")
    field=p.locator(".orbit-field")
    control=p.locator(".orbit-switch")
    def mode(want, wait=12000):
        expect(view).to_have_attribute("data-motion", want, timeout=wait)
    def tap(q):
        el=p.locator(q) if isinstance(q,str) else q
        el.click() if desktop else el.tap()
    def pose(want):
        expect(view).to_have_attribute("data-pose",want)
    mode("turning",25000)
    expect(field.locator("canvas")).to_have_attribute("data-renderer","layers")
    pose("exploded")
    # Sample pixels, not just the state flag. The turn must actually move.
    changed=field.locator("canvas").evaluate("""async (c) => {
        const g=c.getContext('2d');
        const read = () => g.getImageData(0,0,c.width,c.height).data;
        const first=read();
        await new Promise(r=>setTimeout(r,600));
        const second=read();
        let a=0,b=0,n=0;
        for(let i=3;i<first.length;i+=16){
          if(first[i])a++;
          if(second[i])b++;
          if(first[i]!==second[i])n++;
        }
        return [a,b,n];
    }""")
    assert min(changed)>200,changed
    print("auto motion",b.browser_type.name,changed,flush=True)
    if os.getenv("SHOTS"):
        p.screenshot(path=os.environ["SHOTS"]+"-turn.jpg",quality=92)
    mode("ready")
    pose("exploded")
    expect(p.locator(".part-pin").first).to_be_visible()
    tap(control)
    mode("turning")
    tap(control)
    mode("ready")
    pose("exploded")
    print("Replay and reset",flush=True)
    # A new phone should get its own turn, including when selected via touch.
    tap(".model-trigger")
    p.locator(".device-filter input").fill("iPhone 7 Plus")
    tap('[data-model="iPhone 7 Plus"]')
    mode("turning")
    tap('[data-view="inside"]')
    mode("ready")
    pose("inside")
    box=field.bounding_box()
    p.mouse.move(box["x"]+box["width"]*.37,box["y"]+box["height"]*.42)
    p.mouse.down()
    p.mouse.move(box["x"]+box["width"]*.61,box["y"]+box["height"]*.49,steps=4)
    p.mouse.up()
    mode("angled")
    tap(control)
    mode("ready")
    pose("inside")
    print("Model change, interruption and manual drag",flush=True)
    tap('.part-pin[data-part="battery"]')
    tap(".part-jump")
    p.wait_for_timeout(1100)
    mode("ready")
    tap(control)
    mode("turning")
    tap(control)
    mode("ready")
    tap(".check-close")
    mode("turning")
    # The previous check focuses the guide below the sticky header.
    p.locator(".model-trigger").evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    tap(".model-trigger")
    p.locator(".device-filter input").fill("Duo")
    tap('[data-model="iPhone Duo"]')
    mode("unfolding")
    for angle in ("front", "back", "inside"):
        tap(f'[data-view="{angle}"]')
        mode("revealing")
        pose(angle)
        expect(p.locator(".duo-caption")).to_be_visible()
        mode("ready")
        expect(p.locator(".duo-caption")).to_have_count(0)
    tap('[data-view="exploded"]')
    mode("unfolding")
    expect(p.locator(".part-pin")).to_have_count(0)
    mode("ready")
    expect(p.locator(".part-pin")).to_have_count(4)
    tap('.part-pin[data-part="screen"]')
    expect(p.locator(".part-card")).to_be_visible()
    tap('[data-view="exploded"]')
    mode("unfolding")
    p.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    mode("ready")
    p.emulate_media(reduced_motion="reduce")
    p.locator("#checkup").evaluate("e=>e.scrollIntoView({behavior:'instant'})")
    tap('[data-view="exploded"]')
    p.wait_for_timeout(1200)
    mode("ready")
    tap(control)
    mode("turning")
    tap(control)
    mode("ready")
    print("Instructions, offscreen stop and reduced motion",errors,flush=True)
    assert not errors,errors
    b.close()
