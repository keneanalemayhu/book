"use client";

import { useEffect, useState, useTransition } from "react";
import { Delete } from "lucide-react";
import { unlock } from "@/app/actions";

export function PinPad() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function press(d: string) {
    if (pending) return;
    setError(null);
    setPin((p) => (p.length < 6 ? p + d : p));
  }

  function back() {
    setPin((p) => p.slice(0, -1));
  }

  useEffect(() => {
    if (pin.length !== 6) return;
    start(async () => {
      const r = await unlock(pin);
      // On success the action redirects, so we only get here when it failed.
      if (r && !r.ok) {
        setError(r.error === "locked" ? `ብዙ ጊዜ ተሳስቷል። ከ${r.minutes} ደቂቃ በኋላ ይሞክሩ።` : "ሚስጥር ቁጥሩ ትክክል አይደለም።");
        setPin("");
      }
    });
  }, [pin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="w-full max-w-xs">
      <div className="mb-3 flex justify-center gap-3" aria-label="ሚስጥር ቁጥር">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full border-2 border-cover transition ${i < pin.length ? "bg-cover" : ""}`}
          />
        ))}
      </div>
      <p role="alert" className="mb-4 min-h-6 text-center text-sm text-bad">
        {error ?? (pending ? "በመክፈት ላይ…" : "")}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <Key key={d} onClick={() => press(d)}>
            {d}
          </Key>
        ))}
        <span />
        <Key onClick={() => press("0")}>0</Key>
        <Key onClick={back} label="አጥፋ">
          <Delete className="h-6 w-6" />
        </Key>
      </div>
    </div>
  );
}

function Key({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-16 items-center justify-center rounded-2xl border border-line bg-card text-2xl font-semibold active:bg-cover-soft"
    >
      {children}
    </button>
  );
}
