import "./globals.css";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ui/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TenderHub — Win more. Guess less.",
    template: "%s · TenderHub",
  },
  description:
    "The intelligent tender discovery platform for South African businesses. Search, match, and win — one workspace for every tender.",
  keywords: [
    "South Africa tenders",
    "eTenders alternative",
    "government tenders",
    "AI tender matching",
    "tender platform",
  ],
  openGraph: {
    title: "TenderHub — Win more. Guess less.",
    description:
      "Every South African tender, one intelligent dashboard.",
    type: "website",
    locale: "en_ZA",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F9FC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1220" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plex.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
