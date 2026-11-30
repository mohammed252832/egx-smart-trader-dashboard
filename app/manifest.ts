import type { MetadataRoute } from "next";

/** Makes the site installable as an app ("Add to Home screen") with its own window and icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MW Smart Trader",
    short_name: "MW Trader",
    description: "تحليل أسهم البورصة المصرية وترتيب أفضل فرص التداول قصيرة الأجل.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "ar",
    dir: "rtl",
    background_color: "#0a1220",
    theme_color: "#0a1220",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
