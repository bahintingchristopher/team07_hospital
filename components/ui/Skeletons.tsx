import type { ReactNode } from "react";

interface SkeletonRegionProps {
  label: string;
  children: ReactNode;
  className?: string;
}

interface SkeletonBlockProps {
  className: string;
}

function SkeletonRegion({
  label,
  children,
  className,
}: SkeletonRegionProps) {
  return (
    <div aria-busy="true" role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function SkeletonBlock({ className }: SkeletonBlockProps) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded bg-(--color-border) motion-safe:animate-pulse ${className}`}
    />
  );
}

function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) ${className}`}
    >
      <SkeletonBlock className="h-4 w-1/3" />
      <SkeletonBlock className="mt-4 h-6 w-3/4" />
      <SkeletonBlock className="mt-3 h-4 w-1/2" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    </div>
  );
}

export function SpecialistsResultsSkeleton() {
  return (
    <SkeletonRegion
      label="Loading doctors…"
      className="grid gap-5"
    >
      <div
        aria-hidden="true"
        className="grid gap-4 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-4 shadow-(--shadow-section) sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.7fr)_auto] sm:items-end"
      >
        <SkeletonBlock className="h-16 w-full" />
        <SkeletonBlock className="h-16 w-full" />
        <SkeletonBlock className="h-11 w-28" />
      </div>
      <SkeletonBlock className="h-4 w-32" />
      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 10 }, (_, index) => (
          <div
            className="min-h-64 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section)"
            key={index}
          >
            <SkeletonBlock className="h-12 w-12 rounded-full" />
            <SkeletonBlock className="mt-4 h-3 w-16" />
            <SkeletonBlock className="mt-3 h-6 w-3/4" />
            <SkeletonBlock className="mt-3 h-5 w-1/2 rounded-full" />
            <SkeletonBlock className="mt-8 h-3 w-2/5" />
            <SkeletonBlock className="mt-3 h-4 w-4/5" />
            <SkeletonBlock className="mt-5 h-4 w-1/3" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function SpecialistProfileSkeleton() {
  return (
    <SkeletonRegion label="Loading specialist profile…" className="grid gap-6">
      <div className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-6 shadow-(--shadow-section) sm:p-10">
        <SkeletonBlock className="h-3 w-32" />
        <SkeletonBlock className="mt-4 h-9 w-3/5" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-24 w-full" />
        </div>
        <SkeletonBlock className="mt-6 h-11 w-48" />
        <SkeletonBlock className="mt-4 h-5 w-36" />
      </div>
      <div className="grid gap-2">
        <SkeletonBlock className="h-7 w-3/5" />
        <SkeletonBlock className="h-4 w-4/5" />
      </div>
      <div className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section)">
        <SkeletonBlock className="h-6 w-2/3" />
        <SkeletonBlock className="mt-3 h-4 w-3/4" />
        <div aria-hidden="true" className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <SkeletonBlock className="h-16 w-full rounded-xl" key={index} />
          ))}
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function AppointmentsSkeleton() {
  return (
    <SkeletonRegion
      label="Loading appointments…"
      className="mx-auto w-[min(900px,calc(100%-2rem))] py-8 sm:py-14"
    >
      <div className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-6 shadow-(--shadow-section) sm:p-10">
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="mt-4 h-9 w-2/5" />
        <SkeletonBlock className="mt-3 h-4 w-4/5" />
        <div className="mt-6 flex flex-wrap gap-3">
          <SkeletonBlock className="h-11 w-44" />
          <SkeletonBlock className="h-11 w-44" />
        </div>
      </div>
      <SkeletonBlock className="mt-8 h-7 w-56" />
      <div aria-hidden="true" className="mt-4 grid gap-4">
        {Array.from({ length: 3 }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function NewAppointmentSkeleton() {
  return (
    <SkeletonRegion label="Loading appointment booking…" className="grid gap-6">
      <SkeletonBlock className="h-4 w-4/5" />
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            className="rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) p-4"
            key={index}
          >
            <SkeletonBlock className="h-5 w-3/4" />
            <SkeletonBlock className="mt-3 h-4 w-1/2" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function AccountSkeleton() {
  return (
    <SkeletonRegion
      label="Loading your account…"
      className="mx-auto w-full max-w-2xl rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-6 shadow-(--shadow-section) sm:p-10"
    >
      <SkeletonBlock className="h-3 w-40" />
      <SkeletonBlock className="mt-4 h-8 w-2/5" />
      <SkeletonBlock className="mt-3 h-4 w-3/4" />
      <div aria-hidden="true" className="mt-8 grid gap-4">
        {Array.from({ length: 3 }, (_, index) => (
          <SkeletonBlock className="h-8 w-full" key={index} />
        ))}
      </div>
      <SkeletonBlock className="mt-8 h-6 w-40" />
      <div aria-hidden="true" className="mt-4 grid gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <SkeletonBlock className="h-12 w-full" key={index} />
        ))}
      </div>
      <SkeletonBlock className="mt-8 h-11 w-28" />
    </SkeletonRegion>
  );
}

export function DoctorApprovalsSkeleton() {
  return (
    <SkeletonRegion
      label="Loading doctor applications…"
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-16"
    >
      <SkeletonBlock className="h-3 w-28" />
      <SkeletonBlock className="mt-4 h-9 w-2/5" />
      <SkeletonBlock className="mt-3 h-4 w-4/5" />
      <SkeletonBlock className="mt-10 h-7 w-56" />
      <div aria-hidden="true" className="mt-4 grid gap-4">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) sm:p-6"
            key={index}
          >
            <SkeletonBlock className="h-6 w-2/5" />
            <SkeletonBlock className="mt-4 h-4 w-3/5" />
            <SkeletonBlock className="mt-3 h-4 w-2/5" />
            <div className="mt-5 flex flex-wrap gap-3">
              <SkeletonBlock className="h-11 min-w-64 flex-1" />
              <SkeletonBlock className="h-11 w-24" />
              <SkeletonBlock className="h-11 w-24" />
            </div>
          </div>
        ))}
      </div>
      <SkeletonBlock className="mt-10 h-7 w-52" />
      <div aria-hidden="true" className="mt-4 grid gap-4">
        {Array.from({ length: 1 }, (_, index) => (
          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) sm:p-6"
            key={index}
          >
            <div className="grid flex-1 gap-3">
              <SkeletonBlock className="h-6 w-2/5" />
              <SkeletonBlock className="h-4 w-3/5" />
              <SkeletonBlock className="h-4 w-2/5" />
            </div>
            <SkeletonBlock className="h-11 w-48" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function MedicineCatalogSkeleton() {
  return (
    <SkeletonRegion
      label="Loading medicine catalog…"
      className="mx-auto w-[min(1120px,calc(100%-2rem))] py-8 sm:py-12"
    >
      <SkeletonBlock className="h-3 w-32" />
      <SkeletonBlock className="mt-4 h-10 w-2/5" />
      <SkeletonBlock className="mt-3 h-4 w-3/5" />
      <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 sm:p-5">
        <SkeletonBlock className="h-11 min-w-64 flex-1" />
        <SkeletonBlock className="h-11 w-52" />
        <SkeletonBlock className="h-5 w-28" />
      </div>
      <div aria-hidden="true" className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            className="min-h-72 rounded-2xl border border-(--color-border) bg-(--color-surface) p-5 shadow-sm"
            key={index}
          >
            <SkeletonBlock className="h-6 w-2/5 rounded-full" />
            <SkeletonBlock className="mt-5 h-6 w-4/5" />
            <SkeletonBlock className="mt-3 h-4 w-2/5" />
            <div className="mt-5 grid gap-2">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
              <SkeletonBlock className="h-4 w-3/4" />
            </div>
            <div className="mt-8 flex justify-between border-t border-(--color-border) pt-4">
              <SkeletonBlock className="h-6 w-16" />
              <SkeletonBlock className="h-9 w-28" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function DeliveryTrackingSkeleton() {
  return (
    <SkeletonRegion
      label="Loading delivery tracking…"
      className="mx-auto w-[min(920px,calc(100%-2rem))] py-8 sm:py-12"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="grid flex-1 gap-3">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="h-10 w-3/4" />
          <SkeletonBlock className="h-4 w-4/5" />
        </div>
        <SkeletonBlock className="h-11 w-48" />
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-(--color-border) bg-(--color-primary-soft) p-4">
        <div className="grid flex-1 gap-2">
          <SkeletonBlock className="h-4 w-48" />
          <SkeletonBlock className="h-3 w-3/4" />
        </div>
        <SkeletonBlock className="h-11 w-60" />
      </div>
      <div className="flex flex-wrap gap-3">
        <SkeletonBlock className="h-11 min-w-64 flex-1" />
        <SkeletonBlock className="h-11 w-40" />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <SkeletonBlock className="h-4 w-44" />
        {Array.from({ length: 2 }, (_, index) => (
          <SkeletonBlock className="h-9 w-40 rounded-full" key={index} />
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-(--color-border) bg-(--color-surface) p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap justify-between gap-4">
          <div className="grid gap-3">
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="h-7 w-40" />
            <SkeletonBlock className="h-4 w-48" />
          </div>
          <SkeletonBlock className="h-8 w-36 rounded-full" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="grid gap-2" key={index}>
              <SkeletonBlock className="h-3 w-2/3" />
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
            </div>
          ))}
        </div>
        <SkeletonBlock className="mt-8 h-6 w-40" />
        <div aria-hidden="true" className="mt-4 grid gap-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="flex gap-3" key={index}>
              <SkeletonBlock className="h-5 w-5 shrink-0 rounded-full" />
              <div className="grid flex-1 gap-2">
                <SkeletonBlock className="h-4 w-3/5" />
                <SkeletonBlock className="h-3 w-2/5" />
              </div>
            </div>
          ))}
        </div>
        <SkeletonBlock className="mt-8 h-6 w-44" />
        <div aria-hidden="true" className="mt-4 grid gap-3">
          {Array.from({ length: 2 }, (_, index) => (
            <SkeletonBlock className="h-12 w-full" key={index} />
          ))}
        </div>
        <SkeletonBlock className="mt-6 h-11 w-52" />
      </div>
    </SkeletonRegion>
  );
}

export function BookingSlotsSkeleton() {
  return (
    <SkeletonRegion label="Loading available times…" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <SkeletonBlock className="h-11 w-full" key={index} />
      ))}
    </SkeletonRegion>
  );
}

export function AvailabilitySlotsSkeleton() {
  return (
    <SkeletonRegion
      label="Loading appointment times…"
      className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <SkeletonBlock className="h-16 w-full rounded-xl" key={index} />
      ))}
    </SkeletonRegion>
  );
}
