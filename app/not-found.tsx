import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested Team 07 Hospital page could not be found.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>The requested page is not available yet.</p>
      <Link href="/">Return to home</Link>
    </main>
  );
}