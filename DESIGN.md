# At the Bench

The story starts with Momin at the microscope. Visitors can follow his training and chip work, open the phone, then select the symptom they came to investigate. The orange controls take the visitor from a part to the corresponding repair enquiry. The original certificate and nine workshop photos are available for closer inspection.

## What to edit

| File under `src/app/momin/` | Purpose |
| --- | --- |
| `Story.tsx`, `reel.css` | Opening film, training photographs, chip work, teardown, animated contact card, pause, swipe gestures and reduced motion |
| `MominLanding.tsx` | Navigation, language preference, gallery, FAQ and footer |
| `Playback.tsx` | Visibility and progress controls for timed illustrations |
| `FooterReel.tsx` and `footer.css` | Compact contact area, Instagram reel preview and portrait player |
| `Brand.tsx`, `MenuDrawer.tsx` and `drawer.css` | iFix Repair wordmark, glass menu, section drawings, language and contact controls |
| `content.ts` | English and Urdu copy, gallery entries, service order, contact details and phone models |
| `Phone.tsx` | Service selection, keyboard, swipe and native slider controls, WebGL and image fallback |
| `RepairNote.tsx` and `explorer.css` | Attached repair notes, projected pin positions, compact title and caption motion |
| `hardware.ts` | Procedural 3D geometry, surface textures, materials and part groups |
| `stage.ts` | Lighting, camera shots, part separation, framing, shadows and label projection |
| `Details.tsx` and `certificate.css` | Certificate card, zoom and pan controls, gallery viewer and native dialog |
| `Procedure.tsx` and `repair.css` | Illustrated check, estimate, repair and return, plus responsive form styles |
| `urdu.css` | Pakistani Urdu line spacing, heading sizes, icon directions and bidirectional controls |
| `Enquiry.tsx` | Repair draft, preview, copy, clear, undo and WhatsApp handoff |
| `media.ts` | Device and bandwidth hints, video selection and fallback |
| `studio.css`, `overlay.css`, `journey.css` | Responsive layouts, motion, print-inspired registration marks, type and dialog styles |

If contact details change, also update the structured metadata in `src/app/layout.tsx` and the contact card in `public/studio/Momin-Ali.vcf`.

## Opening reel

The silent 6.4-second opening film uses Momin’s actual bench photograph, the camera detail, his scan and the handover photograph. The phone and desktop files are H.264 at 30 fps in 576 × 720 and 800 × 1000. To regenerate them from the original photos, run `node tools/film/intro.cjs` with FFmpeg and `@napi-rs/canvas` 0.1.100 available to Node. These tools run offline. The website needs neither tool at runtime.

The poster is visible immediately. A timed still sequence covers blocked playback and data saver. The following chapters and the closing logo are rendered in the page so that text stays sharp in English and Urdu. The logo, phone number and social icons come from the same files as the header and footer. Only the footer links out to the social accounts.

## Footer reel

When the card is in view for one second, an original five-second 3D driving scene fades in, plays once and returns to the poster. Scrolling away stops the preview. Reduced motion, data saver and playback failure leave the poster in place. The full reel remains available by tapping the card at any point.

The silent fast-start H.264 previews run at 30 fps. Mobile uses 576 × 240 and larger screens use 864 × 360. Run `python3 tools/renderer/sunset/render.py` with NumPy, ModernGL, a working EGL driver and FFmpeg to regenerate them. The renderer builds the vehicles, palms, highway and skyline offline. No game footage or game assets are used in this preview.

The contact section at `#contact` features [Momin’s original Instagram post](https://www.instagram.com/reel/DgmyBDsIiLP/). The card layers a portrait from the original frame at 66.65 seconds over an AI-generated sunset illustration. The SVG outline in `FooterReel.tsx` clips the unchanged photograph. The lettering stays live in English and Urdu. Only the illustrated background flips for Urdu. The two WebP images load near the footer. A tap opens the native player with the original cover, sound, picture and on-screen text. The local file `public/studio/momin-gta-reel.mp4` is a fast-start MP4 with the existing H.264 and AAC streams. The Instagram handle opens the source post. An Instagram fallback is also available if playback fails.

## Identity and motion

The custom phone and wrench in `public/studio/ifix-repair.svg` identify Momin’s independent repair work. His certificate is from iPhone Fix Training Center in Lahore. The logo makes no claim of Apple authorization. The four hero chapters last 8, 6.5, 6.5 and 8 seconds. The page stays silent while browsing. Only the workshop film and full Instagram reel play audio when opened. The menu opens the independent 18-second film. Tap the hero image to pause or resume. Swipe or use the arrow keys to change chapters.

The header and menu share the original iFix Repair SVG. Both show Rawalpindi–Islamabad in the page language, with an orange dash. The share card repeats the location beside the same mark. The first shimmer starts after 0.4 seconds and repeats every 4.5 seconds. The reflection crosses the artwork in 1.44 seconds and the glow fades by 1.62 seconds. The SVG masks the reflection so it follows the lettering and symbol. The CSS in `studio.css` keeps the artwork still when reduced motion or forced colors are active.

The first hero chapter uses the stethoscope emblem from Momin’s own iPhone Fix Training Center certificate. The inline drawing in `Brand.tsx` adapts its colors to the site. The badge names the training provider and levels, and opens the original certificate. The hero timer pauses when the certificate is open or a keyboard user focuses the badge. The mark refers to the training provider and does not imply Apple certification.

The hero badge and workshop link open the same card. On phones it pairs a cropped view of the ceremony photograph with the full certificate. Wide screens show the two side by side. Tap the document or use the orange button to zoom in on Momin’s handwritten name. Drag, swipe or use the arrow keys to inspect the scan. Tap again to see the whole document. Both language versions keep the photographs and scan in their original orientation. The training center’s name links to its Instagram page.

## Photographs and media

The opening still uses `public/momin/microscope-work-2.jpeg`. The training chapter features `certificate-ceremony-new.jpeg`. The certificate viewer loads `certificate.jpeg`. The original JPEGs remain unchanged. Phones use a resized WebP of the opening photograph. The gallery uses the original files. The training chapter uses WebP copies in `public/studio/training/`. Four prints come forward in sequence, showing the center, classroom, bench and certificate ceremony. Two secondary photos frame the ends. A reduced-motion preference keeps the certificate centered. Framing happens in CSS. The social card in `public/studio/ifix-momin-ali.jpg` uses Momin’s original profile from `microscope-work-2.jpeg` over an AI-assisted illustration of the bench, phone and jacket in `tools/share/bench.png`. The SVG mask retains the photographed facial features at a uniform scale. The template uses the workshop logo and the same fonts as the homepage. Run `python3 tools/share/render.py` after installing the local dependencies and Playwright Chromium to refresh the 1200 × 630 JPEG. The 18-second profile film uses cuts between stills with titles, graphics and music. No facial retouching, replacement or generated movement is applied to Momin.

The camera inspection shot in `public/lab/optics.webp` is an AI-generated equipment illustration. It appears in the first chapter and in the film. The lens ring is drawn separately. The macro and repair artwork illustrate hardware. The 3D assembly is an original visual explanation of a Pro-style phone. Exact part geometry and positioning across iPhone generations vary. The shot for each service shows where the technician might start checking a problem. A diagnosis requires inspection.

## Language and layout

Use `/?lang=ur` or `/?lang=en` to open a specific language. These links can also include a repair and a section anchor. The language switch in the menu updates the language setting for future visits. A link without a language preference follows the saved choice. Urdu uses local Noto Sans Arabic with natural joining, full vertical space for marks and no condensed Latin font axes. Phone model names and contact numbers keep their original spelling and direction. The English and Urdu WhatsApp messages include only the current repair details.

## Exploring the phone

The tour moves through eight repairs on a two-second interval while the camera is visible. It suspends offscreen, in a hidden tab and behind an open dialog. Reduced motion and links to a particular service start paused. The button beside the rail controls playback. Touching a control, selecting a repair or swiping pauses the cycle until the visitor resumes it. With pre-rendered images, the browser can warm the next view while the current one is displayed. Each description occupies the same grid cell so that the section stays the same height throughout playback.

## Following a repair

The four illustrations advance every 4.8 seconds while the guide is visible. The highlighted step and its explanation change with the picture. The countdown ring pauses or starts the guide. Swipe in either direction, use the stage controls or press the forward button. Moving between steps restarts the timer. Keyboard navigation and reduced motion start manual reading. Opening a dialog suspends the guide. Keyboard users can use the left and right arrows, Home and End. The illustrated estimate is an example and has no preset amount or deadline. The button on the last step opens the same request form when selected. The diagrams reuse the existing phone renders alongside original vector line work.

## Selecting a service

Swipe across the phone to follow the eight repairs, tap or drag the slider, or select a repair by name. The selected service opens an enquiry with that issue filled in. Close the note for a clear view of the component and tap the orange pin to restore it. Ordinary vertical scrolling still works over the phone.

Open a particular service with `/?repair=soldering#services`. The other supported values are `screen`, `battery`, `board`, `port`, `wireless`, `signal` and `data`. In `content.ts`, `part` and `fix` are the English and Urdu caption pairs.

The explorer warms its first image near the viewport. After the canvas has been visible for 450 ms the site checks WebGL2 support. It keeps the rendered images for reduced motion, a data-saver or slow connection hint, at most four logical processors, at most 4 GB of reported memory, software graphics, or a failing or slow renderer. The full and compact versions use the same camera. Only a change of service or viewport requires live rendering. The last story chapter shows the pre-rendered teardown movie.

The shot table in `stage.ts` follows the services. The overview has index -1, the services run from 0 to 7 and the assembled view is 8. Regenerate all angles and the movie after geometry or camera changes. The renderer writes `anchors.json` with the projected pin positions. Check the labels in both languages after regeneration.

## Rendering the media again

From the project root, install the npm dependencies first. The scripts require Python Playwright, Chromium, ImageMagick with the convert command and FFmpeg with libx264. The profile film also uses NumPy and AAC. The hardware renderer calls esbuild with npx or uses the executable set in `ESBUILD`. The film exporter expects Chromium at `/usr/bin/chromium`.

```sh
python3 tools/renderer/offline.py
python3 tools/renderer/offline.py --movie
python3 tools/film/export.py
```

These overwrite the ten full-size WebP angles, eight compact versions and the pin coordinates, the eight-second silent loop in `public/lab/open.mp4` and the profile film in `public/studio/at-the-bench.mp4`, respectively. Both masters run at 24 fps, at 760 × 760 and 960 × 960. The film exporter also runs `bash tools/film/encode.sh`. Run that command on its own to refresh both sets of streaming files from the masters. Rebuild the static export after media changes.

The player chooses 480 × 480 up to 740 CSS pixels wide or when a device hint signals constraints. Other screens get 720 × 720. Both renditions use fast-start H.264 Main with one-second keyframe intervals. The 720 player retries the smaller file on a playback error. Only the 18-second profile has an audio track. The hero starts on a photograph, postpones the cutaway and training gallery, and loads the teardown on demand or close to its chapter.

The English menu uses a four-letter subset of Noto Sans Arabic for the Urdu switch. The complete typeface remains available in Urdu. The subset and its SIL Open Font License are in `public/studio/fonts/`. The design and verification notes are in [UX.md](UX.md).

## Header repair button

The header uses a smoked glass button with a fine amber edge and a circular glass rim around the WhatsApp SVG. The blur is confined to the button. An opaque base keeps the label legible when blur is unavailable or reduced transparency is enabled. A draft brightens the orange outline and shortens the label to “Resume draft” on mobile. The ring responds to hover and the button depresses on touch when motion is enabled. The header markup is in `MominLanding.tsx` and its styles are in `drawer.css`.

## Social icons

The five local SVGs in `public/studio/social/` use the brand paths from [SVG Logos by Gil Barbara](https://github.com/gilbarbara/logos) via `@iconify-json/logos` 1.2.21 (CC0). The Instagram and TikTok glyphs sit on their familiar app backgrounds. The trademarks belong to their respective owners. The WhatsApp icon appears on contact and repair actions. The footer’s WhatsApp link opens a direct chat. The repair enquiry still lets visitors prepare and check a draft first.

## Visual references

Apple’s [iPhone 15 Pro specifications](https://support.apple.com/en-us/111829) and [product photography](https://www.apple.com/newsroom/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/) informed the titanium edges, camera cluster and proportions. The [iFixit iPhone 15 teardown](https://www.ifixit.com/News/82867/iphone-15-teardown-reveals-software-lockdown) informed the structure of the assembly. The [iPhone 15 Pro Max chip identification guide](https://www.ifixit.com/Teardown/iPhone+15+Pro+Max+Chip+ID/165320) informed the board details. [GRID Studio](https://gridstudio.cc/) informed the spacing and label treatment. The project constructs its own phone and renders its own views.
