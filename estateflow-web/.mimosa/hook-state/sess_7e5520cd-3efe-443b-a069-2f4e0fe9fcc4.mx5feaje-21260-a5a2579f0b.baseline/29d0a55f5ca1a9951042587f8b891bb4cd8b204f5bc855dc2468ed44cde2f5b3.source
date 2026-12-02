import type { Metadata, Viewport } from "next";

import "./globals.css";
import { Providers } from "./providers";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "EstateFlow — Real Estate Management",
    template: "%s | EstateFlow",
  },
  description:
    "EstateFlow — property and client management for Pakistani real estate. Find, manage and grow with the shared EstateFlow web and mobile workspace.",
  applicationName: "EstateFlow",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "EstateFlow",
  },
  openGraph: {
    type: "website",
    siteName: "EstateFlow",
    title: "EstateFlow — Real Estate Management",
    description:
      "A calmer workspace for property listings and clients.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "EstateFlow — Real Estate Management",
    description:
      "Property and client management for Pakistani real estate. Find, manage and grow.",
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f11" },
  ],
};

const themeScript = `(function(){try{var raw=localStorage.getItem('estateflow.appearance');var p=raw?JSON.parse(raw):{};var mode=p.mode||'system';var accent=p.accent||'teal';var dark=mode==='dark'||(mode!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',dark);r.setAttribute('data-accent',accent);r.style.colorScheme=dark?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
