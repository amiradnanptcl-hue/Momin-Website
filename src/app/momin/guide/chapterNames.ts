const parts: Record<string, string> = {
  "Internal View": "اندرونی خاکہ",
  "Orderable Parts": "پرزوں کی فہرست",
  Screws: "پیچ",
  Tools: "اوزار",
  "First Steps": "ابتدائی مراحل",
  "Repair Videos": "مرمت کی ویڈیوز",
  "SIM Tray": "سم ٹرے",
  "Back Glass": "پچھلا شیشہ",
  Camera: "کیمرہ",
  Battery: "بیٹری",
  "TrueDepth Camera": "ٹرو ڈیپتھ کیمرہ",
  "Top Speaker": "اوپری اسپیکر",
  "Bottom Speaker": "نچلا اسپیکر",
  "Main Microphone": "مرکزی مائیک",
  "Taptic Engine": "ٹیپٹک انجن",
  Display: "اسکرین",
  "USB-C Connector": "یو ایس بی سی پورٹ",
  Enclosure: "باڈی",
  "Logic Board": "لاجک بورڈ",
  "Front Camera": "اگلا کیمرہ",
  "FaceTime Camera": "فیس ٹائم کیمرہ",
  Speaker: "اسپیکر",
  "Auxiliary Microphone": "اضافی مائیک",
  "Volume Buttons": "والیوم بٹن",
  "Touch ID/Camera Control Buttons": "ٹچ آئی ڈی اور کیمرہ بٹن",
  "Inner Display": "اندرونی اسکرین",
  "Outer Display": "بیرونی اسکرین",
  "Inner Display Assembly": "اندرونی اسکرین کی اسمبلی",
  "Cover Layer": "حفاظتی تہہ",
  "Outer Front Camera": "بیرونی فرنٹ کیمرہ",
  "Input/Output Board": "ان پٹ اور آؤٹ پٹ بورڈ",
  "Heated Display Removal Fixture Operating Manual":
    "اسکرین اتارنے والے آلے کا مینوئل",
};
export function partTitle(t: string, l: number) {
  const main = t.split(/ \(| \d/)[0];
  return l && parts[main] ? parts[main] + t.slice(main.length) : t;
}
