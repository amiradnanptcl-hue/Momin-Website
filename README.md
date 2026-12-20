# Momin Ali · iFix Repair

[Live website](https://mominali.tech/) · [اردو](https://mominali.tech/?lang=ur) · [My Services](https://mominali.tech/#services) · [iPhone Checkup](https://mominali.tech/#checkup) · [Vercel](https://momin-ali-ifix.vercel.app/)

[![Momin Ali working under a microscope at his repair bench, with the desktop navigation above](docs/previews/desktop.jpg)](https://mominali.tech/)

Momin Ali is an independent iPhone repair technician based in Rawalpindi and Islamabad. His English and Urdu portfolio shows the work behind eight repair services, from screen replacement to microsoldering. Visitors can check a symptom and review a quote request before opening WhatsApp.

The opening slideshow follows Momin from the microscope through training, [Chip Work](docs/previews/chip-work-mobile.mp4) and a phone teardown. An animated iFix contact card closes the loop. Tap to pause or swipe to change slides.

## On a phone

| My Services | iPhone Checkup | Parts key | مرمت کے مراحل |
| :---: | :---: | :---: | :---: |
| [![Screen and internal layers separated in the service tour](docs/previews/services.jpg)](https://mominali.tech/#services) | [![Model picker, See Inside button and illustrated symptoms](docs/previews/checkup.jpg)](https://mominali.tech/#checkup) | [![Battery 16 selected in the iPhone 16 Pro internal diagram](docs/previews/parts.jpg)](https://mominali.tech/#checkup) | [![Microsoldering and return step in the Urdu repair guide](docs/previews/repair-urdu.jpg)](https://mominali.tech/?lang=ur#process) |

- **Explore the phone.** The service tour runs automatically. Swipe, choose a service or move the slider to pause on a component. Start a quote with that service selected.
- **Open the Duo.** In iPhone Checkup, select iPhone Duo and tap **Exploded** to replay the hinge opening. The display unfolds before the parts separate. Tap any view to replay its animation or a marker to start a check.
- **Compare views.** Select Front, Back, Inside or Exploded, then open the photo control. The gallery follows the selected view. Product shots include screen size, processor and port on recent models.
- **Find a part.** In iPhone Checkup, select a model. Where an internal diagram is available, **See Inside** opens it directly. Tap a number or its entry in the parts key to zoom. Try the iPhone 16 Pro battery, numbered 16 in the internal view and 13 in the exploded view.
- **Follow a repair.** Move through diagnosis, quote, repair and return. Switch languages from the menu. Open the workshop film from the menu or tap the technician badge to inspect the certificate.

The [guide notes](CHECKUP.md) explain model coverage, image sources, diagram coordinates and the fallback for devices without WebGL. The [sharing image](public/studio/ifix-momin-ali.jpg) and all five screenshots above live in this repository. The screenshots and 6.5-second mobile preview stay outside the website build. The live Chip Work slide animates the microscope, light and copper traces over a single photograph.

## Run locally

Use Node.js 20.9 or later and npm. From this directory run the following commands.

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:3000/), [the Urdu version](http://localhost:3000/?lang=ur) or [My Services](http://localhost:3000/#services). The homepage and the existing `/momin` route share a component.

## Build and check

```sh
npm run build
npx tsc --noEmit
npx eslint src/app/momin src/app/layout.tsx src/app/page.tsx
npx serve out -l 3290
```

Next.js exports static files to `out/`. Use a server at the domain root with clean URLs. The included media is pre-rendered and works without Python or external asset services. Repository-wide lint also scans older demo components with outstanding findings.

## Sharing and hosting

Use the [release and recovery guide](SECURITY.md) for production. The host-specific release scripts stage the approved site and generate security headers for that exact build. Keep source archives outside all served directories.

The Open Graph and Twitter cards use a local 1200 × 630 JPEG with Momin’s photo and the iFix logo. Hosts use the public Vercel domain or the Netlify production domain for absolute links. Set `NEXT_PUBLIC_SITE_URL` to override the origin at build time. For a new card, render `tools/share/card.html` with `python3 tools/share/render.py` and commit the resulting JPEG alongside the template.

## Optional browser checks

Install Python Playwright and provide a Chromium executable through `CHROMIUM` if it differs from `/usr/bin/chromium`. With the static server running, use a second terminal to run the following checks. The script writes review screenshots in the current directory.

```sh
mkdir -p qa
cd qa
PORT=3290 python3 ../tools/check.py
PORT=3290 RIG=1 python3 ../tools/check.py 390 1366
node ../tools/guide/verify.cjs
URL=http://localhost:3290/ python3 ../tools/checkup.py
URL=http://localhost:3290/ python3 ../tools/guide/rotation.py
```

The default test disables WebGL and checks the fallback. The second enables software WebGL in Chromium. The site uses rendered images when it detects software graphics or reduced motion. The offline renderer exercises the full 3D scene. Pass `WK=1` instead to use an installed Playwright WebKit browser. The tests examine the WhatsApp link locally and do not send a message.

See [Experience notes](UX.md) for the design principles, playback checks and draft privacy. See [Design and media](DESIGN.md) for the camera shots, media sources and rendering commands.
