import { modelNames } from "./guide/device";
export const whatsapp = "https://wa.me/923120123816";
export const tel = "tel:+923120123816";
export const email = "contact@mominali.tech";

export const mobile = "+92 312 0123816";
export const networks = [
  ["Instagram", "https://www.instagram.com/momin__512", "انسٹاگرام"],
  ["TikTok", "https://www.tiktok.com/@momin_ali_512", "ٹک ٹاک"],
  ["Facebook", "https://www.facebook.com/share/1DhodbhHvZ/", "فیس بک"],
  ["Telegram", "https://t.me/MominAli512", "ٹیلی گرام"],
  ["WhatsApp", whatsapp, "واٹس ایپ"],
] as const;

export const serviceHeading = ["My Services", "میری خدمات"] as const;

export const nav = [
  ["top", "Story", "تعارف"],
  ["services", ...serviceHeading],
  ["gallery", "Workshop", "ورکشاپ"],
  ["checkup", "Checkup", "فون کی جانچ"],
  ["process", "Process", "طریقۂ کار"],
  ["faq", "FAQ", "سوالات"],
] as const;

export const services = [
  {
    slug: "screen",
    art: 0,
    symptom: ["Cracked screen", "اسکرین ٹوٹ گئی ہے"],
    title: ["Screen replacement", "اسکرین کی تبدیلی"],
    part: ["Display", "اسکرین"],
    fix: [
      "I reconnect or replace the display.",
      "میں کنکشن ٹھیک کرتا ہوں یا اسکرین بدل دیتا ہوں۔",
    ],
    short: [
      "Cracks, lines or unresponsive touch",
      "اسکرین پر دراڑیں یا لکیریں ہیں، یا ٹچ کام نہیں کر رہا",
    ],
    detail: [
      "Cracked glass or missed taps? I check the screen connections and touch response first.",
      "شیشہ ٹوٹ گیا ہے یا ٹچ ٹھیک کام نہیں کر رہا؟ میں پہلے اسکرین کے کنکشن اور ٹچ چیک کرتا ہوں۔",
    ],
  },
  {
    slug: "battery",
    art: 1,
    symptom: ["Battery drains", "بیٹری جلد ختم ہو جاتی ہے"],
    title: ["Battery service", "بیٹری کی جانچ اور تبدیلی"],
    part: ["Battery", "بیٹری"],
    fix: [
      "If the battery is worn, I fit a new one.",
      "اگر بیٹری کمزور ہو چکی ہو تو میں نئی بیٹری لگا دیتا ہوں۔",
    ],
    short: [
      "Fast drain or sudden shutdowns",
      "بیٹری جلد ختم ہو جاتی ہے یا فون اچانک بند ہو جاتا ہے",
    ],
    detail: [
      "If the battery drains fast, I test its health and check for power loss on the board.",
      "بیٹری جلد ختم ہو جاتی ہے؟ میں بیٹری کی حالت چیک کرتا ہوں اور دیکھتا ہوں کہ بورڈ ضرورت سے زیادہ کرنٹ تو نہیں لے رہا۔",
    ],
  },
  {
    slug: "board",
    art: 2,
    symptom: ["No power", "فون آن نہیں ہوتا"],
    title: ["Logic board repair", "لاجک بورڈ کی مرمت"],
    part: ["Power circuit", "پاور سرکٹ"],
    fix: [
      "I trace the fault and replace the failed part.",
      "میں خرابی کا پتا لگا کر متاثرہ پرزہ بدل دیتا ہوں۔",
    ],
    short: [
      "No power, overheating or restarts",
      "فون آن نہیں ہوتا، بہت گرم ہو جاتا ہے یا بار بار ری اسٹارٹ ہوتا ہے",
    ],
    detail: [
      "If your iPhone won’t start or keeps restarting, I test the board’s power circuits.",
      "اگر آئی فون آن نہیں ہوتا یا بار بار ری اسٹارٹ ہوتا ہے تو میں لاجک بورڈ کے پاور سرکٹ چیک کرتا ہوں۔",
    ],
  },
  {
    slug: "soldering",
    art: 3,
    symptom: ["Chip damage", "چپ خراب ہے"],
    title: ["Micro-soldering", "مائیکرو سولڈرنگ"],
    part: ["Chip contacts", "چپ کے جوڑ"],
    fix: [
      "I resolder damaged joints under a microscope.",
      "میں مائیکروسکوپ کی مدد سے جوڑ دوبارہ سولڈر کرتا ہوں۔",
    ],
    short: [
      "Damaged chips, connectors or traces",
      "چپ، کنیکٹر یا بورڈ کی باریک لائنیں خراب ہیں",
    ],
    detail: [
      "I use a microscope to find damaged connections behind charging, sound or power faults.",
      "اگر چارجنگ، آواز یا پاور کا مسئلہ ہو تو میں مائیکروسکوپ سے دیکھتا ہوں کہ بورڈ پر کوئی جوڑ تو نہیں ٹوٹا۔",
    ],
  },
  {
    slug: "port",
    art: 5,
    symptom: ["Won’t charge", "فون چارج نہیں ہوتا"],
    title: ["Charging repair", "چارجنگ کا مسئلہ"],
    part: ["Charging port", "چارجنگ پورٹ"],
    fix: [
      "I clear debris or replace a damaged port.",
      "میں پورٹ صاف کرتا ہوں یا خراب ہو تو بدل دیتا ہوں۔",
    ],
    short: [
      "Loose cable or intermittent charging",
      "کیبل ڈھیلی ہے یا چارجنگ بار بار رک جاتی ہے",
    ],
    detail: [
      "Cable only works at an angle? I check the socket, the cable and the charging circuit.",
      "کیا فون صرف کیبل کو ایک خاص زاویے پر رکھنے سے چارج ہوتا ہے؟ میں کیبل، چارجنگ پورٹ اور چارجنگ کا سرکٹ چیک کرتا ہوں۔",
    ],
  },
  {
    slug: "wireless",
    art: 4,
    symptom: ["Wireless charging fails", "وائرلیس چارجنگ کام نہیں کرتی"],
    title: ["Wireless charging", "وائرلیس چارجنگ"],
    part: ["Charging coil", "چارجنگ کوائل"],
    fix: [
      "I reconnect the coil or replace it if damaged.",
      "میں کوائل دوبارہ جوڑتا ہوں یا اسے بدل دیتا ہوں۔",
    ],
    short: [
      "Charging pad stops responding",
      "فون وائرلیس پیڈ پر رکھنے سے چارج نہیں ہوتا",
    ],
    detail: [
      "I test the charging pad, the coil inside your iPhone and its connection to the board.",
      "میں چارجنگ پیڈ، آئی فون کے اندر لگی کوائل اور بورڈ کے ساتھ اس کا کنکشن چیک کرتا ہوں۔",
    ],
  },
  {
    slug: "signal",
    art: 6,
    symptom: ["No signal", "سگنل نہیں آ رہے"],
    title: ["Network & signal", "نیٹ ورک اور سگنل"],
    part: ["Antenna", "اینٹینا"],
    fix: [
      "I reconnect the antenna or replace a torn cable.",
      "میں اینٹینا دوبارہ جوڑتا ہوں یا اس کی خراب کیبل بدل دیتا ہوں۔",
    ],
    short: [
      "No service, Wi-Fi or Bluetooth",
      "سگنل نہیں آتے یا وائی فائی یا بلوٹوتھ کام نہیں کرتا",
    ],
    detail: [
      "If calls drop or Wi-Fi cuts out, I test the antenna, its cable and the board.",
      "کال بار بار کٹ جاتی ہے یا وائی فائی کا کنکشن ٹوٹ جاتا ہے؟ میں اینٹینا، اس کی کیبل اور بورڈ چیک کرتا ہوں۔",
    ],
  },
  {
    slug: "data",
    art: 7,
    symptom: [
      "Boot loop or lost data",
      "فون بار بار ری اسٹارٹ ہوتا ہے یا ڈیٹا غائب ہے",
    ],
    title: ["Software & data", "سافٹ ویئر اور ڈیٹا"],
    part: ["Storage", "اسٹوریج"],
    fix: [
      "I check recovery options before any reset.",
      "ری سیٹ سے پہلے میں ڈیٹا واپس لانے کے طریقے دیکھتا ہوں۔",
    ],
    short: [
      "Boot loops or inaccessible files",
      "فون بار بار ری اسٹارٹ ہوتا ہے یا فائلیں نہیں کھلتیں",
    ],
    detail: [
      "Stuck on the Apple logo? I explain the risks to your files before attempting a restore.",
      "فون ایپل کے لوگو پر اٹک گیا ہے؟ فون ری اسٹور کرنے سے پہلے میں بتاتا ہوں کہ کون سا ڈیٹا ضائع ہونے کا خدشہ ہے۔",
    ],
  },
];
export const models = [...modelNames, "iPad"];
export const photos = [
  ["microscope-work-2", "Under the microscope", "مائیکروسکوپ سے بورڈ کی جانچ"],
  ["lab-sitting-relaxed", "My bench in Lahore", "لاہور میں میرے کام کی جگہ"],
  [
    "certificate-ceremony-new",
    "Receiving my certificate",
    "سند وصول کرتے ہوئے",
  ],
  ["microscope-setup", "My inspection tools", "فون چیک کرنے کے اوزار"],
  ["extra2", "Our training group", "تربیت میں میرے ساتھی"],
  ["lab-work", "Studying a board diagram", "بورڈ کا نقشہ سمجھتے ہوئے"],
  ["lab-relaxed", "At the repair bench", "ورکشاپ میں کام کے دوران"],
  ["training-center-pose", "At the training center", "ٹریننگ سینٹر میں"],
  ["team-photo", "Classroom demonstration", "کلاس میں عملی مظاہرہ"],
];
export const steps = [
  {
    label: ["Check", "جانچ"],
    title: ["Finding the fault", "خرابی کی تشخیص"],
    caption: ["Free diagnosis", "مفت جانچ"],
    copy: [
      "Tell me the model and fault. Drop off your iPhone or send it by courier for a free check.",
      "ماڈل اور مسئلہ بتائیں۔ مفت جانچ کے لیے آئی فون خود لائیں یا کوریئر سے بھیجیں۔",
    ],
  },
  {
    label: ["Quote", "تخمینہ"],
    title: ["Cost and timing", "خرچ اور وقت کا اندازہ"],
    caption: ["Your approval first", "پہلے آپ کی اجازت"],
    copy: [
      "I’ll check parts availability and explain the cost and timing. You decide whether to go ahead.",
      "پرزوں کی دستیابی دیکھ کر خرچ اور وقت بتاؤں گا۔ مرمت کا فیصلہ آپ کریں گے۔",
    ],
  },
  {
    label: ["Repair", "مرمت"],
    title: ["At the workbench", "ورکشاپ میں مرمت"],
    caption: ["Precision work", "باریک جوڑوں کی مرمت"],
    copy: [
      "With your approval, I’ll replace a cracked screen or fix broken connections under the microscope.",
      "آپ کی اجازت کے بعد ٹوٹی اسکرین بدلوں گا یا بورڈ کے جوڑ مائیکروسکوپ کی مدد سے ٹھیک کروں گا۔",
    ],
  },
  {
    label: ["Return", "واپسی"],
    preview: ["Pickup or delivery", "وصولی یا ڈیلیوری"],
    title: ["Tested before return", "واپسی سے پہلے جانچ"],
    caption: ["Pickup or delivery", "خود وصول کریں یا کوریئر سے منگوائیں"],
    copy: [
      "I’ll test the phone, then confirm a pickup time or the delivery address and expected date.",
      "فون چیک کرنے کے بعد وصولی کا وقت یا کوریئر کے لیے پتہ اور متوقع تاریخ طے کریں گے۔",
    ],
  },
];
export const faq = [
  [
    ["How much will my repair cost?", "مرمت پر کتنا خرچ آئے گا؟"],
    [
      "Diagnosis is free. The repair price depends on your model, the fault and any parts needed. I’ll give you a quote before I start, so you can decide whether to go ahead.",
      "فون چیک کرنے کی کوئی فیس نہیں ہے۔ مرمت کا خرچ فون کے ماڈل، خرابی اور درکار پرزوں پر منحصر ہے۔ میں پہلے آپ کو خرچ بتاؤں گا۔ اس کے بعد آپ فیصلہ کر سکتے ہیں کہ مرمت کروانی ہے یا نہیں۔",
    ],
  ],
  [
    ["Which devices do you work on?", "آپ کون سے ماڈل ٹھیک کرتے ہیں؟"],
    [
      "I work on iPhone 11 through 16, iPhone SE and iPads. For a different model, send the exact name on WhatsApp so I can confirm support and parts availability.",
      "میں آئی فون ۱۱ سے لے کر آئی فون ۱۶ تک کے ماڈلز، آئی فون ایس ای اور آئی پیڈ کی مرمت کرتا ہوں۔ اگر آپ کا ماڈل کوئی اور ہے تو واٹس ایپ پر اس کا پورا نام بھیجیں۔ میں پرزوں کی دستیابی دیکھ کر بتا دوں گا کہ اس کی مرمت ہو سکتی ہے یا نہیں۔",
    ],
  ],
  [
    [
      "Where can I bring or send my iPhone?",
      "مرمت کے لیے فون کہاں لاؤں یا بھیجوں؟",
    ],
    [
      "I cover Islamabad, Rawalpindi and Lahore, Pakistan. Message me for handover details, or ask about mail-in service. Confirm the address with me before sending your device.",
      "اسلام آباد، راولپنڈی یا لاہور میں فون دینے کے لیے مجھے پیغام بھیج کر جگہ اور وقت طے کر لیں۔ اگر آپ فون کوریئر سے بھیجنا چاہتے ہیں تو پہلے مجھ سے پتے کی تصدیق ضرور کر لیں۔",
    ],
  ],
  [
    ["How long will it take?", "مرمت میں کتنا وقت لگے گا؟"],
    [
      "A screen replacement and a board repair take different amounts of time. Once I’ve checked the fault and part availability, I’ll share a time estimate with your quote.",
      "اسکرین بدلنے اور بورڈ کی مرمت کے لیے الگ الگ وقت درکار ہوتا ہے۔ فون چیک کرنے کے بعد میں پرزوں کی دستیابی دیکھوں گا اور آپ کو خرچ کے ساتھ وقت کا اندازہ بھی بتا دوں گا۔",
    ],
  ],
  [
    ["What should I do about my data?", "اپنا ڈیٹا کیسے محفوظ رکھوں؟"],
    [
      "Back up your iPhone before handover if you can. If it won’t start and you need the data, tell me before any work begins. Never send a passcode or Apple Account password in a message.",
      "ممکن ہو تو فون دینے سے پہلے بیک اپ بنا لیں۔ اگر فون آن نہیں ہو رہا اور آپ کو اس میں موجود ڈیٹا چاہیے تو مرمت شروع ہونے سے پہلے مجھے ضرور بتائیں۔ فون کا پاس کوڈ یا ایپل اکاؤنٹ کا پاس ورڈ کبھی پیغام میں نہ بھیجیں۔",
    ],
  ],
  [
    ["Are you certified by Apple?", "کیا آپ کو ایپل نے سرٹیفکیٹ دیا ہے؟"],
    [
      "I’m an independent technician. My Level 1 and Level 2 certificate was issued by iPhone Fix Training Center in Lahore. I don’t represent Apple or an Apple Authorized Service Provider.",
      "نہیں، میں آزادانہ طور پر کام کرتا ہوں۔ مجھے لیول ۱ اور ۲ کی سند لاہور کے آئی فون فکس ٹریننگ سینٹر سے ملی ہے۔ میں ایپل یا اس کے کسی مجاز سروس سینٹر کی نمائندگی نہیں کرتا۔",
    ],
  ],
];

// Keep model identifiers and contact links intact. Use Urdu digits in displayed counters.
export function urNumber(n: string | number) {
  return String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}
