import { amountToIndianWords, formatINR } from "@/lib/purchase-order-types";

export { amountToIndianWords, formatINR };

export type PaymentStatus = "unpaid" | "partial" | "paid";
export type PaymentMode = "NEFT/RTGS" | "UPI" | "IMPS" | "Cheque" | "Cash" | "Other";

export interface PaymentRecord {
  status: PaymentStatus;
  paidAmount: number;
  paymentDate: string;
  paymentMode: PaymentMode;
  utrRef: string;
  screenshotUrl: string;
  screenshotName: string;
  remarks: string;
}

export interface PurchaseBill {
  id: string;
  vendorName: string;
  vendorGstin: string;
  billNo: string;
  billDate: string;
  dueDate: string;
  projectSite: string;
  category: string;
  taxableAmount: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
  billFileUrl: string;
  billFileName: string;
  notes: string;
  payment: PaymentRecord;
  createdAt: string;
  updatedAt: string;
}

export interface TaxInvoiceItem {
  id: string;
  description: string;
  hsnSac: string;
  qty: number;
  unit: string;
  rate: number;
  gstPercent: number;
}

export interface TaxInvoice {
  id: string;
  invoiceNo: string; // e.g. SGE/26-27/008
  invoiceDate: string;
  poRefNo: string;
  poRefDate: string;
  placeOfSupply: string;
  seller: {
    name: string;
    gstin: string;
    stateCode: string;
    address: string;
    email: string;
    phone: string;
    bankName: string;
    accountNo: string;
    ifsc: string;
    branch: string;
  };
  buyer: {
    name: string;
    gstin: string;
    stateCode: string;
    address: string;
  };
  shipTo: {
    name: string;
    address: string;
  };
  items: TaxInvoiceItem[];
  notes: string;
  payment: PaymentRecord;
  createdAt: string;
  updatedAt: string;
}

export interface BillsDatabase {
  purchaseBills: PurchaseBill[];
  taxInvoices: TaxInvoice[];
}

export function getNextTaxInvoiceNo(invoices: TaxInvoice[]): string {
  const prefix = "SGE/26-27/";
  let maxNum = 7; // So first generated invoice starts at SGE/26-27/008
  for (const inv of invoices) {
    const match = inv.invoiceNo?.match(/SGE\/26-27\/(\d+)/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
}

export function computeTaxInvoiceTotals(inv: TaxInvoice) {
  const sellerState = (inv.seller.stateCode || "07").trim();
  const buyerState = (inv.buyer.stateCode || "").trim();
  const isIntraState = !buyerState || sellerState === buyerState;

  let taxableTotal = 0;
  let totalGst = 0;

  for (const item of inv.items) {
    const lineTaxable = (Number(item.qty) || 0) * (Number(item.rate) || 0);
    const lineGst = lineTaxable * ((Number(item.gstPercent) || 0) / 100);
    taxableTotal += lineTaxable;
    totalGst += lineGst;
  }

  taxableTotal = Math.round(taxableTotal * 100) / 100;
  totalGst = Math.round(totalGst * 100) / 100;
  const cgst = isIntraState ? Math.round((totalGst / 2) * 100) / 100 : 0;
  const sgst = isIntraState ? Math.round((totalGst - cgst) * 100) / 100 : 0;
  const igst = isIntraState ? 0 : totalGst;
  const grandTotal = Math.round((taxableTotal + totalGst) * 100) / 100;

  return {
    isIntraState,
    taxableTotal,
    cgst,
    sgst,
    igst,
    totalGst,
    grandTotal,
  };
}

export const EMPTY_PAYMENT: PaymentRecord = {
  status: "unpaid",
  paidAmount: 0,
  paymentDate: "",
  paymentMode: "NEFT/RTGS",
  utrRef: "",
  screenshotUrl: "",
  screenshotName: "",
  remarks: "",
};

export const DEFAULT_SELLER = {
  name: "SHREE GANESH ENTERPRISES",
  gstin: "07ITNPS4205M1ZZ",
  stateCode: "07",
  address:
    "H.No. 535 S/F, Left Side, Kh. No. 60, 128-21, Chattarpur Pahadi, Opp. DJB, New Delhi - 110074",
  email: "anil@ssengineers.in, eshreeganesh115@gmail.com",
  phone: "9871936847 | 8527378555",
  bankName: "HDFC Bank / SBI (Update Bank Details)",
  accountNo: "",
  ifsc: "",
  branch: "New Delhi",
};

export const INITIAL_BILLS_DB: BillsDatabase = {
  purchaseBills: [
    {
      id: "pb-shivam-001",
      vendorName: "SHIVAM CONTROL PANELS",
      vendorGstin: "06AXJPS4029B1ZM",
      billNo: "SCP/26-27/PO-001",
      billDate: "2026-11-24",
      dueDate: "2026-12-09",
      projectSite: "Regency Creations Pvt Ltd, Noida",
      category: "Control Panel",
      taxableAmount: 84000,
      gstPercent: 18,
      gstAmount: 15120,
      totalAmount: 99120,
      billFileUrl: "",
      billFileName: "",
      notes: "50 HP Main + 20 HP Jockey + 12V DG Fire Hydrant Panel (Freight Extra)",
      payment: { ...EMPTY_PAYMENT },
      createdAt: "2026-11-24T13:05:00+05:30",
      updatedAt: "2026-11-24T13:05:00+05:30",
    },
  ],
  taxInvoices: [
    {
      id: "inv-sge-008",
      invoiceNo: "SGE/26-27/008",
      invoiceDate: "2026-11-25",
      poRefNo: "SGE/PO/26-27/001",
      poRefDate: "2026-11-24",
      placeOfSupply: "Uttar Pradesh (09)",
      seller: { ...DEFAULT_SELLER },
      buyer: {
        name: "Regency Creations Private Limited",
        gstin: "09AAACR4348D1ZI",
        stateCode: "09",
        address: "C-69, Sector 58, Noida - 201307",
      },
      shipTo: {
        name: "Regency Creations Private Limited",
        address: "C-69, Sector 58, Noida - 201307",
      },
      items: [
        {
          id: "inv-item-1",
          description:
            "Supply, Installation, Testing & Commissioning of Fire Hydrant Control Panel (50 HP Main + 20 HP Jockey + 12V DG)",
          hsnSac: "85371000",
          qty: 1,
          unit: "LOT",
          rate: 84000,
          gstPercent: 18,
        },
      ],
      notes:
        "1. Subject to Delhi Jurisdiction.\n2. Interest @ 18% p.a. will be charged if payment is not made within due date.",
      payment: { ...EMPTY_PAYMENT },
      createdAt: "2026-11-25T17:45:00+05:30",
      updatedAt: "2026-11-25T17:45:00+05:30",
    },
  ],
};
