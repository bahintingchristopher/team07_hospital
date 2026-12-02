import type { Metadata } from "next";
import { MedicineCatalog } from "../../components/MedicineCatalog";
import { getHospitals } from "../../lib/hospitals-db";
import { getMedicines } from "../../lib/medicines";

export const metadata: Metadata = {
  title: "Medicine Catalog",
  description:
    "Search medications, review dosage and prescription requirements, and check real-time stock across hospital locations.",
  openGraph: {
    title: "Medicine Catalog | Team 07 Hospital",
    description:
      "Search medications, review dosage and prescription requirements, and check real-time stock across hospital locations.",
    type: "website",
  },
};

export default async function MedicinesPage() {
  const medicines = getMedicines();
  const hospitals = await getHospitals();

  return <MedicineCatalog initialMedicines={medicines} hospitals={hospitals} />;
}