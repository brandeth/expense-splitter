import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { themeInitScript } from "@/lib/theme";
import { ibmPlexMono, manrope } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s - Expense Splitter",
    default: "Expense Splitter",
  },
  description:
    "Split shared costs with friends, roommates and travel companions. Flexible splits, multi-currency support and clear settle-ups.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0d13" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script sets data-theme on <html> before hydration.
    <html lang="en" className={`${manrope.variable} ${ibmPlexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-bg-primary text-text-primary">
        <a
          href="#main"
          className="sr-only rounded-md bg-accent-solid px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
