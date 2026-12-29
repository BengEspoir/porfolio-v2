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
import {workspaceEnvironment} from "@/server/workspace-environment";
import {siteOrigin,homeTitle,homeDescription,socialImagePath} from "@/content/seo";
import {noIndex} from "@/server/seo";

const socialImage={url:socialImagePath,width:1200,height:630,alt:homeTitle};
export const metadata:Metadata={
 metadataBase:new URL(siteOrigin),
 title:{default:homeTitle,template:"%s - Beng Espoir"},
 description:homeDescription,
 openGraph:{type:"website",siteName:"Beng Espoir",title:homeTitle,description:homeDescription,images:[socialImage]},
 twitter:{card:"summary_large_image",title:homeTitle,description:homeDescription,images:[socialImage]},
 // Fail closed; only explicitly designated public pages override this.
 robots:noIndex,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PortfolioMotionProvider>{children}<BrandCursor/><ProjectCursor/></PortfolioMotionProvider>{workspaceEnvironment()&&<PortfolioAnalytics production={workspaceEnvironment()==="production"}/>}
      </body>
    </html>
  );
}
