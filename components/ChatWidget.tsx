"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { socialLinks } from "@/lib/content";

interface Message {
  sender: "bot" | "user";
  text: string;
  links?: { label: string; url: string; external?: boolean }[];
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hello! I am the SGE Smart Assistant. How can I help you today? You can ask about our MEP engineering services, Anil Saini's YouTube channels, AMC plans, or project consultations.",
      links: [
        { label: "Anil Saini Channels", url: "/academy" },
        { label: "MEP Services", url: "/services" },
        { label: "Pricing Plans", url: "/pricing" },
      ],
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg: Message = { sender: "user", text: query };
    const lower = query.toLowerCase();

    let botResponse: Message = {
      sender: "bot",
      text: "Thanks for reaching out! Saini Global Engineering (SGE) provides turnkey MEP engineering, AMC, and Fire Safety solutions across India. For custom projects or emergency inquiries, please email support@amcmep.in or explore our sections below.",
      links: [
        { label: "Explore Services", url: "/services" },
        { label: "Pricing Plans", url: "/pricing" },
        { label: "Contact Us", url: "/team" },
      ],
    };

    if (
      lower.includes("anil") ||
      lower.includes("saini") ||
      lower.includes("channel") ||
      lower.includes("youtube") ||
      lower.includes("coach") ||
      lower.includes("academy")
    ) {
      botResponse = {
        sender: "bot",
        text: "Anil Saini is the Founder of Saini Global Engineering with 30+ years of MEP & Fire Safety experience. He runs two dedicated official YouTube channels:\n\n1. 🔥 Anil Saini Fire Academy: Field tutorials on fire hydrant systems, sprinklers, NBC fire codes, pump rooms, and NOC compliance.\n2. 💼 Anil Saini Business Coach: Business growth, bidding strategy, client acquisition, and operational scale for engineering contractors and technical entrepreneurs.",
        links: [
          {
            label: "🔥 Watch Fire Academy",
            url: socialLinks.fireAcademyYoutube,
            external: true,
          },
          {
            label: "💼 Watch Business Coach",
            url: socialLinks.businessCoachYoutube,
            external: true,
          },
          { label: "Learn More at Academy", url: "/academy" },
        ],
      };
    } else if (
      lower.includes("price") ||
      lower.includes("pricing") ||
      lower.includes("tier") ||
      lower.includes("silver") ||
      lower.includes("gold") ||
      lower.includes("platinum") ||
      lower.includes("plan")
    ) {
      botResponse = {
        sender: "bot",
        text: "SGE provides transparent workspace plans for MEP contractors and businesses:\n\n• Silver (₹2,100/mo or ₹22,680/yr - STARTUP MEP): 6 team seats, verified local leads, GST billing, and digital PPM logs.\n• Gold (₹3,999/mo or ₹43,189/yr - MOST POPULAR): 11 team seats, unlimited leads, telemetry health checks, and priority placement.\n• Platinum (₹4,999/mo or ₹53,989/yr - ENTERPRISE): 16 team seats, multi-site registry, custom branding, and dedicated account manager.\n• Enterprise Unlimited (₹9,999/mo or ₹99,999/yr - UNLIMITED SCALE): Unlimited staff seats, DataHub API sync, and VIP 24x7 support.",
        links: [
          { label: "View Pricing Details", url: "/pricing" },
          { label: "Explore Platform", url: "/activity" },
        ],
      };
    } else if (
      lower.includes("service") ||
      lower.includes("fire") ||
      lower.includes("hvac") ||
      lower.includes("electric") ||
      lower.includes("plumb") ||
      lower.includes("amc")
    ) {
      botResponse = {
        sender: "bot",
        text: "SGE delivers comprehensive turnkey MEP solutions:\n• Fire Fighting & Suppression (Hydrants, Sprinklers, Gas Flooding)\n• HVAC Systems (Chillers, VRV/VRF, Ducting)\n• Electrical Infrastructure (Substations, LT/HT Panels, Transformers)\n• Industrial Plumbing & STP\n• 24/7 Facility AMC & NOC Audits",
        links: [
          { label: "All MEP Services", url: "/services" },
          { label: "Company & Projects", url: "/about#projects" },
        ],
      };
    } else if (
      lower.includes("offline") ||
      lower.includes("qr") ||
      lower.includes("app") ||
      lower.includes("mobile")
    ) {
      botResponse = {
        sender: "bot",
        text: "Our field engineering system includes:\n• Offline Mode: Technicians capture site photos & log maintenance offline; data auto-syncs when cellular signal returns.\n• QR Asset Tagging: Scan physical QR stickers on chillers and pump panels to instantly load service history and run diagnostics.",
        links: [
          { label: "Explore Platform", url: "/activity" },
          { label: "Vendor Portal", url: "/listings" },
        ],
      };
    }

    setMessages((prev) => [...prev, userMsg, botResponse]);
    setInput("");
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "2rem",
          right: "2rem",
          width: "60px",
          height: "60px",
          borderRadius: "30px",
          backgroundColor: "var(--brand)",
          color: "white",
          border: "none",
          boxShadow: "var(--shadow)",
          cursor: "pointer",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        aria-label="Toggle Assistant Chat"
      >
        {isOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        )}
      </button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "6rem",
            right: "2rem",
            width: "380px",
            maxWidth: "calc(100vw - 2.5rem)",
            height: "560px",
            maxHeight: "calc(100vh - 8rem)",
            backgroundColor: "white",
            borderRadius: "16px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
            zIndex: 9998,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            border: "1px solid var(--line)",
          }}
        >
          <div style={{ backgroundColor: "var(--brand)", padding: "1rem 1.25rem", color: "white" }}>
            <h3 style={{ margin: 0, fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"></path>
                <path d="M8.5 8.5v.01"></path>
                <path d="M16 15.5v.01"></path>
                <path d="M12 12v.01"></path>
                <path d="M11 17v.01"></path>
                <path d="M7 14v.01"></path>
              </svg>
              SGE Smart Assistant
            </h3>
            <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.8rem", opacity: 0.9 }}>
              Direct answers on MEP engineering, Anil Saini&apos;s channels &amp; AMC plans
            </p>
          </div>

          <div
            style={{
              flex: 1,
              backgroundColor: "#f9fafb",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
              overflowY: "auto",
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                  background: msg.sender === "user" ? "var(--brand)" : "white",
                  color: msg.sender === "user" ? "white" : "#1f2937",
                  padding: "0.75rem 0.95rem",
                  borderRadius: "12px",
                  border: msg.sender === "user" ? "none" : "1px solid #e5e7eb",
                  fontSize: "0.86rem",
                  lineHeight: "1.45",
                  maxWidth: "88%",
                  whiteSpace: "pre-line",
                  boxShadow: msg.sender === "user" ? "none" : "0 1px 3px rgba(0,0,0,0.04)",
                }}
              >
                {msg.text}
                {msg.links && msg.links.length > 0 && (
                  <div style={{ marginTop: "0.6rem", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {msg.links.map((link, lIdx) =>
                      link.external ? (
                        <a
                          key={lIdx}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.6rem",
                            borderRadius: "6px",
                            backgroundColor: msg.sender === "user" ? "rgba(255,255,255,0.2)" : "#f3f4f6",
                            color: msg.sender === "user" ? "white" : "var(--brand)",
                            textDecoration: "none",
                            fontWeight: 600,
                            border: msg.sender === "user" ? "1px solid rgba(255,255,255,0.3)" : "1px solid #e5e7eb",
                          }}
                        >
                          {link.label} ↗
                        </a>
                      ) : (
                        <Link
                          key={lIdx}
                          href={link.url}
                          onClick={() => setIsOpen(false)}
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.6rem",
                            borderRadius: "6px",
                            backgroundColor: msg.sender === "user" ? "rgba(255,255,255,0.2)" : "#f3f4f6",
                            color: msg.sender === "user" ? "white" : "var(--brand)",
                            textDecoration: "none",
                            fontWeight: 600,
                            border: msg.sender === "user" ? "1px solid rgba(255,255,255,0.3)" : "1px solid #e5e7eb",
                          }}
                        >
                          {link.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions pills */}
          <div
            style={{
              padding: "0.5rem 0.85rem",
              backgroundColor: "#ffffff",
              borderTop: "1px solid #f3f4f6",
              display: "flex",
              gap: "0.4rem",
              overflowX: "auto",
              whiteSpace: "nowrap",
            }}
          >
            {[
              "Anil Saini Channels",
              "MEP Services",
              "Pricing Tiers",
              "QR Asset Tagging",
            ].map((suggestion, sIdx) => (
              <button
                key={sIdx}
                type="button"
                onClick={() => handleSend(suggestion)}
                style={{
                  fontSize: "0.72rem",
                  padding: "0.2rem 0.55rem",
                  borderRadius: "12px",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#f9fafb",
                  color: "#4b5563",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: "0.75rem 1rem",
              borderTop: "1px solid #eee",
              backgroundColor: "white",
              display: "flex",
              gap: "0.5rem",
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Ask about Anil Saini, MEP, or plans..."
              style={{
                flex: 1,
                padding: "0.65rem 0.85rem",
                borderRadius: "8px",
                border: "1px solid #ddd",
                fontSize: "0.85rem",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--brand)")}
              onBlur={(e) => (e.target.style.borderColor = "#ddd")}
            />
            <button
              onClick={() => handleSend()}
              style={{
                backgroundColor: "var(--brand)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "0 1rem",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.85rem",
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
