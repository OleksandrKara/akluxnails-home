/**
 * Standalone service pages (one per real, bookable service) — added 2026-09-29 for search.
 * Search Console showed Google already ranking the homepage for "russian pedicure san diego"
 * (~8.7) and nothing at all for "gel nail extensions san diego", since no page on the site was
 * about either service specifically.
 *
 * Deliberately NOT a copy of the blog explainers (content/blog/pedicure-options-explained.mdx,
 * gel-nail-extensions-explained.mdx): those answer "what is it", these answer "what does it cost,
 * how long does it take, what's included, book it" and link out to the explainer for the rest.
 * Two near-identical pages would compete with each other and read as thin duplicate content.
 *
 * Every price and duration on these pages is read live from Square (see ServicePage.tsx), never
 * written here, so the page can't drift out of date when a price changes. Every sentence below
 * must stay a plain fact about the real service (already stated elsewhere on the site or in the
 * Square catalog): no invented claims, stats, or comparisons with other salons.
 */

export interface ServicePageConfig {
  slug: string;
  /** Exact Square catalog item names: the main service first, then related ones shown alongside. */
  itemNames: string[];
  /** The curated menu group (lib/services-config.ts) whose add-on options apply here. */
  menuGroupTitle: string;
  /** Page title; the root layout's template appends " | AK.LUX.NAILS". */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string[];
  included: string[];
  goodToKnow: string[];
  /** Portrait 3:4 photo: ServicePage reserves that box before the file loads. */
  heroImage: string;
  heroAlt: string;
  gallery: { src: string; alt: string }[];
  /** Real "how it looks weeks later" photos, shown together at the end of the page with an
   * explanation and a "N weeks after" badge on each, never in the gallery, so nobody mistakes
   * grown-out nails for a fresh result (owner request 2026-09-29; weeks per photo are the owner's). */
  wearProof?: { title: string; text: string[]; photos: { src: string; alt: string; label: string }[] };
  explainer: { href: string; label: string };
  /** Questions answered on the page (and in its FAQPage structured data). Price and appointment
   * length are added automatically from the live Square catalog; these are the other facts. */
  faq: { q: string; a: string }[];
  /** Words that pick the real Google reviews (lib/siteData REVIEWS) shown on this page; the
   * newest general reviews fill the rest. */
  reviewKeywords: string[];
}

export const SERVICE_PAGES: Record<string, ServicePageConfig> = {
  "russian-pedicure": {
    slug: "russian-pedicure",
    itemNames: ["Regular Pedicure Gel-Overlay (Dry)", "Pedicure (No Polish)"],
    menuGroupTitle: "Pedicures",
    // "Gel Pedicure" added 2026-10-19 (TECH-8): GSC had 0 impressions for general pedicure
    // searches and AI answers never named us for "best pedicure in San Diego" (0 of 29 checks).
    metaTitle: "Russian Pedicure & Gel Pedicure in Downtown San Diego",
    metaDescription:
      "Dry Russian pedicure with a gel-polish overlay at AK.LUX.NAILS, 1357 Seventh Ave, Downtown San Diego. Current prices, appointment length, and online booking.",
    h1: "Russian Pedicure in Downtown San Diego",
    intro: [
      "Our pedicure uses the same dry-cuticle technique as our Russian manicure: careful cuticle and sidewall work, shaping, and callus care, finished with a gel-polish overlay that keeps its color for weeks.",
      "\"Dry\" means exactly that: there is no water soak or foot bath. The skin and cuticles are prepared dry, which keeps the work precise and the result neat for longer.",
    ],
    included: [
      "Nail shaping (dry, no water soak)",
      "Dry cuticle and sidewall work",
      "Callus care",
      "Gel-polish overlay in your color (or no polish at all, if you book Pedicure (No Polish))",
    ],
    goodToKnow: [
      "Gel only. We never use acrylic, on any service.",
      "Every pedicure is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered.",
      "Men's pedicures are also available as a no-polish service.",
    ],
    heroImage: "/images/blog/pedicure-soft-pink-sandals-lifestyle.jpg",
    heroAlt: "Soft pink gel pedicure by AK.LUX.NAILS, shown in sandals",
    gallery: [
      { src: "/images/blog/pedicure-soft-pink.jpg", alt: "Soft pink gel-overlay pedicure" },
      { src: "/images/blog/pedicure-burgundy.jpg", alt: "Deep burgundy pedicure" },
      { src: "/images/blog/pedicure-coral-result-poster.jpg", alt: "Coral gel pedicure result" },
      { src: "/images/blog/pedicure-purple-glitter-result-poster.jpg", alt: "Purple glitter gel pedicure" },
      { src: "/images/blog/pedicure-coral-toes-result-poster.jpg", alt: "Coral gel pedicure, close-up" },
      { src: "/images/blog/pedicure-blue-process-poster.jpg", alt: "Blue gel pedicure during the appointment" },
    ],
    explainer: { href: "/blog/pedicure-options-explained", label: "Gel-overlay vs. no-polish pedicure: which to book" },
    faq: [
      { q: "Is the pedicure done in water?", a: "No. It is a dry pedicure: there is no water soak or foot bath. The skin and cuticles are prepared dry." },
      { q: "Can I get a pedicure without polish?", a: "Yes. Book Pedicure (No Polish): the same shaping, cuticle work, and callus care, without color. Men's no-polish pedicures are available too." },
      { q: "Do you use acrylic?", a: "No. We work with gel only and never use acrylic, on any service." },
      { q: "What if something isn't right after my visit?", a: "Every pedicure is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered." },
    ],
    reviewKeywords: ["pedicure"],
  },
  // Added 2026-10-19 (TECH-8): gel manicure is the salon's biggest service, yet the site had no page
  // for it: 0 Search Console impressions for gel manicure/gel nails searches, and AI answers named
  // us for "best gel manicure in San Diego" in 3 of 24 checks. Same rules as the pages above.
  "gel-manicure": {
    slug: "gel-manicure",
    itemNames: ["Russian Gel-Overlay Manicure", "Manicure (No Polish)"],
    menuGroupTitle: "Manicures",
    // "Russian Manicure" added 2026-11-09 (REG-83): the homepage ranks ~5.6 and /prices ~15.7 for "russian manicure san diego", the salon's main query, while this page is the Russian gel-overlay manicure itself.
    metaTitle: "Russian Manicure & Gel Manicure in Downtown San Diego",
    metaDescription:
      "Russian gel manicure with dry cuticle work at AK.LUX.NAILS, 1357 Seventh Ave, Downtown San Diego. Gel only, no acrylic. Current prices, appointment length, and online booking.",
    h1: "Gel Manicure in Downtown San Diego",
    intro: [
      "Our gel manicure is a Russian gel-overlay manicure: the cuticle and sidewall area is cleaned dry with an e-file and fine bits, then the nails are shaped and finished with a base coat, gel overlay in your color, and a top coat.",
      "The careful cuticle work lets the gel sit close to the cuticle line, so the manicure stays neat as your nails grow. It is gel only: we never use acrylic, on any service.",
    ],
    included: [
      "Nail shaping",
      "Dry cuticle and sidewall work with an e-file (no water soak)",
      "Base coat, gel overlay, and gel color of your choice",
      "Top coat",
    ],
    goodToKnow: [
      "Book your next appointment no later than 4 weeks after the last one, so your nails always look neat.",
      "Coming in with old gel? Add a removal when you book, so we have time to take it off properly.",
      "Every manicure is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered.",
      "Prefer no color? Book Manicure (No Polish): the same cuticle work and shaping, without gel.",
    ],
    heroImage: "/images/blog/gel-manicure-nude-lifestyle.jpg",
    heroAlt: "Nude gel manicure by AK.LUX.NAILS",
    gallery: [
      { src: "/images/blog/gel-manicure-milky-nude-result.jpg", alt: "Milky nude gel manicure" },
      { src: "/images/blog/gel-manicure-red-result.jpg", alt: "Classic red gel manicure" },
      { src: "/images/blog/gel-manicure-burgundy-result.jpg", alt: "Burgundy gel manicure" },
      { src: "/images/blog/gel-manicure-sage-green-result.jpg", alt: "Sage green gel manicure" },
      { src: "/images/blog/gel-manicure-sky-blue-result.jpg", alt: "Sky blue gel manicure" },
      { src: "/images/blog/gel-manicure-clean-pink.jpg", alt: "Clean pink gel manicure" },
    ],
    explainer: { href: "/blog/gel-overlay-vs-extension-vs-no-polish", label: "Gel overlay vs. extension vs. no polish: which manicure to book" },
    faq: [
      { q: "Do you use acrylic?", a: "No. Our gel manicure is gel only, and we never use acrylic, on any service." },
      { q: "How often should I come back?", a: "Book your next appointment no later than 4 weeks after the last one, so your nails always look neat as they grow." },
      { q: "Can you remove my old gel first?", a: "Yes. Add a removal when you book, so we have time to take it off properly without damaging the natural nail." },
      { q: "What if something isn't right after my visit?", a: "Every manicure is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered." },
    ],
    reviewKeywords: ["manicure", "cuticle"],
  },
  "gel-nail-extensions": {
    slug: "gel-nail-extensions",
    itemNames: ["Gel Nail Extension"],
    menuGroupTitle: "Manicures",
    metaTitle: "Gel Nail Extensions in Downtown San Diego, No Acrylic",
    metaDescription:
      "Gel nail extensions with no acrylic at AK.LUX.NAILS, 1357 Seventh Ave, Downtown San Diego. Current price, appointment length, upkeep, and online booking.",
    h1: "Gel Nail Extensions in Downtown San Diego",
    intro: [
      "A gel nail extension adds real length with a gel tip or sculpted gel form over your natural nail. No acrylic is used at any point.",
      "We shape to your natural nail bed. A moderate coffin, square, or almond shape holds up much better day to day than an extreme length.",
    ],
    included: [
      "Nail prep and cuticle work",
      "Length built with a gel tip or sculpted gel form",
      "Shaping to the shape you ask for",
      "Gel-polish finish",
    ],
    goodToKnow: [
      "Plan a fill appointment every 2 to 3 weeks, as your natural nail grows out.",
      "Coming in with an old set? Add a removal when you book, so we have time to take it off properly.",
      "Every set is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered.",
    ],
    heroImage: "/images/blog/gel-extension-coffin-nude.jpg",
    heroAlt: "Nude coffin-shaped gel extension by AK.LUX.NAILS",
    gallery: [
      { src: "/images/blog/gel-extension-nude-rhinestone.jpg", alt: "Nude coffin gel extensions with a rhinestone accent" },
      { src: "/images/blog/gel-extension-nude-glitter-almond.jpg", alt: "Nude glitter-tip almond gel extensions" },
      { src: "/images/blog/gel-extension-pink-ombre-coffin.jpg", alt: "Soft pink ombre coffin gel extensions" },
      { src: "/images/blog/nail-extension-correction-rhinestone-coffin.jpg", alt: "Pink French-tip square gel extensions" },
      { src: "/images/blog/gel-extension-blue-glitter-ombre.jpg", alt: "Blue glitter ombre gel extensions" },
      { src: "/images/blog/nail-extension-correction-milky-square.jpg", alt: "Milky square gel extensions" },
    ],
    wearProof: {
      title: "How long our gel really lasts",
      text: [
        "These photos were not taken right after the service. These clients came back 4 and 5 weeks after their appointments. You can see how much the natural nail has grown at the cuticle, and the gel is still smooth and fully in place, with no chips and no lifting.",
        "Our simple rule: book your next appointment no later than 4 weeks after the last one. That way your nails always look neat.",
        "Want a break from gel? Come in and we will remove it properly. Please don't keep wearing it and wait for it to come off on its own, and don't pick it off. That is what damages the natural nail.",
      ],
      photos: [
        { src: "/images/blog/gel-extension-burgundy-coffin.jpg", alt: "Burgundy gel nails 4 weeks after the appointment, with natural nail regrowth visible at the cuticle", label: "4 weeks after" },
        { src: "/images/blog/gel-extension-french-tip-square.jpg", alt: "French-tip square gel nails 5 weeks after the appointment, still intact", label: "5 weeks after" },
      ],
    },
    explainer: { href: "/blog/gel-nail-extensions-explained", label: "Gel nail extensions explained: shapes, length, and upkeep" },
    faq: [
      { q: "Do you use acrylic for extensions?", a: "No. Length is built with a gel tip or a sculpted gel form. No acrylic is used at any point." },
      { q: "How often do extensions need a fill?", a: "Plan a fill appointment every 2 to 3 weeks, as your natural nail grows out." },
      { q: "Can you take off my old set?", a: "Yes. Add a removal when you book, so we have time to take it off properly. This includes Gel-X sets: choose the Gel X removal option when you book." },
      { q: "Do you do Gel-X nails?", a: "We no longer offer Gel-X as a separate service. The closest thing we do is the Gel Nail Extension: traditional gel extensions, where length is built with a gel tip or a sculpted gel form over your natural nail and finished with gel polish. If you want added length with a gel finish, this is the service to book. Not sure which fits your nails? Tell your technician what you like about Gel-X and she will suggest the shape and length." },
      { q: "What if something isn't right after my visit?", a: "Every set is covered by our 14-day guarantee: if there is a workmanship or product issue, we fix it free. Natural wear and client-caused damage are not covered." },
    ],
    reviewKeywords: ["extension", "length"],
  },
};
