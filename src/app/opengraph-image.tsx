import { ImageResponse } from "next/og";

export const alt = "Rift Picks — predict pro LoL matches";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ACCENT = "#c8fa3c";
const INK = "#0a0a0b";
const SURFACE = "#141416";
const MUTED = "#a1a1aa";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: INK,
          color: "#fafafa",
          padding: "72px 80px",
          fontFamily: "system-ui, sans-serif"
        }}
      >
        <div style={{ height: 6, background: ACCENT, width: "100%" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 40 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 12,
              background: ACCENT,
              color: INK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: 2
            }}
          >
            RP
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 22, letterSpacing: 6, color: MUTED, textTransform: "uppercase" }}>
              Free community predictions
            </span>
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 144,
            fontWeight: 800,
            letterSpacing: 4,
            lineHeight: 1.05,
            textTransform: "uppercase"
          }}
        >
          Rift Picks
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 34,
            color: MUTED,
            lineHeight: 1.3,
            maxWidth: 980
          }}
        >
          Predict pro LoL matches. Lock your call before kickoff. Climb the board.
        </div>
        <div style={{ flexGrow: 1 }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 24
          }}
        >
          {[
            { label: "Pick before lock", value: "+3" },
            { label: "Underdog", value: "+2" },
            { label: "Streak ≥3", value: "+1" }
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  color: ACCENT,
                  fontSize: 56,
                  fontWeight: 800,
                  letterSpacing: 2,
                  lineHeight: 1
                }}
              >
                {item.value}
              </span>
              <span
                style={{
                  marginTop: 8,
                  fontSize: 22,
                  letterSpacing: 4,
                  color: MUTED,
                  textTransform: "uppercase"
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
          <div
            style={{
              background: SURFACE,
              border: `1px solid rgba(255,255,255,0.12)`,
              color: ACCENT,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 3,
              padding: "14px 24px",
              borderRadius: 6,
              textTransform: "uppercase"
            }}
          >
            riftpicks
          </div>
        </div>
      </div>
    ),
    size
  );
}
