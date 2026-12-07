import "server-only";

import { getSquareClient, locationId } from "@/lib/square/client";
import { SALON_TZ } from "@/lib/salonTime";

/** Calendar day (YYYY-MM-DD) of an instant in the salon's time zone. */
export function salonDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: SALON_TZ });
}

/** The marker the promo seller notes start with (see REBOOKING_PROMO_SELLER_NOTES in the booking route). */
const PROMO_NOTE_MARK = "auto-applies at checkout";

/**
 * True when the customer already has an appointment on the same salon day that carries a discount
 * note. The $10 comes off once per visit day: a client who books the manicure and the pedicure as
 * two appointments through the promo link would otherwise get it on both tickets.
 */
export async function customerHasPromoOnDay(customerId: string, startAt: string): Promise<boolean> {
  const day = salonDay(startAt);
  const start = new Date(startAt).getTime();
  const page = await getSquareClient().bookings.list({
    customerId,
    locationId: locationId(),
    startAtMin: new Date(start - 36 * 3600_000).toISOString(),
    startAtMax: new Date(start + 36 * 3600_000).toISOString(),
    limit: 50,
  });
  for await (const b of page) {
    if (!b.startAt || salonDay(b.startAt) !== day) continue;
    if (b.status && !["ACCEPTED", "PENDING"].includes(b.status)) continue;
    if ((b.sellerNote ?? "").includes(PROMO_NOTE_MARK) && !(b.sellerNote ?? "").includes("NOT applied")) return true;
  }
  return false;
}

// One promo per visit day per network address. In memory: it resets when the site restarts, which is
// fine for a guard against a client who books twice in a row; the customer check above is the durable one.
const seen = new Map<string, number>();
const KEEP_MS = 48 * 3600_000;

function prune(now: number) {
  for (const [key, at] of seen) if (now - at > KEEP_MS) seen.delete(key);
}

export function ipAlreadyUsedPromo(ip: string | null, startAt: string): boolean {
  if (!ip) return false;
  prune(Date.now());
  return seen.has(`${ip}|${salonDay(startAt)}`);
}

export function rememberPromoIp(ip: string | null, startAt: string): void {
  if (!ip) return;
  const now = Date.now();
  prune(now);
  seen.set(`${ip}|${salonDay(startAt)}`, now);
}
