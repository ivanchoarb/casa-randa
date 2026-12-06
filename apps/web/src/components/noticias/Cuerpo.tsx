import Link from "next/link";
import Markdown from "react-markdown";

// Markdown → HTML en el servidor, sin HTML crudo (react-markdown lo escapa).
// Los enlaces internos (/…) usan next/link; los externos abren aparte y no
// pasan autoridad (nofollow noopener).
export function Cuerpo({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <div className="space-y-5 text-[1.0625rem] leading-[1.75] text-[var(--ink)]">
      <Markdown
        components={{
          h2: ({ children }) => (
            <h2 className="mt-10 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)] sm:text-3xl">{children}</h2>
          ),
          h3: ({ children }) => <h3 className="mt-8 font-[family-name:var(--font-display)] text-xl font-bold">{children}</h3>,
          p: ({ children }) => <p>{children}</p>,
          strong: ({ children }) => <strong className="font-bold text-[var(--ink)]">{children}</strong>,
          ul: ({ children }) => <ul className="space-y-3 border-l-2 border-[var(--caoba)]/50 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[var(--caoba)]">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={href} className="font-semibold text-[var(--caoba)] underline underline-offset-4">
                {children}
              </Link>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-[var(--caoba)] underline underline-offset-4">
                {children}
              </a>
            ),
        }}
      >
        {texto}
      </Markdown>
    </div>
  );
}
