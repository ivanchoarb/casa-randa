import { obtenerNoticias } from "@/lib/noticias";
import { rutaNoticia, SITE_URL, tieneIdioma } from "@/lib/rutas-blog";

export const revalidate = 3600;

// Texto de la base (escrito por el equipo) dentro de XML: se escapa siempre.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const items = (await obtenerNoticias()).filter((n) => tieneIdioma(n, "es"));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Casa Randa — Noticias y eventos en Panamá</title><link>${SITE_URL}/noticias</link><description>Ferias, congresos, deportes y festivales en Panamá y dónde alojar a tu grupo.</description><language>es</language>
${items.map((n) => `<item><title>${esc(n.titulo.es)}</title><link>${SITE_URL}${rutaNoticia("es", n.slug)}</link><guid>${SITE_URL}${rutaNoticia("es", n.slug)}</guid><pubDate>${new Date(n.publicadaEn).toUTCString()}</pubDate><description>${esc(n.resumen.es)}</description></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
