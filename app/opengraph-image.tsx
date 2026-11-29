import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "DitchPaid: free alternatives to paid software";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadLogo() {
  for (const [file, mime] of [
    ["logo.png", "image/png"],
    ["logo.jpeg", "image/jpeg"],
  ]) {
    try {
      const data = await readFile(join(process.cwd(), "public", file));
      return `data:${mime};base64,${data.toString("base64")}`;
    } catch {}
  }
  return null;
}

export default async function Image() {
  const logoSrc = await loadLogo();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {logoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} width={120} height={90} alt="" />
          )}
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 800,
              color: "#0f172a",
              marginLeft: logoSrc ? 24 : 0,
            }}
          >
            <span>Ditch</span>
            <span style={{ color: "#15803d" }}>Paid</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 800,
            marginTop: 40,
            lineHeight: 1.1,
            color: "#0f172a",
          }}
        >
          Stop paying for software. Find the free one.
        </div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 30, color: "#475569" }}>
          Free and open-source alternatives to 40+ paid apps
        </div>
      </div>
    ),
    size
  );
}