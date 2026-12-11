import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { BookingProvider } from "@/lib/booking/BookingProvider";
import { Hero } from "@/components/sections/Hero";
import { Calificacion } from "@/components/sections/Calificacion";
import { Casa } from "@/components/sections/Casa";
import { Barrio } from "@/components/sections/Barrio";
import { QuoteCalculator } from "@/components/sections/QuoteCalculator";
import { Extras } from "@/components/sections/Extras";
import { obtenerProductosDisponibles } from "@/lib/tienda";

/**
 * The homepage's body, shared by `/` (Spanish, default) and `/en` (English)
 * — same content and components either way, `useLanguage()` inside each
 * section picks the right copy. Kept out of `page.tsx` so both routes can
 * render it with their own (language-specific) `metadata` export.
 */
export async function HomeContent() {
  // Vitrina de la tienda: los más económicos, como antes.
  const productos = await obtenerProductosDisponibles({ limite: 8, orden: "precio" });

  return (
    <BookingProvider>
      <JsonLd />

      <SiteHeader />

      <main id="top" className="flex-1">
        <Hero />
        <Calificacion />
        <Casa />
        <Barrio />
        <QuoteCalculator />
        <Extras productos={productos} />
      </main>

      <SiteFooter />
    </BookingProvider>
  );
}
