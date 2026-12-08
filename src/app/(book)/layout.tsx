import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { requirePin } from "@/lib/pin";
import { lockBook } from "@/app/actions";
import { NavLinks } from "@/components/nav-links";

export const dynamic = "force-dynamic";

export default async function BookLayout({ children }: { children: React.ReactNode }) {
  await requirePin();
  return (
    <div className="min-h-dvh">
      <header className="no-print sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-3">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cover text-white">✝</span>
            <span className="hidden sm:inline">የወንጌል ማህበርተኞች መዝገብ</span>
            <span className="sm:hidden">መዝገብ</span>
          </Link>
          <form action={lockBook} className="ml-auto">
            <button className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted hover:bg-card" title="ቆልፍ">
              <LockKeyhole className="h-4 w-4" />
              ቆልፍ
            </button>
          </form>
        </div>
        <NavLinks />
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
