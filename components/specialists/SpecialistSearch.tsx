"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface SpecialistSearchProps {
  initialQuery: string;
  initialSpecialty: string;
  specialties: string[];
}

function directoryUrl(pathname: string, params: URLSearchParams): string {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export default function SpecialistSearch({
  initialQuery,
  initialSpecialty,
  specialties,
}: SpecialistSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.toString();
  const currentQuery = searchParams.get("q") ?? "";
  const currentSpecialty = searchParams.get("specialty") ?? "";
  const [formState, setFormState] = useState({
    query: initialQuery,
    specialty: initialSpecialty,
    search: currentSearch,
  });
  const { query, specialty } = formState;

  if (formState.search !== currentSearch) {
    setFormState({
      query: currentQuery,
      specialty: currentSpecialty,
      search: currentSearch,
    });
  }

  useEffect(() => {
    const trimmedQuery = query.trim();
    const params = new URLSearchParams(currentSearch);

    if (trimmedQuery === (params.get("q") ?? "")) {
      return;
    }

    const timeout = setTimeout(() => {
      const nextParams = new URLSearchParams(currentSearch);

      if (trimmedQuery) {
        nextParams.set("q", trimmedQuery);
      } else {
        nextParams.delete("q");
      }

      router.replace(directoryUrl(pathname, nextParams), { scroll: false });
    }, 300);

    return () => clearTimeout(timeout);
  }, [currentSearch, pathname, query, router]);

  function updateSpecialty(value: string) {
    setFormState((state) => ({ ...state, specialty: value }));

    const params = new URLSearchParams(currentSearch);
    const trimmedQuery = query.trim();

    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    } else {
      params.delete("q");
    }

    if (value) {
      params.set("specialty", value);
    } else {
      params.delete("specialty");
    }

    router.replace(directoryUrl(pathname, params), { scroll: false });
  }

  return (
    <form
      action="/specialists"
      method="get"
      className="mb-6 grid gap-4 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-4 shadow-(--shadow-section) sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.7fr)_auto] sm:items-end"
    >
      <div className="grid gap-1">
        <label
          htmlFor="doctor-name"
          className="font-semibold text-(--color-text)"
        >
          Search by doctor name
        </label>
        <input
          id="doctor-name"
          name="q"
          type="search"
          value={query}
          maxLength={100}
          onChange={(event) =>
            setFormState((state) => ({ ...state, query: event.target.value }))
          }
          placeholder="Enter a name"
          className="min-h-11 rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) px-3 py-2 text-(--color-text) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        />
      </div>
      <div className="grid gap-1">
        <label
          htmlFor="doctor-specialty"
          className="font-semibold text-(--color-text)"
        >
          Filter by specialty
        </label>
        <select
          id="doctor-specialty"
          name="specialty"
          value={specialty}
          onChange={(event) => updateSpecialty(event.target.value)}
          className="min-h-11 rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) px-3 py-2 text-(--color-text) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <option value="">All specialties</option>
          {specialties.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="min-h-11 rounded-(--radius-control) bg-(--color-primary) px-4 py-2 font-semibold text-white hover:bg-(--color-primary-hover) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        Search
      </button>
    </form>
  );
}
