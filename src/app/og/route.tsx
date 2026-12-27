import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#e8e4d9", color: "#0f0f0f", alignItems: "flex-end", justifyContent: "space-between", padding: "0 80px" }}>
        <div style={{ display: "flex", flexDirection: "column", paddingBottom: 90 }}>
          <div style={{ fontSize: 120, letterSpacing: -6 }}>casita.</div>
          <div style={{ fontSize: 44, color: "#525252" }}>La Casita de Nanie, Ibiza</div>
        </div>
        <div style={{ display: "flex", width: 300, height: 500, background: "#0f0f0f", borderRadius: "150px 150px 0 0" }} />
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
