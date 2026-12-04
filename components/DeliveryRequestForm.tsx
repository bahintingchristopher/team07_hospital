"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DeliveryRequest, Hospital, Medicine } from "../lib/types";
import { ButtonStyles } from "./ui/Button";

interface SelectedDeliveryItem {
  medicineId: string;
  quantity: number;
}

interface DeliveryRequestFormProps {
  medicines: Medicine[];
  hospitals: Hospital[];
  patientName: string;
  initialMedicineId?: string;
  initialQuantity?: number;
}

interface FieldErrors {
  deliveryAddress?: string;
  contactPhone?: string;
  items?: string;
}

export function DeliveryRequestForm({
  medicines,
  hospitals,
  patientName,
  initialMedicineId,
  initialQuantity = 1,
}: DeliveryRequestFormProps) {
  const defaultMed =
    medicines.find((m) => m.id === initialMedicineId) ??
    medicines.find((m) => m.available) ??
    medicines[0];

  const [hospitalId, setHospitalId] = useState<string>(
    defaultMed?.hospitalId ?? hospitals[0]?.id ?? "hospital-001",
  );
  const [items, setItems] = useState<SelectedDeliveryItem[]>(
    defaultMed
      ? [{ medicineId: defaultMed.id, quantity: Math.max(1, initialQuantity) }]
      : [],
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState<{
    deliveryAddress?: boolean;
    contactPhone?: boolean;
    items?: boolean;
  }>({});
  const [serverFieldErrors, setServerFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedDelivery, setConfirmedDelivery] =
    useState<DeliveryRequest | null>(null);

  const medicineMap = useMemo(() => {
    const map = new Map<string, Medicine>();
    for (const m of medicines) {
      map.set(m.id, m);
    }
    return map;
  }, [medicines]);

  const liveErrors: FieldErrors = useMemo(() => {
    const errs: FieldErrors = {};

    if (deliveryAddress.trim().length < 8) {
      errs.deliveryAddress =
        "Please enter a full street address, apartment/unit, and city (min 8 characters).";
    }

    const digits = contactPhone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      errs.contactPhone =
        "Please enter a valid 7-to-15 digit contact phone number.";
    }

    if (items.length === 0) {
      errs.items = "Add at least one medicine to your delivery request.";
    } else {
      for (const item of items) {
        const med = medicineMap.get(item.medicineId);
        if (!med) {
          errs.items = "One of the selected medicines is invalid.";
          break;
        }
        if (!med.available || med.stockCount <= 0) {
          errs.items = `${med.name} (${med.strength}) is currently out of stock. Please remove or replace it.`;
          break;
        }
        if (item.quantity < 1 || item.quantity > med.stockCount) {
          errs.items = `Quantity for ${med.name} must be between 1 and ${med.stockCount}.`;
          break;
        }
      }
    }

    return errs;
  }, [deliveryAddress, contactPhone, items, medicineMap]);

  const estimatedTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const med = medicineMap.get(item.medicineId);
      return sum + (med ? med.price * item.quantity : 0);
    }, 0);
  }, [items, medicineMap]);

  function handleAddItem() {
    const nextAvailable =
      medicines.find(
        (m) => m.available && !items.some((existing) => existing.medicineId === m.id),
      ) ?? medicines[0];

    if (!nextAvailable) return;
    setTouched((prev) => ({ ...prev, items: true }));
    setItems((prev) => [
      ...prev,
      { medicineId: nextAvailable.id, quantity: 1 },
    ]);
  }

  function handleUpdateItem(
    index: number,
    patch: Partial<SelectedDeliveryItem>,
  ) {
    setTouched((prev) => ({ ...prev, items: true }));
    setServerFieldErrors((prev) => ({ ...prev, items: undefined }));
    setItems((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function handleRemoveItem(index: number) {
    setTouched((prev) => ({ ...prev, items: true }));
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ deliveryAddress: true, contactPhone: true, items: true });
    setSubmitError(null);
    setServerFieldErrors({});

    if (
      liveErrors.deliveryAddress ||
      liveErrors.contactPhone ||
      liveErrors.items
    ) {
      setSubmitError("Please resolve the highlighted issues before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/delivery-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hospitalId,
          deliveryAddress: deliveryAddress.trim(),
          contactPhone: contactPhone.trim(),
          notes: notes.trim() || null,
          items,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (Array.isArray(data.fieldErrors)) {
          const mapped: FieldErrors = {};
          for (const err of data.fieldErrors) {
            if (err.field === "deliveryAddress") mapped.deliveryAddress = err.message;
            else if (err.field === "contactPhone") mapped.contactPhone = err.message;
            else mapped.items = err.message;
          }
          setServerFieldErrors(mapped);
        }
        setSubmitError(
          data.error ?? "Could not submit your medicine delivery request.",
        );
        return;
      }

      setConfirmedDelivery(data.delivery);
    } catch {
      setSubmitError("Network error while submitting delivery request. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const addressError =
    serverFieldErrors.deliveryAddress ??
    (touched.deliveryAddress ? liveErrors.deliveryAddress : undefined);
  const phoneError =
    serverFieldErrors.contactPhone ??
    (touched.contactPhone ? liveErrors.contactPhone : undefined);
  const itemsError =
    serverFieldErrors.items ?? (touched.items ? liveErrors.items : undefined);

  return (
    <div className="delivery-request-shell">
      <div className="delivery-request-header">
        <p className="delivery-request-eyebrow">Pharmacy Home Delivery</p>
        <h1 className="delivery-request-title">Request Medicine Delivery</h1>
        <p className="delivery-request-subtitle">
          Signed in as <strong>{patientName}</strong>. Choose your medications,
          confirm stock availability, and provide your delivery address for
          pharmacy review.
        </p>
      </div>

      {submitError ? (
        <div role="alert" className="delivery-alert delivery-alert--error">
          <strong>Request Blocked:</strong> {submitError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="delivery-form-card">
        <fieldset className="delivery-fieldset">
          <legend className="delivery-legend">1. Select Medicines &amp; Pharmacy</legend>

          <div className="delivery-field">
            <label htmlFor="hospitalId" className="delivery-label">
              Fulfilling Hospital Pharmacy
            </label>
            <select
              id="hospitalId"
              value={hospitalId}
              onChange={(e) => setHospitalId(e.target.value)}
              className="delivery-input"
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} - {h.location.city}
                </option>
              ))}
            </select>
          </div>

          <div className="delivery-items-list">
            {items.map((row, index) => {
              const med = medicineMap.get(row.medicineId);
              const isUnavailable = !med || !med.available || med.stockCount <= 0;
              const exceedsStock = Boolean(med && row.quantity > med.stockCount);

              return (
                <div
                  key={`${row.medicineId}-${index}`}
                  className={`delivery-item-row ${
                    isUnavailable || exceedsStock ? "delivery-item-row--invalid" : ""
                  }`}
                >
                  <div className="delivery-item-select">
                    <label
                      htmlFor={`medicine-${index}`}
                      className="delivery-label"
                    >
                      Medication #{index + 1}
                    </label>
                    <select
                      id={`medicine-${index}`}
                      value={row.medicineId}
                      onChange={(e) =>
                        handleUpdateItem(index, {
                          medicineId: e.target.value,
                          quantity: 1,
                        })
                      }
                      className="delivery-input"
                    >
                      {medicines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.strength}) -{" "}
                          {m.available && m.stockCount > 0
                            ? `$${m.price.toFixed(2)} | ${m.stockCount} in stock`
                            : "OUT OF STOCK (Unavailable)"}
                        </option>
                      ))}
                    </select>
                    {isUnavailable ? (
                      <p className="delivery-field-error">
                        This medicine is currently out of stock and cannot be
                        delivered.
                      </p>
                    ) : exceedsStock ? (
                      <p className="delivery-field-error">
                        Requested quantity exceeds available stock ({med?.stockCount}).
                      </p>
                    ) : null}
                  </div>

                  <div className="delivery-item-qty">
                    <label htmlFor={`qty-${index}`} className="delivery-label">
                      Qty
                    </label>
                    <input
                      id={`qty-${index}`}
                      type="number"
                      min={1}
                      max={med && med.stockCount > 0 ? med.stockCount : 1}
                      value={row.quantity}
                      onChange={(e) =>
                        handleUpdateItem(index, {
                          quantity: Number.parseInt(e.target.value, 10) || 1,
                        })
                      }
                      className="delivery-input"
                    />
                  </div>

                  {items.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="delivery-remove-btn"
                      aria-label={`Remove medication ${index + 1}`}
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>

          {itemsError ? (
            <p role="alert" className="delivery-field-error">
              {itemsError}
            </p>
          ) : null}

          <div className="delivery-items-footer">
            <button
              type="button"
              onClick={handleAddItem}
              className="delivery-secondary-btn"
            >
              + Add Another Medicine
            </button>
            <p className="delivery-total">
              Estimated Total: <strong>${estimatedTotal.toFixed(2)}</strong>
            </p>
          </div>
        </fieldset>

        <fieldset className="delivery-fieldset">
          <legend className="delivery-legend">2. Delivery Address &amp; Contact</legend>

          <div className="delivery-field">
            <label htmlFor="deliveryAddress" className="delivery-label">
              Delivery Street Address <span aria-hidden="true">*</span>
            </label>
            <input
              id="deliveryAddress"
              type="text"
              required
              placeholder="e.g., 742 Evergreen Terrace, Apt 4B, North Example City"
              value={deliveryAddress}
              aria-invalid={Boolean(addressError)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, deliveryAddress: true }))
              }
              onChange={(e) => {
                setDeliveryAddress(e.target.value);
                setServerFieldErrors((prev) => ({
                  ...prev,
                  deliveryAddress: undefined,
                }));
              }}
              className={`delivery-input ${
                addressError ? "delivery-input--error" : ""
              }`}
            />
            {addressError ? (
              <p className="delivery-field-error">{addressError}</p>
            ) : null}
          </div>

          <div className="delivery-field">
            <label htmlFor="contactPhone" className="delivery-label">
              Contact Phone Number <span aria-hidden="true">*</span>
            </label>
            <input
              id="contactPhone"
              type="tel"
              required
              placeholder="e.g., +1-202-555-0148"
              value={contactPhone}
              aria-invalid={Boolean(phoneError)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, contactPhone: true }))
              }
              onChange={(e) => {
                setContactPhone(e.target.value);
                setServerFieldErrors((prev) => ({
                  ...prev,
                  contactPhone: undefined,
                }));
              }}
              className={`delivery-input ${
                phoneError ? "delivery-input--error" : ""
              }`}
            />
            {phoneError ? (
              <p className="delivery-field-error">{phoneError}</p>
            ) : null}
          </div>

          <div className="delivery-field">
            <label htmlFor="deliveryNotes" className="delivery-label">
              Courier Instructions (Optional)
            </label>
            <textarea
              id="deliveryNotes"
              rows={3}
              placeholder="Gate code, concierge instructions, or preferred drop-off notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="delivery-input"
            />
          </div>
        </fieldset>

        <div className="delivery-actions">
          <Link href="/medicines" className="delivery-secondary-btn">
            Back to Medicine Catalog
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="delivery-primary-btn"
          >
            {isSubmitting ? "Submitting Request..." : "Submit Delivery Request"}
          </button>
        </div>
      </form>

      {confirmedDelivery ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delivery-modal-title"
          className="delivery-modal-backdrop"
        >
          <div className="delivery-modal">
            <span className="delivery-status-pill">
              Status: Awaiting Confirmation
            </span>
            <h2 id="delivery-modal-title" className="delivery-modal-title">
              Home Delivery Request Submitted
            </h2>
            <p className="delivery-modal-copy">
              Your medicine delivery request has been sent to the hospital
              pharmacy for review. Save your unique tracking reference below:
            </p>

            <div className="delivery-ref-box">
              <span className="delivery-ref-label">Reference Code</span>
              <strong className="delivery-ref-code">
                {confirmedDelivery.referenceCode}
              </strong>
            </div>

            <dl className="delivery-modal-details">
              <div>
                <dt>Delivery Address</dt>
                <dd>{confirmedDelivery.deliveryAddress}</dd>
              </div>
              <div>
                <dt>Contact Phone</dt>
                <dd>{confirmedDelivery.contactPhone}</dd>
              </div>
              <div>
                <dt>Medicines Requested</dt>
                <dd>
                  {confirmedDelivery.items
                    .map((i) => `${i.medicineName} (${i.strength}) x${i.quantity}`)
                    .join(", ")}
                </dd>
              </div>
            </dl>

            <div className="delivery-modal-actions">
              <Link href="/delivery-tracking" className="delivery-primary-btn">
                Track Delivery Status
              </Link>
              <button
                type="button"
                onClick={() => {
                  setConfirmedDelivery(null);
                  setDeliveryAddress("");
                  setNotes("");
                }}
                className="delivery-secondary-btn"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ButtonStyles />
      <style>{`
        .delivery-request-shell {
          max-width: 780px;
          margin: 0 auto;
          padding: 2rem 1rem 3rem;
        }
        .delivery-request-header {
          margin-bottom: 1.5rem;
        }
        .delivery-request-eyebrow {
          margin: 0 0 0.35rem;
          font-size: 0.82rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--color-primary);
        }
        .delivery-request-title {
          margin: 0 0 0.5rem;
          font-size: 1.85rem;
        }
        .delivery-request-subtitle {
          margin: 0;
          color: var(--color-muted);
          line-height: 1.55;
        }
        .delivery-alert--error {
          padding: 0.9rem 1rem;
          margin-bottom: 1.25rem;
          border-radius: 10px;
          border: 1px solid var(--color-danger);
          background: var(--color-danger-soft);
          color: var(--color-danger);
        }
        .delivery-form-card {
          display: grid;
          gap: 1.5rem;
          padding: 1.5rem;
          border-radius: 16px;
          border: 1px solid var(--color-border);
          background: var(--color-surface);
        }
        .delivery-fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 1rem;
        }
        .delivery-legend {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        .delivery-field {
          display: grid;
          gap: 0.4rem;
        }
        .delivery-label {
          font-size: 0.9rem;
          font-weight: 600;
        }
        .delivery-input {
          width: 100%;
          padding: 0.65rem 0.8rem;
          border-radius: 10px;
          border: 1px solid var(--color-border);
          font: inherit;
          background: var(--color-surface);
        }
        .delivery-input--error {
          border-color: var(--color-danger);
          background: var(--color-danger-soft);
        }
        .delivery-field-error {
          margin: 0.25rem 0 0;
          font-size: 0.85rem;
          color: var(--color-danger);
          font-weight: 500;
        }
        .delivery-items-list {
          display: grid;
          gap: 0.85rem;
        }
        .delivery-item-row {
          display: grid;
          grid-template-columns: 1fr 90px auto;
          gap: 0.75rem;
          align-items: start;
          padding: 0.85rem;
          border-radius: 12px;
          border: 1px solid var(--color-border);
          background: var(--color-background);
        }
        .delivery-item-row--invalid {
          border-color: var(--color-danger);
          background: var(--color-danger-soft);
        }
        .delivery-items-footer {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .delivery-total {
          margin: 0;
          font-size: 1rem;
        }
        .delivery-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 0.75rem;
          padding-top: 0.5rem;
          border-top: 1px solid var(--color-border);
        }
        .delivery-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.7rem 1.2rem;
          border-radius: 10px;
          border: 0;
          background: var(--color-primary);
          color: var(--color-surface);
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
        .delivery-primary-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .delivery-secondary-btn,
        .delivery-remove-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.65rem 1rem;
          border-radius: 10px;
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: inherit;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
        .delivery-remove-btn {
          margin-top: 1.65rem;
          color: var(--color-danger);
        }
        .delivery-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: grid;
          place-items: center;
          padding: 1rem;
          background: var(--color-overlay);
        }
        .delivery-modal {
          width: 100%;
          max-width: 500px;
          padding: 1.75rem;
          border-radius: 16px;
          background: var(--color-surface);
          box-shadow: 0 20px 45px rgb(32 55 43 / 25%);
        }
        .delivery-status-pill {
          display: inline-block;
          padding: 0.3rem 0.75rem;
          border-radius: 999px;
          background: var(--color-warning-soft);
          color: var(--color-warning);
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
        }
        .delivery-modal-title {
          margin: 0 0 0.5rem;
          font-size: 1.4rem;
        }
        .delivery-modal-copy {
          margin: 0 0 1rem;
          color: var(--color-muted);
          line-height: 1.5;
        }
        .delivery-ref-box {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          padding: 0.9rem 1rem;
          border-radius: 12px;
          background: var(--color-primary-soft);
          margin-bottom: 1rem;
        }
        .delivery-ref-label {
          font-size: 0.78rem;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--color-primary);
        }
        .delivery-ref-code {
          font-size: 1.35rem;
          letter-spacing: 0.04em;
        }
        .delivery-modal-details {
          display: grid;
          gap: 0.65rem;
          margin: 0 0 1.25rem;
          font-size: 0.9rem;
        }
        .delivery-modal-details dt {
          font-weight: 700;
          color: var(--color-muted);
        }
        .delivery-modal-details dd {
          margin: 0.15rem 0 0;
        }
        .delivery-modal-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }
      `}</style>
    </div>
  );
}
