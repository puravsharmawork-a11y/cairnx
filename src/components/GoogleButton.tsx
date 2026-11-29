import GoogleMark from "./GoogleMark";

/** Landing-page button. Goes straight to Google; if Google isn't configured the login page explains it. */
export default function GoogleButton({ label = "Continue with Google", className = "" }: { label?: string; className?: string }) {
  return (
    <a href="/api/auth/google" className={`inline-flex items-center gap-3 rounded-full border border-line bg-surface px-5 py-3 text-[15px] font-semibold transition hover:bg-soft ${className}`}>
      <GoogleMark />{label}
    </a>
  );
}
