import type { Metadata } from "next";
import { VistaAgenda } from "@/components/eventos/VistaAgenda";
import { rutaAgenda, SITE_URL } from "@/lib/rutas-blog";

// La agenda se administra desde la intranet (tabla `eventos_panama`): ISR
// para que un cambio aparezca en minutos sin hacer deploy.
export const revalidate = 300;

const title = "Eventos en Panamá 2027: calendario de ferias, congresos y deportes";
const description = "Calendario de eventos en Panamá, del más próximo al más lejano: ferias, congresos, deportes y festivales. Dónde alojar a tu grupo en Casa Randa.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: rutaAgenda("es"), languages: { es: rutaAgenda("es"), en: rutaAgenda("en"), "x-default": rutaAgenda("es") } },
  openGraph: { title, description, url: `${SITE_URL}${rutaAgenda("es")}`, siteName: "Casa Randa", locale: "es_PA", type: "website", images: [{ url: "/images/sala-principal.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/sala-principal.jpg"] },
};

export default function Page() {
  return <VistaAgenda lang="es" />;
}
