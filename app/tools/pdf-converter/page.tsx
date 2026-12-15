import type { Metadata } from "next";
import PdfConverterStudio from "@/components/PdfConverterStudio";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/pdf-converter" },
  title: "Universal Convert-to-PDF Studio (Excel, JPG, PNG, Text, PDF Merge) | SGE Tools",
  description:
    "Convert Excel (.xlsx, .xls, .csv), images (JPG, PNG, WebP), text/Markdown/JSON, and merge multiple PDFs into one clean PDF document directly in your browser.",
};

export default function PdfConverterPage() {
  return (
    <main>
      <PdfConverterStudio />
    </main>
  );
}
