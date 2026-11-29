import type { Metadata } from "next";
import SgeBoardClient from "./SgeBoardClient";

export const metadata: Metadata = {
  alternates: { canonical: "/sgeboard" },
  title: "SGE Board — Fullscreen Interactive Whiteboard & Green Chalkboard",
  description:
    "Fullscreen interactive whiteboard and green chalkboard for engineering explanations, coaching, diagrams, and live teaching with pencil sizing, shapes, text, undo/redo, grids, and PNG export.",
};

export default function SgeBoardPage() {
  return <SgeBoardClient />;
}
