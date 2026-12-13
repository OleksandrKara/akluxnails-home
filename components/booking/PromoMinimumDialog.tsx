"use client";

import { useEffect, useRef } from "react";
import { PROMO_MIN_SUBTOTAL_CENTS, type Nudge, type NudgeOption, type NudgeServiceOption } from "@/lib/promoNudge";

const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

function Row({
  title,
  detail,
  cta,
  onClick,
  buttonRef,
}: {
  title: string;
  detail: React.ReactNode;
  cta: string;
  onClick: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <li>
      <button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-lg)] px-4 py-3 text-left ring-1 ring-[var(--color-border)] transition hover:bg-[var(--color-accent-tint-2)] hover:ring-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      >
        <span className="min-w-0">
          <span className="block text-sm font-medium text-[var(--color-ink)]">{title}</span>
          <span className="block text-xs text-[var(--color-muted)]">{detail}</span>
        </span>
        <span className="shrink-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-white">{cta}</span>
      </button>
    </li>
  );
}

/**
 * Shown when someone with a live rebooking discount taps "Choose a time" with an order under the $99 minimum.
 * The discount would silently not apply at checkout, so this says plainly what the minimum is and how far the order
 * is from it, then offers the quickest ways to qualify: one tap on a nail art add-on, or the other half of the visit
 * (a pedicure with a manicure and the other way round), or going on without the discount.
 */
export default function PromoMinimumDialog({
  nudge,
  totalCents,
  offerCents,
  perkName,
  onPickAddOn,
  onPickService,
  onBackToAddOns,
  onContinueAnyway,
}: {
  nudge: Nudge;
  totalCents: number;
  offerCents: number;
  perkName: string;
  onPickAddOn: (option: NudgeOption) => void;
  onPickService: (option: NudgeServiceOption) => void;
  onBackToAddOns: () => void;
  onContinueAnyway: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  const hasOptions = nudge.options.length > 0 || nudge.serviceOptions.length > 0;
  const progress = Math.max(4, Math.min(100, Math.round((totalCents / PROMO_MIN_SUBTOTAL_CENTS) * 100)));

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
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[var(--radius-lg)] bg-[var(--color-card)] px-6 pb-6 pt-5 shadow-xl sm:rounded-[var(--radius-lg)]"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">{perkName}</p>
        <h2 id="promo-min-title" className="mt-1 text-xl font-medium text-[var(--color-ink)]" style={{ fontFamily: "var(--font-heading)" }}>
          You are {usd(nudge.gapCents)} away from {usd(offerCents)} off
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
          To get {usd(offerCents)} off, your order needs to be at least {usd(PROMO_MIN_SUBTOTAL_CENTS)}. Right now it is {usd(totalCents)}.
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--color-border)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={PROMO_MIN_SUBTOTAL_CENTS}
          aria-valuenow={Math.min(totalCents, PROMO_MIN_SUBTOTAL_CENTS)}
          aria-label={`${usd(totalCents)} of ${usd(PROMO_MIN_SUBTOTAL_CENTS)}`}
        >
          <div className="h-full rounded-full bg-[var(--color-accent)]" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-[var(--color-muted)]">
          <span>{usd(totalCents)}</span>
          <span>{usd(PROMO_MIN_SUBTOTAL_CENTS)} minimum</span>
        </div>

        {nudge.options.length > 0 && (
          <>
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Add to your service</h3>
            <ul className="mt-2 space-y-2">
              {nudge.options.map((o, i) => (
                <Row
                  key={o.picks.map((p) => p.addOn.itemId).join("+")}
                  buttonRef={i === 0 ? firstRef : undefined}
                  title={o.label}
                  detail={
                    <>
                      +{usd(o.addedCents)} · order {usd(o.newTotalCents)}, you pay{" "}
                      <span className="font-semibold text-[var(--color-ink)]">{usd(o.newTotalCents - offerCents)}</span>
                    </>
                  }
                  cta={`Add, save ${usd(offerCents)}`}
                  onClick={() => onPickAddOn(o)}
                />
              ))}
            </ul>
          </>
        )}

        {nudge.serviceOptions.length > 0 && (
          <>
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Or make it a full visit</h3>
            <ul className="mt-2 space-y-2">
              {nudge.serviceOptions.map((o, i) => (
                <Row
                  key={o.service.itemId}
                  buttonRef={i === 0 && nudge.options.length === 0 ? firstRef : undefined}
                  title={o.service.name}
                  detail={
                    <>
                      +{usd(o.addedCents)} · order {usd(o.newTotalCents)}, you pay{" "}
                      <span className="font-semibold text-[var(--color-ink)]">{usd(o.newTotalCents - offerCents)}</span>
                    </>
                  }
                  cta={`Add, save ${usd(offerCents)}`}
                  onClick={() => onPickService(o)}
                />
              ))}
            </ul>
          </>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={hasOptions ? undefined : firstRef}
            type="button"
            onClick={onBackToAddOns}
            className="w-full rounded-[var(--radius-pill)] px-6 py-2.5 text-sm font-medium text-[var(--color-ink)] ring-1 ring-[var(--color-border)] hover:bg-[var(--color-accent-tint-2)]"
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
