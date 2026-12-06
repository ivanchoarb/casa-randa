import { obtenerNoticias } from "@/lib/noticias";
import { rutaNoticia, SITE_URL, tieneIdioma } from "@/lib/rutas-blog";

export const revalidate = 3600;

// Texto de la base (escrito por el equipo) dentro de XML: se escapa siempre.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const items = (await obtenerNoticias()).filter((n) => tieneIdioma(n, "en"));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Casa Randa — News and events in Panama</title><link>${SITE_URL}/en/news</link><description>Fairs, conferences, sports and festivals in Panama and where to stay with your group.</description><language>en</language>
${items.map((n) => `<item><title>${esc(n.titulo.en)}</title><link>${SITE_URL}${rutaNoticia("en", n.slug)}</link><guid>${SITE_URL}${rutaNoticia("en", n.slug)}</guid><pubDate>${new Date(n.publicadaEn).toUTCString()}</pubDate><description>${esc(n.resumen.en)}</description></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
