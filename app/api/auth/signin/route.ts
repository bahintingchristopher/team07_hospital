import { AuthError } from "next-auth";
import { NextRequest } from "next/server";

import { signIn } from "../../../../lib/auth/auth";
import {
  safeRedirectPath,
  signInSchema,
  toFieldErrors,
} from "../../../../lib/auth/schemas";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { formError: "Enter valid sign-in information." },
      { status: 400 },
    );
  }

  const parsed = signInSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { fieldErrors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
      redirectTo: safeRedirectPath(
        typeof body === "object" &&
          body !== null &&
          "callbackUrl" in body &&
          typeof body.callbackUrl === "string"
          ? body.callbackUrl
          : undefined,
        "/",
      ),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json(
        { formError: "Invalid email or password." },
        { status: 401 },
      );
    }

    throw error;
  }

  return Response.json({ ok: true }, { status: 200 });
}
