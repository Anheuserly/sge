export interface ProjectRecord {
  id: number;
  slug: string;
  name: string;
  location: string;
  client: string;
  clientAddress: string;
  costInLacs: number;
  commencementDate: string;
  duration: string;
  actualCompletionDate: string;
  status: "Completed" | "In Progress";
  litigation: string;
  contractorEntity: "SGE" | "SSE";
  disciplines: string[];
  sector:
    | "Data Center"
    | "Commercial"
    | "Industrial"
    | "Healthcare"
    | "Institutional"
    | "Hospitality"
    | "Residential";
  description: string;
  executiveSummary: string;
  heroImage: string;
  gallery: { url: string; caption: string }[];
  scopeOfWork: string[];
  technicalSpecs: { label: string; value: string }[];
  workOrderPdf?: string;
  completionCertPdf?: string;
  clientLetterPdf?: string;
}

export interface CredentialDocument {
  id: string;
  category:
    | "Legal & Statutory"
    | "Financial Capability"
    | "Experience & Certificates"
    | "Corporate Deck";
  title: string;
  issuingAuthority: string;
  referenceNo?: string;
  description: string;
  pdfUrl: string;
  badge: string;
}

export const companyProjectsData: ProjectRecord[] = [
  {
    id: 1,
    slug: "f1-info-solutions-flipkart-noida",
    name: "F1 Info Solutions & Services Facility",
    location: "D-245, Sector-63, Noida, Uttar Pradesh",
    client: "Flipkart (F1 Info Solutions & Services Pvt. Ltd.)",
    clientAddress: "A-214 Okhla Industrial Estate, Phase-1, New Delhi-110020",
    costInLacs: 24.0,
    commencementDate: "18-Dec-2018",
    duration: "2 Months",
    actualCompletionDate: "18-Mar-2019",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SSE",
    disciplines: ["Electrical Distribution", "Fire Safety", "PHE"],
    sector: "Commercial",
    description:
      "Turnkey electrical infrastructure, emergency safety systems, and plumbing for Flipkart's major technical services facility in Noida.",
    executiveSummary:
      "Executed fast-track MEP infrastructure for Flipkart's F1 Info Solutions & Services technical hub at Sector-63, Noida. The project encompassed LT power distribution panels, workstation power reticulation, addressable fire detection, hydrant integration, and sanitary plumbing networks.",
    heroImage: "/banners/slide-fire-substation.jpg",
    gallery: [
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "LT Electrical Switchgear & Fire Protection Manifold",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Main Pump House & Mechanical Header Installation",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "High-Efficiency Plant Room & Piping Network",
      },
    ],
    scopeOfWork: [
      "Supply, installation, testing, and commissioning of LT electrical distribution boards and sub-main cabling.",
      "Internal fire hydrant landing valves, hose reels, and branch pipe assemblies across all floors.",
      "Addressable fire alarm detectors, manual call points, hooters, and control panel integration.",
      "Complete Public Health Engineering (PHE) water supply and drainage piping for technical bays.",
      "Earthing stations, lightning protection, and statutory electrical safety load testing.",
    ],
    technicalSpecs: [
      { label: "Facility Type", value: "IT & Technical Services Center" },
      { label: "Fire Standard", value: "NBC 2016 Part-4 Compliant" },
      { label: "Electrical Load", value: "415V 3-Phase LT Distribution" },
      { label: "Execution Mode", value: "Fast-Track 60-Day Turnkey" },
    ],
  },
  {
    id: 2,
    slug: "regency-creation-moradabad",
    name: "Regency Creation Manufacturing Complex",
    location:
      "Plot No 06, Niryat Nagar, Delhi - Moradabad Road, Moradabad, Uttar Pradesh",
    client: "Regency Creation Ltd.",
    clientAddress: "Sector 63, Noida, Uttar Pradesh",
    costInLacs: 42.0,
    commencementDate: "06-Feb-2021",
    duration: "4 Months",
    actualCompletionDate: "06-Jun-2021",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["PHE", "Industrial Electricals", "Fire & Life Safety"],
    sector: "Industrial",
    description:
      "Industrial PHE works, heavy electrical paneling, and factory fire safety installations across the Moradabad export campus.",
    executiveSummary:
      "Delivered comprehensive industrial MEP contracting for Regency Creation Ltd.'s export manufacturing complex in Niryat Nagar, Moradabad. Engineered high-volume water reticulation, industrial power distribution panels, and perimeter fire ring-main hydrant networks.",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Industrial Centrifugal Fire Pumps & Header Assembly",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Heavy Duty Process Piping & Valve Station",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Factory Substation & Power Distribution Bay",
      },
    ],
    scopeOfWork: [
      "External yard hydrant ring main network with double-headed standposts and hose boxes.",
      "Industrial electric-driven main pump, diesel standby pump, and jockey pump installation.",
      "Heavy-duty armoured power cabling, rising mains, and machine-floor distribution panels.",
      "Industrial effluent drainage, process water supply lines, and overhead storage tank interconnections.",
      "Hydrostatic pressure testing at 14 Bar and final statutory commissioning.",
    ],
    technicalSpecs: [
      { label: "Campus Sector", value: "Export Manufacturing Plant" },
      { label: "Hydrant Test Pressure", value: "14.0 Kg/cm² Hydro-Tested" },
      { label: "Piping Grade", value: "IS:1239 / IS:3589 MS Heavy Class" },
      { label: "Contract Delivery", value: "4 Months On-Schedule" },
    ],
  },
  {
    id: 3,
    slug: "mahagun-mywoods-phase-2-noida",
    name: "Mahagun Mywoods Phase-II High-Rise Township",
    location:
      "Plot No G11, Sector 16C, Greater Noida West (Noida Extension), Uttar Pradesh",
    client: "Mahagun (India) Pvt. Ltd. (MIPL)",
    clientAddress: "A-19, Sector 63, Noida, Uttar Pradesh",
    costInLacs: 30.13,
    commencementDate: "24-Mar-2022",
    duration: "6 Months",
    actualCompletionDate: "24-Sep-2022",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Fire Fighting", "Sprinkler Network", "PHE Works"],
    sector: "Residential",
    description:
      "Multi-tower hydrant risers, automatic sprinkler grid installation, and plumbing execution for large-scale high-rise residential complex.",
    executiveSummary:
      "Partnered with Mahagun (India) Pvt. Ltd. on Mywoods Phase-II in Greater Noida West to execute high-rise wet risers, basement multi-level sprinkler grids, pressurized fire pump rooms, and vertical plumbing stacks.",
    heroImage: "/hero-mep-plant.jpg",
    gallery: [
      {
        url: "/hero-mep-plant.jpg",
        caption: "High-Rise Wet Riser & Booster Pump Room",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Basement Sprinkler Header & Zone Control Valves",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Vertical Riser Manifold & Pressure Gauges",
      },
    ],
    scopeOfWork: [
      "150mm diameter MS wet riser columns serving all residential tower floors.",
      "Double-tier basement pendent and upright quartzoid bulb sprinkler networks.",
      "Zone control valve (ZCV) assemblies with flow switches and pressure gauges on each level.",
      "Domestic and flushing hydro-pneumatic water supply risers and PRV stations.",
      "Fire brigade inlet connections, courtyard hydrants, and pump room automation.",
    ],
    technicalSpecs: [
      { label: "Development Type", value: "High-Rise Residential Township" },
      { label: "Riser Specification", value: "150mm NB MS Heavy Class" },
      { label: "Sprinkler Rating", value: "68°C Quartzoid Bulb UL/FM" },
      { label: "Compliance", value: "UP Fire Services NOC Standards" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /3. MAHAGUN (INDIA) PVT LTD. A-19, SECTOR 63, NOIDA.pdf",
  },
  {
    id: 4,
    slug: "trenchless-engineering-mayapuri-delhi",
    name: "Trenchless Engineering Industrial Campus",
    location:
      "C-185, Rewari Line, Industrial Area, Mayapuri Phase-II, South West Delhi",
    client: "Trenchless Engineering Services Pvt. Ltd.",
    clientAddress:
      "C-185, Rewari Line, Industrial Area, Mayapuri Phase-II, South West Delhi",
    costInLacs: 34.75,
    commencementDate: "08-Feb-2023",
    duration: "12 Months",
    actualCompletionDate: "07-Feb-2024",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Piping Infrastructure", "Fire Safety", "Electrical Panels"],
    sector: "Industrial",
    description:
      "Annual turnkey contract for high-pressure underground piping, safety infrastructure, and heavy mechanical systems.",
    executiveSummary:
      "Executed a 12-month turnkey engineering program for Trenchless Engineering Services Pvt. Ltd. at Mayapuri Industrial Area, New Delhi, delivering heavy-duty piping networks, industrial fire protection, and electrical power panels.",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Industrial Pumping & Heavy Piping Infrastructure",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Switchgear Panels & Fire Control Manifolds",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Mechanical Plant Room & Pressure Testing Rig",
      },
    ],
    scopeOfWork: [
      "Heavy-duty underground and above-ground MS/GI piping fabrication and erection.",
      "Industrial fire hydrant and automatic sprinkler installation with pump room integration.",
      "LT panel installation, armoured cable laying, and industrial machine power feeds.",
      "Anti-corrosive wrapping, coating, and radiographic/hydrostatic weld testing.",
      "Complete testing, commissioning, and operational handover.",
    ],
    technicalSpecs: [
      { label: "Industrial Zone", value: "Mayapuri Phase-II, New Delhi" },
      { label: "Contract Duration", value: "12 Months Turnkey" },
      { label: "Piping Protection", value: "IS:10221 Anti-Corrosive Coating" },
      { label: "Safety Record", value: "Zero Incident / 100% On-Time" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /4. Trenchless Engineering Services Pvt Ltd. C-185, REWARI LINE, Industrial Area, Mayapuri, Phase-II, South West Delhi. .pdf",
  },
  {
    id: 5,
    slug: "celestial-industries-nathupura",
    name: "Celestial Industries Plant",
    location: "Nathupura, Delhi NCR",
    client: "Celestial Industries Pvt. Ltd.",
    clientAddress: "Celestial Industries Campus, Nathupura, Delhi NCR",
    costInLacs: 9.0,
    commencementDate: "20-Apr-2023",
    duration: "2 Months",
    actualCompletionDate: "20-Jun-2023",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Industrial Fire Systems", "PHE"],
    sector: "Industrial",
    description:
      "Factory fire alarm installations, hydrant lines, and industrial water management commissioning.",
    executiveSummary:
      "Completed rapid 2-month deployment of industrial fire fighting and water supply infrastructure for Celestial Industries Pvt. Ltd., ensuring full factory safety readiness and compliance.",
    heroImage: "/banners/slide-fire-substation.jpg",
    gallery: [
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Fire Control Header & Valve Assembly",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Pump Room & Industrial Water Line",
      },
    ],
    scopeOfWork: [
      "Factory fire hydrant ring line, landing valves, and hose reel drums.",
      "Fire alarm control panel, smoke/heat detectors, and industrial sirens.",
      "Process and domestic water supply piping and booster pump setup.",
      "Full pressure testing and staff fire-drill training at handover.",
    ],
    technicalSpecs: [
      { label: "Sector", value: "Manufacturing Plant" },
      { label: "Turnaround Time", value: "60 Days" },
      { label: "System Type", value: "Wet Riser & Addressable Alarm" },
      { label: "Status", value: "100% Commissioned" },
    ],
  },
  {
    id: 6,
    slug: "kutub-hotel-apartments-delhi",
    name: "Kutub Hotel & Apartments",
    location: "Kutub Institutional Area, Shaheed Jeet Singh Marg, New Delhi",
    client: "Vadhera Construction",
    clientAddress: "Vadhera Construction Office, New Delhi",
    costInLacs: 5.0,
    commencementDate: "15-May-2024",
    duration: "3 Months",
    actualCompletionDate: "15-Aug-2024",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Hospitality Plumbing", "Fire Fighting"],
    sector: "Hospitality",
    description:
      "Specialized plumbing reticulation, booster pumping systems, and fire protection integration for luxury hotel apartments.",
    executiveSummary:
      "Executed specialized hospitality PHE and fire protection works at Kutub Hotel & Apartments in South Delhi under Vadhera Construction, focusing on acoustic drainage, hot/cold water loops, and life-safety sprinklers.",
    heroImage: "/hero-mep-plant.jpg",
    gallery: [
      {
        url: "/hero-mep-plant.jpg",
        caption: "Hospitality Hydro-Pneumatic & Fire Plant",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Precision Riser & Manifold Installation",
      },
    ],
    scopeOfWork: [
      "Insulated hot and cold water supply loops for luxury suites and common areas.",
      "Sprinkler network extensions and concealed pendent sprinkler heads.",
      "Hydro-pneumatic pressure boosting system and valve headers.",
      "Testing, balancing, and zero-leakage certification.",
    ],
    technicalSpecs: [
      { label: "Facility Class", value: "Luxury Hospitality & Suites" },
      { label: "Location", value: "Qutab Institutional Area, New Delhi" },
      { label: "Delivery Period", value: "3 Months" },
      { label: "Systems", value: "PHE & Fire Suppression" },
    ],
  },
  {
    id: 7,
    slug: "adani-connex-data-center-voltas-noida",
    name: "Adani Connex Data Center (Voltas / Universal MEP)",
    location:
      "DC Development Noida Ltd., C-20, 1/10, Sector 62, Noida, Gautam Budh Nagar, UP",
    client:
      "Voltas Ltd. / Universal MEP Projects & Engineering Services Limited (A TATA Enterprise)",
    clientAddress:
      "Voltas House 'A', Dr. Babasaheb Ambedkar Road, Chinchpokli, Mumbai 400033",
    costInLacs: 68.89,
    commencementDate: "17-Jul-2023",
    duration: "12 Months",
    actualCompletionDate: "30-Jun-2024",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: [
      "Data Center MEP",
      "Fire Fighting",
      "Testing & Commissioning",
    ],
    sector: "Data Center",
    description:
      "Mission-critical MEP works, high-specification fire fighting, and systems commissioning at the Tier-4 Adani Connex Hyperscale Data Center in Noida. Certified to full satisfaction by Universal MEP / TATA Enterprise.",
    executiveSummary:
      "Flagship hyperscale data center contract awarded by Universal MEP Projects & Engineering Services Limited (A TATA Enterprise / Voltas Ltd.) for the Adani Connex Data Center at Sector 62, Noida. SGE delivered mission-critical fire protection, high-pressure headers, precision MEP works, and rigorous multi-stage testing and commissioning.",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Adani Connex Data Center — Main Fire & Chiller Plant Room",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "High-Specification Fire Suppression Header & Substation",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Redundant Pumping Skids & Stainless Header Network",
      },
    ],
    scopeOfWork: [
      "Supply, installation, testing, and commissioning of mission-critical data center fire fighting networks.",
      "High-pressure hydrant headers, pre-action sprinkler manifolds, and isolation valve stations.",
      "Grooved mechanical piping couplings, seismic bracing, and heavy structural pipe supports.",
      "Integration with BMS and addressable fire detection/suppression control panels.",
      "Full compliance with TATA / Voltas EHS safety protocols and Tier-4 data center QA/QC benchmarks.",
    ],
    technicalSpecs: [
      { label: "Facility Tier", value: "Hyperscale Data Center (Adani Connex)" },
      { label: "Principal Employer", value: "Universal MEP / Voltas (TATA Enterprise)" },
      { label: "Work Order No.", value: "1200025114 (Dated 17.07.2023)" },
      { label: "Contract Value", value: "₹68.89 Lacs" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /7. FIRE FIGHTING WORK AT ADANI CONAX SEC-62 NOIDA VOLTAS LTD.pdf",
    completionCertPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE ADANI CONNEX NOIDA FOR SGE.pdf",
  },
  {
    id: 8,
    slug: "adani-connex-dc-development-noida",
    name: "Adani Connex Data Center (DC Development Noida)",
    location:
      "DC Development Noida Ltd., C-20, 1/10, Sector 62, Noida, Gautam Budh Nagar, UP",
    client: "D.C. Development Noida Pvt. Ltd. (Adani Connex)",
    clientAddress:
      "Levana Cyber Heights, 5th Floor, Vibhuti Khand, Gomti Nagar, Lucknow-226010, UP",
    costInLacs: 20.81,
    commencementDate: "21-Aug-2024",
    duration: "5 Months",
    actualCompletionDate: "25-Jan-2025",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Plumbing & PHE", "Fire Fighting", "MEP Commissioning"],
    sector: "Data Center",
    description:
      "Direct service order with DC Development Noida Limited for supply, installation, testing, and commissioning of plumbing, fire fighting infrastructure, and specialized MEP execution at Adani Connex Noida.",
    executiveSummary:
      "Following the successful Phase-1 delivery with Voltas, DC Development Noida Limited (Adani Connex) directly awarded Service Order No. 5700351275 to Shree Ganesh Enterprises for specialized plumbing, fire protection extensions, and MEP commissioning at the Noida Sector-62 Data Center.",
    heroImage: "/banners/slide-fire-substation.jpg",
    gallery: [
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Data Center Fire Protection & Switchgear Infrastructure",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Precision PHE & Fire Fighting Header Execution",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Tested & Commissioned Mechanical Plant Systems",
      },
    ],
    scopeOfWork: [
      "Supply, installation, testing, and commissioning of industrial plumbing and drainage networks.",
      "Data center fire fighting line extensions, landing valves, and isolation assemblies.",
      "Deployment of certified MEP engineers, riggers, and coded welders under strict data center security.",
      "Defect-free rectification, hydro-testing, and handover certified by DC Development Noida Limited.",
    ],
    technicalSpecs: [
      { label: "Client Entity", value: "DC Development Noida Limited (Adani)" },
      { label: "Work Order No.", value: "5700351275 (Dated 21.08.2024)" },
      { label: "Site Location", value: "C-20, 1/10, Sector 62, Noida" },
      { label: "Certification", value: "Completed to Best Satisfaction" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /8. FIRE FIGHTING WORK AT ADANI CONAX D.C. DEVELOPMENT NOIDA PVT LTD.pdf",
    completionCertPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE DC DEVELOPMENT SEC 62 NOIDA FOR SGE VOLT.pdf",
  },
  {
    id: 9,
    slug: "dronacharya-engineering-college-gurugram",
    name: "Dronacharya Engineering College Campus",
    location: "Khantawas, Farrukh Nagar, Gurugram, Haryana",
    client: "Dronacharya Engineering College",
    clientAddress: "Khantawas, Farrukh Nagar, Gurugram, Haryana",
    costInLacs: 16.0,
    commencementDate: "28-Jun-2025",
    duration: "1 Month",
    actualCompletionDate: "30-Jul-2025",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: [
      "Campus Fire Safety",
      "Hydrant Infrastructure",
      "Alarm System",
    ],
    sector: "Institutional",
    description:
      "Fast-track turnkey renewal of institutional fire fighting infrastructure, pump house overhauling, and statutory compliance NOC testing.",
    executiveSummary:
      "Executed a rapid 30-day campus-wide fire protection upgrade for Dronacharya Engineering College in Gurugram, overhauling the main fire pump house, academic block hydrant risers, hose reels, and addressable fire alarm systems.",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Institutional Fire Pump House & Riser Manifold",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Academic Block Fire Alarm & Hydrant Station",
      },
    ],
    scopeOfWork: [
      "Complete overhaul and pressure testing of campus fire hydrant network.",
      "Academic and laboratory block fire alarm panel and smoke detector commissioning.",
      "Main electrical pump, diesel engine pump, and jockey pump servicing and automation.",
      "Hose reel drums, landing valves, branch pipes, and statutory Fire NOC readiness.",
    ],
    technicalSpecs: [
      { label: "Institution Type", value: "Engineering College Campus" },
      { label: "Location", value: "Farrukh Nagar, Gurugram" },
      { label: "Execution Window", value: "30-Day Rapid Turnaround" },
      { label: "Contract Value", value: "₹16.00 Lacs" },
    ],
  },
  {
    id: 10,
    slug: "dlf-wework-forum-cyber-city-gurugram",
    name: "Building No. 1 / WeWork Forum, DLF Cyber City",
    location: "DLF TDD Building No 1, Cyber City Phase-2, Gurugram, Haryana",
    client: "Sarvada Building Solutions",
    clientAddress: "BH-208, Puri Business Hub, Sector 81, Faridabad, Haryana",
    costInLacs: 39.49,
    commencementDate: "06-Aug-2024",
    duration: "6 Months",
    actualCompletionDate: "18-Feb-2025",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: [
      "Commercial Plumbing",
      "Fire Fighting",
      "Testing & Commissioning",
    ],
    sector: "Commercial",
    description:
      "Turnkey plumbing and fire fighting execution for DLF TDD Building No. 1 housing WeWork Forum in Cyber City, Gurugram. Formally certified with highest customer satisfaction rating.",
    executiveSummary:
      "Delivered high-specification commercial plumbing and fire protection systems at DLF TDD Building No. 1 (WeWork Forum) in DLF Cyber City, Gurugram under Work Order No. SARV/SGE/24-25/115. Executed ceiling sprinkler grids, hydrant risers, and luxury restroom PHE reticulation in one of India's premier Grade-A corporate hubs.",
    heroImage: "/banners/slide-fire-substation.jpg",
    gallery: [
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Grade-A Commercial Tower Fire & Electrical Infrastructure",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Pressurized Fire Header & Zone Control Assemblies",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Commercial PHE & Booster Pumping Plant",
      },
    ],
    scopeOfWork: [
      "Supply, installation, testing, and commissioning of commercial plumbing and sanitary systems.",
      "Double-layer upright and recessed pendent sprinkler piping for WeWork corporate floors.",
      "Wet riser modifications, zone control valves, and pressurized hydrant headers.",
      "Zero-disruption execution complying with DLF Cyber City safety and quality norms.",
    ],
    technicalSpecs: [
      { label: "Landmark Site", value: "DLF TDD Building 1, Cyber City Gurugram" },
      { label: "Work Order No.", value: "SARV/SGE/24-25/115 (Dated 06.08.2024)" },
      { label: "Completion Date", value: "18-Feb-2025 (Certified 22-Mar-2025)" },
      { label: "Contract Value", value: "₹39.49 Lacs" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /10. Building No. 1 _ We Work Forum, Cyber City, Gurugram SARVADA BUILDING SOLUTIONS.pdf",
    completionCertPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE  SARVADA BUILDING SOLUTION DLF GURUGRAM.pdf",
    clientLetterPdf:
      "/credential/3 Past Experience & Work Credibility/4 Client performance letters/Letter for Client SARVADA BUILDING SOLUTIONS.pdf",
  },
  {
    id: 11,
    slug: "coalesce-management-services-mdlr-gurugram",
    name: "Coalesce Management Services Facility (MDLR)",
    location: "MDLR Complex, Gurugram, Haryana",
    client: "Coalesce Management Services Pvt. Ltd. / MDLR",
    clientAddress: "MDLR Campus, Gurugram, Haryana",
    costInLacs: 43.7,
    commencementDate: "29-May-2025",
    duration: "6 Months",
    actualCompletionDate: "30-Nov-2025",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Heavy Electricals", "Fire Suppression", "Piping"],
    sector: "Commercial",
    description:
      "Turnkey facility engineering contract covering heavy electricals, fire suppression systems, and MEP services.",
    executiveSummary:
      "Completed a ₹43.70 Lacs turnkey MEP package for Coalesce Management Services Pvt. Ltd. (MDLR), integrating heavy electrical distribution, automatic fire suppression headers, and commercial piping infrastructure.",
    heroImage: "/hero-mep-plant.jpg",
    gallery: [
      {
        url: "/hero-mep-plant.jpg",
        caption: "Central MEP Plant & Pumping Station",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Fire Suppression & Chiller Header Network",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "LT Switchgear & Riser Control Room",
      },
    ],
    scopeOfWork: [
      "Main fire pump room installation, suction/delivery headers, and automation panels.",
      "Multi-floor sprinkler grids, hydrant risers, and external yard hydrants.",
      "Electrical panel boards, cable trays, and earthing network.",
      "Comprehensive testing, commissioning, and handover documentation.",
    ],
    technicalSpecs: [
      { label: "Client", value: "Coalesce Management Services / MDLR" },
      { label: "Contract Value", value: "₹43.70 Lacs" },
      { label: "Timeline", value: "6 Months (May 2025 – Nov 2025)" },
      { label: "Scope", value: "Turnkey Fire, PHE & Electrical" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /11. COALESCE MANAGEMENT SERVICES PVT. LTD. MDLR.pdf",
  },
  {
    id: 12,
    slug: "maharaja-appliances-architron-gurgaon",
    name: "Maharaja Appliances Plant",
    location: "Plot No. 32, Sector 32, Gurgaon, Haryana",
    client: "Architron Group",
    clientAddress: "B-192, Sushant Lok - 1, Gurugram, Haryana 122009",
    costInLacs: 32.21,
    commencementDate: "25-Jul-2025",
    duration: "5 Months",
    actualCompletionDate: "30-Dec-2025",
    status: "Completed",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: [
      "Internal Fire Fighting",
      "Addressable Fire Alarm",
      "Commissioning",
    ],
    sector: "Industrial",
    description:
      "Comprehensive internal fire fighting and addressable fire alarm installation, testing, and commissioning for Maharaja Appliances facility at Sector 32, Gurgaon.",
    executiveSummary:
      "Awarded Service Order No. AG/MAL/25/01 by Architron Group for Maharaja Appliances Pvt. Ltd. at Plot No. 32, Sector 32, Gurgaon. SGE executed complete supply, installation, testing, and commissioning of internal fire fighting networks and addressable fire alarm systems, certified to best satisfaction on 10.01.2026.",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Internal Fire Fighting Pump House & Header System",
      },
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Addressable Fire Alarm & Control Manifold",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "Commissioned Sprinkler & Hydrant Riser Network",
      },
    ],
    scopeOfWork: [
      "Supply, installation, testing, and commissioning of internal fire fighting risers and sprinkler grids.",
      "Intelligent addressable fire alarm control panel, smoke/heat detectors, hooters, and MCPs.",
      "Main header valves, flow switches, pressure gauges, and hose reel assemblies.",
      "Full defect-free commissioning certified by Architron Group Authorized Signatory.",
    ],
    technicalSpecs: [
      { label: "Project Site", value: "Maharaja Appliances, Plot 32, Sec 32 Gurgaon" },
      { label: "Sponsoring Org", value: "Architron Group, Sushant Lok-1" },
      { label: "Work Order No.", value: "AG / MAL / 25/01 (Dated 25.07.2025)" },
      { label: "Contract Value", value: "₹32.21 Lacs" },
    ],
    workOrderPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/WO /12. Maharaja Appliances Pvt Ltd Plot No. 32, Sector 32, Gurgaon ARCHITRON GROUP.pdf",
    completionCertPdf:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE  Maharaja Appliances.pdf",
    clientLetterPdf:
      "/credential/3 Past Experience & Work Credibility/4 Client performance letters/Letter for Client Architron Group.pdf",
  },
  {
    id: 13,
    slug: "vegwati-hospital-saharanpur",
    name: "Vegwati Hospital Healthcare Facility",
    location: "Saharanpur, Uttar Pradesh",
    client: "Vegwati Hospital",
    clientAddress: "Vegwati Hospital Campus, Saharanpur, Uttar Pradesh",
    costInLacs: 25.44,
    commencementDate: "17-Mar-2026",
    duration: "6 Months",
    actualCompletionDate: "Active Execution",
    status: "In Progress",
    litigation: "Nil / Clear",
    contractorEntity: "SGE",
    disciplines: ["Hospital PHE", "Fire Hydrants & Sprinklers", "Life Safety"],
    sector: "Healthcare",
    description:
      "Turnkey hospital MEP implementation including clinical PHE sanitation, emergency fire hydrant lines, automatic alarms, and healthcare life-safety integration.",
    executiveSummary:
      "Ongoing turnkey healthcare MEP engineering execution for Vegwati Hospital in Saharanpur, Uttar Pradesh. Designed to meet stringent NBC hospital fire-safety norms (Group C-1) and hygienic clinical plumbing standards.",
    heroImage: "/banners/slide-fire-substation.jpg",
    gallery: [
      {
        url: "/banners/slide-fire-substation.jpg",
        caption: "Hospital Life-Safety Fire Manifold & Electrical Control",
      },
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "Clinical PHE & Pressurized Fire Pump Room",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "High-Reliability Hospital Utility Plant",
      },
    ],
    scopeOfWork: [
      "Hospital-grade fire hydrant system, ICU/OT zone sprinkler networks, and evacuation alarms.",
      "Hygienic water supply reticulation, hot water generation loops, and clinical drainage.",
      "Dedicated fire pump room with automatic pressure switchover and standby power.",
      "Phased floor-by-floor testing and statutory hospital fire safety compliance.",
    ],
    technicalSpecs: [
      { label: "Facility Category", value: "Multi-Speciality Healthcare (NBC Group C)" },
      { label: "Location", value: "Saharanpur, Uttar Pradesh" },
      { label: "Contract Value", value: "₹25.44 Lacs" },
      { label: "Current Status", value: "Active On-Site Execution" },
    ],
  },
  {
    id: 14,
    slug: "ikea-store-dlf-avenue-saket",
    name: "IKEA Store at DLF Avenue Mall, Saket",
    location: "DLF Avenue - MCS, A-4, District Centre, Saket, New Delhi - 110017",
    client: "Nambi Buildwell Limited (DLF Avenue)",
    clientAddress:
      "Lower Ground, A-4, District Centre, Press Enclave Road, Saket, New Delhi - 110017",
    costInLacs: 10.43,
    commencementDate: "12-Feb-2026",
    duration: "6 Months",
    actualCompletionDate: "Active Execution",
    status: "In Progress",
    litigation: "Nil / Clear",
    contractorEntity: "SSE",
    disciplines: [
      "Commercial PHE",
      "Cast Iron SWV Piping",
      "CPVC Water Supply & Valves",
    ],
    sector: "Commercial",
    description:
      "Additional MEP & PHE piping works for IKEA Store at DLF Avenue Mall, Saket — including IS:3989 centrifugally cast iron SWV piping, GI waste lines, CPVC SDR-11/Sch-80 water supply, and 20-bar brass isolation valves.",
    executiveSummary:
      "Active commercial retail MEP execution for IKEA Store at DLF Avenue Mall, Saket, New Delhi under Work Order No. 3400001192 (Nambi Buildwell Limited). Scope covers 24 itemized PHE & piping packages totaling ₹10.43 Lacs (incl. 18% IGST).",
    heroImage: "/banners/slide-sge-turnkey-mep.jpg",
    gallery: [
      {
        url: "/banners/slide-sge-turnkey-mep.jpg",
        caption: "IKEA Store Saket — Commercial MEP & PHE Piping Execution",
      },
      {
        url: "/hero-mep-plant.jpg",
        caption: "High-Pressure CPVC Water Supply & Isolation Valve Assembly",
      },
    ],
    scopeOfWork: [
      "IS:3989-1970 Centrifugally Cast (Spun) Iron SWV piping (100mm & 150mm, Neco/Pam) with Dripseal epoxy joints & MS U-clamp supports.",
      "G.I. medium-class waste piping (32/40/50mm, Jindal Hissar/Tata/Prakash Surya) with CI P-traps, extension pieces & nickel-bronze cleanouts.",
      "CPVC SDR-11 & Schedule 80 water supply piping (1/2\" to 2-1/2\", Astral/Ashirwad/Supreme) & 20-bar nickel-plated brass ball valves (Sant/Zoloto/Cim).",
      "Wall chasing, core/sleeve sealing, pressure testing, and commissioning.",
    ],
    technicalSpecs: [
      { label: "Work Order No.", value: "3400001192 (Dated 12.02.2026)" },
      { label: "Client / Entity", value: "Nambi Buildwell Limited (DLF Avenue)" },
      { label: "Contract Value", value: "₹10,42,624.40 (Incl. 18% IGST)" },
      { label: "Target Delivery", value: "16-Jul-2026 (Active Execution)" },
    ],
  },
];

export const credentialDocumentsData: CredentialDocument[] = [
  {
    id: "pan",
    category: "Legal & Statutory",
    title: "Permanent Account Number (PAN Card)",
    issuingAuthority: "Income Tax Department, Government of India",
    description:
      "Proprietorship identification and statutory tax compliance registration.",
    pdfUrl:
      "/credential/1 Company Legal & Registration Documents/1 PAN CARD.pdf",
    badge: "Govt. of India",
  },
  {
    id: "gst",
    category: "Legal & Statutory",
    title: "Goods & Services Tax (GST) Certificate",
    issuingAuthority: "Department of Revenue, Govt. of India",
    referenceNo: "07ITNPS4205M1ZZ",
    description:
      "Verified GSTIN active status for commercial contracting across India.",
    pdfUrl:
      "/credential/1 Company Legal & Registration Documents/2 SHREE GANESH GST CERTIFICATE (1).pdf",
    badge: "GSTIN Registered",
  },
  {
    id: "pf",
    category: "Legal & Statutory",
    title: "Employees' Provident Fund (EPF) Registration",
    issuingAuthority: "Employees' Provident Fund Organisation (EPFO)",
    description:
      "Statutory PF registration ensuring social security and labour law adherence.",
    pdfUrl:
      "/credential/1 Company Legal & Registration Documents/3 PF CERTIFICATE.pdf",
    badge: "EPFO Compliant",
  },
  {
    id: "esi",
    category: "Legal & Statutory",
    title: "Employees' State Insurance (ESIC) Certificate",
    issuingAuthority: "Employees' State Insurance Corporation",
    description:
      "Comprehensive medical and health insurance coverage for all on-site manpower.",
    pdfUrl:
      "/credential/1 Company Legal & Registration Documents/4 ESI CERTIFICATE.pdf",
    badge: "ESIC Covered",
  },
  {
    id: "udyam",
    category: "Legal & Statutory",
    title: "MSME Udyam Registration Certificate",
    issuingAuthority: "Ministry of Micro, Small and Medium Enterprises",
    description:
      "Recognized MSME enterprise under Govt. of India manufacturing & services class.",
    pdfUrl:
      "/credential/1 Company Legal & Registration Documents/5 Udyam Registration Certificate.pdf",
    badge: "MSME Udyam",
  },
  {
    id: "labour-lic",
    category: "Legal & Statutory",
    title: "Establishment Registration Certificate (Form C)",
    issuingAuthority: "Labour Department, Govt. of NCT of Delhi",
    description:
      "Registered establishment under Delhi Shops and Establishments Act.",
    pdfUrl:
      "/credential/4 Statutory Compliance Documents/1 Labour License/05. Form C shree ganesh Registration certificate Establishment.pdf",
    badge: "Labour Licensed",
  },
  {
    id: "turnover",
    category: "Financial Capability",
    title: "Declaration Certificate of 3-Year Turnover",
    issuingAuthority: "Chartered Accountant Certified",
    description:
      "Official declaration verifying financial stability and multi-crore execution capacity.",
    pdfUrl:
      "/credential/2 Financial Capability Documents/2 Turnover Certificates/DECLERATION CERTIFICATE OF TURNOVER LAST 3 YEARS.pdf",
    badge: "CA Verified",
  },
  {
    id: "bs-2024",
    category: "Financial Capability",
    title: "Audited Balance Sheet (AY 2023-2024)",
    issuingAuthority: "Statutory Auditor & Income Tax Dept.",
    description:
      "Audited statement of accounts and balance sheet for Assessment Year 2023-2024.",
    pdfUrl:
      "/credential/2 Financial Capability Documents/1 Audited Balance Sheets/SGE BALANCE SHEET AY 2023-2024.pdf",
    badge: "Audited Statements",
  },
  {
    id: "bs-2025",
    category: "Financial Capability",
    title: "Audited Balance Sheet (AY 2024-2025)",
    issuingAuthority: "Statutory Auditor & Income Tax Dept.",
    description:
      "Audited statement of accounts and financial performance for Assessment Year 2024-2025.",
    pdfUrl:
      "/credential/2 Financial Capability Documents/1 Audited Balance Sheets/SGE BALANCE SHEET AY 2024-2025.pdf",
    badge: "Audited Statements",
  },
  {
    id: "bs-2026",
    category: "Financial Capability",
    title: "Balance Sheet & Accounts (FY 2025-2026)",
    issuingAuthority: "Statutory Auditor",
    description:
      "Current financial year balance sheet demonstrating active fiscal health.",
    pdfUrl:
      "/credential/2 Financial Capability Documents/1 Audited Balance Sheets/SGE BALANCE SHEET FY 2025-2026.pdf",
    badge: "Fiscal Record",
  },
  {
    id: "cert-voltas",
    category: "Experience & Certificates",
    title: "Universal MEP / Voltas Limited Completion Certificate",
    issuingAuthority:
      "A TATA Enterprise (Universal MEP Projects & Eng. Services Ltd.)",
    referenceNo: "WO: 1200025114",
    description:
      "Completed MEP Works at Data Centre Noida (DC Development Limited, C-20, Sec 62) to best satisfaction.",
    pdfUrl:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE ADANI CONNEX NOIDA FOR SGE.pdf",
    badge: "TATA / Voltas",
  },
  {
    id: "cert-adani",
    category: "Experience & Certificates",
    title: "DC Development Noida Ltd. Completion Certificate",
    issuingAuthority: "Adani Connex Project / D.C. Development Noida Ltd.",
    referenceNo: "WO: 5700351275",
    description:
      "Plumbing & Fire Fighting works at Adani Connex Data Center Noida successfully completed.",
    pdfUrl:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE DC DEVELOPMENT SEC 62 NOIDA FOR SGE VOLT.pdf",
    badge: "Adani Connex",
  },
  {
    id: "cert-sarvada",
    category: "Experience & Certificates",
    title: "Sarvada Building Solutions Completion Certificate",
    issuingAuthority: "Sarvada Building Solutions (DLF Cyber City Building 1)",
    referenceNo: "WO: SARV/SGE/24-25/115",
    description:
      "Certified plumbing and fire fighting execution at DLF WeWork Forum Building 1, Cyber City, Gurugram.",
    pdfUrl:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE  SARVADA BUILDING SOLUTION DLF GURUGRAM.pdf",
    badge: "DLF Cyber City",
  },
  {
    id: "cert-architron",
    category: "Experience & Certificates",
    title: "Architron Group Completion Certificate",
    issuingAuthority: "Architron Group (Maharaja Appliances Plant)",
    referenceNo: "WO: AG/MAL/25/01",
    description:
      "Internal fire fighting & fire alarm works completed to highest satisfaction standards.",
    pdfUrl:
      "/credential/3 Past Experience & Work Credibility/2 Work Orders & Completion Certificates/COMPLETION CERTIFICATE/COMPLETION CERTIFICATE  Maharaja Appliances.pdf",
    badge: "Architron Group",
  },
  {
    id: "machinery",
    category: "Experience & Certificates",
    title: "Plant, Machinery & Heavy Equipment Inventory",
    issuingAuthority: "Shree Ganesh Enterprises Technical Assets Desk",
    description:
      "Complete register of owned grooving machines, threading rigs, pipe cutters, pressure test pumps, and scaffolding.",
    pdfUrl:
      "/credential/3 Past Experience & Work Credibility/6 Machinery & equipment list.pdf",
    badge: "Owned Assets",
  },
  {
    id: "sge-ppt",
    category: "Corporate Deck",
    title: "SGE Corporate Presentation & Capability Deck (2025)",
    issuingAuthority: "Shree Ganesh Enterprises Management",
    description:
      "Comprehensive 2025 presentation deck detailing corporate history, client portfolio, engineering methodology, and credentials.",
    pdfUrl: "/credential/SGE PPT 2025.pdf",
    badge: "Full Profile Deck",
  },
];
