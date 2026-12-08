"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "ማጠቃለያ" },
  { href: "/members", label: "አባላት" },
  { href: "/sheet", label: "የዓመት መዝገብ" },
  { href: "/expenses", label: "ወጪዎች" },
  { href: "/settings", label: "ቅንብሮች" },
];

export function NavLinks() {
  const path = usePathname();
  return (
    <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3">
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`shrink-0 border-b-2 px-3 py-2.5 text-[15px] ${
              active ? "border-cover font-semibold text-cover" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
