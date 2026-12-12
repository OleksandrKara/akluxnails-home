"use client";

import { useEffect, useRef } from "react";
import { PROMO_MIN_SUBTOTAL_CENTS, type Nudge, type NudgeOption } from "@/lib/promoNudge";

const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

/**
 * Shown when someone with a live rebooking discount taps "Choose a time" with an order under the $99 minimum.
 * The discount would silently not apply at checkout, so this offers the quickest way to qualify (one tap on
 * an add-on such as a nail design) and lets them go on without it.
 */
export default function PromoMinimumDialog({
  nudge,
  totalCents,
  offerCents,
  perkName,
  onPick,
  onBackToAddOns,
  onContinueAnyway,
}: {
  nudge: Nudge;
  totalCents: number;
  offerCents: number;
  perkName: string;
  onPick: (option: NudgeOption) => void;
  onBackToAddOns: () => void;
  onContinueAnyway: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  const hasOptions = nudge.options.length > 0;

  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onBackToAddOns();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onBackToAddOns]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onBackToAddOns();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-min-title"
        className="w-full max-w-md rounded-t-[var(--radius-lg)] bg-[var(--color-card)] px-6 pb-6 pt-5 shadow-xl sm:rounded-[var(--radius-lg)]"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">{perkName}</p>
        <h2
          id="promo-min-title"
          className="mt-1 text-xl font-medium text-[var(--color-ink)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {hasOptions ? `Add a design, get ${usd(offerCents)} off` : `You are ${usd(nudge.gapCents)} away from ${usd(offerCents)} off`}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
          Your {usd(offerCents)} discount applies to orders of {usd(PROMO_MIN_SUBTOTAL_CENTS)} or more. Your order is{" "}
          {usd(totalCents)} right now, so the discount would not be applied.
        </p>

        {hasOptions && (
          <ul className="mt-4 space-y-2">
            {nudge.options.map((o, i) => (
              <li key={o.picks.map((p) => p.addOn.itemId).join("+")}>
                <button
                  ref={i === 0 ? firstRef : undefined}
                  type="button"
                  onClick={() => onPick(o)}
                  className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-lg)] px-4 py-3 text-left ring-1 ring-[var(--color-border)] transition hover:bg-[var(--color-accent-tint-2)] hover:ring-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-[var(--color-ink)]">{o.label}</span>
                    <span className="block text-xs text-[var(--color-muted)]">
                      +{usd(o.addedCents)} · order {usd(o.newTotalCents)}, you pay{" "}
                      <span className="font-semibold text-[var(--color-ink)]">{usd(o.newTotalCents - offerCents)}</span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-white">
                    Add, save {usd(offerCents)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={hasOptions ? undefined : firstRef}
            type="button"
            onClick={onBackToAddOns}
            className="w-full rounded-[var(--radius-pill)] px-6 py-2.5 text-sm font-medium ring-1 ring-[var(--color-border)] text-[var(--color-ink)] hover:bg-[var(--color-accent-tint-2)]"
          >
            {hasOptions ? "See all add-ons" : "Pick add-ons"}
          </button>
          <button
            type="button"
            onClick={onContinueAnyway}
            className="w-full px-6 py-2 text-xs text-[var(--color-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
          >
            Continue without the discount
          </button>
        </div>
      </div>
    </div>
  );
}
