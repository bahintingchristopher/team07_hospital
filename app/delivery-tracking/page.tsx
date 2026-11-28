import type { Metadata } from "next";
import { DeliveryTracker } from "../../components/DeliveryTracker";
import { getAllDeliveryRequests } from "../../lib/deliveries";
import { getHospitals } from "../../lib/hospitals-db";
import { getMedicines } from "../../lib/medicines";
import { getPatients } from "../../lib/patients";

export const metadata: Metadata = {
  title: "Medicine Delivery Tracking",
  description:
    "Track prescription and pharmacy delivery requests, fulfillment status, and destination hospital details.",
  openGraph: {
    title: "Medicine Delivery Tracking | Team 07 Hospital",
    description:
      "Track prescription and pharmacy delivery requests, fulfillment status, and destination hospital details.",
    type: "website",
  },
};

export default async function DeliveryTrackingPage() {
  const [deliveries, hospitals, patients] = await Promise.all([
    getAllDeliveryRequests(),
    getHospitals(),
    getPatients(),
  ]);
  const medicines = getMedicines();

  return (
    <DeliveryTracker
      allDeliveries={deliveries}
      hospitals={hospitals}
      patients={patients}
      medicines={medicines}
    />
  );
}