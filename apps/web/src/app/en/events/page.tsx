import type { Metadata } from "next";
import { VistaAgenda } from "@/components/eventos/VistaAgenda";
import { rutaAgenda, SITE_URL } from "@/lib/rutas-blog";

export const revalidate = 300;

const title = "Events in Panama 2027: fairs, conferences and sports calendar";
const description = "Calendar of events in Panama, from the soonest to the furthest: fairs, conferences, sports and festivals. Where to stay with your group at Casa Randa.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: rutaAgenda("en"), languages: { es: rutaAgenda("es"), en: rutaAgenda("en"), "x-default": rutaAgenda("es") } },
  openGraph: { title, description, url: `${SITE_URL}${rutaAgenda("en")}`, siteName: "Casa Randa", locale: "en_US", type: "website", images: [{ url: "/images/sala-principal.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/sala-principal.jpg"] },
};

export default function Page() {
  return <VistaAgenda lang="en" />;
}
