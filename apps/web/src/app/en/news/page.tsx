import { VistaIndice } from "@/components/noticias/vistas";
import { metadataIndice } from "@/lib/noticias-meta";

export const revalidate = 300;
export const metadata = metadataIndice("en");

export default function Page() {
  return <VistaIndice lang="en" />;
}
