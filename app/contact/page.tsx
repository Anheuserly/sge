import Link from "next/link";
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import SectionHeading from "@/components/SectionHeading";
import { company, appLinks, socialLinks } from "@/lib/content";

export const metadata = {
  title: "Contact Us | Shree Ganesh Enterprises (SGE) & AMC MEP",
  description:
    "Get in touch with Shree Ganesh Enterprises (SGE) for turnkey MEP engineering, Fire NOC compliance, and AMC maintenance contracts.",
};

export default function ContactPage() {
  return (
    <main className="container mx-auto px-4 py-12" style={{ maxWidth: "1150px" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <span
          style={{
            backgroundColor: "rgba(200, 24, 29, 0.08)",
            color: "var(--brand)",
            padding: "0.4rem 1.1rem",
            borderRadius: "30px",
            fontSize: "0.8rem",
            fontWeight: 800,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            display: "inline-block",
            marginBottom: "0.75rem",
          }}
        >
          24/7 Engineering Support &amp; Consultation
        </span>
        <h1
          style={{
            fontSize: "clamp(2rem, 3.5vw, 2.8rem)",
            fontWeight: 800,
            marginBottom: "0.75rem",
            fontFamily: "var(--font-heading)",
            color: "var(--navy)",
          }}
        >
          Get in Touch with SGE
        </h1>
        <p
          style={{
            color: "#64748b",
            fontSize: "1.05rem",
            maxWidth: "720px",
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          Request an on-site survey, Fire NOC renewal audit, or customized AMC proposal for HVAC, Electrical, and Fire Fighting infrastructure.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "3rem",
          alignItems: "start",
        }}
      >
        {/* Left Column: Direct Contact Details & App */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          <div
            style={{
              backgroundColor: "#f8fafc",
              padding: "2rem",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
            }}
          >
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: 800,
                color: "var(--navy)",
                marginBottom: "1.25rem",
              }}
            >
              Corporate Headquarters
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.92rem", color: "#475569" }}>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.2rem" }}>📍</span>
                <div>
                  <strong style={{ color: "var(--navy)" }}>Head Office:</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>{company.address}</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.2rem" }}>📞</span>
                <div>
                  <strong style={{ color: "var(--navy)" }}>Direct Helplines:</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>
                    <a href="tel:+919871936847" style={{ color: "var(--brand)", textDecoration: "none", fontWeight: 600 }}>
                      +91 98719 36847
                    </a>{" "}
                    /{" "}
                    <a href="tel:+919310286848" style={{ color: "var(--brand)", textDecoration: "none", fontWeight: 600 }}>
                      +91 93102 86848
                    </a>
                  </p>
                  <p style={{ margin: "0.15rem 0 0", fontSize: "0.85rem", color: "#64748b" }}>
                    Toll-Free Dispatch: 1800-AMC-MEP
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.2rem" }}>✉️</span>
                <div>
                  <strong style={{ color: "var(--navy)" }}>Official Email:</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>
                    <a href="mailto:support@amcmep.in" style={{ color: "var(--brand)", textDecoration: "none" }}>
                      support@amcmep.in
                    </a>{" "}
                    /{" "}
                    <a href="mailto:admin@amcmep.in" style={{ color: "var(--brand)", textDecoration: "none" }}>
                      admin@amcmep.in
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Departmental & Key Contacts Box */}
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "1.75rem",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            }}
          >
            <span
              style={{
                fontSize: "0.72rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: "var(--brand)",
                fontWeight: 800,
              }}
            >
              Direct Desks
            </span>
            <h4 style={{ fontSize: "1.1rem", margin: "0.4rem 0 1rem", color: "var(--navy)" }}>
              Departmental &amp; Team Inboxes
            </h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem", fontSize: "0.85rem" }}>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>Administration &amp; Electrical</span>
                <strong style={{ color: "var(--navy)" }}>Nishu Thakur</strong>
                <a href="mailto:nishu@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>nishu@amcmep.in</a>
              </div>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>Core Systems &amp; Operations</span>
                <strong style={{ color: "var(--navy)" }}>Shubham Kumar</strong>
                <a href="mailto:shubham@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>shubham@amcmep.in</a>
              </div>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>HVAC &amp; Architecture</span>
                <strong style={{ color: "var(--navy)" }}>Shashank Saini</strong>
                <a href="mailto:shashank@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>shashank@amcmep.in</a>
              </div>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>Technical Leadership</span>
                <strong style={{ color: "var(--navy)" }}>Anil Saini</strong>
                <a href="mailto:anil@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>anil@amcmep.in</a>
              </div>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>Electrical Engineering</span>
                <strong style={{ color: "var(--navy)" }}>Electrical Desk</strong>
                <a href="mailto:electrical@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>electrical@amcmep.in</a>
              </div>
              <div style={{ padding: "0.6rem 0.8rem", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                <span style={{ display: "block", color: "#64748b", fontSize: "0.72rem", fontWeight: 700 }}>Tenders &amp; Estimations</span>
                <strong style={{ color: "var(--navy)" }}>Tender Desk</strong>
                <a href="mailto:tenders@amcmep.in" style={{ display: "block", color: "var(--brand)", textDecoration: "none", marginTop: "2px", fontWeight: 600 }}>tenders@amcmep.in</a>
              </div>
            </div>
            <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Enterprise Webmail Login:</span>
              <a href="https://webmail.amcmep.in" target="_blank" rel="noreferrer" style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--navy)", textDecoration: "none" }}>webmail.amcmep.in ↗</a>
            </div>
          </div>

          {/* Official YouTube Channels Box */}
          <div
            style={{
              backgroundColor: "#09131f",
              color: "white",
              padding: "1.75rem",
              borderRadius: "16px",
            }}
          >
            <span
              style={{
                fontSize: "0.72rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: "#f87171",
                fontWeight: 800,
              }}
            >
              Masterclasses &amp; Guidance
            </span>
            <h4 style={{ fontSize: "1.1rem", margin: "0.4rem 0 1rem", color: "white" }}>
              Anil Saini Official Channels
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <a
                href={socialLinks.fireAcademyYoutube}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  padding: "0.65rem 1rem",
                  borderRadius: "8px",
                  color: "#fca5a5",
                  textDecoration: "none",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                }}
              >
                <span>🔥 Anil Saini Fire Academy</span>
                <span>↗</span>
              </a>
              <a
                href={socialLinks.businessCoachYoutube}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  padding: "0.65rem 1rem",
                  borderRadius: "8px",
                  color: "#fef08a",
                  textDecoration: "none",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                }}
              >
                <span>💼 Anil Saini Business Coach</span>
                <span>↗</span>
              </a>
            </div>
          </div>

          {/* AMC MEP 24x7 One App Download Box */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.75rem",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            <span style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--brand)", fontWeight: 800 }}>
              Mobile Companion
            </span>
            <h4 style={{ fontSize: "1.1rem", margin: "0.4rem 0 0.5rem", color: "var(--navy)" }}>
              {appLinks.name}
            </h4>
            <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0 0 1rem", lineHeight: 1.45 }}>
              Download our mobile application to submit tickets, track technicians, and review digital service reports.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
                <Image src="/badges/app-store.svg" alt="App Store" width={130} height={38} />
              </Link>
              <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
                <Image src="/badges/google-play.svg" alt="Google Play" width={130} height={38} />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Contact Form */}
        <div
          style={{
            backgroundColor: "white",
            padding: "2.25rem",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
          }}
        >
          <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--navy)", marginBottom: "0.5rem" }}>
            Send an Inquiry
          </h3>
          <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: "1.5rem" }}>
            Fill in your project requirements and our engineering team will get back to you within 2 business hours.
          </p>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
