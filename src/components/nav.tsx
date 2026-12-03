import Link from "next/link";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/itinerary", label: "Itinerary" },
  { href: "/transport", label: "Transport & Trains" },
  { href: "/destinations", label: "Places" },
  { href: "/stays", label: "Night stays" },
  { href: "/expenses", label: "Budget & Split" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal-700 to-amber-500 text-lg text-white shadow-sm">
            🕌
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-stone-900">Uzbekistan Trip Planner</span>
            <span className="block text-xs text-stone-500">Bukhara · 6 days · 3 friends</span>
          </span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-teal-50 hover:text-teal-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white/60">
      <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-stone-500 sm:px-6 lg:px-8">
        Prices marked “est.” are planning estimates. Confirm train fares and times on eticket.railway.uz and
        entry fees at each gate before paying. Edit anything from the pages above.
      </div>
    </footer>
  );
}
