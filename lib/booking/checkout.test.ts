// lib/booking/checkout.test.ts

import { describe, expect, it } from "vitest";

import {
  bookingPagePath,
  formatSlotLabel,
  loginRedirectPath,
} from "./checkout";

describe("booking checkout helpers", () => {
  it("formats a readable slot label", () => {
    expect(
      formatSlotLabel({ date: "2026-12-09", startTime: "09:00", timeZone: "UTC" }),
    ).toBe("Wednesday, December 9, 2026 at 09:00 UTC");
  });

  it("builds the booking page link with only the values it has", () => {
    expect(bookingPagePath({})).toBe("/appointments/new");
    expect(
      bookingPagePath({
        specialistId: "specialist-001",
        date: "2026-12-09",
        slotId: "",
      }),
    ).toBe("/appointments/new?specialistId=specialist-001&date=2026-12-09");
  });

  it("sends visitors to Login and back to the same booking page", () => {
    const returnTo = bookingPagePath({
      specialistId: "specialist-001",
      date: "2026-12-09",
      slotId: "demo-slot:hospital-001:specialist-001:2026-12-09:0900",
    });

    expect(loginRedirectPath(returnTo)).toBe(
      `/login?callbackUrl=${encodeURIComponent(returnTo)}`,
    );
    expect(decodeURIComponent(loginRedirectPath(returnTo).split("=")[1])).toBe(
      returnTo,
    );
  });
});
