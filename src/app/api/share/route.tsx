import { ImageResponse } from "next/og";
import { getUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import { addDays } from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (error: string, status: number) => new Response(JSON.stringify({ ok: false, error }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
/** The card font only covers Latin text. Anything else would draw as empty boxes, so such names are left off. */
const printable = (s: string) => (/^[\x20-\x7E\u00A0-\u024F\u2018-\u201D\u2013\u2014\u2026]+$/.test(s) ? (s.length > 38 ? s.slice(0, 37) + "…" : s) : null);

export async function GET(req: Request) {
  try {
    const u = await getUser();
    if (!u) return json("Your session ended. Sign in again to share.", 401);
    const sp = new URL(req.url).searchParams;
    const story = sp.get("size") === "story", showPace = sp.get("pace") !== "0", showStreak = sp.get("streak") !== "0", showNames = sp.get("names") === "1";
    const data = await loadAll(u);
    const live = data.goals.filter((g) => g.stats.status !== "complete" && g.stats.status !== "overdue");
    const good = live.filter((g) => g.stats.status === "ahead" || g.stats.status === "on_pace").length;
    const top = [...data.goals].sort((a, b) => b.stats.pct - a.stats.pct)[0];
    const topName = showNames && top ? printable(top.title) : null;
    const week = Array.from({ length: 7 }, (_, i) => (data.pointsByDay[addDays(data.today, i - 6)] ?? 0) >= u.daily_min);
    const W = 1080, H = story ? 1920 : 1080, big = story ? 120 : 96;
    const headline = !showPace || live.length === 0 ? "My week on Crainx." : good === live.length ? "On pace for every goal." : `On pace for ${good} of ${live.length} goals.`;
    const img = new ImageResponse(
      (
        <div style={{ width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 90, background: "linear-gradient(180deg,#D7F86A,#B4E83A)", color: "#0F1512" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 700 }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: "#0F1512", marginRight: 16 }} />crainx · this week
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: big, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3 }}>{headline}</div>
            {topName ? <div style={{ display: "flex", fontSize: 44, marginTop: 36, opacity: 0.75 }}>{`Furthest along: ${topName}`}</div> : null}
            {showStreak ? (
              <div style={{ display: "flex", flexDirection: "column", marginTop: 60 }}>
                <div style={{ display: "flex" }}>
                  {week.map((on, i) => <div key={i} style={{ display: "flex", flex: 1, height: 96, marginRight: i === 6 ? 0 : 14, borderRadius: 26, background: on ? "#0F1512" : "rgba(15,21,18,.2)" }} />)}
                </div>
                <div style={{ display: "flex", fontSize: 44, fontWeight: 700, marginTop: 28 }}>{`${data.streak.current}-day streak`}</div>
              </div>
            ) : null}
          </div>
        </div>
      ),
      { width: W, height: H, headers: { "Cache-Control": "private, no-store" } },
    );
    // ImageResponse renders lazily, so a rendering failure would otherwise surface as a half-open response. Force it here.
    const buf = await img.arrayBuffer();
    return new Response(buf, { headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("[share]", e);
    return json("We couldn’t draw your card. Please try again.", 500);
  }
}
