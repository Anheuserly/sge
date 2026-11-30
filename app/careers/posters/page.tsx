import HiringPosterStudio from "@/components/HiringPosterStudio";

export const metadata = {
  alternates: { canonical: "/careers/posters" },
  title: "Hiring Poster Studio | Accountant & MEP Tender Engineer | SGE",
  description:
    "Official Shree Ganesh Enterprises (SGE) recruitment poster templates for Accountant and MEP Engineer & Tender Specialist (Max Age 30, 5 Years Experience) with PNG & PDF export.",
};

export default function HiringPostersPage() {
  return (
    <main>
      <HiringPosterStudio />
    </main>
  );
}
