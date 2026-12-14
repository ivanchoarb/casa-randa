import type { Metadata } from "next";
import { Libre_Baskerville, Source_Sans_3 } from "next/font/google";
import { Suspense } from "react";
import { Providers } from "./providers";
import "./globals.css";

// Manual de marca (dic 2026): serif para titulares (Libre Baskerville) y sans
// legible para todo lo demás (Source Sans 3), como apps/web.
const baskerville = Libre_Baskerville({
  variable: "--font-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
});
const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SuperHost · Intranet",
    template: "%s · Intranet",
  },
  description: "Reservas, calendario, operación, contabilidad y análisis de tu propiedad.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${baskerville.variable} ${sourceSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        {/*
          @refinedev/nextjs-router's RouteChangeHandler calls useSearchParams()
          internally, which forces Next.js to bail out of static generation for
          any page that renders it (notably the built-in /_not-found route)
          unless it's wrapped in Suspense — https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
        */}
        <Suspense>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
