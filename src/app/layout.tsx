import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { CommandPaletteProvider } from "@/components/layout/CommandPalette";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { AnnouncementBanner, type AnnouncementMessage } from "@/components/ui/AnnouncementBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PostHogInit } from "@/components/layout/PostHogInit";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_CONFIG.brandTitle,
    template: `%s · ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    SITE_CONFIG.name,
    "Bose UI",
    SITE_CONFIG.author.name,
    "animated component library for react",
    "react animated components",
    "react animation library",
    "animated ui library react",
    "react motion components",
    "react micro-interactions library",
    "react animated ui kit",
    "shadcn animated components",
    "tailwind css animation library react",
    "animated shadcn ui",
    "copy paste react animated components",
    "framer motion tailwind components",
    "next.js animated components",
    "react typescript animated ui library",
    "design engineer react components",
    "ai ui components react animated",
    "zero dependency React hooks",
  ],
  authors: [
    {
      name: SITE_CONFIG.author.name,
      url: SITE_CONFIG.author.portfolio,
    },
  ],
  creator: SITE_CONFIG.author.name,
  publisher: SITE_CONFIG.author.name,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.url,
    title: SITE_CONFIG.brandTitle,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.brandTitle,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.brandTitle,
    description: SITE_CONFIG.description,
    creator: SITE_CONFIG.author.xHandle,
    images: [SITE_CONFIG.ogImage],
  },
};

const SITE_ANNOUNCEMENTS: AnnouncementMessage[] = [
  {
    id: "hooks",
    badge: "New",
    text: "Introducing Hooks section with  production-ready React hooks.",
    href: "/hooks",
    linkLabel: "Explore Hooks",
  },

];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("boseui-theme");if(t==="light"){document.documentElement.classList.remove("dark");document.documentElement.style.colorScheme="light";}else{document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){document.documentElement.classList.add("dark");}})();`,
          }}
        />
      </head>
      <body
        className={`${GeistSans.className} ${GeistSans.variable} ${GeistMono.variable} min-h-screen bg-white font-sans text-neutral-950 antialiased selection:bg-neutral-950 selection:text-white dark:bg-black dark:text-neutral-100 dark:selection:bg-white dark:selection:text-black`}
      >
        <ThemeProvider>
          <CommandPaletteProvider>
            <SmoothScroll>
              <div className="relative flex min-h-screen flex-col">
                <AnnouncementBanner
                  variant="outline"
                  messages={SITE_ANNOUNCEMENTS}
                />
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </SmoothScroll>
          </CommandPaletteProvider>
        </ThemeProvider>
        <PostHogInit />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
