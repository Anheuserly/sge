import HiringPosterStudio from "@/components/HiringPosterStudio";

export const metadata = {
  alternates: { canonical: "/careers/posters" },
  title: "Hiring Poster Studio | Accountant, MEP Tender, Site Engineer & AutoCAD 3D | SGE",
  description:
    "Official Shree Ganesh Enterprises (SGE) recruitment poster templates for Accountant, MEP Engineer & Tender Specialist (Max Age 30, 5 Years Experience), Site Engineer, and AutoCAD + 3ds Max 3D Draftsman with PNG & PDF export.",
};

export default function HiringPostersPage() {
  return (
    <main>
      <HiringPosterStudio />
    </main>
  );
}
