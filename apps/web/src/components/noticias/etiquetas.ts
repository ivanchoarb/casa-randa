import type { Idioma } from "@/lib/rutas-blog";

export const CATEGORIAS: Record<string, { es: string; en: string }> = {
  deporte: { es: "Deporte", en: "Sports" },
  feria: { es: "Feria", en: "Fair" },
  cultura: { es: "Cultura", en: "Culture" },
  festival: { es: "Festival", en: "Festival" },
  congreso: { es: "Congreso", en: "Conference" },
  gastronomia: { es: "Gastronomía", en: "Food" },
  feriado: { es: "Feriado", en: "Holiday" },
  otro: { es: "General", en: "General" },
};

export const nombreCategoria = (clave: string, lang: Idioma) => CATEGORIAS[clave]?.[lang] ?? CATEGORIAS.otro[lang];

export const TEXTOS = {
  es: {
    minLectura: (n: number) => `${n} min de lectura`,
    leerMas: "Leer artículo →",
    vacioTitulo: "Pronto publicaremos las primeras noticias",
    vacioTexto: "Estamos preparando artículos sobre los eventos que traen visitantes a Panamá. Mientras tanto, mira la agenda 2027.",
    verAgenda: "Ver la agenda de eventos 2027",
    todas: "Todas",
    sigueLeyendo: "Sigue leyendo",
    preguntas: "Preguntas frecuentes",
    cotizar: "Cotiza tus fechas",
    casaTitulo: "¿Viajas con tu grupo? Quédense bajo el mismo techo",
    casaTexto: "Casa Randa es una casa completa en Diablo Heights, junto al Canal: pensada para grupos, familias y equipos que quieren estar juntos.",
    casaCifras: [["6", "habitaciones"], ["6", "baños"], ["14", "cómodos"], ["16", "máximo"]] as [string, string][],
    casaBoton: "Cotiza tus fechas",
    casaNota: "Reserva directa, sin comisión de plataforma.",
    eventoFecha: "Fecha del evento",
    publicado: "Publicado",
    inicio: "Inicio",
    noticias: "Noticias",
  },
  en: {
    minLectura: (n: number) => `${n} min read`,
    leerMas: "Read article →",
    vacioTitulo: "Our first stories are coming soon",
    vacioTexto: "We are preparing articles about the events that bring visitors to Panama. In the meantime, see the 2027 calendar.",
    verAgenda: "See the 2027 events calendar",
    todas: "All",
    sigueLeyendo: "Keep reading",
    preguntas: "Frequently asked questions",
    cotizar: "Get a quote",
    casaTitulo: "Traveling with your group? Stay under one roof",
    casaTexto: "Casa Randa is a whole house in Diablo Heights, by the Canal: made for groups, families and teams who want to stay together.",
    casaCifras: [["6", "bedrooms"], ["6", "bathrooms"], ["14", "comfortably"], ["16", "maximum"]] as [string, string][],
    casaBoton: "Get a quote for your dates",
    casaNota: "Book direct, no platform commission.",
    eventoFecha: "Event date",
    publicado: "Published",
    inicio: "Home",
    noticias: "News",
  },
} as const;
