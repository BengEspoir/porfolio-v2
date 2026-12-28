import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@/styles/globals.css";
import "@/styles/cursor.css";
import {BrandCursor} from "@/components/ui/BrandCursor";
import {ProjectCursor} from "@/components/site/MotionEnhancements";
import { PortfolioMotionProvider } from "@/components/motion/PortfolioMotionProvider";
import {PortfolioAnalytics} from "@/components/site/PortfolioAnalytics";

const portfolioTitle = "Beng Espoir - Product Designer & Software Engineer";
const portfolioDescription = "Product Designer and Software Engineer building web and mobile products, from idea and design to development. Explore my work, case studies and experience.";
const socialImage = {url:"/social-preview-v1.png",width:1200,height:630,alt:"Beng Espoir - Product Designer and Software Engineer"};

export const metadata: Metadata = {
  metadataBase: new URL("https://bengespoir.vercel.app"),
  title: {default:portfolioTitle,template:"%s - Beng Espoir"},
  description: portfolioDescription,
  openGraph: {
    type:"website",siteName:"Beng Espoir",title:portfolioTitle,description:portfolioDescription,
    images:[socialImage],
  },
  twitter: {
    card:"summary_large_image",title:portfolioTitle,description:portfolioDescription,
    images:[socialImage],
  },
  // Keep indexing policy unchanged until the separately planned SEO iteration.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PortfolioMotionProvider>{children}<BrandCursor/><ProjectCursor/></PortfolioMotionProvider>{process.env.VERCEL_ENV==="preview"&&<PortfolioAnalytics/>}
      </body>
    </html>
  );
}
