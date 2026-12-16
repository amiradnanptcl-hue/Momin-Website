# Momin Ali · At the Bench

An English and Urdu portfolio for an independent iPhone repair technician. It includes a four-chapter introduction, a Three.js service explorer, a workshop gallery, a certificate viewer and a repair enquiry form. The WhatsApp button prepares a draft that the visitor can review before sending.

## Try the redesign

Use the glass menu to view the film or jump to a section. The four chapters run for 29 seconds. Tap or click the hero photo to pause, resume or replay. Swipe across the hero to change chapters. With a keyboard, focus the image and use Space or the arrow keys. Repair Explorer advances every two seconds while visible. Use the play/pause control, swipe across the phone, move the slider or select a service by name. The tour pauses when you interact with it. A line points to the component in each of eight views. The enquiry opens with the selected repair.

## Run locally

Use Node.js 20.9 or later and npm. From this directory run the following commands.

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:3000/), [the Urdu version](http://localhost:3000/?lang=ur) or [the repair explorer](http://localhost:3000/#services). The homepage and the existing `/momin` route share a component.

## Build and check

```sh
npm run build
npx tsc --noEmit
npx eslint src/app/momin src/app/layout.tsx src/app/page.tsx
npx serve out -l 3290
```

Next.js exports static files to `out/`. Use a server at the domain root with clean URLs. The included media is pre-rendered and works without Python or external asset services. Repository-wide lint also scans older demo components with outstanding findings.

## Sharing and hosting

The Open Graph and Twitter cards use a local 1200 × 630 JPEG with Momin’s photo and the iFix logo. Hosts use the public Vercel domain or the Netlify production domain for absolute links. Set `NEXT_PUBLIC_SITE_URL` to override the origin at build time. For a new card, render `tools/share/card.html` with `python3 tools/share/render.py` and commit the resulting JPEG alongside the template.

## Optional browser checks

Install Python Playwright and provide a Chromium executable through `CHROMIUM` if it differs from `/usr/bin/chromium`. With the static server running, use a second terminal to run the following checks. The script writes review screenshots in the current directory.

```sh
mkdir -p qa
cd qa
PORT=3290 python3 ../tools/check.py
PORT=3290 RIG=1 python3 ../tools/check.py 390 1366
```

The default test disables WebGL and checks the fallback. The second enables software WebGL in Chromium. The site uses rendered images when it detects software graphics or reduced motion. The offline renderer exercises the full 3D scene. Pass `WK=1` instead to use an installed Playwright WebKit browser. The tests examine the WhatsApp link locally and do not send a message.

See [Experience notes](UX.md) for the design principles, playback checks and draft privacy. See [Design and media](DESIGN.md) for the camera shots, media sources and rendering commands.
