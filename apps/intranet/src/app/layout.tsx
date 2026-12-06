import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { Suspense } from "react";
import { Providers } from "./providers";
import "./globals.css";

// 2026-09-29: Archivo -> Inter, same swap as apps/web's body font.
// 2026-09-30, at Ivan's request ("usa sans-serif como Open Sans, Roboto o
// Lato en párrafos, botones y menús" — he picked Lato after a live
// comparison): Inter -> Lato. See globals.css for the wdth-axis note
// (neither Inter nor Lato has a width axis, unlike Archivo).
// 2026-12-06, Ivan: misma tipografía que la web pública (Figtree).
const figtree = Figtree({
  variable: "--font-figtree",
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
    <html lang="es" className={`${figtree.variable} h-full antialiased`}>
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
