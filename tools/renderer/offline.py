"""Render the same Three.js scene used by the interactive service explorer.

From the project root, use python3 tools/renderer/offline.py for the stills.
Add --movie for the eight-second turntable animation. Requires Python Playwright,
Chromium, Node.js and esbuild. The animation also needs FFmpeg with libx264.
"""
import json
import base64
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright


def export(movie=False):
    with TemporaryDirectory() as temp, sync_playwright() as playwright:
        folder = Path(temp)
        out = Path("public/lab")
        out.mkdir(exist_ok=True, parents=True)
        bundle = folder / "scene.js"
        command = [os.environ["ESBUILD"]] if "ESBUILD" in os.environ else ["npx", "--yes", "esbuild@0.28.2"]
        subprocess.run(command + [
            "src/app/momin/stage.ts", "--bundle", "--format=iife",
            "--global-name=ma", f"--outfile={bundle}"
        ], check=True)
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        pg = browser.new_page(viewport={"width": 1200, "height": 1040})
        pg.add_script_tag(path=str(bundle))
        pg.evaluate("""() => {
            const canvas = document.createElement("canvas");
            document.body.append(canvas);
            window.device = ma.createStage(canvas);
            window.paint = i => {
                device.resize(1256, 1074, 1);
                window.marker=device.render(i,i,1);
                return canvas.toDataURL("image/webp", .965).split(",")[1];
            };
        }""")
        if movie:
            render_movie(pg, folder, out)
        else:
            coords=[]
            # Produce smaller, alpha-preserving mobile stills from the same camera.
            def mobile(i):
                filename = "exploded.webp" if i == 0 else f"mobile-{i}.webp"
                subprocess.run(["convert", str(out / f"pose{i}.webp"), "-resize", "720x", "-quality", "88", str(out / filename)], check=True)
            for i in range(-1,9):
                raw = pg.evaluate("i => paint(i)", i)
                (out / f"pose{i}.webp").write_bytes(base64.b64decode(raw))
                if 0 <= i < 8:
                    mobile(i)
                    coords.append(pg.evaluate('()=>[+marker.x.toFixed(3),+marker.y.toFixed(3)]'))
            Path('src/app/momin/anchors.json').write_text(json.dumps(coords)+'\n')
        browser.close()


def render_movie(pg, folder, out):
    pg.evaluate("""()=>{window.shot=(t,res)=>{
    const c=document.querySelector('canvas');
    if(c.width!==res)device.resize(res,res,1);
    const smooth=(start,end)=>{let k=Math.max(0,Math.min((t-start)/(end-start),1));return k*k*k*(k*(6*k-15)+10)};
    const spin=-3.13+smooth(.34,2.94)*3.13+smooth(4.18,6.57)*.105-smooth(6.57,7.96)*.105-smooth(6.22,8)*3.13;
    const z=1.01-.094*smooth(1.84,3.7)+.054*smooth(3.7,5.6)+.040*smooth(6.9,8);
    const split=smooth(1.85,4.2)*(1-smooth(5.97,7.6));
    device.render(8,-1,split,spin,z,-.085*Math.sin(t*Math.PI*.5));
    let ctx=window.plateContext;
    if(!ctx){const back=document.createElement('canvas');back.width=back.height=res;ctx=window.plateContext=back.getContext('2d');}
    ctx.fillStyle="#080909";ctx.fillRect(0,0,res,res);ctx.drawImage(c,0,0)
    return ctx.canvas.toDataURL('image/jpeg',.97).split(',')[1];
    }}""")

    for frame in range(192):
        if frame%12==0: print("Teardown",frame,"of 192",flush=True)
        raw = pg.evaluate("t=>shot(t,760)", frame / 24)
        (folder / f"movie{frame:03d}.jpg").write_bytes(base64.b64decode(raw))
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i",
        str(folder / "movie%03d.jpg"), "-an", "-c:v", "libx264",
        "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-preset", "medium", str(out / "open.mp4")
    ], check=True)


if __name__ == "__main__":
    export("--movie" in sys.argv)
