import type { SelectedService, WireAddOnGroup, WireServiceItem, WireVariation } from "@/components/booking/types";

/** Every rebooking-style promo is "$X off an order of $99 or more" (the real rule is a Square pricing rule; this
 * is only what the booking screen shows). */
export const PROMO_MIN_SUBTOTAL_CENTS = 9900;

export interface NudgePick {
  serviceItemId: string;
  /** Every option id of the add-on group, so picking this one replaces whatever the group had. */
  groupOptionIds: string[];
  addOn: WireServiceItem;
}

export interface NudgeOption {
  picks: NudgePick[];
  /** "Design", or "Design + Removal Gel". */
  label: string;
  /** What the picks add to the order. */
  addedCents: number;
  newTotalCents: number;
}

/** Another service that, added to the order, reaches the minimum: a pedicure for someone booking a manicure and the other way round. */
export interface NudgeServiceOption {
  service: WireServiceItem;
  variation: WireVariation;
  addedCents: number;
  newTotalCents: number;
}

export interface Nudge {
  gapCents: number;
  /** One or two add-ons that take the order to the minimum. Nail art first, then the lowest total. */
  options: NudgeOption[];
  /** The other half of the visit (feet for hands, hands for feet) at its lowest price, cheapest total first. */
  serviceOptions: NudgeServiceOption[];
}

interface Candidate extends NudgePick {
  groupLabel: string;
  /** Change to the order: the option's price minus what the group already had. */
  deltaCents: number;
  art: boolean;
}

const isArt = (label: string) => /art|design/i.test(label);

/**
 * What to say when someone with a live promo is about to pick a time with an order under the minimum.
 * null when there is nothing to say: no promo, an expired one, or the order already qualifies. Options are single
 * add-ons, or two from different groups when one alone is not enough (a $20 design on a $75 manicure is $95).
 */
export function promoNudge(args: {
  promoActive: boolean;
  totalCents: number;
  selected: SelectedService[];
  addOnGroupsFor: (serviceItemId: string) => WireAddOnGroup[];
  /** The whole menu, to suggest the other half of a visit. Omit to suggest add-ons only. */
  services?: WireServiceItem[];
  /** "hands", "feet" or null, as lib/services-config exclusivityBucketForItem says. */
  bucketOf?: (serviceName: string) => string | null;
  maxOptions?: number;
  maxServiceOptions?: number;
}): Nudge | null {
  const { promoActive, totalCents, selected } = args;
  if (!promoActive || totalCents >= PROMO_MIN_SUBTOTAL_CENTS || selected.length === 0) return null;
  const gapCents = PROMO_MIN_SUBTOTAL_CENTS - totalCents;

  // One list of candidates per add-on group (a group is radio style: one pick replaces the previous one).
  const groups: Candidate[][] = [];
  for (const sel of selected) {
    for (const group of args.addOnGroupsFor(sel.service.itemId)) {
      const groupOptionIds = group.options.map((o) => o.itemId);
      const had = sel.addOns
        .filter((a) => groupOptionIds.includes(a.itemId))
        .reduce((sum, a) => sum + (a.variations[0]?.priceCents ?? 0), 0);
      const list: Candidate[] = [];
      for (const addOn of group.options) {
        if (sel.addOns.some((a) => a.itemId === addOn.itemId)) continue;
        const price = addOn.variations[0]?.priceCents ?? 0;
        if (price <= 0) continue;
        list.push({ serviceItemId: sel.service.itemId, groupOptionIds, addOn, groupLabel: group.label, deltaCents: price - had, art: isArt(group.label) });
      }
      if (list.length) groups.push(list);
    }
  }

  const options: NudgeOption[] = [];
  const add = (picks: Candidate[]) => {
    const addedCents = picks.reduce((s, c) => s + c.deltaCents, 0);
    const newTotalCents = totalCents + addedCents;
    if (newTotalCents < PROMO_MIN_SUBTOTAL_CENTS) return;
    options.push({
      picks: picks.map(({ serviceItemId, groupOptionIds, addOn }) => ({ serviceItemId, groupOptionIds, addOn })),
      label: picks.map((c) => c.addOn.name.replace(/\s*\(.*\)\s*$/, "")).join(" + "),
      addedCents,
      newTotalCents,
    });
  };
  for (const g of groups) for (const c of g) add([c]);
  // Pairs only where neither alone reaches the minimum, and only with nail art in them: "design plus a removal".
  for (let i = 0; i < groups.length; i++) {
    for (let j = i + 1; j < groups.length; j++) {
      for (const a of groups[i]) {
        for (const b of groups[j]) {
          if (!(a.art || b.art)) continue;
          if (totalCents + a.deltaCents >= PROMO_MIN_SUBTOTAL_CENTS || totalCents + b.deltaCents >= PROMO_MIN_SUBTOTAL_CENTS) continue;
          add(a.art ? [a, b] : [b, a]);
        }
      }
    }
  }

  const hasArt = (o: NudgeOption, groupsOfArt: Set<string>) => o.picks.some((p) => groupsOfArt.has(p.addOn.itemId));
  const artIds = new Set(groups.flat().filter((c) => c.art).map((c) => c.addOn.itemId));
  options.sort((x, y) => Number(hasArt(y, artIds)) - Number(hasArt(x, artIds)) || x.newTotalCents - y.newTotalCents || x.picks.length - y.picks.length);
  return {
    gapCents,
    options: options.slice(0, args.maxOptions ?? 3),
    serviceOptions: serviceOptions(args, totalCents).slice(0, args.maxServiceOptions ?? 2),
  };
}

function cheapest(service: WireServiceItem): WireVariation | null {
  return service.variations.reduce<WireVariation | null>((min, v) => (!min || v.priceCents < min.priceCents ? v : min), null);
}

function serviceOptions(
  args: { selected: SelectedService[]; services?: WireServiceItem[]; bucketOf?: (serviceName: string) => string | null },
  totalCents: number,
): NudgeServiceOption[] {
  if (!args.services || !args.bucketOf) return [];
  const inCart = new Set(args.selected.map((sel) => args.bucketOf!(sel.service.name)).filter((b): b is string => Boolean(b)));
  // Only a plain manicure or pedicure visit has an "other half"; anything else (four hands, unknown) gets no suggestion.
  const missing = ["hands", "feet"].filter((b) => !inCart.has(b));
  if (inCart.size === 0 || missing.length !== 1) return [];
  const picked = new Set(args.selected.map((sel) => sel.service.itemId));
  const out: NudgeServiceOption[] = [];
  for (const service of args.services) {
    if (picked.has(service.itemId) || args.bucketOf(service.name) !== missing[0]) continue;
    const variation = cheapest(service);
    if (!variation || variation.priceCents <= 0) continue;
    const newTotalCents = totalCents + variation.priceCents;
    if (newTotalCents < PROMO_MIN_SUBTOTAL_CENTS) continue;
    out.push({ service, variation, addedCents: variation.priceCents, newTotalCents });
  }
  return out.sort((a, b) => a.newTotalCents - b.newTotalCents);
}
