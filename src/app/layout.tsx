import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

// IBM Plex Sans - Professional, clinical, highly readable
const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

// Use the same font for headings with different weights
const ibmPlexHeading = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "First Aid Fast",
  description:
    "Professional emergency guidance. Get clear, expert first aid instructions when you need them most.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "First Aid Fast",
  },
  formatDetection: {
    telephone: true,
  },
  openGraph: {
    type: "website",
    siteName: "First Aid Fast",
    title: "First Aid Fast",
    description:
      "Professional emergency guidance. Get clear, expert first aid instructions when you need them most.",
  },
  twitter: {
    card: "summary",
    title: "First Aid Fast",
    description:
      "Professional emergency guidance. Get clear, expert first aid instructions when you need them most.",
  },
  keywords: [
    "first aid",
    "emergency",
    "CPR",
    "choking",
    "bleeding",
    "burns",
    "medical emergency",
    "health",
    "safety",
    "AI assistant",
  ],
  authors: [{ name: "First Aid Fast" }],
  creator: "First Aid Fast",
  publisher: "First Aid Fast",
  category: "Health & Safety",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1419" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="First Aid" />
        <meta name="application-name" content="First Aid Fast" />
        <meta name="msapplication-TileColor" content="#f8fafc" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body
        className={`${ibmPlex.variable} ${ibmPlexHeading.variable} font-sans antialiased`}
      >
        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
            classNames: {
              toast: "!rounded-lg !border !shadow-md",
              title: "!font-medium",
              description: "!text-muted-foreground",
            },
          }}
        />
      </body>
    </html>
  );
}
