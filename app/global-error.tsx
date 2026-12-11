"use client";

import { IBM_Plex_Mono, Manrope } from "next/font/google";
import { LoadError } from "@/components/shell/load-error";
import { StandaloneStatus } from "@/components/shell/status-message";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

/**
 * The root layout itself failed, so this replaces the whole document: it brings its own <html>,
 * styles, fonts and theme (the layout's theme script doesn't run here).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${manrope.variable} ${ibmPlexMono.variable}`} suppressHydrationWarning>
      <head>
        <title>Something went wrong - Expense Splitter</title>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-bg-primary text-text-primary">
        <StandaloneStatus>
          <LoadError error={error} retry={retry} backHref="/" backLabel="Go to the home page" />
        </StandaloneStatus>
      </body>
    </html>
  );
}
