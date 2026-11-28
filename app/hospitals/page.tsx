import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Hospital Locations",
  description:
    "Explore hospital facilities and regional care centers in the Team 07 Hospital network.",
  robots: { index: false, follow: false },
};

export default function HospitalsPage() {
  return (
    <section>
      <h1>Hospitals</h1>
      <p>Hospital network page coming soon.</p>
    </section>
  );
}
