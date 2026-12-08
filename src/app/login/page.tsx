import { redirect } from "next/navigation";
import { isUnlocked } from "@/lib/pin";
import { PinPad } from "@/components/pin-pad";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isUnlocked()) redirect("/");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cover text-2xl font-bold text-white">
          ✝
        </div>
        <h1 className="text-xl font-bold">የወንጌል ማህበርተኞች መዝገብ</h1>
        <p className="mt-1 text-muted">ለመግባት ባለ 6 አሃዝ ሚስጥር ቁጥሩን ያስገቡ</p>
      </div>
      <PinPad />
    </main>
  );
}
