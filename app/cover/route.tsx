import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { currentCover, getContent, readStored } from "@/lib/store";

export const dynamic = "force-dynamic";
const local = (p: string) => readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), p));

/** The uploaded cover, or one drawn from the current title so a new topic always has a matching cover. */
export async function GET() {
  const cover = await currentCover();
  if (cover)
    return new Response(new Uint8Array(readStored(cover.id)), {
      headers: { "Content-Type": cover.mime, "Cache-Control": "public, max-age=300" },
    });
  const { productTitle, topic, language } = await getContent();
  const logo = `data:image/png;base64,${local("public/assets/company-logo-light.png").toString("base64")}`;
  const size = productTitle.length > 55 ? 66 : productTitle.length > 34 ? 82 : 98;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "76px 70px 70px 84px", color: "#f4f9fa", background: "linear-gradient(160deg, #0f4a63 0%, #0a2a44 46%, #061627 100%)", fontFamily: "Figtree", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 22, height: "100%", background: "#7cc36a" }} />
        <img src={logo} width={430} height={100} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 120, height: 8, background: "#dca748", marginBottom: 44 }} />
          <div style={{ fontSize: size, lineHeight: 1.06, fontFamily: "Marcellus" }}>{productTitle}</div>
          <div style={{ fontSize: 34, lineHeight: 1.4, marginTop: 40, color: "#b9d3dc", fontWeight: 500 }}>{topic}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#b9d3dc", fontWeight: 500 }}>
          <span>petrolpumpnoc.in</span>
          <span>{`PDF, ${language}`}</span>
        </div>
      </div>
    ),
    {
      width: 900, height: 1240,
      fonts: [
        { name: "Marcellus", data: local("app/fonts/Marcellus.ttf"), weight: 400 },
        { name: "Figtree", data: local("app/fonts/Figtree-Medium.ttf"), weight: 500 },
      ],
      headers: { "Cache-Control": "public, max-age=300" },
    },
  );
}
