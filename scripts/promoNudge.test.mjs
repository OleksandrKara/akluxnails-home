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
// The other half of the visit: an express manicure suggests pedicures that reach $99, never another manicure
const svc = (id, name, cents, extra = []) => ({ itemId: id, name, variations: [{ priceCents: cents }, ...extra] });
const menu = [
  svc("S1", "European Express Manicure", 7500),
  svc("S2", "Manicure (No Polish)", 5000),
  svc("P1", "Pedicure (No Polish)", 6000),
  svc("P2", "Regular Pedicure Gel-Overlay (Dry)", 11300),
  svc("P3", "Tiny Foot Thing", 1500),
  svc("F1", "Request for 4-Hands Manicure & Pedicure Gel Overlay", 0),
];
const bucketOf = (name) => (/pedicure|foot/i.test(name) && !/4-Hands/.test(name) ? "feet" : /manicure/i.test(name) && !/4-Hands/.test(name) ? "hands" : null);
n = promoNudge({ ...base, totalCents: 9000, selected: [sel(9000)], services: menu, bucketOf });
assert.deepEqual(n.serviceOptions.map((o) => o.service.itemId), ["P3", "P1"]);
assert.deepEqual(n.serviceOptions.map((o) => o.newTotalCents), [10500, 15000]);
// someone on a pedicure is offered a manicure
const pedi = { service: menu[2], variation: { priceCents: 6000 }, addOns: [] };
n = promoNudge({ ...base, totalCents: 6000, selected: [pedi], services: menu, bucketOf });
assert.deepEqual(n.serviceOptions.map((o) => o.service.itemId), ["S2", "S1"]);
// manicure and pedicure already there: nothing to add; four hands: nothing either; a tiered service uses its cheapest variation
n = promoNudge({ ...base, totalCents: 9000, selected: [sel(7500), pedi], services: menu, bucketOf });
assert.deepEqual(n.serviceOptions, []);
const four = { service: menu[5], variation: { priceCents: 0 }, addOns: [] };
n = promoNudge({ ...base, totalCents: 0, selected: [four], services: menu, bucketOf });
assert.deepEqual(n.serviceOptions, []);
const tiered = svc("P9", "Tiered Pedicure", 12000, [{ priceCents: 8000 }]);
n = promoNudge({ ...base, totalCents: 2000, selected: [{ service: menu[1], variation: { priceCents: 2000 }, addOns: [] }], services: [tiered], bucketOf });
assert.equal(n.serviceOptions[0].variation.priceCents, 8000);
console.log("promoNudge ok");
