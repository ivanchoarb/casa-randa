import { VistaIndice } from "@/components/noticias/vistas";
import { metadataIndice } from "@/lib/noticias-meta";

// Los artículos se administran desde la intranet (tabla `noticias`): ISR
// para que un cambio aparezca en minutos sin hacer deploy.
export const revalidate = 300;
export const metadata = metadataIndice("es");

export default function Page() {
  return <VistaIndice lang="es" />;
}
