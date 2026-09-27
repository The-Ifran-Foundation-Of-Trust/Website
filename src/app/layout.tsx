import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ScrollRevealInit } from "@/components/ui/ScrollRevealInit";
import { RouteProgressBar } from "@/components/ui/RouteProgressBar";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://tift-portal.com"),
  title: {
    default: "TIFT Management — Enterprise School Portal",
    template: "%s | TIFT Portal",
  },
  description:
    "Enterprise school management platform streamlining academic rosters, daily attendance, library tracking, and system broadcasts.",
  icons: {
    icon: [
      { url: "/tift_logo.png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/tift_logo.png",
    apple: "/tift_logo.png",
  },
  openGraph: {
    title: "TIFT Management Portal",
    description: "Enterprise school attendance & academic directory management platform.",
    url: "https://tift-portal.com",
    siteName: "TIFT Management Portal",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TIFT Management Portal",
    description: "Enterprise school attendance & academic directory management platform.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-[#030712] text-gray-900 dark:text-slate-100 transition-colors duration-200`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange={false}>
          <RouteProgressBar />
          <ScrollRevealInit />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
