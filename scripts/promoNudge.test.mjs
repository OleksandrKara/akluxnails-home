// Run: node scripts/run-ts-test.mjs scripts/promoNudge.test.mjs
import assert from "node:assert/strict";
import { promoNudge } from "../lib/promoNudge.ts";

const item = (id, name, cents) => ({ itemId: id, name, variations: [{ priceCents: cents }] });
const sel = (cents, addOns = []) => ({ service: item("S1", "European Express Manicure", cents), variation: { priceCents: cents }, addOns });
const art = { label: "Nail art", options: [item("D1", "Design", 2000), item("D2", "Ombre (design)", 4000)] };
const removal = { label: "Removing old product", options: [item("R1", "Removal Acrylic", 3000), item("R2", "Removal Gel", 2000)] };
const groups = () => [art, removal];
const base = { promoActive: true, totalCents: 7500, selected: [sel(7500)], addOnGroupsFor: groups };
const ids = (n) => n.options.map((o) => o.picks.map((p) => p.addOn.itemId).join("+"));

// The real menu: express manicure $75. A $20 design alone is $95, so it is paired with a removal; ombre reaches it alone.
let n = promoNudge(base);
assert.equal(n.gapCents, 2400);
assert.deepEqual(ids(n), ["D2", "D1+R2", "R1"]);
assert.deepEqual(n.options.map((o) => o.newTotalCents), [11500, 11500, 10500]);
assert.equal(n.options[1].label, "Design + Removal Gel");
assert.equal(n.options[0].label, "Ombre");

// nothing to say without a live promo, or when the order already qualifies
assert.equal(promoNudge({ ...base, promoActive: false }), null);
assert.equal(promoNudge({ ...base, totalCents: 9900 }), null);
assert.equal(promoNudge({ ...base, totalCents: 12000 }), null);

// a design already picked is replaced by the new choice, not stacked
n = promoNudge({ ...base, totalCents: 9500, selected: [sel(7500, [art.options[0]])] });
assert.equal(n.gapCents, 400);
assert.deepEqual(ids(n), ["D2", "R2", "R1"]);
assert.deepEqual(n.options.map((o) => o.newTotalCents), [11500, 11500, 12500]);

// when a design is already enough on its own, no pair is built with it
n = promoNudge({ ...base, totalCents: 8000 });
assert.ok(ids(n).includes("D1") && !ids(n).some((x) => x.startsWith("D1+")));

// nothing gets there: still a nudge, but without one-tap options
n = promoNudge({ ...base, addOnGroupsFor: () => [{ label: "Nail art", options: [item("D1", "Design", 1000)] }] });
assert.equal(n.gapCents, 2400);
assert.deepEqual(n.options, []);
n = promoNudge({ ...base, addOnGroupsFor: () => [] });
assert.deepEqual(n.options, []);
console.log("promoNudge ok");
