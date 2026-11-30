import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import "./globals.css";

const body = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const display = Readex_Pro({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  applicationName: "MW Smart Trader",
  appleWebApp: { capable: true, title: "MW Smart Trader", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  title: "MW Smart Trader | محلل أسهم البورصة المصرية",
  description: "تحليل أسهم EGX وترتيب أفضل فرص التداول قصيرة الأجل.",
};

export const viewport: Viewport = {
  themeColor: "#0a1220",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
