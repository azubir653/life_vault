import type { MetadataRoute } from "next";

// PWA manifest — makes LifeVault installable on iOS/Android home screens.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LifeVault Family",
    short_name: "LifeVault",
    description: "Your family's private life OS — everything that matters, never forgotten.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f1",
    theme_color: "#2b7a63",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
