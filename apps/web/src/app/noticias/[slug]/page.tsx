import type { Metadata } from "next";
import { cargarNoticia, VistaArticulo } from "@/components/noticias/vistas";
import { obtenerNoticias } from "@/lib/noticias";
import { metadataNoticia } from "@/lib/noticias-meta";
import { tieneIdioma } from "@/lib/rutas-blog";

export const revalidate = 300;

// Los artículos existentes se generan en el build; uno nuevo publicado desde
// la intranet se genera en su primera visita y luego se cachea (ISR).
export async function generateStaticParams() {
  return (await obtenerNoticias()).filter((n) => tieneIdioma(n, "es")).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return metadataNoticia(await cargarNoticia(slug, "es"), "es");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <VistaArticulo lang="es" noticia={await cargarNoticia(slug, "es")} />;
}
