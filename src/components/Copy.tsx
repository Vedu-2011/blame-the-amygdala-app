"use client";
import { useState } from "react";
export function Copy({ text, quiet = false }: { text: string; quiet?: boolean }) {
  const [say, setSay] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setSay("Copied"); }
    catch { setSay("Select the sentence to copy it"); }
    setTimeout(() => setSay(""), 2200);
  };
  return (
    <button type="button" className={quiet ? "btn quiet" : "btn"} onClick={copy}>
      <span aria-live="polite">{say || "Copy the sentence"}</span>
    </button>
  );
}
