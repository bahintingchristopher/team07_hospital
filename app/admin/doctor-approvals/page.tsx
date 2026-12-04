import type { Metadata } from "next";
import Button, { ButtonStyles } from "../../../components/ui/Button";
import Select, { SelectStyles } from "../../../components/ui/Select";
import {
  approveDoctorAction,
  rejectDoctorAction,
  reopenDoctorAction,
} from "../../../lib/auth/doctor-approval-actions";
import {
  getDoctorApprovalData,
  type DoctorApplication,
} from "../../../lib/auth/doctor-approvals";

export const metadata: Metadata = {
  title: "Doctor Application Approvals",
  description:
    "Review and manage doctor applications for the Team 07 Hospital network.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Doctor Application Approvals | Team 07 Hospital",
    description:
      "Review and manage doctor applications for the Team 07 Hospital network.",
    url: "/admin/doctor-approvals",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

interface DoctorApprovalsPageProps {
  searchParams: Promise<{
    success?: string | string[];
    error?: string | string[];
  }>;
}

const SUCCESS_MESSAGES: Record<string, string> = {
  approved: "Doctor application approved.",
  rejected: "Doctor application rejected.",
  reopened: "Doctor application reopened.",
};

const ERROR_MESSAGES: Record<string, string> = {
  ApplicationUnavailable:
    "That application has changed. Refresh the page and try again.",
  InvalidForm: "The submitted application or specialist was invalid.",
  SpecialistAlreadyAssigned:
    "That specialist profile is already linked to another doctor account. Choose another profile.",
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function submittedDate(value: DoctorApplication["createdAt"]): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toISOString().slice(0, 10);
}

function ApplicationDetails({ application }: { application: DoctorApplication }) {
  return (
    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[8rem_1fr]">
      <dt className="font-semibold text-(--color-muted)">Email</dt>
      <dd className="m-0 break-words">{application.email}</dd>
      <dt className="font-semibold text-(--color-muted)">Registered</dt>
      <dd className="m-0">{submittedDate(application.createdAt)}</dd>
    </dl>
  );
}

export default async function DoctorApprovalsPage({
  searchParams,
}: DoctorApprovalsPageProps) {
  const [query, approvalData] = await Promise.all([
    searchParams,
    getDoctorApprovalData(),
  ]);
  const successMessage =
    SUCCESS_MESSAGES[firstValue(query.success) ?? ""] ?? null;
  const errorMessage = ERROR_MESSAGES[firstValue(query.error) ?? ""] ?? null;

  return (
    <>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-16">
        <p className="m-0 mb-2 text-xs font-bold tracking-[0.09em] text-(--color-primary) uppercase">
          Administration
        </p>
        <h1 className="m-0">Doctor applications</h1>
        <p className="mt-2 mb-0 text-(--color-muted)">
          Review applications and link approved accounts to an existing
          specialist profile.
        </p>

        {successMessage ? (
          <p
            role="status"
            className="mt-5 rounded-(--radius-control) border border-(--color-primary) bg-(--color-primary-soft) px-4 py-3 text-sm font-semibold text-(--color-primary)"
          >
            {successMessage}
          </p>
        ) : null}
        {errorMessage ? (
          <p
            role="alert"
            className="mt-5 rounded-(--radius-control) border border-(--color-danger) bg-red-50 px-4 py-3 text-sm font-semibold text-(--color-danger)"
          >
            {errorMessage}
          </p>
        ) : null}

        <section aria-labelledby="pending-applications-title" className="mt-8">
          <h2 id="pending-applications-title">Pending applications</h2>
          {approvalData.pendingApplications.length === 0 ? (
            <p className="text-(--color-muted)">There are no pending applications.</p>
          ) : (
            <ul className="m-0 grid list-none gap-4 p-0">
              {approvalData.pendingApplications.map((application) => (
                <li
                  className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) sm:p-6"
                  key={application.id}
                >
                  <h3 className="m-0">{application.name}</h3>
                  <ApplicationDetails application={application} />
                  <div className="mt-5 flex flex-wrap items-end gap-3">
                    <form
                      action={approveDoctorAction}
                      className="grid min-w-64 flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                    >
                      <input
                        type="hidden"
                        name="applicationId"
                        value={application.id}
                      />
                      <Select
                        id={`specialist-${application.id}`}
                        name="specialistId"
                        label="Link specialist profile"
                        options={approvalData.availableSpecialists.map(
                          (specialist) => ({
                            value: specialist.id,
                            label: `${specialist.name} - ${specialist.specialty} (${specialist.hospitalName})`,
                          }),
                        )}
                        placeholder={
                          approvalData.availableSpecialists.length > 0
                            ? "Choose a specialist"
                            : "No unassigned specialist profiles"
                        }
                        required
                        disabled={approvalData.availableSpecialists.length === 0}
                      />
                      <Button
                        type="submit"
                        disabled={approvalData.availableSpecialists.length === 0}
                      >
                        Approve
                      </Button>
                    </form>
                    <form action={rejectDoctorAction}>
                      <input
                        type="hidden"
                        name="applicationId"
                        value={application.id}
                      />
                      <Button type="submit" variant="secondary">
                        Reject
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="rejected-applications-title" className="mt-10">
          <h2 id="rejected-applications-title">Rejected applications</h2>
          {approvalData.rejectedApplications.length === 0 ? (
            <p className="text-(--color-muted)">There are no rejected applications.</p>
          ) : (
            <ul className="m-0 grid list-none gap-4 p-0">
              {approvalData.rejectedApplications.map((application) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) sm:p-6"
                  key={application.id}
                >
                  <div>
                    <h3 className="m-0">{application.name}</h3>
                    <ApplicationDetails application={application} />
                  </div>
                  <form action={reopenDoctorAction}>
                    <input
                      type="hidden"
                      name="applicationId"
                      value={application.id}
                    />
                    <Button type="submit" variant="secondary">
                      Reopen application
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <ButtonStyles />
      <SelectStyles />
    </>
  );
}
