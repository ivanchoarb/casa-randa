// Datos estructurados para buscadores. El texto viene de la base (escrito
// por el equipo) y se serializa con JSON.stringify; se escapa "<" para que
// nada pueda cerrar el <script>.
export function JsonLd({ datos }: { datos: object | object[] }) {
  const json = JSON.stringify(datos).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
