import { AuthError } from "next-auth";
import { NextRequest } from "next/server";

import { signIn } from "../../../../lib/auth/auth";
import { signUpSchema, toFieldErrors } from "../../../../lib/auth/schemas";
import { createPasswordUser } from "../../../../lib/auth/users";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { formError: "Enter valid sign-up information." },
      { status: 400 },
    );
  }

  const parsed = signUpSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { fieldErrors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const result = await createPasswordUser(parsed.data);

  if (!result.ok) {
    return Response.json(
      {
        fieldErrors: {
          email: "An account with this email already exists. Sign in instead.",
        },
      },
      { status: 409 },
    );
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
      redirectTo: "/account",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json(
        {
          ok: true,
          signedIn: false,
          message: "Your account was created. Please sign in.",
        },
        { status: 201 },
      );
    }

    throw error;
  }

  return Response.json({ ok: true, signedIn: true }, { status: 201 });
}
