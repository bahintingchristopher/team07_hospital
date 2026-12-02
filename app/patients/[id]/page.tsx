import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Patient Details",
  description: "Patient service details at Team 07 Hospital.",
  robots: { index: false, follow: false },
};

export default function PatientDetailsPage() {
  return (
    <div>
      <h1>Patient services coming soon</h1>
      <p>
        Patient-specific functionality is not implemented, and this page does
        not display patient information.
      </p>
    </div>
  );
}