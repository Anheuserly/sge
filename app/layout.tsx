import { Space_Grotesk, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import { company, socialLinks } from "@/lib/content";

export { metadata } from "./metadata";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
});

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
});

const siteUrl = process.env.NEXT_PUBLIC_MAIN_WEB_BASE_URL || "https://sge.org.in";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="page" suppressHydrationWarning>
          <Header />
          {children}
          <Footer />
        </div>
        <ChatWidget />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": ["Organization", "LocalBusiness"],
                  "@id": `${siteUrl}/#organization`,
                  name: company.name,
                  legalName: company.legal,
                  url: siteUrl,
                  foundingDate: company.founded,
                  description: company.overview,
                  founder: {
                    "@id": `${siteUrl}/#anilsaini`,
                  },
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: company.address,
                    addressLocality: "New Delhi",
                    addressRegion: "Delhi",
                    addressCountry: "IN",
                  },
                  contactPoint: company.phones.map((phone) => ({
                    "@type": "ContactPoint",
                    telephone: phone,
                    contactType: "customer service",
                    areaServed: "IN",
                    availableLanguage: ["en", "hi"],
                  })),
                  sameAs: [
                    ...company.websites.map((website) =>
                      website.startsWith("http") ? website : `https://${website}`
                    ),
                    "https://amcmep.in",
                    socialLinks.fireAcademyYoutube,
                    socialLinks.businessCoachYoutube,
                  ],
                  knowsAbout: [
                    "MEP Turnkey Engineering",
                    "Fire Fighting & Hydrant Systems",
                    "HVAC Chiller & VRV AMC",
                    "Electrical Substations & LT Panels",
                    "Industrial Plumbing & STP",
                    "Fire Safety Audit & NOC Compliance",
                    "Engineering Business Mentorship",
                  ],
                },
                {
                  "@type": "Person",
                  "@id": `${siteUrl}/#anilsaini`,
                  name: "Anil Saini",
                  jobTitle: "Founder, MEP Consultant & Business Coach",
                  worksFor: {
                    "@id": `${siteUrl}/#organization`,
                  },
                  url: `${siteUrl}/team`,
                  description:
                    "Founder of Saini Global Engineering (SGE) with 30+ years of expertise in MEP engineering, fire fighting systems, HVAC/electrical infrastructure, and leadership coaching for technical contractors and business owners.",
                  sameAs: [
                    socialLinks.fireAcademyYoutube,
                    socialLinks.businessCoachYoutube,
                    `${siteUrl}/team`,
                  ],
                  knowsAbout: [
                    "Fire Safety Engineering & NBC Standards",
                    "MEP Contracting & Project Execution",
                    "HVAC & Electrical AMC Operations",
                    "Technical Business Strategy & Growth Coaching",
                    "Vendor Bidding & Project Pricing",
                    "Facility Management & Plant Maintenance",
                  ],
                },
                {
                  "@type": "EducationalOrganization",
                  "@id": `${siteUrl}/#fireacademy`,
                  name: "Anil Saini Fire Academy",
                  url: socialLinks.fireAcademyYoutube,
                  description:
                    "Practical field-driven fire safety education, NBC fire code compliance, hydrant & sprinkler maintenance, and life safety training by Anil Saini.",
                  parentOrganization: {
                    "@id": `${siteUrl}/#organization`,
                  },
                },
                {
                  "@type": "EducationalOrganization",
                  "@id": `${siteUrl}/#businesscoach`,
                  name: "Anil Saini Business Coach",
                  url: socialLinks.businessCoachYoutube,
                  description:
                    "Business coaching, contracting growth playbooks, client acquisition, operational systems, and entrepreneurship mentorship for engineering contractors and technical business owners by Anil Saini.",
                  parentOrganization: {
                    "@id": `${siteUrl}/#organization`,
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  url: siteUrl,
                  name: "Saini Global Engineering",
                  publisher: {
                    "@id": `${siteUrl}/#organization`,
                  },
                  inLanguage: ["en", "hi"],
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
