"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif", display: "grid", minHeight: "100dvh", placeItems: "center", textAlign: "center", padding: 24 }}>
      <div><h1>Crainx hit a problem</h1><p style={{ color: "#6B685F" }}>Please try again.</p>
        <button onClick={reset} style={{ marginTop: 16, padding: "12px 24px", borderRadius: 999, border: 0, background: "#C6F24E", fontWeight: 600 }}>Reload</button></div>
    </body></html>
  );
}
