"use client";

import { Printer } from "lucide-react";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions";

/**
 * Runs a server action from onSubmit instead of <form action>, so React doesn't clear
 * what was typed when the action returns an error.
 */
export function useForm(fn: (state: FormState, fd: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(fn, undefined);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, pending, onSubmit };
}

export function Submit({
  pending,
  children,
  className = "btn btn-primary",
}: {
  pending: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "በማስቀመጥ ላይ…" : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error)
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-bad">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="rounded-lg bg-good-soft px-3 py-2 text-sm text-good">
        ✓ {state.ok}
      </p>
    );
  return null;
}

/** A small form that asks before running a destructive action. */
export function ConfirmButton({
  action,
  question,
  children,
  className = "text-sm text-bad hover:underline",
}: {
  action: () => Promise<void>;
  question: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print rounded-full border border-line bg-card p-1.5 text-muted hover:text-ink"
      aria-label="አትም"
      title="አትም"
    >
      <Printer className="h-4 w-4" />
    </button>
  );
}
