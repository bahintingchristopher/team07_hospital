import type { Metadata } from "next";
import { DeliveryTracker } from "../../components/DeliveryTracker";
import { getSignedInPatientSession } from "../../lib/auth/session";
import { getDeliveryRequestsForPatient } from "../../lib/deliveries";
import { getHospitals } from "../../lib/hospitals-db";
import { getMedicines } from "../../lib/medicines";

export const metadata: Metadata = {
  title: "Medicine Delivery Tracking",
  description:
    "Track prescription and pharmacy delivery requests, fulfillment status, and destination hospital details.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Medicine Delivery Tracking | Team 07 Hospital",
    description:
      "Track prescription and pharmacy delivery requests, fulfillment status, and destination hospital details.",
    url: "/delivery-tracking",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

export default async function DeliveryTrackingPage() {
  const session = await getSignedInPatientSession();
  const [deliveries, hospitals, medicines] = await Promise.all([
    session?.patientId
      ? getDeliveryRequestsForPatient(session.patientId)
      : Promise.resolve([]),
    getHospitals(),
    getMedicines(),
  ]);

  return (
    <DeliveryTracker
      allDeliveries={deliveries}
      hospitals={hospitals}
      patientId={session?.patientId ?? null}
      medicines={medicines}
    />
  );
}