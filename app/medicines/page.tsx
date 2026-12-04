import type { Metadata } from "next";
import { MedicineCatalog } from "../../components/MedicineCatalog";
import { getHospitals } from "../../lib/hospitals-db";
import { getMedicines } from "../../lib/medicines";

export const metadata: Metadata = {
  title: "Medicine Catalog",
  description:
    "Search medicines, review dosage and prescription requirements, and check stock levels across hospital locations.",
  openGraph: {
    title: "Medicine Catalog | Team 07 Hospital",
    description:
      "Search medicines, review dosage and prescription requirements, and check stock levels across hospital locations.",
    url: "/medicines",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

export default async function MedicinesPage() {
  const [medicines, hospitals] = await Promise.all([
    getMedicines(),
    getHospitals(),
  ]);

  return <MedicineCatalog initialMedicines={medicines} hospitals={hospitals} />;
}