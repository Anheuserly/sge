import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import CatalogSlider from "@/components/CatalogSlider";
import ClientMarquee from "@/components/ClientMarquee";
import HeroSection from "@/components/HeroSection";

import { company, appLinks, homeContent, heroMetrics } from "@/lib/content";
import { createProductJsonLd } from "@/lib/merchant-schema";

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

export default async function HomePage() {
  const listings = await getListings();
  const businessId = process.env.NEXT_PUBLIC_BUSINESS_ID || "c8327498-66ae-4867-be53-90e644653f5c";
  
  const myListings = listings.filter(
    (l: any) => 
      l.business_id === businessId || 
      l.business_id === "c8327498-66ae-4867-be53-90e644653f5c" ||
      l.business_id === "hmjzdn40ym_rkva9098szah9a4i" ||
      l.business_name?.toLowerCase().includes("ganesh")
  );

  const categories = Array.from(new Set(myListings.map((l: any) => l.category || "General"))) as string[];

  const jsonLdProducts = myListings.map((listing: any) => createProductJsonLd(listing));

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProducts) }}
      />
      
      {/* Smarter, Dynamic 2-Column Hero Section with Live Telemetry Showcase */}
      <HeroSection />

      <ClientMarquee />

      <section id="marketplace" className="section alt">
        <div className="container">
          <SectionHeading
            eyebrow="Marketplace & Services"
            title="Smarter Service Catalog"
            subtitle="Browse our comprehensive e-commerce catalog of MEP solutions and annual maintenance contracts, ready to request."
          />
          
          <div style={{ marginTop: "3rem" }}>
            {categories.map(category => {
              const catListings = myListings.filter((l: any) => (l.category || "General") === category);
              return (
                <CatalogSlider key={category} category={category} listings={catListings} />
              );
            })}
            
            {myListings.length === 0 && (
              <div className="panel" style={{ textAlign: "center", padding: "4rem" }}>
                <h3>Catalog Updating...</h3>
                <p className="muted">We are bringing our services online. Check back shortly.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section" style={{ backgroundColor: '#ffffff', overflow: 'hidden' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4rem' }}>
          <div style={{ flex: '1 1 400px' }}>
            <span className="eyebrow" style={{ color: 'var(--brand)', fontWeight: 'bold', letterSpacing: '1px' }}>Digital AMC Management</span>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '1rem 0', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>{appLinks.name}</h2>
            <p className="muted" style={{ fontSize: '1.15rem', lineHeight: 1.6, marginBottom: '2.5rem', color: '#475569' }}>{appLinks.summary}</p>
            <div className="app-downloads" style={{ display: 'flex', gap: '1rem' }}>
              <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
                <Image src="/badges/app-store.svg" alt="App Store" width={160} height={48} style={{ transition: 'transform 0.2s', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }} />
              </Link>
              <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
                <Image src="/badges/google-play.svg" alt="Google Play" width={160} height={48} style={{ transition: 'transform 0.2s', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }} />
              </Link>
            </div>
          </div>
          <div style={{ flex: '1 1 400px', display: 'flex', justifyContent: 'center', gap: '1.5rem', position: 'relative', height: '550px' }}>
            <Image src="/app-screens/media_1789380613259.png" alt="AMC MEP App Screen 1" width={260} height={520} style={{ borderRadius: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', transform: 'rotate(-4deg) translateY(20px)', objectFit: 'cover' }} />
            <Image src="/app-screens/media_1789380613262.png" alt="AMC MEP App Screen 2" width={260} height={520} style={{ borderRadius: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', transform: 'rotate(4deg) translateY(0px)', zIndex: 1, objectFit: 'cover' }} />
          </div>
        </div>
      </section>
    </main>
  );
}
