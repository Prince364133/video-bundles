import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt =
  "Crimson Romance — Stories that bring people closer (Platform Preview Under Review)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF7F7",
          padding: "56px 64px",
          border: "14px solid #A30F2D",
          color: "#251D20",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#A30F2D",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            <span>CRIMSON ROMANCE</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "8px",
              backgroundColor: "#A30F2D",
              color: "#FFFFFF",
              fontSize: "18px",
              fontWeight: 600,
              fontFamily: "system-ui, sans-serif",
            }}
          >
            PLATFORM PREVIEW • UNDER REVIEW
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#251D20",
              maxWidth: "960px",
            }}
          >
            {siteConfig.tagline}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#766A6E",
              maxWidth: "900px",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            {siteConfig.description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #F0DCE0",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#A30F2D",
            fontWeight: 600,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <span>Non-Transactional Editorial Preview</span>
          <span>•</span>
          <span>Rights &amp; Compliance Gated</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
