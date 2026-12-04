import type { Metadata } from "next";
import Link from "next/link";

import DoubleChevronIcon from "../../components/ui/DoubleChevronIcon";
import { getHospitals } from "../../lib/hospitals-db";

export const metadata: Metadata = {
  title: "Hospital Locations",
  description:
    "Explore hospital facilities and regional care centers in the Team 07 Hospital network.",
  openGraph: {
    title: "Hospital Locations | Team 07 Hospital",
    description:
      "Explore hospital facilities and regional care centers in the Team 07 Hospital network.",
    url: "/hospitals",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

export default async function HospitalsPage() {
  const hospitalLocations = await HospitalLocationList();

  return (
    <>
      <div className="hospital-directory">
        <header className="hospital-directory__header">
          <p className="hospital-directory__eyebrow">Our hospital network</p>
          <h1 id="hospital-directory-title">Hospital locations</h1>
          <p className="hospital-directory__intro">
            Explore our care locations and find the services that are right for
            you. Each hospital is part of the Team 07 Hospital network.
          </p>
        </header>

        {hospitalLocations}
      </div>

      <style>{`
        .hospital-directory {
          width: min(1180px, calc(100% - 2rem));
          margin-inline: auto;
          padding-block: clamp(1.5rem, 4vw, 3.5rem);
        }

        .hospital-directory__header {
          max-width: 720px;
        }

        .hospital-directory__eyebrow,
        .hospital-card__eyebrow {
          margin: 0 0 0.65rem;
          color: var(--color-primary);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
        }

        .hospital-directory__header h1 {
          margin: 0;
        }

        .hospital-directory__intro {
          margin: 0.75rem 0 0;
          color: var(--color-muted);
          line-height: 1.7;
        }

        .hospital-directory__count {
          margin: 1.75rem 0 1rem;
          color: var(--color-muted);
          font-size: 0.95rem;
          font-weight: 600;
        }

        .hospital-directory__list {
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
          list-style: none;
        }

        .hospital-directory__item {
          min-width: 0;
          height: 100%;
        }

        .hospital-card {
          height: 100%;
          padding: clamp(1.1rem, 3vw, 1.5rem);
          display: flex;
          flex-direction: column;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-section);
          box-shadow: var(--shadow-section);
        }

        .hospital-card__content {
          flex: 1;
        }

        .hospital-card__name {
          margin: 0;
          font-size: 1.3rem;
          overflow-wrap: anywhere;
        }

        .hospital-card__description {
          margin: 0.75rem 0 1.25rem;
          color: var(--color-muted);
          line-height: 1.65;
        }

        .hospital-card__location h3 {
          margin: 0 0 0.4rem;
          font-size: 0.95rem;
        }

        .hospital-card__location address {
          display: flex;
          flex-direction: column;
          color: var(--color-muted);
          font-size: 0.95rem;
          font-style: normal;
          line-height: 1.6;
        }

        .hospital-card__actions {
          margin-top: 1.25rem;
          padding-top: 1rem;
          display: flex;
          flex-wrap: wrap;
          gap: 0.7rem 1.25rem;
          border-top: 1px solid var(--color-border);
        }

        .hospital-card__action {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: var(--color-primary);
          font-weight: 700;
          text-decoration: none;
        }

        .hospital-card__action:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .hospital-card__action--secondary {
          color: var(--color-muted);
        }

        .hospital-card__arrow {
          width: 16px;
          height: 16px;
          flex: 0 0 16px;
          color: var(--color-primary);
        }

        .hospital-directory__empty {
          padding: clamp(1.5rem, 4vw, 2.5rem);
          background: var(--color-surface);
          border: 1px dashed var(--color-border);
          border-radius: var(--radius-section);
          text-align: center;
        }

        .hospital-directory__empty h2 {
          margin: 0;
        }

        .hospital-directory__empty p {
          margin: 0.7rem 0;
          color: var(--color-muted);
        }

        .hospital-directory__empty a {
          font-weight: 700;
        }

        @media (max-width: 760px) {
          .hospital-directory__list {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 600px) {
          .hospital-directory {
            width: calc(100% - 1.25rem);
            padding-block: 1.25rem 2rem;
          }
        }
      `}</style>
    </>
  );
}

async function HospitalLocationList() {
  const hospitals = await getHospitals();

  return (
    <>
      <p className="hospital-directory__count" aria-live="polite">
        {hospitals.length}{" "}
        {hospitals.length === 1 ? "location" : "locations"} in our network
      </p>

      {hospitals.length > 0 ? (
        <ul
          className="hospital-directory__list"
          aria-labelledby="hospital-directory-title"
        >
          {hospitals.map((hospital) => (
            <li className="hospital-directory__item" key={hospital.id}>
              <article className="hospital-card">
                <div className="hospital-card__content">
                  <p className="hospital-card__eyebrow">Team 07 Hospital</p>
                  <h2 className="hospital-card__name">{hospital.name}</h2>
                  <p className="hospital-card__description">
                    {hospital.description}
                  </p>

                  <div className="hospital-card__location">
                    <h3>Location</h3>
                    <address>
                      <span>{hospital.location.address}</span>
                      <span>
                        {hospital.location.city}, {hospital.location.region}
                      </span>
                      <span>{hospital.location.country}</span>
                    </address>
                  </div>
                </div>

                <nav
                  className="hospital-card__actions"
                  aria-label={`Services for ${hospital.name}`}
                >
                  <Link className="hospital-card__action" href="/specialists">
                    Browse specialists
                    <DoubleChevronIcon className="hospital-card__arrow" />
                  </Link>
                  <Link
                    className="hospital-card__action hospital-card__action--secondary"
                    href="/appointments"
                  >
                    Appointments
                    <DoubleChevronIcon className="hospital-card__arrow" />
                  </Link>
                </nav>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <section className="hospital-directory__empty" role="status">
          <h2>No hospital locations are available right now</h2>
          <p>
            Please check back later, or explore our other patient services.
          </p>
          <Link href="/specialists">Browse specialists</Link>
        </section>
      )}
    </>
  );
}
