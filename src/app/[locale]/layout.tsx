
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import * as rootParams from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import WorkspaceProvider from "@/components/workspace/WorkspaceProvider";

import "../globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { routing } from "@/i18n/routing";
import Script from "next/script";

const jakartaSans = localFont({
  src: "../fonts/PlusJakartaSans.ttf",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "400",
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

  icons: {
    icon: [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/favicon.ico`,
        type: "image/x-icon",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/favicon.svg`,
        type: "image/svg+xml",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/favicon-16.png`,
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/favicon-32.png`,
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/favicon-48.png`,
        sizes: "48x48",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH}/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: `${process.env.NEXT_PUBLIC_BASE_PATH}/site.webmanifest`,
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
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "You May Need It! – Small Tools. Big Convenience.",
      },
    ],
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
      className={`${jakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          <WorkspaceProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
          </WorkspaceProvider>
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
