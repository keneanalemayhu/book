import Link from "next/link";
import { fellowships, nextMemberNumber } from "@/lib/book";
import { MemberForm } from "@/components/member-form";

export default async function NewMemberPage() {
  const [next, groups] = await Promise.all([nextMemberNumber(), fellowships()]);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/members" className="text-sm text-muted hover:text-cover">
        ← አባላት
      </Link>
      <h1 className="text-2xl font-bold">አዲስ አባል</h1>
      <MemberForm nextNumber={next} fellowships={groups} />
    </div>
  );
}
