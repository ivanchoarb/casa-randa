import { ImageResponse } from "next/og";
import { obtenerNoticia } from "@/lib/noticias";
import { nombreCategoria } from "@/components/noticias/etiquetas";

export const alt = "Casa Randa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = await obtenerNoticia(slug);
  const titulo = n?.titulo.es || "Casa Randa";
  const categoria = n ? nombreCategoria(n.categoria, "es") : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#14211a", color: "#e3e8da", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: "#2fb6a3" }}>{categoria}</div>
        <div style={{ display: "flex", fontSize: titulo.length > 70 ? 56 : 68, fontWeight: 700, lineHeight: 1.1 }}>{titulo}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#a9bca4" }}>
          <span>Casa Randa · Diablo Heights, Panamá</span>
          <span>randahome.com</span>
        </div>
      </div>
    ),
    size,
  );
}
