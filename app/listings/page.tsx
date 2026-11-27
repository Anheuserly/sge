import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { listingsContent } from "@/lib/content";
import { createProductJsonLd } from "@/lib/merchant-schema";

export const metadata = {
  alternates: { canonical: "/listings" },
  title: "Service Listings | SGE",
  description: "Browse our comprehensive list of integrated MEP services and annual maintenance contracts.",
};

async function getListings() {
  try {
    // We fetch from the amcmep data hub
    const res = await fetch("https://storage.amcmep.in/v1/listings", {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.rows || [];
  } catch (error) {
    console.error("Failed to fetch listings:", error);
    return [];
  }
}

export default async function ListingsPage() {
  const listings = await getListings();

  // Filter listings by the business ID configured in env
  const businessId = process.env.NEXT_PUBLIC_BUSINESS_ID || "c8327498-66ae-4867-be53-90e644653f5c";
  
  const myListings = listings.filter(
    (l: any) => 
      l.business_id === businessId || 
      l.business_id === "c8327498-66ae-4867-be53-90e644653f5c" ||
      l.business_id === "hmjzdn40ym_rkva9098szah9a4i" ||
      l.business_name?.toLowerCase().includes("ganesh")
  );

  const jsonLdProducts = myListings.map((listing: any) => createProductJsonLd(listing));

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProducts) }}
      />
      <section className="page-hero">
        <div className="container">
          <SectionHeading
            eyebrow={listingsContent.eyebrow}
            title={listingsContent.title}
            subtitle={listingsContent.subtitle}
          />
        </div>
      </section>

      <section className="section">
        <div className="container">
          {myListings.length > 0 ? (
            <div className="grid-3">
              {myListings.map((listing: any) => (
                <div key={listing.id} className="panel flex-col" style={{ display: 'flex', gap: '1rem' }}>
                  {listing.media_url ? (
                    <div style={{ aspectRatio: '16/9', overflow: 'hidden', borderRadius: '8px', background: 'var(--steel)' }}>
                      <img 
                        src={listing.media_url} 
                        alt={listing.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ) : (
                    <div style={{ aspectRatio: '16/9', overflow: 'hidden', borderRadius: '8px', background: 'var(--steel)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span className="muted" style={{ fontSize: '0.875rem' }}>No Image</span>
                    </div>
                  )}
                  
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span className="eyebrow" style={{ margin: 0 }}>{listing.category || "Service"}</span>
                      {listing.price && Number(listing.price) > 0 && (
                        <strong style={{ color: 'var(--brand)' }}>
                          {listing.currency === 'INR' ? '₹' : listing.currency} {Number(listing.price).toLocaleString()}
                        </strong>
                      )}
                    </div>
                    <h3 style={{ textTransform: 'capitalize', marginBottom: '0.5rem' }}>{listing.title}</h3>
                    <p className="muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {listing.description || "No description provided."}
                    </p>
                  </div>
                  
                  <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                    <Link className="button ghost" href={`/product/${listing.id}`} style={{ width: '100%', textAlign: 'center', display: 'block' }}>
                      {listingsContent.viewDetailsText}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <h3>{listingsContent.emptyTitle}</h3>
              <p className="muted">{listingsContent.emptySubtitle}</p>
              <Link className="button" href="/about#contact" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
                {listingsContent.contactButtonText}
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
