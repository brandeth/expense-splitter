import { IBM_Plex_Mono, Manrope } from "next/font/google";

/**
 * The app's two fonts, loaded once. Every `next/font` call is its own font
 * instance with its own stylesheet, so the root layout and `global-error.tsx`
 * both import these instead of calling the loaders themselves: a second copy
 * became an extra root stylesheet that was only preloaded, never applied.
 */
export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});
