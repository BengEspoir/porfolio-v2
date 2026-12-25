import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@/styles/globals.css";
import "@/styles/cursor.css";
import {BrandCursor} from "@/components/ui/BrandCursor";
import {ProjectCursor} from "@/components/site/MotionEnhancements";
import { themeBootstrap } from "@/components/ui/theme";
import { PortfolioMotionProvider } from "@/components/motion/PortfolioMotionProvider";

export const metadata: Metadata = {
  title: {default:"Beng Espoir - Portfolio",template:"%s - Beng Espoir"},
  description: "Portfolio development foundation. Not the public release.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:themeBootstrap}}/></head>
      <body>
        <PortfolioMotionProvider>{children}<BrandCursor/><ProjectCursor/></PortfolioMotionProvider>
      </body>
    </html>
  );
}
