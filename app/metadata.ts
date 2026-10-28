import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_MAIN_WEB_BASE_URL || "https://sge.org.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Shree Ganesh Enterprises (SGE) | MEP Engineering & AMC MEP 24x7 Platform",
    template: "%s | Shree Ganesh Enterprises",
  },
  description:
    "Shree Ganesh Enterprises (SGE) delivers turnkey MEP engineering, fire safety systems, HVAC, electrical infrastructure, and digital facility operations powered by the AMC MEP 24x7 One App.",
  keywords: [
    "Shree Ganesh Enterprises",
    "SGE",
    "sge.org.in",
    "AMC MEP",
    "AMC MEP 24x7",
    "AMC MEP One App",
    "Anil Saini",
    "Anil Saini Fire Academy",
    "Anil Saini Business Coach",
    "fire protection systems",
    "fire fighting systems",
    "HVAC chiller maintenance",
    "fire detection",
    "sprinkler systems",
    "hydrant systems",
    "IBMS",
    "plumbing services",
    "electrical substations",
    "LT panels",
    "AMC services",
    "New Delhi",
    "India",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Shree Ganesh Enterprises & AMC MEP 24x7",
    title:
      "Shree Ganesh Enterprises (SGE) | MEP Engineering & AMC MEP 24x7 Platform",
    description:
      "Turnkey MEP engineering, fire protection systems, HVAC, and digital facility operations powered by the AMC MEP 24x7 One App.",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Shree Ganesh Enterprises (SGE) | MEP Engineering & AMC MEP 24x7 Platform",
    description:
      "Turnkey MEP engineering, fire protection systems, HVAC, and digital facility operations powered by the AMC MEP 24x7 One App.",
  },
  robots: {
    index: true,
    follow: true,
  },
};
