import type { Metadata } from "next";
// app/account/page.tsx

import { redirect } from "next/navigation";
import { Suspense } from "react";

import AccountPanel from "../../components/auth/AccountPanel";
import { ButtonStyles } from "../../components/ui/Button";
import { AccountSkeleton } from "../../components/ui/Skeletons";
import { getOAuthProviderOptions } from "../../lib/auth/auth";
import { getCurrentUser } from "../../lib/auth/current-user";
import { getAuthErrorMessage } from "../../lib/auth/error-messages";
import { getLinkedProviders } from "../../lib/auth/users";

export const metadata: Metadata = {
  title: "My Account",
  description:
    "Manage your Team 07 Hospital profile, linked sign-in providers, and patient account settings.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "My Account | Team 07 Hospital",
    description:
      "Manage your Team 07 Hospital profile, linked sign-in providers, and patient account settings.",
    url: "/account",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

interface AccountPageProps {
  searchParams: Promise<{
    linked?: string | string[];
    error?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function AccountContent({ searchParams }: AccountPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/account");
  }

  const [query, linkedProviders] = await Promise.all([
    searchParams,
    getLinkedProviders(user.id),
  ]);

  return (
    <AccountPanel
      user={user}
      providers={getOAuthProviderOptions()}
      linkedProviders={linkedProviders}
      successMessage={
        firstValue(query.linked) === "1" ? "Your account was connected." : null
      }
      errorMessage={getAuthErrorMessage(firstValue(query.error))}
    />
  );
}

export default function AccountPage({ searchParams }: AccountPageProps) {
  return (
    <>
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-16">
        <Suspense fallback={<AccountSkeleton />}>
          <AccountContent searchParams={searchParams} />
        </Suspense>
      </div>

      <ButtonStyles />
    </>
  );
}