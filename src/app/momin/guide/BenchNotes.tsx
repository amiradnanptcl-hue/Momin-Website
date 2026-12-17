import { ArrowUpRight, ChevronDown, ScanLine } from "lucide-react";
import type { Device } from "./device";
import type { Picture } from "./paths";
import type { Copy } from "./artwork";
import { support } from "./device";

const notes: Partial<Record<Picture, Copy>> = {
  charge: [
    "Record the starting percentage, the cable and adapter, then the percentage after the timed test. A charging icon without a rise in level deserves a separate power check.",
    "شروع میں بیٹری کا فیصد، کیبل اور چارجر نوٹ کریں۔ مقررہ وقت کے بعد فیصد دوبارہ دیکھیں۔ چارجنگ کا نشان آنے کے باوجود فیصد نہ بڑھے تو پاور کی الگ جانچ کریں۔",
  ],
  power: [
    "Record whether calls ring, vibration works or a computer recognises the device. These signs of activity help distinguish a display fault from loss of power.",
    "نوٹ کریں کہ کال پر گھنٹی بجتی ہے، وائبریشن ہوتی ہے یا کمپیوٹر فون کو پہچانتا ہے۔ ان اشاروں سے اسکرین اور پاور کی خرابی میں فرق کرنے میں مدد ملتی ہے۔",
  ],
  battery: [
    "Compare screen activity and background usage for the same period. Record any service message separately. Battery health alone cannot identify an app that drains power.",
    "ایک ہی دورانیے میں اسکرین اور پس منظر کی ایپس کا استعمال دیکھیں۔ سروس کا پیغام الگ نوٹ کریں۔ صرف بیٹری ہیلتھ سے زیادہ بیٹری استعمال کرنے والی ایپ کا پتا نہیں چلتا۔",
  ],
  screen: [
    "Check the same area in portrait and landscape. If missed taps stay on the same strip of glass, record the strip’s position for the touch test.",
    "فون سیدھا اور آڑا رکھ کر ایک ہی جگہ ٹچ چیک کریں۔ اگر شیشے کے اسی حصے پر ٹچ کام نہیں کرتا تو اس کی جگہ نوٹ کریں۔",
  ],
  camera: [
    "Use the same subject, light and distance with each available camera. Record the affected view and whether the blur is constant or only appears during focus changes.",
    "ہر کیمرے سے ایک ہی روشنی اور فاصلے پر ایک چیز کی تصویر لیں۔ متاثرہ کیمرہ نوٹ کریں اور دیکھیں تصویر ہمیشہ دھندلی ہے یا صرف فوکس کے وقت۔",
  ],
  water: [
    "Log the time of exposure, the liquid involved and the exact warning. A clear alert screen cannot rule out moisture inside. Keep a submerged phone disconnected.",
    "وقت، مائع کی قسم اور وارننگ کے الفاظ نوٹ کریں۔ وارننگ ختم ہونے پر بھی اندر نمی باقی ہو سکتی ہے۔ پانی میں ڈوبے فون کو چارجر سے الگ رکھیں۔",
  ],
  glass: [
    "Record the point of impact and whether the frame is bent. Keep fingers off damaged glass. Do not press on a lifting display.",
    "چوٹ کی جگہ اور فریم کا ٹیڑھا پن نوٹ کریں۔ ٹوٹے شیشے کو مت چھوئیں اور اٹھی ہوئی اسکرین مت دبائیں۔",
  ],
  heat: [
    "Distinguish an on-screen temperature warning from normal warmth under load. Record the task and charging method. Never recreate an overheating event deliberately.",
    "اسکرین پر درجہ حرارت کی وارننگ اور کام کے دوران معمولی گرمی میں فرق کریں۔ استعمال اور چارجنگ کا طریقہ نوٹ کریں۔ فون جان بوجھ کر دوبارہ گرم نہ کریں۔",
  ],
  loop: [
    "Log the time between restarts and whether a particular app triggers them. Confirm backup status before discussing any restore.",
    "ہر ری اسٹارٹ کا وقفہ اور اس وقت چلنے والی ایپ نوٹ کریں۔ ری اسٹور کا فیصلہ کرنے سے پہلے بیک اپ کی تصدیق کریں۔",
  ],
  speaker: [
    "Compare a local ringtone, earpiece audio and speakerphone audio. If only cellular calls break up, check coverage before replacing a speaker.",
    "رنگ ٹون، کان والے اسپیکر اور لاؤڈ اسپیکر کی آواز کا موازنہ کریں۔ صرف کال پر آواز کٹتی ہو تو پہلے سگنل چیک کریں۔",
  ],
  mic: [
    "Compare Voice Memos with front and rear camera recordings where available. Note which recording loses sound and remove Bluetooth audio from the test.",
    "وائس میموز، اگلے اور پچھلے کیمرے کی ریکارڈنگ کا موازنہ کریں۔ بلوٹوتھ آڈیو بند رکھیں اور نوٹ کریں کس ریکارڈنگ میں آواز غائب ہے۔",
  ],
  signal: [
    "Record SOS, Searching or No Service exactly as shown, the location and carrier. Confirm account and network status before isolating the phone.",
    "اسکرین پر نظر آنے والا پیغام، جگہ اور موبائل کمپنی نوٹ کریں۔ فون کی جانچ سے پہلے سم اور نیٹ ورک کی تصدیق کریں۔",
  ],
  sim: [
    "Confirm whether the active line is a physical SIM or eSIM. A missing line and an invalid SIM warning require different carrier checks.",
    "معلوم کریں کہ سم عام ہے یا ای سم۔ نمبر غائب ہونے اور سم نامنظور ہونے کے پیغامات کی الگ الگ جانچ ہوتی ہے۔",
  ],
  wifi: [
    "Separate failure to join from a connected network without internet. Compare with another device on that network and this phone on another network.",
    "وائی فائی سے منسلک نہ ہونا اور جڑنے کے بعد انٹرنیٹ نہ چلنا الگ مسائل ہیں۔ اسی نیٹ ورک پر دوسرا فون اور اس فون پر دوسرا نیٹ ورک آزمائیں۔",
  ],
  bluetooth: [
    "Note whether discovery, pairing or audio playback fails. Compare two accessories before investigating the phone’s radio.",
    "دیکھیں ڈیوائس کا نام نہیں آتا، کنکشن نہیں بنتا یا آواز نہیں چلتی۔ فون چیک کرنے سے پہلے دو ڈیوائسز سے موازنہ کریں۔",
  ],
  buttons: [
    "Log the affected button and distinguish poor physical travel from a press that registers the wrong action. Check button assignments where supported.",
    "متاثرہ بٹن نوٹ کریں۔ دیکھیں بٹن دب نہیں رہا یا دبانے سے غلط کام ہوتا ہے۔ اگر ممکن ہو تو بٹن کی سیٹنگ دیکھیں۔",
  ],
  sensor: [
    "Test with the case off during a normal handset call. Check both transitions as the phone approaches the ear and moves away.",
    "کور اتار کر عام کال کریں۔ فون کان سے لگانے اور ہٹانے دونوں صورتوں میں اسکرین کا ردعمل دیکھیں۔",
  ],
  haptic: [
    "Compare a ringtone vibration with an available system haptic. Record absent feedback separately from mechanical buzzing.",
    "رنگ ٹون کی وائبریشن اور سسٹم کے ہیپٹکس کا موازنہ کریں۔ وائبریشن غائب ہو یا غیر معمولی آواز آئے، دونوں الگ نوٹ کریں۔",
  ],
  wireless: [
    "Compare a known working Qi pad and wired charging separately. Record the case, alignment and any temperature warning.",
    "درست وائرلیس پیڈ اور کیبل سے الگ الگ چیک کریں۔ کور، فون کی جگہ اور درجہ حرارت کی وارننگ نوٹ کریں۔",
  ],
  limit: [
    "Compare the stopping percentage with the selected limit and the charging notification. Thermal pauses and scheduled charging have different causes.",
    "چارج رکنے کا فیصد مقررہ حد اور نوٹیفکیشن سے ملائیں۔ گرمی کے باعث رکنا اور شیڈول کے مطابق رکنا الگ وجوہات ہیں۔",
  ],
  face: [
    "Separate a failed match from an unavailable enrolment screen. Record the alert text. A working selfie camera alone does not verify Face ID.",
    "چہرہ نہ پہچاننے اور نیا چہرہ سیٹ نہ ہونے میں فرق کریں۔ پیغام لکھیں۔ سیلفی کیمرہ چلنے سے فیس آئی ڈی درست ہونا ثابت نہیں ہوتا۔",
  ],
  touch: [
    "A passcode request immediately after restart is expected. Retest with a registered finger after the first passcode unlock.",
    "ری اسٹارٹ کے بعد پہلی مرتبہ پاس کوڈ مانگنا معمول ہے۔ پاس کوڈ سے فون کھول کر رجسٹرڈ انگلی سے دوبارہ دیکھیں۔",
  ],
  hinge: [
    "Observe gaps and case clearance without forcing movement. Keep tools, liquids and cleaning products away from the hinge.",
    "زور لگائے بغیر خلا اور کور کی جگہ دیکھیں۔ اوزار، مائع اور صفائی کی چیزیں قبضے سے دور رکھیں۔",
  ],
  pencil: [
    "Compare finger and Pencil input on each display, then record the affected input type and display.",
    "دونوں اسکرینوں پر انگلی اور پینسل سے الگ الگ چیک کریں۔ متاثرہ اسکرین اور طریقہ نوٹ کریں۔",
  ],
  display: [
    "View a screenshot on another device, with permission. A line visible only on the original display points toward the display path. Check before ordering a panel.",
    "اجازت لے کر اسکرین شاٹ دوسرے فون پر دیکھیں۔ صرف اصل اسکرین پر لکیر نظر آئے تو ڈسپلے کی جانچ کریں۔",
  ],
  alert: [
    "Record the accessory model and exact alert. Compare results with nothing connected and with one compatible accessory.",
    "ڈیوائس کا ماڈل اور پیغام نوٹ کریں۔ خالی پورٹ اور موزوں ڈیوائس لگانے کے بعد نتیجے کا موازنہ کریں۔",
  ],
  flash: [
    "Compare flashlight operation with forced flash in Camera. Record temperature warnings that could temporarily disable the light.",
    "ٹارچ اور کیمرے کی فلیش الگ الگ چیک کریں۔ درجہ حرارت کی وارننگ نوٹ کریں کیونکہ گرمی سے فلیش عارضی طور پر بند ہو سکتی ہے۔",
  ],
};
const topics: Partial<Record<Picture, number>> = {
  camera: 101967,
  flash: 101967,
  face: 101967,
  power: 101969,
  battery: 101969,
  charge: 101969,
  limit: 101969,
  heat: 101969,
  wireless: 101969,
  loop: 101969,
  screen: 101966,
  display: 101966,
  sensor: 101966,
  speaker: 101968,
  mic: 101968,
  buttons: 101970,
  haptic: 101970,
  sim: 101970,
  touch: 101970,
  alert: 101970,
};
const duo: Partial<Record<Picture, number>> = {
  camera: 148319,
  flash: 148319,
  screen: 148322,
  display: 148322,
  speaker: 148315,
  mic: 148315,
  charge: 148316,
  battery: 148316,
  wireless: 148316,
  power: 148316,
  heat: 148316,
  limit: 148316,
  signal: 148320,
  sim: 148320,
  bluetooth: 148317,
  wifi: 148317,
  buttons: 148318,
  sensor: 148324,
  loop: 148325,
  alert: 148321,
  touch: 148326,
  haptic: 148327,
  hinge: 148323,
  pencil: 125776,
};
export function BenchNotes({
  issue,
  d,
  l,
}: {
  issue: Picture;
  d: Device;
  l: number;
}) {
  const topic = d.duo ? duo[issue] : topics[issue];
  return (
    <details className="bench-notes">
      <summary>
        <ScanLine size={18} />
        {l ? "ٹیکنیشن کے لیے اہم نکات" : "Technician notes"}
        <ChevronDown size={17} />
      </summary>
      <p>{notes[issue]?.[l]}</p>
      {topic && d.entry?.manual && (
        <a href={support + topic} target="_blank" rel="noreferrer">
          {l ? "ایپل کی تشخیصی ہدایات" : "Apple troubleshooting procedure"}
          <ArrowUpRight size={16} />
        </a>
      )}
    </details>
  );
}
