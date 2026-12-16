import Link from "next/link";

const LINKS = [
  { href: "/", title: "Explore the map", detail: "Peaks, passes and trails across Nepal" },
  { href: "/treks", title: "Compare treks", detail: "Put up to three side by side" },
  { href: "/stays", title: "Find stays", detail: "Teahouses and lodges along the way" },
  { href: "/conditions", title: "Trail conditions", detail: "Check reports before you go" },
];

export function QuickLinks() {
  return (
    <nav aria-label="Trail tools" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {LINKS.map(({ href, title, detail }) => (
        <Link
          key={href}
          href={href}
          className="group flex flex-col gap-1 rounded-2xl border border-border-soft px-4 py-3 transition hover:-translate-y-0.5 hover:border-foreground hover:shadow-md motion-reduce:transition-none"
        >
          <span className="flex items-center justify-between font-semibold">
            {title}
            <span aria-hidden className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </span>
          <span className="text-sm text-muted">{detail}</span>
        </Link>
      ))}
    </nav>
  );
}
