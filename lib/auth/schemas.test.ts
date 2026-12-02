import { describe, expect, it } from "vitest";

import { safeRedirectPath, signInSchema, signUpSchema } from "./schemas";

describe("authentication schemas", () => {
  it("normalizes valid registration input", () => {
    const result = signUpSchema.safeParse({
      name: "  Patient Name  ",
      email: "  Patient@Example.com ",
      password: "password123",
      confirmPassword: "password123",
      role: "patient",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Patient Name");
      expect(result.data.email).toBe("patient@example.com");
    }
  });

  it("rejects mismatched passwords", () => {
    const result = signUpSchema.safeParse({
      name: "Patient Name",
      email: "patient@example.com",
      password: "password123",
      confirmPassword: "password456",
      role: "patient",
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid sign-in email", () => {
    const result = signInSchema.safeParse({
      email: "not-an-email",
      password: "password123",
    });

    expect(result.success).toBe(false);
  });

  it("only accepts safe same-site redirect paths", () => {
    expect(safeRedirectPath("/appointments", "/")).toBe("/appointments");
    expect(safeRedirectPath("//evil.example", "/")).toBe("/");
    expect(safeRedirectPath("/\\evil.example", "/")).toBe("/");
  });
});
