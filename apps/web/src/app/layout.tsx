import type { Metadata } from "next";
import { Libre_Baskerville, Source_Sans_3 } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { SmoothScrollProvider } from "@/lib/scroll/SmoothScrollProvider";
import { PopupDescuento } from "@/components/ui/PopupDescuento";
import { Analytics } from "@/components/ui/Analytics";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import "./globals.css";

// Manual de marca (dic 2026): serif de contraste moderado para titulares y
// nombre (Libre Baskerville, candidata del manual) y sans legible para
// lectura y controles (Source Sans 3). El sitio lee los tokens
// --font-display/--font-body (globals.css), nunca estas variables directamente.
const baskerville = Libre_Baskerville({
  variable: "--font-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});
const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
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
    <html lang="es" className={`${baskerville.variable} ${sourceSans.variable} h-full antialiased`}>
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
