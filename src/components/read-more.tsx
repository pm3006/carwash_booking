"use client";

import { useState } from "react";

export function ReadMore({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="text-sm leading-relaxed text-slate-600">
      <p className={open ? "" : "line-clamp-3"}>{text}</p>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="mt-1 font-medium text-cyan-700 underline-offset-2 hover:underline"
      >
        {open ? "Leer menos" : "Leer más"}
      </button>
    </div>
  );
}
