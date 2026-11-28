import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Patient Services",
  description: "Patient portal services and care resources at Team 07 Hospital.",
  robots: { index: false, follow: false },
};

export default function PatientsPage() {
  return (
    <div>
      <h1>Patient Services</h1>
      <p>
        Patient-specific services are not available yet. This page does not
        provide access to patient records.
      </p>
    </div>
  );
}