
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import * as rootParams from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";

import "../globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { routing } from "@/i18n/routing";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://itishenry.github.io/you-may-need-it/"
  ),

  title: {
    default: "You May Need It! – Small Tools. Big Convenience.",
    template: "%s | You May Need It!",
  },
  description:
    "Free online tools for everyday tasks. Count words, format JSON, compress images, merge PDFs, generate QR codes and calculate percentages.",
  applicationName: "You May Need It!",
  keywords: [
    "free online tools",
    "word counter",
    "JSON formatter",
    "image compressor",
    "PDF merger",
    "QR code generator",
    "percentage calculator",
  ],
  openGraph: {
    title: "You May Need It!",
    description:
      "Small Tools. Big Convenience. Discover free tools that make everyday tasks easier.",
    siteName: "You May Need It!",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "You May Need It!",
    description:
      "Small tools. Big convenience. Free online utilities for everyday tasks.",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await rootParams.locale();

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </NextIntlClientProvider>

        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          strategy="afterInteractive"
          type="module"
          data-cf-beacon='{"token":"52c38dbf0fa64f9da5f701316084c0fd"}'
        />
      </body>
    </html>
  );
}
