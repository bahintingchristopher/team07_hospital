"use client";

import { useEffect } from "react";

interface SpecialistsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function SpecialistsError({
  error,
  reset,
}: SpecialistsErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <section
        role="alert"
        className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-6 text-(--color-text) shadow-(--shadow-section)"
      >
        <h1 className="m-0 text-2xl font-bold">Doctor directory unavailable</h1>
        <p className="mb-0 mt-3 text-(--color-muted)">
          We could not load the doctor directory. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 min-h-11 rounded-(--radius-control) bg-(--color-primary) px-4 py-2 font-semibold text-white hover:bg-(--color-primary-hover) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          Try again
        </button>
      </section>
    </div>
  );
}
