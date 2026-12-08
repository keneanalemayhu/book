import Link from "next/link";
import { notFound } from "next/navigation";
import { fellowships, getMember } from "@/lib/book";
import { MemberForm } from "@/components/member-form";

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const member = Number.isInteger(id) ? await getMember(id) : undefined;
  if (!member) notFound();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href={`/members/${member.id}`} className="text-sm text-muted hover:text-cover">
        ← {member.full_name}
      </Link>
      <h1 className="text-2xl font-bold">መረጃ ቀይር</h1>
      <MemberForm member={member} fellowships={await fellowships()} />
    </div>
  );
}
