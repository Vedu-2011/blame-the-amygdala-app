import Link from "next/link";
export function Nav() {
  return (
    <header className="nav">
      <nav aria-label="Main">
        <Link href="/" className="name">Blame the Amygdala</Link>
        <Link href="/guess/">Guess<span className="wide"> the study</span></Link>
        <Link href="/extension/">Extension</Link>
        <Link href="/method/">Method</Link>
      </nav>
    </header>
  );
}
