import { ImageResponse } from "next/og";

// App icon (used for favicon + PWA manifest). Generated at build — no PNG asset.
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2b7a63",
          color: "#f7f6f1",
          fontSize: 300,
          fontWeight: 700,
        }}
      >
        ✦
      </div>
    ),
    { ...size },
  );
}
