import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://team07-hospital-tau.vercel.app"),
  title: {
    default: "Team 07 Hospital",
    template: "%s | Team 07 Hospital",
  },
  description:
    "A patient-facing hospital network portal for finding specialists, booking appointments, browsing medicines, and tracking deliveries.",
  openGraph: {
    title: "Team 07 Hospital",
    description:
      "A patient-facing hospital network portal for finding specialists, booking appointments, browsing medicines, and tracking deliveries.",
    url: "/",
    siteName: "Team 07 Hospital",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="site-body">
        <Header />

        <main className="site-main">{children}</main>

        <Footer />
      </body>
    </html>
  );
}