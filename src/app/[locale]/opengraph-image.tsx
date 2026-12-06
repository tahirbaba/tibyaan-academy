import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * The picture shown when any page of the site is shared — on WhatsApp,
 * Facebook, X, LinkedIn, iMessage.
 *
 * Until now there was none. The root layout pointed at /og-image.png, a file
 * that does not exist, and every page that set its own Open Graph title
 * dropped even that reference, so a shared link showed a bare title with no
 * image. For an academy that grows by parents forwarding links to each other
 * on WhatsApp, that is the single most visible gap.
 *
 * One branded card for the whole site: the brand and offer on the left, a
 * real photo of an online class on the right (src/assets/og/online-class.jpg,
 * cropped from the homepage hero video's poster) — a card with a person in
 * it gets noticed in a WhatsApp chat far more than a pattern does. No prices
 * on it: fees are admin-configurable and an image cannot follow them. The wording is Latin-script on every locale on
 * purpose: the renderer cannot shape Arabic or Urdu correctly (see
 * docs/dars-poster-arabic.md), and a broken ayah-style line on the academy's
 * own share card would be worse than an English one.
 */
export const alt = "Tibyaan Academy — Online Quran & Islamic Education";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function star(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 8) * i - Math.PI / 2;
    points.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return points.join(" ");
}

export default async function OpenGraphImage() {
  const photo = await readFile(join(process.cwd(), "src/assets/og/online-class.jpg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const chip = {
    display: "flex",
    padding: "10px 22px",
    borderRadius: 999,
    background: "rgba(201,168,76,0.14)",
    border: "1.5px solid rgba(201,168,76,0.55)",
    color: "#F1E2B0",
    fontSize: 22,
    marginRight: 12,
  } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #0F2922 0%, #1B4332 60%, #143528 100%)",
          color: "#FFFFFF",
          position: "relative",
        }}
      >
        {/* The photo, fading into the green on its left edge. */}
        <img
          src={photoSrc}
          width={560}
          height={630}
          alt=""
          style={{ position: "absolute", right: 0, top: 0, width: 560, height: 630, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            right: 360,
            top: 0,
            width: 200,
            height: 630,
            display: "flex",
            background: "linear-gradient(90deg, #163A2C 0%, rgba(22,58,44,0) 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 720,
            height: "100%",
            padding: "58px 0 54px 70px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              border: "2px solid rgba(201,168,76,0.55)",
              borderRadius: 999,
              padding: "9px 24px",
              flexShrink: 0,
              fontSize: 22,
              letterSpacing: 6,
              color: "#E3CE8A",
            }}
          >
            ONLINE QURAN ACADEMY
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 74, fontWeight: 700, lineHeight: 1.02, whiteSpace: "nowrap" }}>
              Tibyaan Academy
            </div>
            <div style={{ display: "flex", marginTop: 18, fontSize: 32, color: "rgba(255,255,255,0.9)", lineHeight: 1.3, maxWidth: 600 }}>
              Live 1-on-1 Quran, Hifz & Arabic classes from home — with an AI Ustaz
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", marginTop: 28 }}>
              <div style={chip}>5-day free trial</div>
              <div style={chip}>Kids & adults</div>
              <div style={chip}>5 languages</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: "#E3CE8A" }}>
            <div style={{ display: "flex", width: 56, height: 3, background: "#C9A84C", marginRight: 18 }} />
            tibyaanacademy.com
          </div>
        </div>
      </div>
    ),
    size
  );
}
