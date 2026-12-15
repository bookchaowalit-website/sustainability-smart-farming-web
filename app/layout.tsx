import type { Metadata } from "next";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// Field journal type: Alegreya (a humanist serif) for headings, Alegreya Sans for reading. The variables sit on
// <html>: the Reader shell tokens live on :root and read them from there (see globals.css).
const serif = Alegreya({ variable: "--font-fb-serif", subsets: ["latin"], weight: ["500", "700", "800"] });
const sans = Alegreya_Sans({ variable: "--font-fb-sans", subsets: ["latin"], weight: ["400", "500", "700"] });

const SOCIAL_CARD = socialCard(String(SITE_URL));

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Field / Book | Seasonal crop notes | Bookchaowalit",
  description: "A quiet fieldbook of illustrative crop notes: growing window, water, soil and a six-week visit plan for okra, Thai basil and morning glory.",
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Bookchaowalit", title: "Field / Book | Seasonal crop notes", description: "Illustrative crop notes with a six-week visit plan.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>;
}
