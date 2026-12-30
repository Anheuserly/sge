import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import CatalogSlider from "@/components/CatalogSlider";
import ClientMarquee from "@/components/ClientMarquee";
import HeroSection from "@/components/HeroSection";
import VendorsPartnersGallery from "@/components/VendorsPartnersGallery";

import { appLinks } from "@/lib/content";
import { createProductJsonLd } from "@/lib/merchant-schema";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

async function getListings() {
  try {
    const res = await fetch("https://storage.amcmep.in/v1/listings", {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.rows || [];
  } catch (error) {
    return [];
  }
}

interface HomeListing {
  id: string;
  title: string;
  description?: string;
  category?: string;
  price?: number | string;
  currency?: string;
  media_url?: string;
  business_id?: string;
  business_name?: string;
  [key: string]: unknown;
}

export default async function HomePage() {
  const listings = (await getListings()) as HomeListing[];
  const businessId =
    process.env.NEXT_PUBLIC_BUSINESS_ID ||
    "c8327498-66ae-4867-be53-90e644653f5c";

  const myListings = listings.filter(
    (l) =>
      l.business_id === businessId ||
      l.business_id === "c8327498-66ae-4867-be53-90e644653f5c" ||
      l.business_id === "hmjzdn40ym_rkva9098szah9a4i" ||
      l.business_name?.toLowerCase().includes("ganesh")
  );

  const categories = Array.from(
    new Set(myListings.map((l) => l.category || "General"))
  );

  const jsonLdProducts = myListings.map((listing) =>
    createProductJsonLd(listing)
  );

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProducts) }}
      />

      {/* Full-Image Widescreen Sliding Hero & Visual Banner Cards */}
      <HeroSection />

      {/* Trusted Client Logos */}
      <ClientMarquee />

      {/* Clickable Vendors & Business Partners Logo Gallery */}
      <VendorsPartnersGallery />

      {/* Service Marketplace Catalog */}
      <section id="marketplace" className="section alt">
        <div className="container">
          <SectionHeading
            eyebrow="Service Marketplace"
            title="Turnkey MEP & AMC Catalog"
            subtitle="Request equipment installations, fire safety systems, and annual maintenance contracts directly."
          />

          <div style={{ marginTop: "2rem" }}>
            {categories.map((category) => {
              const catListings = myListings.filter(
                (l) => (l.category || "General") === category
              );
              return (
                <CatalogSlider
                  key={category}
                  category={category}
                  listings={catListings}
                />
              );
            })}

            {myListings.length === 0 && (
              <div
                className="panel"
                style={{ textAlign: "center", padding: "3.5rem" }}
              >
                <h3>Service Catalog</h3>
                <p className="muted">
                  Explore our turnkey MEP services or launch the AMC MEP 24x7
                  platform to raise a request.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* AMC MEP 24x7 Visual App Advertisement Banner */}
      <section className="section" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container">
          <div
            style={{
              backgroundColor: "var(--navy)",
              borderRadius: "20px",
              overflow: "hidden",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              alignItems: "center",
              boxShadow: "var(--shadow)",
            }}
          >
            <div style={{ padding: "clamp(2rem, 4.5vw, 3.5rem)" }}>
              <span
                style={{
                  display: "inline-block",
                  backgroundColor: "var(--brand)",
                  color: "#ffffff",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  padding: "0.3rem 0.75rem",
                  borderRadius: "6px",
                  marginBottom: "1rem",
                }}
              >
                Digital AMC Platform
              </span>
              <h2
                style={{
                  color: "#ffffff",
                  fontSize: "clamp(1.85rem, 3.2vw, 2.6rem)",
                  margin: "0 0 0.85rem",
                  lineHeight: 1.12,
                }}
              >
                {appLinks.name}
              </h2>
              <p
                style={{
                  color: "rgba(255, 255, 255, 0.82)",
                  fontSize: "1.02rem",
                  lineHeight: 1.6,
                  marginBottom: "1.75rem",
                  maxWidth: "480px",
                }}
              >
                Raise site tickets, scan QR-tagged equipment, track live
                service status, and manage annual maintenance from one unified
                mobile &amp; web workspace.
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "0.85rem",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
                  <Image
                    src="/badges/app-store.svg"
                    alt="Download on the App Store"
                    width={145}
                    height={44}
                  />
                </Link>
                <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
                  <Image
                    src="/badges/google-play.svg"
                    alt="Get it on Google Play"
                    width={145}
                    height={44}
                  />
                </Link>
              </div>
            </div>

            <div
              style={{
                position: "relative",
                minHeight: "420px",
                height: "100%",
                backgroundColor: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                src="/hero/hero-amc-platform.jpg"
                alt="AMC MEP 24x7 One App Preview"
                width={560}
                height={700}
                style={{
                  width: "100%",
                  height: "100%",
                  maxHeight: "480px",
                  objectFit: "contain",
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
