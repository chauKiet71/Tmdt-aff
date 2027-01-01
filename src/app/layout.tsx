import type { Metadata } from "next";
import { Be_Vietnam_Pro, Montserrat } from "next/font/google";
import { baseUrl } from "@/lib/destry/page-meta";
import { readSite } from "@/lib/destry/site-store";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "vietnamese"],
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await readSite();
  return {
    metadataBase: new URL(baseUrl(site)),
    title: { default: [site.name, site.tagline].filter(Boolean).join(" - "), template: `%s - ${site.name}` },
    description: site.description,
    verification: { google: site.googleCode },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
