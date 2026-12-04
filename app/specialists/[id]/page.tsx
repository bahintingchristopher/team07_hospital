import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import DoctorAvailabilityPanel from "../../../components/availability/DoctorAvailabilityPanel";
import SpecialistDetail from "../../../components/specialists/SpecialistDetail";
import { SpecialistProfileSkeleton } from "../../../components/ui/Skeletons";
import { getSpecialistWithHospitalById } from "../../../lib/specialists";

export async function generateMetadata({
  params,
}: SpecialistPageProps): Promise<Metadata> {
  const { id } = await params;
  const specialist = await getSpecialistWithHospitalById(id);

  if (!specialist) {
    return {
      title: "Specialist Not Found",
      description: "The requested specialist profile could not be found.",
      robots: { index: false, follow: false },
      openGraph: {
        title: "Specialist Not Found | Team 07 Hospital",
        description: "The requested specialist profile could not be found.",
        url: `/specialists/${id}`,
        siteName: "Team 07 Hospital",
        type: "website",
      },
    };
  }

  const hospitalLabel = ` at ${specialist.hospital.name}`;
  const description = `View profile, specialty details, and appointment availability for ${specialist.name} (${specialist.specialty})${hospitalLabel}.`;

  return {
    title: `${specialist.name} — ${specialist.specialty}`,
    description,
    openGraph: {
      title: `${specialist.name} — ${specialist.specialty} | Team 07 Hospital`,
      description,
      url: `/specialists/${id}`,
      siteName: "Team 07 Hospital",
      type: "profile",
    },
  };
}

interface SpecialistPageProps {
  params: Promise<{ id: string }>;
}

async function SpecialistProfile({ params }: SpecialistPageProps) {
  const { id } = await params;
  const specialist = await getSpecialistWithHospitalById(id);

  if (!specialist) {
    notFound();
  }

  return (
    <>
      <SpecialistDetail
        hospital={specialist.hospital}
        specialist={specialist}
      />

      <DoctorAvailabilityPanel
        doctorId={specialist.id}
        doctorName={specialist.name}
      />
    </>
  );
}

export default function SpecialistPage({ params }: SpecialistPageProps) {
  return (
    <>
      <div className="specialist-profile-page">
        <Suspense fallback={<SpecialistProfileSkeleton />}>
          <SpecialistProfile params={params} />
        </Suspense>
      </div>

      <style>{`
        .specialist-profile-page {
          width: min(900px, calc(100% - 2rem));
          margin-inline: auto;
          padding-block: clamp(1.5rem, 5vw, 3.5rem);
        }

        @media (max-width: 600px) {
          .specialist-profile-page {
            width: calc(100% - 1.25rem);
            padding-block: 1.25rem 2rem;
          }
        }
      `}</style>
    </>
  );
}
