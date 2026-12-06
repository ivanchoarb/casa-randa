import type { Metadata } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { SmoothScrollProvider } from "@/lib/scroll/SmoothScrollProvider";
import { PopupDescuento } from "@/components/ui/PopupDescuento";
import { Analytics } from "@/components/ui/Analytics";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import "./globals.css";

// 2026-12-06, rediseño (Ivan: "se ve muy IA"): Bodoni Moda para titulares
// (serif moderna de alto contraste, parecida a la Delmon Delicate que Iván
// eligió pero con tildes y ñ; la Delmon del ZIP es demo y no las trae) y
// Figtree (parecida a la Airbnb Cereal, que es propietaria)
// para texto y UI. Reemplazan a Dream Orphans/Fraunces + Lato. Todo el
// sitio lee los tokens --font-display/--font-body (globals.css), nunca
// estas variables directamente.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://randahome.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Casa Randa · Casa completa de 6 habitaciones en Ciudad de Panamá",
    template: "%s · Casa Randa",
  },
  description:
    "Casa de la antigua Zona del Canal en Diablo Heights, Ancón. Seis habitaciones con baño privado, hasta 16 huéspedes. Reserva directa sin comisión de plataforma.",
  alternates: {
    canonical: "/",
    languages: {
      es: "/",
      en: "/en",
    },
  },
  openGraph: {
    title: "Casa Randa · Casa completa de 6 habitaciones en Ciudad de Panamá",
    description:
      "Casa completa de seis habitaciones y seis baños en Diablo Heights, Ancón. Alquiler directo, sin comisión de plataforma.",
    url: SITE_URL,
    siteName: "Casa Randa",
    locale: "es_PA",
    alternateLocale: "en_US",
    type: "website",
    images: [{ url: "/images/sala-principal.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Casa Randa · Casa completa de 6 habitaciones en Ciudad de Panamá",
    description: "Casa completa de seis habitaciones y seis baños en Diablo Heights, Ancón. Reserva directa.",
    images: ["/images/sala-principal.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${bodoni.variable} ${figtree.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SmoothScrollProvider>
          <LanguageProvider>
            {children}
            <Analytics />
            <PopupDescuento />
            <WhatsAppButton />
          </LanguageProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
