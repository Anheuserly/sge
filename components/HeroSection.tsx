"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";

interface HeroSlide {
  id: string;
  image: string;
  tag: string;
  title: string;
  subtitle: string;
  primaryCta: { label: string; href: string; external?: boolean };
  secondaryCta?: { label: string; href: string; external?: boolean };
}

const slides: HeroSlide[] = [
  {
    id: "amc-app",
    image: "/banners/slide-amc-mep-app.jpg",
    tag: "AMC MEP 24x7 One App",
    title: "Service Work, Organised.",
    subtitle: "QR asset tagging, instant service requests, and 24/7 digital AMC management in one platform.",
    primaryCta: {
      label: "Launch AMC MEP App ↗",
      href: "https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=hero_slider",
      external: true,
    },
    secondaryCta: {
      label: "Platform Overview",
      href: "/about-platform",
    },
  },
  {
    id: "turnkey-mep",
    image: "/banners/slide-sge-turnkey-mep.jpg",
    tag: "Shree Ganesh Enterprises • Est. 1997",
    title: "Turnkey Fire, MEP & Electrical.",
    subtitle: "Design, supply, installation, testing, and commissioning for India's critical infrastructure.",
    primaryCta: {
      label: "Explore Services",
      href: "/services",
    },
    secondaryCta: {
      label: "Completed Projects",
      href: "/about#projects",
    },
  },
  {
    id: "fire-substation",
    image: "/banners/slide-fire-substation.jpg",
    tag: "Data Centers & Commercial Towers",
    title: "Engineered for Zero Downtime.",
    subtitle: "Trusted by Adani Connex, Voltas, DLF, L & T , DMRC, Mahagun, Sabdajang Hospital and premier healthcare & government institutions.",
    primaryCta: {
      label: "View Credentials & Projects",
      href: "/about",
    },
    secondaryCta: {
      label: "AMC Plans",
      href: "/pricing",
    },
  },
];

const visualAdCards = [
  {
    image: "/banners/slide-sge-turnkey-mep.jpg",
    badge: "Turnkey Execution",
    title: "Fire Fighting & Pump Rooms",
    href: "/services",
  },
  {
    image: "/banners/slide-fire-substation.jpg",
    badge: "Power & Cooling",
    title: "11kV Substations & Chillers",
    href: "/services",
  },
  {
    image: "/banners/slide-amc-mep-app.jpg",
    badge: "Digital Companion",
    title: "AMC MEP 24x7 Mobile App",
    href: "https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=ad_card",
    external: true,
  },
];

export default function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const activeSlide = slides[currentIndex];

  return (
    <section
      style={{
        backgroundColor: "var(--bg)",
        padding: "1.25rem 0 2.5rem",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div className="container">
        {/* Main Full-Image Widescreen Advertising Carousel */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          style={{
            position: "relative",
            width: "100%",
            height: "clamp(380px, 54vw, 580px)",
            borderRadius: "20px",
            overflow: "hidden",
            backgroundColor: "var(--navy)",
            boxShadow: "var(--shadow)",
          }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              aria-hidden={idx !== currentIndex}
              style={{
                position: "absolute",
                inset: 0,
                opacity: idx === currentIndex ? 1 : 0,
                transition: "opacity 0.7s ease-in-out",
                pointerEvents: idx === currentIndex ? "auto" : "none",
              }}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={idx === 0}
                sizes="(max-width: 1280px) 100vw, 1220px"
                style={{
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />
              {/* Clean Navy Gradient Overlay for Legibility */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, rgba(11, 19, 43, 0.88) 0%, rgba(11, 19, 43, 0.52) 48%, rgba(11, 19, 43, 0.1) 100%), linear-gradient(180deg, transparent 50%, rgba(11, 19, 43, 0.75) 100%)",
                }}
              />
            </div>
          ))}

          {/* Minimal, High-Impact Caption Overlay */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: "clamp(1.75rem, 4.5vw, 3.5rem)",
              maxWidth: "680px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "fit-content",
                backgroundColor: "var(--brand)",
                color: "#ffffff",
                fontSize: "0.74rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "0.35rem 0.85rem",
                borderRadius: "6px",
                marginBottom: "0.85rem",
              }}
            >
              {activeSlide.tag}
            </span>

            <h1
              style={{
                color: "#ffffff",
                fontSize: "clamp(2rem, 4vw, 3.25rem)",
                fontWeight: 800,
                lineHeight: 1.08,
                margin: "0 0 0.75rem",
                letterSpacing: "-0.03em",
              }}
            >
              {activeSlide.title}
            </h1>

            <p
              style={{
                color: "rgba(255, 255, 255, 0.88)",
                fontSize: "clamp(0.95rem, 1.4vw, 1.12rem)",
                lineHeight: 1.5,
                margin: "0 0 1.5rem",
                maxWidth: "540px",
              }}
            >
              {activeSlide.subtitle}
            </p>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {activeSlide.primaryCta.external ? (
                <a
                  href={activeSlide.primaryCta.href}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    backgroundColor: "var(--brand)",
                    color: "#ffffff",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "8px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  {activeSlide.primaryCta.label}
                </a>
              ) : (
                <Link
                  href={activeSlide.primaryCta.href}
                  style={{
                    backgroundColor: "var(--brand)",
                    color: "#ffffff",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "8px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  {activeSlide.primaryCta.label}
                </Link>
              )}

              {activeSlide.secondaryCta && (
                <Link
                  href={activeSlide.secondaryCta.href}
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.14)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    color: "#ffffff",
                    padding: "0.75rem 1.4rem",
                    borderRadius: "8px",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    textDecoration: "none",
                  }}
                >
                  {activeSlide.secondaryCta.label}
                </Link>
              )}

              <Link
                href="/map"
                style={{
                  backgroundColor: "rgba(15, 23, 42, 0.72)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(56, 189, 248, 0.55)",
                  color: "#e0f2fe",
                  padding: "0.75rem 1.4rem",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                }}
              >
                Visualize 3D Ecosystem ↗
              </Link>
            </div>
          </div>

          {/* Slider Navigation Controls (Bottom Right) */}
          <div
            style={{
              position: "absolute",
              bottom: "clamp(1.5rem, 3.5vw, 2.75rem)",
              right: "clamp(1.5rem, 3.5vw, 2.75rem)",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
            }}
          >
            {/* Slide Dots */}
            <div style={{ display: "flex", gap: "0.4rem", marginRight: "0.5rem" }}>
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setCurrentIndex(idx)}
                  style={{
                    width: idx === currentIndex ? "26px" : "8px",
                    height: "8px",
                    borderRadius: "4px",
                    border: "none",
                    backgroundColor:
                      idx === currentIndex
                        ? "var(--brand)"
                        : "rgba(255, 255, 255, 0.45)",
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                    padding: 0,
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "8px",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                backgroundColor: "rgba(11, 19, 43, 0.65)",
                color: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1rem",
              }}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "8px",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                backgroundColor: "rgba(11, 19, 43, 0.65)",
                color: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1rem",
              }}
            >
              ›
            </button>
          </div>
        </div>

        {/* Visual Image Banner Row (Pure Image Cards — No CSS-Coded Text Boxes) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
            marginTop: "1.25rem",
          }}
        >
          {visualAdCards.map((card) => {
            const CardWrapper = card.external ? "a" : Link;
            const wrapperProps = card.external
              ? { href: card.href, target: "_blank", rel: "noreferrer" }
              : { href: card.href };

            return (
              <CardWrapper
                key={card.title}
                {...(wrapperProps as any)}
                style={{
                  position: "relative",
                  height: "190px",
                  borderRadius: "14px",
                  overflow: "hidden",
                  display: "block",
                  backgroundColor: "var(--navy)",
                  border: "1px solid var(--line)",
                  textDecoration: "none",
                }}
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  style={{
                    objectFit: "cover",
                    transition: "transform 0.35s ease",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(11, 19, 43, 0.08) 0%, rgba(11, 19, 43, 0.86) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    padding: "1.25rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: "#ffffff",
                      backgroundColor: "var(--brand)",
                      width: "fit-content",
                      padding: "0.2rem 0.55rem",
                      borderRadius: "4px",
                      marginBottom: "0.35rem",
                    }}
                  >
                    {card.badge}
                  </span>
                  <strong
                    style={{
                      color: "#ffffff",
                      fontSize: "1.08rem",
                      fontFamily: "var(--font-heading)",
                      fontWeight: 700,
                    }}
                  >
                    {card.title} →
                  </strong>
                </div>
              </CardWrapper>
            );
          })}
        </div>
      </div>
    </section>
  );
}
