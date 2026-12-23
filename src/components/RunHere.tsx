"use client";
export function RunHere() {
  // Runs the extension's own script on this page, the way a click on its icon would.
  const run = () => { const s = document.createElement("script"); s.src = "/extension-page.js"; s.onload = () => s.remove(); document.body.append(s); };
  return <button type="button" className="btn big" onClick={run}>Run it on this page</button>;
}
