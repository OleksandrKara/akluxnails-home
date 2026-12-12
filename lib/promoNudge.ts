import type { SelectedService, WireAddOnGroup, WireServiceItem } from "@/components/booking/types";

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

export interface Nudge {
  gapCents: number;
  /** One or two add-ons that take the order to the minimum. Nail art first, then the lowest total. */
  options: NudgeOption[];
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
  maxOptions?: number;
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
  return { gapCents, options: options.slice(0, args.maxOptions ?? 3) };
}
