// A small notice that prices go up on January 1. Static markup, hidden until the head script marks the page (data-priceup), which it only
// does until the end of Dec 31 (Los Angeles time), so it disappears by itself on Jan 1. It promises nothing about booked visits: it says
// only that visits before Jan 1 are at today's prices.
export default function PriceUpNote({ tone = "light" }: { tone?: "light" | "dark" }) {
  const cls =
    tone === "dark"
      ? "border-white/30 bg-white/10 text-white backdrop-blur-md"
      : "border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-ink)]";
  return (
    <p role="note" className={`pn mt-4 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium ${cls}`}>
      Prices go up slightly on January 1. Visit us before then at today&apos;s prices.
    </p>
  );
}
