import type { Device } from "./device";
import {
  Cable,
  Power,
  Hand,
  BatteryLow,
  Camera,
  Droplets,
  Thermometer,
  BatteryCharging,
  BatteryMedium,
  ScanFace,
  Fingerprint,
  Mic,
  Volume2,
  Vibrate,
  ToggleLeft,
  Sun,
  Signal,
  Wifi,
  Bluetooth,
  RefreshCw,
  Smartphone,
  TriangleAlert,
  Pencil,
  PanelsLeftRight,
  CardSim,
  ShieldAlert,
  PanelTop,
  Timer,
  Settings2,
  Plug,
  Unplug,
  CircleCheck,
  Search,
  Wind,
  BatteryWarning,
  MonitorSmartphone,
  Focus,
  CirclePower,
  Clock3,
  Flashlight,
  Ear,
  Plane,
  AudioLines,
  SunDim,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

type Pair = [string, string];
const icons = {
  charge: Cable,
  power: Power,
  screen: Hand,
  battery: BatteryLow,
  camera: Camera,
  water: Droplets,
  heat: Thermometer,
  wireless: BatteryCharging,
  limit: BatteryMedium,
  face: ScanFace,
  touch: Fingerprint,
  mic: Mic,
  speaker: Volume2,
  haptic: Vibrate,
  buttons: ToggleLeft,
  sensor: Sun,
  signal: Signal,
  wifi: Wifi,
  bluetooth: Bluetooth,
  loop: RefreshCw,
  glass: Smartphone,
  alert: TriangleAlert,
  pencil: Pencil,
  hinge: PanelsLeftRight,
  sim: CardSim,
  display: PanelTop,
  hazard: ShieldAlert,
  wait: Timer,
  settings: Settings2,
  adapter: Plug,
  remove: Unplug,
  solved: CircleCheck,
  inspect: Search,
  dry: Wind,
  health: BatteryWarning,
  compare: MonitorSmartphone,
  lens: Focus,
  restart: CirclePower,
  hour: Clock3,
  flash: Flashlight,
  listen: Ear,
  flight: Plane,
  record: AudioLines,
  light: SunDim,
  guide: BookOpen,
} satisfies Record<string, LucideIcon>;
export type Picture = keyof typeof icons;
export { icons };
type Step = {
  pic: Picture;
  title: Pair;
  text: Pair;
  reason?: Pair;
};
export type Path = {
  id: Picture;
  name: Pair;
  source: number;
  steps: Step[];
  service: Pair;
  category?: number;
};
const check = (pic: Picture, title: Pair, text: Pair, reason?: Pair): Step => ({
  pic,
  title,
  text,
  reason,
});
export function paths(d: Device): Path[] {
  const { name, year, port, top, duo, chord, seven } = d;
  const connector = port || "charging";
  const restart = check(
    "restart",
    ["Force a restart", "بٹنوں سے ری اسٹارٹ کریں"],
    duo
      ? [
          "Quickly press and release the volume button nearest the side button, then the other volume button. Hold the side button until the Apple logo appears.",
          "سائیڈ بٹن کے قریب والا والیوم بٹن فوراً دبا کر چھوڑیں، پھر دوسرا۔ اب سائیڈ بٹن تب تک دبائے رکھیں جب تک ایپل کا لوگو نظر نہ آئے۔",
        ]
      : seven
        ? [
            "Hold Volume Down and the side button together until the Apple logo appears. This can take more than 10 seconds.",
            "آواز کم کرنے والا بٹن اور سائیڈ بٹن ایک ساتھ دبائے رکھیں۔ ایپل کا لوگو آنے میں دس سیکنڈ سے زیادہ لگ سکتے ہیں۔",
          ]
        : chord
          ? top
            ? [
                "Hold the Home and top buttons together until the Apple logo appears, usually around 10 seconds.",
                "ہوم اور اوپر والا بٹن ایک ساتھ دبائے رکھیں۔ تقریباً دس سیکنڈ میں ایپل کا لوگو نظر آئے گا۔",
              ]
            : [
                "Hold the Home and side buttons together until the Apple logo appears, usually around 10 seconds.",
                "ہوم اور سائیڈ بٹن ایک ساتھ دبائے رکھیں۔ تقریباً دس سیکنڈ میں ایپل کا لوگو نظر آئے گا۔",
              ]
          : [
              "Quickly press and release Volume Up, then Volume Down. Hold the side button until the Apple logo appears. It can take over 10 seconds.",
              "پہلے آواز بڑھانے والا، پھر آواز کم کرنے والا بٹن فوراً دبا کر چھوڑیں۔ سائیڈ بٹن تب تک دبائے رکھیں جب تک ایپل کا لوگو نظر نہ آئے۔ دس سیکنڈ سے زیادہ لگ سکتے ہیں۔",
            ],
    [
      "A temporary freeze may have stopped the phone responding. Back up your data once it starts. If it keeps happening, get it checked.",
      "ممکن ہے فون وقتی طور پر ہینگ ہو گیا ہو۔ آن ہوتے ہی ڈیٹا کا بیک اپ لیں۔ بار بار ایسا ہو تو فون چیک کروائیں۔",
    ],
  );
  const unplug = check(
    "remove",
    ["Unplug accessories", "تمام کیبلز نکالیں"],
    [
      "Disconnect cables and remove the case. Try the same action again with nothing connected.",
      "تمام کیبلز نکالیں اور کور اتار دیں۔ اب دوبارہ وہی کام کر کے دیکھیں۔",
    ],
    [
      "An accessory or case may be interfering. Reconnect one item at a time to identify it.",
      "کوئی کیبل یا کور مسئلہ پیدا کر رہا ہو سکتا ہے۔ ایک ایک چیز دوبارہ لگا کر دیکھیں۔",
    ],
  );
  const reboot = check(
    "loop",
    ["Restart and retest", "ری اسٹارٹ کر کے دوبارہ دیکھیں"],
    [
      "Turn the phone off and back on. Unlock with your passcode and repeat the same test.",
      "فون بند کر کے دوبارہ آن کریں۔ پاس کوڈ سے کھولیں اور وہی ٹیسٹ دوبارہ کریں۔",
    ],
    [
      "Restarting cleared the symptom. If it returns, note when it happens and check for a compatible software update.",
      "ری اسٹارٹ کرنے سے مسئلہ حل ہو گیا۔ اگر دوبارہ ہو تو وقت نوٹ کریں اور دستیاب سافٹ ویئر اپ ڈیٹ دیکھیں۔",
    ],
  );
  const dry = check(
    "dry",
    ["Let it air-dry", "ہوا میں خشک ہونے دیں"],
    [
      "Leave it in a dry place with airflow. Wait at least 5 hours after exposure and until fully dry before using a cable. Drying can take 24 hours. No rice, heat, compressed air or objects in the port.",
      "فون کو خشک اور ہوادار جگہ رکھیں۔ کیبل لگانے سے پہلے کم از کم پانچ گھنٹے اور مکمل خشک ہونے تک انتظار کریں۔ ایک دن بھی لگ سکتا ہے۔ چاول، گرمی، تیز ہوا یا پورٹ میں کوئی چیز استعمال نہ کریں۔",
    ],
  );
  const set: Path[] = [
    {
      id: "charge",
      name: ["Won’t charge", "چارج نہیں ہوتا"],
      source: 108805,
      category: 4,
      steps: [
        check(
          "charge",
          ["Check the cable and port", "کیبل اور پورٹ دیکھیں"],
          [
            `Unplug the ${connector} cable. Look for fraying, bent pins or debris. Never use a damaged cable or poke inside. If wet, switch to the liquid guide.`,
            `کیبل نکال کر ${port ? port + " " : ""}پورٹ اور کیبل دیکھیں۔ تار کٹی ہو یا پن مڑے ہوں تو کیبل استعمال نہ کریں۔ پورٹ میں کچھ نہ ڈالیں۔ نمی ہو تو پانی والی ہدایات دیکھیں۔`,
          ],
        ),
        check(
          "adapter",
          ["Try a wall socket", "دوسرے ساکٹ سے چارج کریں"],
          [
            "Only if cool, dry and undamaged, connect directly to a working cable, adapter and wall socket. Leave it for 30 minutes, then check for a charging symbol.",
            "فون ٹھنڈا، خشک اور صحیح سالم ہو تو درست کیبل اور چارجر براہِ راست ساکٹ میں لگائیں۔ آدھے گھنٹے بعد دیکھیں کہ چارجنگ کا نشان آیا ہے یا نہیں۔",
          ],
          [
            "The cable, adapter or outlet may be at fault. Keep using the working set and retire damaged accessories.",
            "خرابی کیبل، چارجر یا ساکٹ میں ہو سکتی ہے۔ درست سامان استعمال کریں اور خراب کیبل یا چارجر بدل دیں۔",
          ],
        ),
        { ...restart, reason: undefined },
        check(
          "wait",
          ["Give it another 30 minutes", "مزید آدھا گھنٹہ دیں"],
          [
            "Leave it on the working charger for another half hour. Does the battery level rise?",
            "درست چارجر پر مزید آدھا گھنٹہ لگا رہنے دیں۔ کیا بیٹری کا فیصد بڑھا ہے؟",
          ],
          [
            "A deeply discharged battery or a freeze may explain the delay. Check that it keeps charging without having to move the cable.",
            "بیٹری بالکل خالی تھی یا فون ہینگ ہو گیا تھا۔ دیکھیں کہ کیبل ہلائے بغیر بھی چارجنگ جاری رہے۔",
          ],
        ),
      ],
      service: [
        "The port or battery may need testing. Ask for a port inspection and power test before replacing parts.",
        "پورٹ یا بیٹری میں مسئلہ ہو سکتا ہے۔ پرزہ بدلوانے سے پہلے پورٹ اور بجلی کی سپلائی چیک کروائیں۔",
      ],
    },
    {
      id: "power",
      name: ["Black screen", "اسکرین سیاہ ہے"],
      source: 116940,
      steps: [
        restart,
        check(
          "hour",
          ["Charge for one hour", "ایک گھنٹہ چارج کریں"],
          [
            `Only if the phone is cool, dry and undamaged, use a working ${connector} cable and wall adapter. Wait an hour, then repeat the restart.`,
            `فون ٹھنڈا، خشک اور صحیح سالم ہو تو درست ${port ? port + " " : ""}کیبل اور چارجر لگائیں۔ ایک گھنٹے بعد دوبارہ ری اسٹارٹ کریں۔`,
          ],
          [
            "A flat battery could explain the black screen. Back up your data and check how long a full charge lasts.",
            "ممکن ہے بیٹری بالکل ختم ہو گئی ہو۔ بیک اپ بنائیں اور دیکھیں مکمل چارج کتنی دیر چلتا ہے۔",
          ],
        ),
      ],
      service: [
        "If the phone rings but stays dark, the display needs checking. If it stays silent too, ask for battery and power tests.",
        "اگر گھنٹی بجتی ہے لیکن اسکرین سیاہ ہے تو ڈسپلے چیک کروائیں۔ آواز بھی نہیں آتی تو بیٹری اور پاور کی جانچ کروائیں۔",
      ],
    },
    {
      id: "screen",
      name: ["Touch issues", "ٹچ کا مسئلہ"],
      source: 102567,
      steps: [
        check(
          "screen",
          ["Test the same spot", "اسی جگہ ٹچ چیک کریں"],
          [
            "Cracked glass? Stop and get service. Otherwise unplug it, turn it off and wipe with a soft lint-free cloth. With the screen dry, turn it on and swipe across the missed area.",
            "شیشہ ٹوٹا ہے تو رک جائیں۔ ورنہ کیبل نکالیں، فون بند کریں اور نرم کپڑے سے صاف کریں۔ خشک اسکرین پر فون آن کر کے اسی جگہ انگلی پھیریں۔",
          ],
          [
            "Moisture or dirt can interfere with touch. Keep the display and your fingers dry.",
            "نمی یا میل ٹچ میں رکاوٹ بن سکتی ہے۔ ہاتھ اور اسکرین خشک رکھیں۔",
          ],
        ),
        unplug,
        reboot,
      ],
      service: [
        "A dead strip or repeated phantom taps can indicate a display fault. Ask for a touch test before approving a new screen.",
        "اگر ایک حصہ کام نہیں کرتا یا خود بخود ٹچ ہوتا ہے تو ڈسپلے میں خرابی ہو سکتی ہے۔ اسکرین بدلوانے سے پہلے ٹچ ٹیسٹ کروائیں۔",
      ],
    },
    {
      id: "battery",
      name: ["Battery drain", "بیٹری جلد ختم"],
      source: 120745,
      category: 1,
      steps: [
        check(
          "battery",
          ["Find the biggest drain", "بیٹری کہاں خرچ ہو رہی ہے؟"],
          year && year < 2013
            ? [
                "Compare battery life with the screen dimmed and heavy apps closed. Older software may not show battery usage by app.",
                "روشنی کم کریں اور زیادہ بیٹری استعمال کرنے والی ایپس بند کر کے دیکھیں۔ پرانے سافٹ ویئر میں ہر ایپ کا استعمال الگ نظر نہیں آتا۔",
              ]
            : [
                "Open Settings → Battery, if available. Look for unusual background activity. Reduce that app’s background use and compare over a normal day.",
                "سیٹنگز میں بیٹری کھولیں۔ دیکھیں کون سی ایپ پس منظر میں زیادہ بیٹری استعمال کر رہی ہے۔ اس کا استعمال محدود کر کے ایک دن کا فرق دیکھیں۔",
              ],
          [
            "Usage may explain the drain. Keep the changes that helped and compare again after your next full charge.",
            "لگتا ہے استعمال کی وجہ سے بیٹری جلد ختم ہو رہی تھی۔ اگلی بار مکمل چارج کر کے دوبارہ موازنہ کریں۔",
          ],
        ),
        check(
          "health",
          ["Check battery condition", "بیٹری کی حالت دیکھیں"],
          year && year < 2014
            ? [
                "This model predates Battery Health. Note the charge level at shutdown and whether the phone only runs while connected.",
                "اس ماڈل میں بیٹری ہیلتھ کا آپشن نہیں۔ نوٹ کریں کہ کتنے فیصد پر فون بند ہوتا ہے اور کیا صرف چارجر پر چلتا ہے۔",
              ]
            : [
                `In Settings → Battery, open ${year >= 2023 ? "Battery Health" : "Battery Health & Charging, if available"}. A Service message is a reason to have the battery tested.`,
                "سیٹنگز میں بیٹری کھول کر بیٹری ہیلتھ دیکھیں، اگر یہ آپشن موجود ہو۔ سروس کا پیغام ہو تو بیٹری چیک کروائیں۔",
              ],
        ),
      ],
      service: [
        "A worn battery is one possibility. Share the usage pattern and any service message so the technician can check before replacing it.",
        "بیٹری کمزور ہو سکتی ہے۔ استعمال کی تفصیل اور سروس کا پیغام بتائیں تاکہ تبدیلی سے پہلے بیٹری کی جانچ ہو سکے۔",
      ],
    },
    {
      id: "camera",
      name: ["Camera blur", "دھندلی تصویر"],
      source: 102514,
      steps: [
        check(
          "lens",
          ["Clear the lens", "لینز صاف کریں"],
          [
            "Remove magnetic mounts and lens covers. Wipe the camera glass gently with a microfiber cloth and retake the photo in daylight.",
            "مقناطیسی ہولڈر اور لینز کور ہٹا دیں۔ نرم مائیکرو فائبر کپڑے سے شیشہ صاف کر کے دن کی روشنی میں دوبارہ تصویر لیں۔",
          ],
          [
            "A smudge or magnetic accessory may have affected focus. Keep the lens clear and test without the mount.",
            "دھبہ یا مقناطیسی ہولڈر فوکس میں رکاوٹ بن سکتا ہے۔ لینز صاف رکھیں اور ہولڈر کے بغیر ٹیسٹ کریں۔",
          ],
        ),
        check(
          "camera",
          ["Compare cameras", "کیمروں کا موازنہ کریں"],
          year && year < 2010
            ? [
                "Photograph two subjects at different distances. Check whether the same blur or spot appears in both photos.",
                "مختلف فاصلے پر رکھی دو چیزوں کی تصاویر لیں۔ دیکھیں دھندلا پن یا دھبہ دونوں میں ایک ہی جگہ آ رہا ہے یا نہیں۔",
              ]
            : [
                "In Camera, switch between the front and rear cameras. Note which view is black, shaky or blurred.",
                "کیمرہ کھول کر اگلا اور پچھلا کیمرہ باری باری چیک کریں۔ نوٹ کریں کہ کس کی تصویر سیاہ، ہلتی ہوئی یا دھندلی ہے۔",
              ],
        ),
        reboot,
      ],
      service: [
        "One affected view can narrow the issue to a camera or its glass. Ask for a focus test on the affected lens.",
        "اگر صرف ایک کیمرے سے مسئلہ ہے تو اس کا شیشہ یا کیمرہ متاثر ہو سکتا ہے۔ اسی لینز کا فوکس چیک کروائیں۔",
      ],
    },
    {
      id: "water",
      name: ["Liquid exposure", "پانی لگ گیا"],
      source: year && year < 2018 ? 108039 : 102643,
      steps: [
        check(
          "water",
          ["Disconnect straight away", "فوراً کیبل نکالیں"],
          [
            "If safe, unplug both ends of the cable. Don’t charge or override a warning. With the port facing down, gently tap the phone against your palm.",
            "اگر محفوظ ہو تو کیبل دونوں طرف سے نکال دیں۔ فون چارج نہ کریں اور وارننگ نظر انداز نہ کریں۔ پورٹ نیچے رکھ کر فون ہتھیلی پر آہستہ سے تھپتھپائیں۔",
          ],
        ),
        dry,
        check(
          "inspect",
          ["Look for moisture", "نمی چیک کریں"],
          [
            "If submerged or damp, keep it disconnected and seek service. If fully dry after the wait, does it work normally with no alert?",
            "اگر فون پانی میں ڈوبا تھا یا اب بھی نم ہے تو کیبل نہ لگائیں اور ماہر کو دکھائیں۔ انتظار کے بعد مکمل خشک فون بغیر وارننگ کے صحیح چل رہا ہے؟",
          ],
          [
            "The connector may have dried. Back up important data. If the warning returns or any function changes, disconnect and get help.",
            "ممکن ہے پورٹ خشک ہو گئی ہو۔ اہم ڈیٹا کا بیک اپ لے لیں۔ دوبارہ وارننگ آئے یا کوئی مسئلہ ہو تو کیبل نکال کر چیک کروائیں۔",
          ],
        ),
      ],
      service: [
        "Moisture or corrosion may still be present. Keep power disconnected and arrange an inspection. Don’t try to open the phone.",
        "اندر نمی یا زنگ ہو سکتا ہے۔ چارجر الگ رکھیں اور فون کھولنے کے بجائے ماہر سے معائنہ کروائیں۔",
      ],
    },
    {
      id: "glass",
      name: ["Cracked glass", "شیشہ ٹوٹ گیا"],
      source: 104942,
      category: 0,
      steps: [
        check(
          "glass",
          ["Avoid the broken glass", "ٹوٹے شیشے سے بچیں"],
          [
            "Stop using the phone. Don’t press the glass, peel off a protector or pick up fragments with bare hands. Keep it away from children.",
            "فون استعمال نہ کریں۔ شیشہ نہ دبائیں، پروٹیکٹر نہ اتاریں اور ٹکڑے ننگے ہاتھوں سے نہ اٹھائیں۔ فون بچوں سے دور رکھیں۔",
          ],
        ),
      ],
      service: [
        "A technician can check the glass, touch layer and frame to see which parts need replacement. Don’t test the damaged display yourself.",
        "ماہر شیشہ، ٹچ اور فریم دیکھ کر بتائے گا کہ کیا بدلنا ہے۔ ٹوٹی اسکرین خود ٹیسٹ نہ کریں۔",
      ],
    },
    {
      id: "heat",
      name: ["Too hot", "فون گرم ہے"],
      source: 118431,
      steps: [
        check(
          "heat",
          ["Let it cool naturally", "قدرتی طور پر ٹھنڈا ہونے دیں"],
          [
            "Stop using it. If safe, disconnect power, switch it off and leave it away from sunlight. Never use ice or a fridge. If swollen or smoking, stay clear.",
            "استعمال روک دیں۔ اگر محفوظ ہو تو چارجر نکالیں، فون بند کریں اور سایہ دار جگہ رکھیں۔ برف یا فریج استعمال نہ کریں۔ بیٹری پھول گئی ہو یا دھواں ہو تو دور رہیں۔",
          ],
        ),
        check(
          "light",
          ["Check once cool", "ٹھنڈا ہونے پر دیکھیں"],
          [
            "Only if cool and undamaged, resume light use out of direct sun. Does the warning stay away?",
            "فون صحیح سالم ہو اور ٹھنڈا ہو جائے تو سائے میں ہلکا استعمال کریں۔ کیا وارننگ ختم ہو گئی؟",
          ],
          [
            "Direct sun, charging or demanding apps can raise the temperature. Pause those activities if it warms up again.",
            "دھوپ، چارجنگ یا بھاری ایپس فون کو گرم کر سکتی ہیں۔ دوبارہ گرم ہو تو استعمال روک دیں۔",
          ],
        ),
      ],
      service: [
        "Repeated heating while idle needs inspection. Stop use and charging until a trained technician checks the battery and power system.",
        "بغیر استعمال کے بار بار گرم ہونا جانچ طلب ہے۔ بیٹری اور پاور سسٹم چیک ہونے تک فون استعمال یا چارج نہ کریں۔",
      ],
    },
    {
      id: "loop",
      name: ["Keeps restarting", "بار بار ری اسٹارٹ"],
      source: 108367,
      steps: [
        unplug,
        check(
          "settings",
          ["Check for updates", "اپ ڈیٹ چیک کریں"],
          [
            "If it stays on, back up your data and install available app and iOS updates. If stuck at the logo, don’t erase the phone.",
            "فون چل رہا ہے تو بیک اپ لے کر دستیاب ایپس اور سسٹم اپ ڈیٹس انسٹال کریں۔ لوگو پر اٹکا ہے تو ڈیٹا نہ مٹائیں۔",
          ],
          [
            "Software may have been causing restarts. Keep a current backup and note any app that triggers another restart.",
            "سافٹ ویئر کی وجہ سے فون ری اسٹارٹ ہو رہا ہو سکتا ہے۔ بیک اپ رکھیں اور جس ایپ پر مسئلہ ہو اس کا نام نوٹ کریں۔",
          ],
        ),
      ],
      service: [
        "Ask for a startup and battery check. Tell the technician if you have no backup before any restore is considered.",
        "بیٹری اور فون آن ہونے کا عمل چیک کروائیں۔ فون ری اسٹور کرنے سے پہلے ضرور بتائیں اگر آپ کے پاس بیک اپ نہیں ہے۔",
      ],
    },
    {
      id: "speaker",
      name: ["No sound", "آواز نہیں آتی"],
      source: 118432,
      steps: [
        check(
          "speaker",
          ["Check the ringer", "رنگ ٹون چیک کریں"],
          [
            d.action || !name
              ? "Turn off Silent mode and Do Not Disturb if available. Open sound settings and move the ringtone volume slider."
              : "Move the Ring/Silent switch toward the screen so orange is hidden. In Settings, open Sounds and move the ringer slider.",
            d.action || !name
              ? "سائلنٹ اور ڈو ناٹ ڈسٹرب بند کریں۔ آواز کی سیٹنگز میں رنگ ٹون کا والیوم بدل کر دیکھیں۔"
              : "سائلنٹ سوئچ اسکرین کی طرف کریں تاکہ نارنجی رنگ چھپ جائے۔ آواز کی سیٹنگز میں رنگ ٹون کا والیوم بدلیں۔",
          ],
          [
            "The speaker can play sound. Check silent and notification settings for any apps that remain quiet.",
            "اسپیکر سے آواز آ رہی ہے۔ جس ایپ کی آواز بند ہو اس کے نوٹیفکیشن اور سائلنٹ سیٹنگز دیکھیں۔",
          ],
        ),
        check(
          "listen",
          ["Compare call audio", "کال پر آواز سنیں"],
          [
            "Remove the case and disconnect headphones. On a call, compare the earpiece and speakerphone. Note which one sounds distorted.",
            "کور اور ہیڈفون ہٹا دیں۔ کال پر پہلے کان کے پاس، پھر لاؤڈ اسپیکر پر آواز سنیں۔ نوٹ کریں کس میں آواز پھٹتی ہے۔",
          ],
        ),
      ],
      service: [
        "If only one output fails, ask for that speaker and its mesh to be checked. If only calls break up, also check coverage.",
        "اگر ایک ہی اسپیکر میں خرابی ہے تو اس کی جالی اور اسپیکر چیک کروائیں۔ صرف کال پر مسئلہ ہو تو سگنل بھی دیکھیں۔",
      ],
    },
    {
      id: "mic",
      name: ["Microphone", "مائیک"],
      source: 101600,
      steps: [
        check(
          "record",
          ["Record your voice", "اپنی آواز ریکارڈ کریں"],
          [
            "Remove the case. If available, open Voice Memos and speak toward the bottom edge. Play it back and listen for muffled audio.",
            "کور اتاریں۔ اگر وائس میموز موجود ہے تو فون کے نچلے حصے کی طرف بول کر ریکارڈ کریں اور آواز سنیں۔",
          ],
        ),
        check(
          "mic",
          ["Test another app", "دوسری ایپ میں چیک کریں"],
          [
            "Compare another recording or a call. If just one app is quiet, check its microphone permission in Settings.",
            "کسی دوسری ایپ میں ریکارڈنگ یا کال کریں۔ صرف ایک ایپ میں مسئلہ ہے تو سیٹنگز میں اس کی مائیک کی اجازت دیکھیں۔",
          ],
          [
            "A case or app permission can block sound. Keep microphone access enabled only for apps you trust.",
            "کور یا ایپ کی سیٹنگ آواز روک سکتی ہے۔ صرف بھروسا مند ایپس کو مائیک کی اجازت دیں۔",
          ],
        ),
      ],
      service: [
        "Tell the technician which recordings sound unclear. Different apps can use different microphones.",
        "بتائیں کس ریکارڈنگ میں آواز صاف نہیں تھی۔ مختلف ایپس الگ الگ مائیک استعمال کر سکتی ہیں۔",
      ],
    },
    {
      id: "signal",
      name: ["No service", "سگنل نہیں"],
      source: 120000,
      category: 6,
      steps: [
        check(
          "flight",
          ["Reconnect to the network", "نیٹ ورک سے دوبارہ جڑیں"],
          [
            "Turn Airplane Mode on for at least 15 seconds, then off. Wait for the carrier name or signal bars.",
            "ایئرپلین موڈ کم از کم پندرہ سیکنڈ کے لیے آن کر کے بند کریں۔ نیٹ ورک کا نام یا سگنل آنے کا انتظار کریں۔",
          ],
          [
            "Reconnecting restored service. If it only fails in one area, check local coverage with your carrier.",
            "نیٹ ورک دوبارہ مل گیا۔ اگر صرف ایک علاقے میں مسئلہ ہو تو کمپنی سے وہاں کے سگنل کی تصدیق کریں۔",
          ],
        ),
        reboot,
        check(
          "signal",
          ["Confirm coverage", "نیٹ ورک کی تصدیق کریں"],
          [
            "Ask the carrier about outages, account status and support for this model. Confirm the line is active before seeking repair.",
            "کمپنی سے علاقے میں سروس، سم کی حالت اور اس ماڈل کی سپورٹ معلوم کریں۔ مرمت سے پہلے نمبر فعال ہونے کی تصدیق کریں۔",
          ],
          [
            "The line or local network may have caused the interruption. Keep the carrier’s instructions handy.",
            "مسئلہ سم یا مقامی نیٹ ورک میں ہو سکتا ہے۔ کمپنی کی ہدایات محفوظ کر لیں۔",
          ],
        ),
      ],
      service: [
        "If the carrier confirms the line works, ask for a cellular diagnostic. A signal fault alone doesn’t identify a failed antenna.",
        "کمپنی لائن درست بتائے تو فون کا نیٹ ورک چیک کروائیں۔ سگنل نہ آنے سے اینٹینا کی خرابی ثابت نہیں ہوتی۔",
      ],
    },
    {
      id: "sim",
      name: ["SIM warning", "سم کی وارننگ"],
      source: 108914,
      steps: [
        check(
          "sim",
          ["Verify your line", "سم چیک کریں"],
          [
            "Check that your plan is active and the phone accepts your carrier. For eSIM, contact the carrier. Don’t delete your plan.",
            "تصدیق کریں کہ سم فعال ہے اور فون اس کمپنی پر چل سکتا ہے۔ ای سم کے لیے کمپنی سے بات کریں۔ پلان ڈیلیٹ نہ کریں۔",
          ],
        ),
        reboot,
      ],
      service: [
        "Have the carrier test the SIM or check eSIM activation first. If the alert persists, request a device inspection.",
        "پہلے کمپنی سے سم یا ای سم چیک کروائیں۔ وارننگ برقرار ہو تو فون کا معائنہ کروائیں۔",
      ],
    },
    {
      id: "wifi",
      name: ["Wi-Fi", "وائی فائی"],
      source: 111786,
      category: 6,
      steps: [
        check(
          "wifi",
          ["Try another network", "دوسرا وائی فائی آزمائیں"],
          [
            "Move closer to the router. Turn Wi-Fi on in Settings and try a different trusted network.",
            "راؤٹر کے قریب جائیں۔ سیٹنگز میں وائی فائی آن کر کے کسی دوسرے بھروسا مند نیٹ ورک سے جڑیں۔",
          ],
          [
            "The first router or connection is likely involved. Check it with another device and contact your provider if needed.",
            "پہلے راؤٹر یا کنکشن میں مسئلہ ہو سکتا ہے۔ دوسرے فون سے دیکھیں اور ضرورت ہو تو کمپنی سے رابطہ کریں۔",
          ],
        ),
        reboot,
      ],
      service: [
        "If multiple working networks fail or Wi-Fi stays greyed out, request a wireless diagnostic.",
        "کئی درست نیٹ ورک بھی نہ چلیں یا وائی فائی کا بٹن فعال نہ ہو تو فون کا وائرلیس سسٹم چیک کروائیں۔",
      ],
    },
    {
      id: "bluetooth",
      name: ["Bluetooth", "بلوٹوتھ"],
      source: 111804,
      category: 6,
      steps: [
        check(
          "bluetooth",
          ["Put it in pairing mode", "پیئرنگ موڈ آن کریں"],
          [
            "Charge the accessory, keep it nearby and enable pairing mode. Disconnect it from other phones. Look for it in Bluetooth settings.",
            "ڈیوائس چارج کر کے پاس رکھیں اور پیئرنگ موڈ آن کریں۔ اسے دوسرے فون سے ڈس کنیکٹ کر کے بلوٹوتھ سیٹنگز میں تلاش کریں۔",
          ],
          [
            "The accessory may have been connected elsewhere or out of range. Reconnect it here when needed.",
            "ڈیوائس کسی اور فون سے منسلک یا دور تھی۔ ضرورت پر اسے اسی فون سے جوڑیں۔",
          ],
        ),
        check(
          "compare",
          ["Try a second accessory", "دوسری ڈیوائس سے آزمائیں"],
          [
            "Try a compatible accessory that works with another phone. Check whether it appears and pairs.",
            "ایسی ڈیوائس لگائیں جو دوسرے فون سے جڑتی ہو۔ دیکھیں اس کا نام آتا ہے اور کنکشن بنتا ہے یا نہیں۔",
          ],
          [
            "Bluetooth works with another device. Check the original accessory’s compatibility and pairing instructions.",
            "بلوٹوتھ دوسری ڈیوائس کے ساتھ چل رہا ہے۔ پہلی ڈیوائس کی مطابقت اور جوڑنے کا طریقہ دیکھیں۔",
          ],
        ),
      ],
      service: [
        "If Bluetooth won’t turn on or no accessories pair, ask for a Bluetooth diagnostic.",
        "بلوٹوتھ آن نہ ہو یا کوئی ڈیوائس نہ جڑے تو بلوٹوتھ کی جانچ کروائیں۔",
      ],
    },
    {
      id: "buttons",
      name: ["Stuck button", "بٹن پھنس گیا"],
      source: 102327,
      steps: [
        check(
          "buttons",
          ["Check the button edge", "بٹن کے کنارے دیکھیں"],
          [
            "Take off the case. With power off, use a soft cloth around the button. Don’t pry or force it. If undamaged, try a normal press.",
            "کور اتار کر فون بند کریں۔ بٹن کے کنارے نرم کپڑے سے صاف کریں۔ زور نہ لگائیں۔ بٹن صحیح سالم ہو تو معمول کے مطابق دبائیں۔",
          ],
          [
            "A case or dirt may have blocked the button. Refit the case only if the button moves freely.",
            "کور یا میل کی وجہ سے بٹن رک سکتا ہے۔ کور اسی وقت لگائیں جب بٹن آسانی سے چلے۔",
          ],
        ),
      ],
      service: [
        "Loose, sunken or intermittent controls need a physical check. Avoid repeatedly pressing a damaged button.",
        "ڈھیلا، دبا ہوا یا کبھی کبھار چلنے والا بٹن چیک کروائیں۔ خراب بٹن بار بار نہ دبائیں۔",
      ],
    },
    {
      id: "sensor",
      name: ["Call screen", "کال پر اسکرین"],
      source: duo ? 148324 : 101966,
      steps: [
        check(
          "sensor",
          ["Clear the top edge", "اوپری حصہ صاف کریں"],
          [
            "Remove the case and clean the top of the screen with a soft cloth. During a regular call, bring the phone to your ear and move it away. Does the display wake again?",
            "کور اتاریں اور اسکرین کا اوپری حصہ نرم کپڑے سے صاف کریں۔ عام کال کے دوران فون کان سے لگا کر ہٹائیں۔ کیا اسکرین دوبارہ روشن ہوتی ہے؟",
          ],
          [
            "Something may have covered the proximity sensor. Keep the area around the earpiece clear.",
            "ممکن ہے سینسر ڈھکا ہوا تھا۔ کان والے اسپیکر کے آس پاس جگہ صاف رکھیں۔",
          ],
        ),
        reboot,
      ],
      service: [
        "Ask for the proximity sensor and screen alignment to be checked if the display stays dark after a call.",
        "کال کے بعد اسکرین بند رہے تو سینسر اور اسکرین کی فٹنگ چیک کروائیں۔",
      ],
    },
    {
      id: "haptic",
      name: ["No vibration", "وائبریشن بند"],
      source: duo ? 148327 : 101970,
      steps: [
        check(
          "haptic",
          ["Check vibration settings", "وائبریشن کی سیٹنگز دیکھیں"],
          [
            "In sound settings, check that vibration or haptics are enabled for calls. Try a ringtone with vibration turned on.",
            "آواز کی سیٹنگز میں دیکھیں کہ کال پر وائبریشن یا ہیپٹکس آن ہیں۔ وائبریشن کے ساتھ ایک رنگ ٹون چلا کر دیکھیں۔",
          ],
          [
            "The alert settings were likely responsible. Choose how you’d like the phone to vibrate in silent mode too.",
            "غالباً مسئلہ الرٹ کی سیٹنگ میں تھا۔ سائلنٹ موڈ کے لیے بھی وائبریشن اپنی مرضی کے مطابق رکھیں۔",
          ],
        ),
        reboot,
      ],
      service: [
        "If there’s no vibration or a rattling sound, have the vibration motor checked.",
        "وائبریشن نہ آئے یا کھڑکھڑاہٹ ہو تو وائبریشن موٹر چیک کروائیں۔",
      ],
    },
  ];
  if (!name || d.qi)
    set.push({
      id: "wireless",
      name: ["Wireless charging", "وائرلیس چارجنگ"],
      source: 108377,
      category: 5,
      steps: [
        check(
          "wireless",
          ["Centre it on the pad", "پیڈ کے درمیان رکھیں"],
          [
            "For iPhone 8 and later, disconnect USB and remove thick cases, cards and metal mounts. Place the dry phone face up on a powered Qi pad. Wait a few seconds.",
            "آئی فون ۸ یا بعد کے ماڈل سے کیبل، موٹا کور، کارڈ اور دھاتی ہولڈر ہٹائیں۔ خشک فون چارجنگ پیڈ کے درمیان اسکرین اوپر کر کے رکھیں اور چند سیکنڈ انتظار کریں۔",
          ],
          [
            "Position or a case may have interrupted charging. Keep cards and metal objects away from the pad.",
            "کور یا فون کی جگہ بدلنے سے چارجنگ بحال ہوئی۔ کارڈ اور دھاتی چیزیں پیڈ سے دور رکھیں۔",
          ],
        ),
        check(
          "adapter",
          ["Check the pad’s power", "پیڈ کا چارجر چیک کریں"],
          [
            "Use the adapter recommended for the pad. Try another compatible charging pad if available.",
            "پیڈ کے لیے تجویز کردہ چارجر لگائیں۔ اگر دستیاب ہو تو دوسرا موزوں چارجنگ پیڈ آزمائیں۔",
          ],
          [
            "The original charging pad or its adapter may need replacing. Test that combination with another compatible phone.",
            "پہلے پیڈ یا چارجر میں مسئلہ ہو سکتا ہے۔ اسے دوسرے موزوں فون پر چیک کریں۔",
          ],
        ),
      ],
      service: [
        "If wired charging works, ask for a wireless charging test before considering a coil replacement.",
        "اگر کیبل سے چارج ہوتا ہے تو کوائل بدلوانے سے پہلے وائرلیس چارجنگ ٹیسٹ کروائیں۔",
      ],
    });
  if (!name || year >= 2016)
    set.push({
      id: "limit",
      name: ["Stops at 80%", "۸۰٪ پر رک جائے"],
      source: 108055,
      steps: [
        check(
          "limit",
          ["Look for a charge limit", "چارجنگ کی حد دیکھیں"],
          year >= 2023
            ? [
                "Open Settings → Battery → Charging. If the selected limit matches where charging stops, the phone may be working as set.",
                "سیٹنگز میں بیٹری اور پھر چارجنگ کھولیں۔ اگر فون مقررہ حد پر رکتا ہے تو یہ سیٹنگ کی وجہ سے ہو سکتا ہے۔",
              ]
            : [
                "Look for an Optimized Battery Charging notice. This can delay charging past 80%. On iPhone 15 or later, also check the charge limit in Battery settings.",
                "بیٹری کی بہتر چارجنگ کا نوٹیفکیشن دیکھیں۔ اس سے چارجنگ ۸۰ فیصد پر رک سکتی ہے۔ آئی فون ۱۵ یا بعد کے فون میں چارجنگ کی حد بھی دیکھیں۔",
              ],
          [
            "A limit or charging schedule can protect the battery. You can keep it if the charge lasts through your day.",
            "چارجنگ کی حد یا شیڈول بیٹری کی عمر بڑھانے میں مدد دیتا ہے۔ چارج کافی ہو تو اسے برقرار رکھ سکتے ہیں۔",
          ],
        ),
        check(
          "heat",
          ["Check for a heat warning", "گرمی کی وارننگ دیکھیں"],
          [
            "If charging is on hold, disconnect and let the phone return to room temperature out of the sun. Only retry when cool and undamaged.",
            "چارجنگ رکی ہو تو کیبل نکالیں اور فون کو سائے میں کمرے کے درجۂ حرارت پر آنے دیں۔ فون صحیح اور ٹھنڈا ہو تب ہی دوبارہ لگائیں۔",
          ],
          [
            "Charging can pause to protect a warm battery. Keep the phone away from direct sunlight.",
            "گرم بیٹری کی حفاظت کے لیے چارجنگ رک سکتی ہے۔ فون کو براہِ راست دھوپ سے بچائیں۔",
          ],
        ),
      ],
      service: [
        "If charging still stops below the target at room temperature, request a battery and adapter test.",
        "اگر کمرے کے درجۂ حرارت پر بھی چارج مقررہ حد سے پہلے رک جائے تو بیٹری اور چارجر چیک کروائیں۔",
      ],
    });
  if (!name || d.face)
    set.push({
      id: "face",
      name: ["Face ID", "فیس آئی ڈی"],
      source: 118243,
      steps: [
        check(
          "face",
          ["Clear the front camera", "اگلا کیمرہ صاف کریں"],
          [
            "On a Face ID model, check Face ID & Passcode settings. Clear anything covering the top sensor. Hold the phone upright, about 25–50 cm from your face, with eyes, nose and mouth visible.",
            "فیس آئی ڈی اور پاس کوڈ کی سیٹنگز چیک کریں۔ اوپری سینسر کھلا رکھیں۔ فون چہرے سے تقریباً ۲۵ سے ۵۰ سینٹی میٹر دور سیدھا رکھیں۔ آنکھیں، ناک اور منہ نظر آنے چاہئیں۔",
          ],
          [
            "The sensor may have been obscured. Keep its view clear and use a case that doesn’t cover the camera.",
            "سینسر کے آگے رکاوٹ ہو سکتی تھی۔ ایسا کور استعمال کریں جو کیمرے کو نہ ڈھانپے۔",
          ],
        ),
        reboot,
      ],
      service: [
        "If Face ID can’t be set up or shows a fault, seek trained service for the front camera system. Never share your passcode.",
        "فیس آئی ڈی سیٹ نہ ہو یا خرابی کا پیغام آئے تو تربیت یافتہ ماہر سے اگلا کیمرہ چیک کروائیں۔ پاس کوڈ کسی کو نہ بتائیں۔",
      ],
    });
  if (!name || d.touch)
    set.push({
      id: "touch",
      name: ["Touch ID", "ٹچ آئی ڈی"],
      source: duo ? 148326 : 101612,
      steps: [
        check(
          "touch",
          ["Cover the sensor", "سینسر پر پوری انگلی رکھیں"],
          [
            `Dry your finger and wipe the ${duo ? "side button" : name ? "Home button" : "Touch ID sensor"} with a lint-free cloth. Rest a registered finger flat on it without tapping.`,
            `انگلی خشک کریں اور ${duo ? "سائیڈ بٹن" : name ? "ہوم بٹن" : "ٹچ آئی ڈی سینسر"} نرم کپڑے سے صاف کریں۔ رجسٹرڈ انگلی ہلائے بغیر اس پر رکھیں۔`,
          ],
          [
            "Moisture or partial contact can interrupt recognition. Keep the sensor and finger dry.",
            "نمی یا انگلی پوری نہ لگنے کی وجہ سے شناخت میں مسئلہ ہو سکتا ہے۔ سینسر اور انگلی خشک رکھیں۔",
          ],
        ),
        reboot,
      ],
      service: [
        "If Touch ID stays unavailable after entering your passcode, ask for a sensor check. Keep your passcode private.",
        "پاس کوڈ ڈالنے کے بعد بھی ٹچ آئی ڈی نہ چلے تو سینسر چیک کروائیں۔ اپنا پاس کوڈ کسی کو نہ بتائیں۔",
      ],
    });
  if (duo)
    set.push(
      {
        id: "hinge",
        name: ["Hinge", "قبضہ"],
        source: 148323,
        steps: [
          check(
            "hinge",
            ["Inspect the hinge", "قبضہ دیکھیں"],
            [
              "Take off the external case if safe. Look for dents or gaps. Stop if it resists movement. Don’t force it open or insert tools.",
              "اگر محفوظ ہو تو بیرونی کور اتاریں۔ ڈینٹ اور دراڑ دیکھیں۔ رکاوٹ ہو تو زور نہ لگائیں اور کوئی اوزار اندر نہ ڈالیں۔",
            ],
            [
              "The case may have restricted movement. Stop if the hinge becomes loose or stiff again.",
              "کور حرکت میں رکاوٹ بن رہا ہو سکتا ہے۔ قبضہ دوبارہ ڈھیلا یا سخت ہو تو استعمال روک دیں۔",
            ],
          ),
        ],
        service: [
          "A bent or misaligned hinge needs physical inspection. A software reset won’t straighten it.",
          "ٹیڑھے یا خراب قبضے کا معائنہ ضروری ہے۔ سافٹ ویئر ری سیٹ کرنے سے یہ سیدھا نہیں ہو گا۔",
        ],
      },
      {
        id: "pencil",
        name: ["Apple Pencil", "ایپل پینسل"],
        source: 125776,
        steps: [
          check(
            "pencil",
            ["Confirm compatibility", "مطابقت دیکھیں"],
            [
              "Check that it’s an Apple Pencil (USB-C) and the phone runs iOS 27.2 or later. Compare with another compatible Pencil if available.",
              "تصدیق کریں کہ ایپل پینسل یو ایس بی سی والی ہے اور فون پر آئی او ایس ۲۷٫۲ یا بعد کا ورژن ہے۔ دستیاب ہو تو دوسری موزوں پینسل سے آزمائیں۔",
            ],
            [
              "The original accessory or software version may explain the issue. Test the Pencil on both displays.",
              "مسئلہ پہلی پینسل یا سافٹ ویئر میں ہو سکتا ہے۔ پینسل دونوں اسکرینوں پر چیک کریں۔",
            ],
          ),
        ],
        service: [
          "Note which display is affected and have the Pencil and display tested together.",
          "نوٹ کریں کس اسکرین پر مسئلہ ہے اور پینسل اور اسکرین ایک ساتھ چیک کروائیں۔",
        ],
      },
    );
  set.push(
    {
      id: "display",
      name: ["Lines on screen", "اسکرین پر لکیریں"],
      source: duo ? 148322 : 101966,
      steps: [
        check(
          "display",
          ["Compare two screens", "دو جگہ دیکھ کر فرق کریں"],
          [
            "On intact glass, compare the Home Screen with another app. A line that stays in exactly the same spot across both may point to the display.",
            "شیشہ صحیح ہے تو ہوم اسکرین اور کوئی ایپ کھول کر دیکھیں۔ دونوں جگہ ایک ہی مقام پر لکیر رہے تو ڈسپلے میں مسئلہ ہو سکتا ہے۔",
          ],
        ),
        unplug,
        reboot,
      ],
      service: [
        "Persistent lines or flicker need a display test. Ask for the panel and connection to be checked before choosing a replacement.",
        "مسلسل لکیریں یا جھلملاہٹ ہو تو تبدیلی سے پہلے ڈسپلے اور اس کا کنکشن چیک کروائیں۔",
      ],
    },
    {
      id: "alert",
      name: ["Accessory alert", "کیبل کی وارننگ"],
      source: 101565,
      steps: [
        check(
          "remove",
          ["Read the alert", "پیغام غور سے پڑھیں"],
          [
            "If the alert mentions liquid, unplug the cable and follow the liquid guide. For an unsupported accessory, disconnect it and check the plug for damage.",
            "اگر پیغام میں نمی کا ذکر ہے تو کیبل نکال کر پانی والی ہدایات دیکھیں۔ اگر فون ڈیوائس کو سپورٹ نہیں کرتا تو اسے نکال کر پلگ دیکھیں۔",
          ],
        ),
        check(
          "charge",
          ["Check compatibility", "مطابقت دیکھیں"],
          [
            "Only if dry and undamaged, try a different compatible accessory. Check whether the same warning appears.",
            "فون خشک اور صحیح سالم ہو تو اسی ماڈل کے لیے بنی دوسری ڈیوائس سے چیک کریں۔ کیا پھر وہی وارننگ آتی ہے؟",
          ],
          [
            "The first accessory may be incompatible or damaged. Use the working one instead.",
            "ممکن ہے پہلی ڈیوائس خراب ہو یا اس فون کے لیے نہ بنی ہو۔ جو درست چل رہی ہے وہ استعمال کریں۔",
          ],
        ),
      ],
      service: [
        "If the warning appears with multiple compatible accessories or nothing connected, ask for a port inspection.",
        "مختلف درست کیبلز کے ساتھ یا خالی پورٹ پر بھی وارننگ آئے تو پورٹ چیک کروائیں۔",
      ],
    },
  );
  if (!name || year >= 2010)
    set.push({
      id: "flash",
      name: ["Flash", "فلیش"],
      source: 102514,
      steps: [
        check(
          "flash",
          ["Test the light", "لائٹ چیک کریں"],
          [
            "Let the phone cool. Remove any case covering the flash and try the flashlight in Control Centre, if available. Point it away from eyes.",
            "فون ٹھنڈا ہونے دیں۔ فلیش پر کور ہو تو ہٹا دیں۔ کنٹرول سینٹر میں ٹارچ موجود ہو تو آن کریں۔ روشنی آنکھوں کی طرف نہ کریں۔",
          ],
        ),
        check(
          "camera",
          ["Try a photo with flash", "فلیش کے ساتھ تصویر لیں"],
          [
            "Switch off the flashlight. In Camera, turn flash on instead of Auto. Take a photo in dim light.",
            "ٹارچ بند کریں۔ کیمرے میں فلیش آٹو سے آن پر کر کے مدھم روشنی میں تصویر لیں۔",
          ],
          [
            "The flash works. In Auto mode, the camera chooses whether the scene needs extra light.",
            "فلیش درست ہے۔ آٹو موڈ میں کیمرہ دستیاب روشنی کے مطابق فلیش چلاتا ہے۔",
          ],
        ),
        reboot,
      ],
      service: [
        "If the light fails in both tests, ask for the flash and camera to be checked together.",
        "دونوں ٹیسٹ میں لائٹ نہ چلے تو فلیش اور کیمرہ ایک ساتھ چیک کروائیں۔",
      ],
    });
  return set;
}
