"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Nav() {
  const at = usePathname().replace(/\/$/, "") || "/";
  const here = (p: string) => (at === p ? ("page" as const) : undefined);
  return (
    <header className="nav">
      <nav aria-label="Main">
        <Link href="/" className="name" aria-current={here("/")}>Blame the Amygdala</Link>
        <Link href="/guess/" aria-current={here("/guess")}>Guess<span className="wide"> the study</span></Link>
        <Link href="/extension/" aria-current={here("/extension")}>Extension</Link>
        <Link href="/method/" aria-current={here("/method")}>Method</Link>
      </nav>
    </header>
  );
}
