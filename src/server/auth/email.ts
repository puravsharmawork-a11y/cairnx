/* Sends transactional email through Resend's HTTP API (no SDK). With no RESEND_API_KEY it logs the message in
   development and warns in production, so the rest of the flow still works while you set up a provider. */
import { appUrl } from "./config";

export const emailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

async function send(to: string, subject: string, text: string, html: string) {
  if (process.env.NODE_ENV === "production" && !appUrl()) { console.error("[email] APP_URL is not set, so links in emails would be broken. Set APP_URL to your public https address."); return false; }
  if (!emailConfigured()) {
    console[process.env.NODE_ENV === "production" ? "warn" : "log"](`[email:not-configured] to=${to} subject="${subject}"\n${text}`);
    return false;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, html }),
    signal: AbortSignal.timeout(10_000),
  }).catch((e) => { console.error("[email] network error", e.message); return null; });
  if (!r?.ok) { console.error("[email] send failed", r?.status, await r?.text().catch(() => "")); return false; }
  return true;
}
const wrap = (title: string, body: string, cta: string, url: string) => `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;padding:24px;color:#1F1E1B">
<h2 style="font-family:Georgia,serif;margin:0 0 12px">${title}</h2><p style="line-height:1.5">${body}</p>
<p style="margin:24px 0"><a href="${url}" style="background:#C6F24E;color:#0F1512;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600">${cta}</a></p>
<p style="color:#6B685F;font-size:13px">If the button doesn't work, paste this link into your browser:<br>${url}</p></div>`;

export const sendResetEmail = (to: string, token: string) => {
  const url = `${appUrl()}/reset?token=${token}`;
  return send(to, "Reset your Crainx password", `Reset your password (link works for 60 minutes):\n${url}\n\nIf you didn't ask for this, ignore this email.`,
    wrap("Reset your password", "Use the button below within 60 minutes. If you didn't ask for this, you can ignore this email.", "Choose a new password", url));
};
export const sendVerifyEmail = (to: string, token: string) => {
  const url = `${appUrl()}/api/auth/verify?token=${token}`;
  return send(to, "Confirm your email for Crainx", `Confirm your email:\n${url}`,
    wrap("Confirm your email", "One tap and your account is confirmed.", "Confirm email", url));
};
