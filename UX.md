# At the Bench · Experience notes

Start at the microscope or jump straight to a symptom. The technician, the hardware, the repair process and the enquiry each answer a different question. Choosing a symptom suggests the component Momin would check. Inspection still determines the fault and price.

## How each principle shapes the site

| Principle | What visitors can do |
| --- | --- |
| Aesthetic–usability effect | Follow a consistent black, paper and orange palette from the workshop photo to a labelled diagram and a legible request sheet. |
| Proximity | Read a repair note beside the highlighted component. The selected symptom, diagnosis and next action stay together. |
| Von Restorff effect | Spot the selected component by its bright pin and line. The header repair button has a bright WhatsApp icon and a thin amber rim on smoked glass. The footer uses a dark button on orange. |
| Zeigarnik effect | Recognise an unfinished draft through the “Resume request” label. The draft lives in memory until the page reloads. |
| Tesler’s law | Choose the symptom once. The enquiry uses that repair and builds an editable WhatsApp draft. |
| Parnas’s information hiding | Start with a familiar symptom while the site handles the component mapping, camera position, asset format and message encoding. |
| Progressive disclosure | Inspect the short callout first. Tap the repair name for the full list. Open a certificate, photo or message when needed. |
| Common region | Find the model and repair in a single bordered group. The separate note area makes the optional part clear. |
| Goal-gradient effect | See the current repair on the eight-position slider and the active step in the repair process. Visitors can jump ahead. |
| Similarity | Use the same arrow, expand, close and disclosure controls across the explorer, gallery, process and FAQ. |
| Recognition over recall | Choose a named repair or visible symptom. The model list and component thumbnail serve as reminders. |
| Pareto principle | Put the symptom, the part and the enquiry first. The service name also opens all eight choices. The order is editorial and makes no claim about repair frequency. |
| Occam’s razor | Go directly from an issue to an enquiry without a separate service page or account. |
| Parkinson’s law | Skip the story or watch the clearly timed 18-second film. A request works with only the information the visitor has. |
| Uniform connectedness | Follow the orange line from the explanation to the part in the current view. This interprets the requested “uniform correctedness” as the Gestalt principle of connectedness. Clear and Undo address correction as well. |
| Paradox of the active user | Start with a working exploded view and a brief swipe hint. Tap the slider or service name to skip swiping. |
| Cognitive load | See one active repair card at a time. Pause the story, close the note or use reduced motion. |
| Default effect | Keep the site silent while browsing. The enquiry allows an unknown device and an uncertain problem. Constrained devices start in the rendered viewer. |
| Peak-end rule | The last chapter opens the phone and leads to repairs. The footer offers a clear finish with a contact card and a message the visitor controls. |

## Touch and keyboard

The site uses the UI UX Pro Max guidance on gesture alternatives, focus, motion, touch targets and translucent surfaces. The repair diagram accepts a horizontal swipe and leaves vertical movement to the page. The service list and native slider work with a tap or a keyboard. The drawing and service change together in either language. Opening the menu pauses the hero. The menu supports dismissal by its close control, the backdrop, Escape or a swipe toward the outer edge when motion is enabled.

## Media and privacy

The optical close-up is an AI-generated equipment illustration. The site’s photographs and gallery use Momin’s original photos. The inspection ring and timing are graphics. The separate social preview combines the original face at the microscope with an illustrated background and jacket. The first chapter and the film use the same optical cutaway at different times. If the cutaway is unavailable the portrait stays visible.

The site saves the language preference locally. The repair form keeps the model, repair and per-issue notes in the current page’s memory. Changing a service preserves the previous service’s note separately. “Continue on WhatsApp” hands the visible draft to WhatsApp. The visitor decides whether to send it there. No message is sent in the browser tests.

## Testing the opening

Use the production build on a fresh mobile browser profile. Inspect network activity before interacting. The opening chapter needs no MP4 stream, WebGL context or audio request. Check that automatic animations stay silent in the hero and footer. Tapping the image pauses the story. The menu and repair action work while later assets load. Try a second run with WebGL disabled and a third with reduced motion.

In desktop Chromium, emulate a 390 × 844 touch viewport at 2× pixel density. For playback testing set CPU throttling to 4×, disable WebGL, and emulate two logical processors and a 2 GB device-memory hint. Open the film, wait until it ends and check the native player’s getVideoPlaybackQuality() result. Record any waiting events after playback has begun. Avoid screen capture during the run. Browser hints influence asset selection and do not impose a physical RAM limit. Network, video hardware and thermal limits still vary by phone.
