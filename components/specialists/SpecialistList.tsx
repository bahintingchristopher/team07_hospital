import Link from "next/link";

import type { SpecialistWithHospital } from "../../lib/specialists";
import SpecialistCard from "./SpecialistCard";

interface SpecialistListProps {
  specialists: SpecialistWithHospital[];
}

export default function SpecialistList({ specialists }: SpecialistListProps) {
  const count = specialists.length;

  return (
    <>
      <p
        aria-live="polite"
        className="mb-4 text-sm font-semibold text-(--color-muted)"
      >
        {count} {count === 1 ? "doctor" : "doctors"} found
      </p>
      {count > 0 ? (
        <ul className="specialist-list" aria-label="Doctors">
          {specialists.map((specialist) => (
            <li className="specialist-list__item" key={specialist.id}>
              <SpecialistCard
                hospital={specialist.hospital}
                specialist={specialist}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="specialist-list__empty">
          <p role="status" className="m-0">
            No doctors match your search.
          </p>
          <Link
            href="/specialists"
            className="mt-3 inline-block rounded-sm font-semibold text-(--color-primary) underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            Clear filters
          </Link>
        </div>
      )}

      <style>{`
        .specialist-list {
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
          list-style: none;
        }

        .specialist-list__item {
          min-width: 0;
          height: 100%;
        }

        .specialist-list__empty {
          margin: 0;
          padding: 1.5rem;
          background: var(--color-surface);
          color: var(--color-muted);
          border: 1px dashed var(--color-border);
          border-radius: var(--radius-section);
          line-height: 1.65;
          text-align: center;
        }

        @media (max-width: 900px) {
          .specialist-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .specialist-list {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>
    </>
  );
}
