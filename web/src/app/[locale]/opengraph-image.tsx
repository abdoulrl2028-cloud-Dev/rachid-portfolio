import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const title =
    locale === "pt"
      ? "Engenheiro de software e desenvolvedor de jogos"
      : locale === "fr"
        ? "Ingénieur logiciel et développeur de jeux"
        : "Software Engineer & Game Developer";
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 72,
          background: "#070b14",
          color: "#e8eefc",
        }}
      >
        <div style={{ fontSize: 28, color: "#79c0ff" }}>Rachid</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 68, lineHeight: 1.05 }}>Abdoul Rachid Lengane</div>
          <div style={{ fontSize: 32, color: "#b39bff" }}>{title}</div>
        </div>
      </div>
    ),
    size,
  );
}
