import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { BookingProvider } from "@/lib/booking/BookingProvider";
import { Hero } from "@/components/sections/Hero";

/**
 * The homepage's body, shared by `/` (Spanish, default) and `/en` (English)
 * — same content and components either way, `useLanguage()` inside each
 * section picks the right copy. Kept out of `page.tsx` so both routes can
 * render it with their own (language-specific) `metadata` export.
 */
export function HomeContent() {
  return (
    <BookingProvider>
      <JsonLd />

      <SiteHeader />

      <main id="top" className="flex-1">
        <Hero />
      </main>

      <SiteFooter />
    </BookingProvider>
  );
}
