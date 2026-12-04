import type { Metadata } from "next";
import { Suspense } from "react";

import SpecialistList from "../../components/specialists/SpecialistList";
import SpecialistSearch from "../../components/specialists/SpecialistSearch";
import { SpecialistsResultsSkeleton } from "../../components/ui/Skeletons";
import {
  getSpecialties,
  searchSpecialists,
  specialistSearchSchema,
} from "../../lib/specialists";

export const metadata: Metadata = {
  title: "Find a Doctor",
  description:
    "Browse healthcare professionals by medical specialty and view hospital affiliations across the Team 07 Hospital network.",
  openGraph: {
    title: "Find a Doctor | Team 07 Hospital",
    description:
      "Browse healthcare professionals by medical specialty and view hospital affiliations across the Team 07 Hospital network.",
    url: "/specialists",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

type DirectorySearchParams = {
  q?: string | string[];
  specialty?: string | string[];
};

interface SpecialistsPageProps {
  searchParams: Promise<DirectorySearchParams>;
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

async function SpecialistDirectory({ searchParams }: SpecialistsPageProps) {
  const params = await searchParams;
  const filters = specialistSearchSchema.parse({
    q: firstValue(params.q).trim().slice(0, 100),
    specialty: firstValue(params.specialty),
  });
  const [specialties, specialists] = await Promise.all([
    getSpecialties(),
    searchSpecialists(filters),
  ]);

  return (
    <>
      <SpecialistSearch
        initialQuery={filters.q}
        initialSpecialty={filters.specialty}
        specialties={specialties}
      />
      <SpecialistList specialists={specialists} />
    </>
  );
}

export default function SpecialistsPage({
  searchParams,
}: SpecialistsPageProps) {
  return (
    <>
      <div className="specialists-page">
        <section aria-labelledby="specialists-page-title">
          <header className="specialists-page__header">
            <p className="specialists-page__eyebrow">Care across our network</p>
            <h1 id="specialists-page-title">Find a doctor</h1>
            <p className="specialists-page__description">
              Search doctors by name or specialty and see their associated
              hospital.
            </p>
          </header>

          <Suspense fallback={<SpecialistsResultsSkeleton />}>
            <SpecialistDirectory searchParams={searchParams} />
          </Suspense>
        </section>
      </div>

      <style>{`
        .specialists-page {
          width: min(1180px, calc(100% - 2rem));
          margin-inline: auto;
          padding-block: clamp(1.5rem, 4vw, 3.5rem);
        }

        .specialists-page__header {
          margin-bottom: 1.5rem;
        }

        .specialists-page__eyebrow {
          margin: 0 0 0.65rem;
          color: var(--color-primary);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
        }

        .specialists-page__header h1 {
          margin: 0;
        }

        .specialists-page__description {
          max-width: 680px;
          margin: 0.75rem 0 0;
          color: var(--color-muted);
          line-height: 1.7;
        }

        @media (max-width: 600px) {
          .specialists-page {
            width: calc(100% - 1.25rem);
            padding-block: 1.25rem 2rem;
          }
        }
      `}</style>
    </>
  );
}
