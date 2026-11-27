import Link from "next/link";
import { company } from "@/lib/content";

export const metadata = {
  alternates: { canonical: "/accessibility" },
  title: "Accessibility Statement | Shree Ganesh Enterprises (SGE)",
  description:
    "Accessibility statement and conformance details for sge.org.in in accordance with WCAG 2.1 Level AA and GIGW 3.0 guidelines.",
};

export default function AccessibilityPage() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-12" style={{ maxWidth: "880px" }}>
      <div style={{ marginBottom: "2.5rem" }}>
        <span
          style={{
            backgroundColor: "rgba(22, 163, 74, 0.08)",
            color: "#16a34a",
            padding: "0.35rem 0.9rem",
            borderRadius: "20px",
            fontSize: "0.8rem",
            fontWeight: 800,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            display: "inline-block",
            marginBottom: "0.75rem",
          }}
        >
          WCAG 2.1 AA &amp; GIGW 3.0 Conformance
        </span>
        <h1
          style={{
            fontSize: "clamp(2rem, 3.5vw, 2.7rem)",
            fontWeight: 800,
            marginBottom: "1rem",
            fontFamily: "var(--font-heading)",
            color: "var(--navy)",
          }}
        >
          Accessibility Statement
        </h1>
        <p style={{ color: "#64748b", fontSize: "1.05rem", lineHeight: 1.6 }}>
          Shree Ganesh Enterprises (SGE) is committed to ensuring digital accessibility for all visitors, including individuals with disabilities, enterprise facility auditors, and government procurement officers.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", color: "#334155", lineHeight: 1.7 }}>
        <section style={{ backgroundColor: "#ffffff", padding: "1.75rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.3rem", color: "var(--navy)", marginTop: 0, marginBottom: "0.75rem" }}>
            1. Conformance Status
          </h2>
          <p style={{ margin: 0 }}>
            The Web Content Accessibility Guidelines (WCAG) defines requirements for designers and developers to improve accessibility for people with disabilities. It defines three levels of accessibility: Level A, Level AA, and Level AAA. <strong>sge.org.in</strong> is actively designed and maintained to conform with <strong>WCAG 2.1 Level AA</strong> and the <strong>Guidelines for Indian Government Websites (GIGW 3.0)</strong>.
          </p>
        </section>

        <section style={{ backgroundColor: "#ffffff", padding: "1.75rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.3rem", color: "var(--navy)", marginTop: 0, marginBottom: "0.75rem" }}>
            2. Accessibility Features Implemented
          </h2>
          <ul style={{ paddingLeft: "1.25rem", margin: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <li><strong>Skip to Content Link:</strong> A keyboard-accessible skip link is the first focusable element on every page.</li>
            <li><strong>Semantic HTML5 Structure:</strong> Document structure uses proper landmark elements (<code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>&lt;header&gt;</code>, <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>&lt;main&gt;</code>, <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>&lt;nav&gt;</code>, <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>&lt;footer&gt;</code>) and hierarchical heading levels (single H1 per page).</li>
            <li><strong>Color Contrast:</strong> Text and essential interactive components maintain a minimum contrast ratio of 4.5:1 against their backgrounds (3:1 for large text).</li>
            <li><strong>Keyboard Navigation:</strong> All interactive elements, including buttons, forms, and dialogs, are operable using only a keyboard with visible focus indicators.</li>
            <li><strong>Form Labels &amp; ARIA:</strong> All input fields and textareas include programmatic labels, explicit placeholders, and clear error notifications.</li>
            <li><strong>Alternative Text:</strong> Descriptive alt attributes are provided for technical diagrams, equipment photos, and logos.</li>
          </ul>
        </section>

        <section style={{ backgroundColor: "#ffffff", padding: "1.75rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.3rem", color: "var(--navy)", marginTop: 0, marginBottom: "0.75rem" }}>
            3. Technical Specifications
          </h2>
          <p style={{ margin: 0 }}>
            Accessibility of sge.org.in relies on the following technologies to work with user web browsers and assistive technologies or plugins installed on computers:
          </p>
          <ul style={{ paddingLeft: "1.25rem", marginTop: "0.5rem", marginBottom: 0 }}>
            <li>HTML5 / WAI-ARIA</li>
            <li>CSS3</li>
            <li>JavaScript (Next.js / React)</li>
          </ul>
        </section>

        <section style={{ backgroundColor: "#f8fafc", padding: "1.75rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.3rem", color: "var(--navy)", marginTop: 0, marginBottom: "0.75rem" }}>
            4. Feedback &amp; Contact Information
          </h2>
          <p style={{ margin: "0 0 1rem" }}>
            We welcome feedback on the accessibility of sge.org.in. If you encounter accessibility barriers or require information in an alternative format, please let us know:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.95rem" }}>
            <p style={{ margin: 0 }}><strong>Email:</strong> <a href="mailto:support@amcmep.in" style={{ color: "var(--brand)" }}>support@amcmep.in</a></p>
            <p style={{ margin: 0 }}><strong>Phone:</strong> +91 98719 36847 / 1800-AMC-MEP</p>
            <p style={{ margin: 0 }}><strong>Postal Address:</strong> {company.address}</p>
          </div>
          <p style={{ margin: "1rem 0 0", fontSize: "0.85rem", color: "#64748b" }}>
            Last Reviewed &amp; Updated: October 2026
          </p>
        </section>
      </div>
    </main>
  );
}
