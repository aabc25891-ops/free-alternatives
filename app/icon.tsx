import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 512, height: 512 };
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

export default async function Icon() {
  const logo = await loadLogo();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          borderRadius: 96,
        }}
      >
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} width={360} height={269} alt="" />
        )}
      </div>
    ),
    size
  );
}