import type { Metadata } from "next";
import HomeHero from "../components/home/HomeHero";
import HospitalNetwork from "../components/home/HospitalNetwork";
import MedicineDelivery from "../components/home/MedicineDelivery";
import QuickAccess from "../components/home/QuickAccess";
import { ButtonStyles } from "../components/ui/Button";
import { NavigationCardStyles } from "../components/ui/NavigationCard";
import { SectionHeadingStyles } from "../components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Home | Team 07 Hospital",
  description:
    "Access the Team 07 Hospital network, connect with medical specialists, schedule appointments, and request home medicine delivery.",
  openGraph: {
    title: "Team 07 Hospital — Patient Services Portal",
    description:
      "Access the Team 07 Hospital network, connect with medical specialists, schedule appointments, and request home medicine delivery.",
    url: "/",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <div className="home-page">
        <HomeHero />
        <QuickAccess />
        <MedicineDelivery />
        <HospitalNetwork />
      </div>

      <ButtonStyles />
      <SectionHeadingStyles />
      <NavigationCardStyles />

      <style>{`
        .home-page {
          width: min(1180px, calc(100% - 2rem));
          margin-inline: auto;
          padding-block: clamp(1.5rem, 4vw, 3.5rem);
          display: flex;
          flex-direction: column;
          gap: clamp(2rem, 5vw, 4rem);
        }

        @media (max-width: 760px) {
          .home-page {
            gap: 2.5rem;
          }
        }

        @media (max-width: 600px) {
          .home-page {
            width: calc(100% - 1.25rem);
            padding-block: 1rem 2rem;
          }
        }
      `}</style>
    </>
  );
}