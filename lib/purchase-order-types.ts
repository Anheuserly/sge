export interface POItem {
  id: string;
  title: string;
  description: string;
  qty: number;
  unit: string;
  rate: number;
}

export interface POTerm {
  label: string;
  value: string;
}

export interface PurchaseOrderDoc {
  slug: string;
  updatedAt: string;
  buyer: {
    name: string;
    tagline: string;
    gstin: string;
    email: string;
    phone: string;
    address: string;
  };
  vendor: {
    name: string;
    status: string;
    manufacturer: string;
    address: string;
    gstin: string;
    stateCode: string;
    phone: string;
    email: string;
    website: string;
  };
  meta: {
    poNo: string;
    poDate: string;
    reference: string;
    currency: string;
    orderHeading: string;
    orderSubheading: string;
    orderBadge: string;
  };
  delivery: {
    title: string;
    gstin: string;
    address: string;
  };
  items: POItem[];
  gstRatePercent: number;
  freightExtra: boolean;
  freightNote: string;
  specs: string[];
  terms: POTerm[];
  cashNote: string;
  notes: string[];
  amountWordsSuffix: string;
}

export function sanitizeSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || `po-${Date.now()}`;
}

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigitWords(n: number): string {
  if (n === 0) return "";
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function threeDigitWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const parts: string[] = [];
  if (h > 0) parts.push(`${ONES[h]} Hundred`);
  if (rem > 0) parts.push(twoDigitWords(rem));
  return parts.join(" ");
}

export function amountToIndianWords(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? Math.max(0, amount) : 0);
  if (rounded === 0) return "Rupees Zero Only";

  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const rest = rounded % 1000;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${twoDigitWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitWords(thousand)} Thousand`);
  if (rest > 0) parts.push(threeDigitWords(rest));

  return `Rupees ${parts.join(" ")} Only`;
}

export function calculatePOTotals(doc: PurchaseOrderDoc) {
  const basic = doc.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
    0
  );
  const gst = Math.round(basic * ((Number(doc.gstRatePercent) || 0) / 100) * 100) / 100;
  const grandTotal = basic + gst;
  return { basic, gst, grandTotal };
}

export const REGENCY_DEFAULT_PO: PurchaseOrderDoc = {
  slug: "shivam-regency-creations-po-001",
  updatedAt: "2026-11-24T13:05:00+05:30",
  buyer: {
    name: "SHREE GANESH ENTERPRISES",
    tagline: "Fire Protection • MEP • Technical Consultancy",
    gstin: "07ITNPS4205M1ZZ",
    email: "anil@ssengineers.in, anilkumarsaini0507@gmail.com, eshreeganesh115@gmail.com",
    phone: "9871936847 | 8527378555 | 8171486963",
    address:
      "H.No. 535 S/F, Left Side, Kh. No. 60, 128-21, Chattarpur Pahadi, Opp. DJB, New Delhi - 110074",
  },
  vendor: {
    name: "SHIVAM CONTROL PANELS",
    status: "CPRI TESTED & ISO 9001:2008 CERTIFIED COMPANY",
    manufacturer:
      "MCC Panel, PCC Panel, Fire Pump Panel, AMF Panel, LT Panel, Feeder Pillar, Meter Board, PLC Panel, Soft Starter, Electrical Jobwork & Automation System",
    address: "Plot No. 1A, Dabua Pali Road, N.I.T. Faridabad, Haryana - 121005",
    gstin: "06AXJPS4029B1ZM",
    stateCode: "Haryana / 06",
    phone: "8954803948 • +91 129 6575095 • 9212689929",
    email: "scpsaini41@gmail.com • scp_panel@rediffmail.com",
    website: "www.shivamcontrolpanels.indianmfrs.com",
  },
  meta: {
    poNo: "SGE/PO/26-27/001",
    poDate: "24.11.2026",
    reference: "Vendor BOM Dt. 14/11/2026",
    currency: "INR (₹)",
    orderHeading: "Fire Hydrant / Fire Pump Control Panel",
    orderSubheading: "MCC • PCC • FIRE PUMP • AMF • LT • PLC • AUTOMATION PANELS",
    orderBadge: "GST @ 18% & FREIGHT EXTRA",
  },
  delivery: {
    title: "Regency Creations Private Limited",
    gstin: "09AAACR4348D1ZI",
    address: "C-69, Sector 58, Noida - 201307",
  },
  items: [
    {
      id: "item-1",
      title: "Fire Hydrant Panel (50 HP Main + 20 HP Jockey + 12V DG)",
      description:
        "Cubicle type, floor-mounted Fire Hydrant Panel (1100 × 1125 × 200 mm) for 50 HP S/D Main Pump, 20 HP S/D Jockey Pump & 12V Diesel Pump with 160A TP MCCB Incomer, as per vendor BOM dated 14/11/2026.",
      qty: 1,
      unit: "LOT",
      rate: 84000,
    },
  ],
  gstRatePercent: 18,
  freightExtra: true,
  freightNote: "Freight Extra as Actual",
  specs: [
    "Incomer: 160A TP MCCB ROH (L/K), Voltmeter (Multispan), 3× R/Y/B 220V AC LED (Stronger).",
    "50 HP S/D Starter (1 No.): 125A TP MCCB (L/K), 50A×2 & 40A×1 TP Cont., OLR 37–50A, 6A SP MCB (Schneider), S/D Timer & 200/5A Meter (Multispan), 200/5A CT (AE), A/M Switch (Salzer), PB (Teknik), TB (Connectwell).",
    "20 HP S/D Jockey (1 No.): 63A TP MCB, 25A×3 TP Cont., OLR 12–18A, 6A SP MCB (Schneider), 0–60/5A Meter (Multispan), 60/5A CT (AE), A/M Switch (Salzer), PB (Teknik), TB (Connectwell).",
    "12V Diesel Pump: Start Timer, Auto Charger & 12V Buzzer (KGN), 3× 8-Pin Relay & A/M (Salzer), 3× 6A SP MCB (Schneider), Voltmeter (Multispan), 4× PB (Teknik), 2.5mm TB×11 (Connectwell).",
    "Enclosure: Cubicle floor-mounted, 16 SWG CRCA frame & doors, P.O. Red powder coated, neoprene gasket, top/bottom cable entry.",
    "Busbar & Wiring: 160A Hindalco Al Busbar (R-Y-B, 50% N) with heat-shrink sleeve; 0.75 sq.mm control & 4–25 sq.mm power copper wiring. Size: 1100 × 1125 × 200 mm.",
  ],
  terms: [
    { label: "Advance", value: "10%" },
    { label: "After Supply", value: "80%" },
    { label: "After Energised", value: "10%" },
    { label: "GST", value: "18% Extra" },
    { label: "Freight", value: "Extra" },
  ],
  cashNote: "May be cash payment, as mutually agreed.",
  notes: [
    "This Purchase Order is issued against the vendor's submitted BOM dated 14/11/2026 & technical specifications.",
    "All materials shall be supplied as per approved makes (L/K, Schneider, Multispan, Salzer, Connectwell, KGN, AE, Teknik, Stronger).",
    "Any deviation in make, specification, quantity or scope shall require prior approval from Shree Ganesh Enterprises.",
    "GST @ 18% and Freight shall be charged extra as applicable.",
  ],
  amountWordsSuffix: "(Freight Extra as Actual)",
};

export const SAHARANPUR_DEFAULT_PO: PurchaseOrderDoc = {
  ...REGENCY_DEFAULT_PO,
  slug: "shivam-saharanpur-po-001",
  updatedAt: "2026-09-11T16:22:00+05:30",
  meta: {
    poNo: "SGE/PO/26-27/001",
    poDate: "11.09.2026",
    reference: "Vendor BOM / Offer",
    currency: "INR (₹)",
    orderHeading: "Fire Pump Control Panels",
    orderSubheading: "MCC • PCC • FIRE PUMP • AMF • LT • PLC • AUTOMATION PANELS",
    orderBadge: "GST @ 18% EXTRA",
  },
  delivery: {
    title: "SITE DELIVERY LOCATION",
    gstin: "",
    address:
      "Part of M.P.L. No- 3/5906, Khasra No- 119/2, Dara Khanalampura, Dar Abadi Manjulike Garden, Teh. & Distt. Saharanpur",
  },
  items: [
    {
      id: "item-1",
      title: "Fire Pump Control Panel for 30 HP Main + 12.5 HP Jockey + 12V DG",
      description:
        "Panel supply for 30 HP Main, 12.5 HP Jockey and 12V DG, as per agreed panel requirement and vendor specifications.",
      qty: 1,
      unit: "LOT",
      rate: 82000,
    },
    {
      id: "item-2",
      title: "7.5 HP Fire Pump Control Panel",
      description:
        "Panel to be supplied in accordance with the vendor's submitted panel requirements and approved specifications.",
      qty: 1,
      unit: "NO.",
      rate: 9000,
    },
  ],
  freightExtra: false,
  freightNote: "",
  specs: [
    "Cubicle type, floor mounted panel.",
    "Frame fabricated with 16 SWG CRCA steel sheet; doors with 16 SWG CRCA steel sheet.",
    "Powder coated finish, P.O. Red.",
    "Doors and covers with neoprene type rubber gasket.",
    "Suitable for cable entry from top and bottom side.",
    "Aluminium 160A busbar, HINDALCO, R-Y-B; 50% N.",
    "Busbar insulated with colour-coded heat-shrinkable sleeve.",
    "Control wiring: 0.75 sq. mm PVC insulated copper flexible wire.",
    "Power wiring: 4, 6, 10, 16, 25 sq. mm as per current rating.",
    "Panel size: 1575 × 1125 × 350 mm.",
  ],
  terms: [
    { label: "Advance", value: "10%" },
    { label: "After Supply", value: "80%" },
    { label: "After Energised", value: "10%" },
    { label: "GST", value: "18% Extra" },
  ],
  notes: [
    "This Purchase Order is issued against the vendor's submitted material / technical requirements.",
    "All materials shall be supplied as per approved specifications, quantities and agreed commercial terms.",
    "Any deviation in make, specification, quantity or scope shall require prior approval from Shree Ganesh Enterprises.",
    "GST shall be charged extra at the applicable rate. Current PO calculation is based on 18% GST.",
  ],
  amountWordsSuffix: "",
};

export const DEFAULT_POS: PurchaseOrderDoc[] = [
  REGENCY_DEFAULT_PO,
];
