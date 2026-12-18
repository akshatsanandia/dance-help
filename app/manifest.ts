import type { MetadataRoute } from "next";

// Lets people "Add to Home Screen" so the app opens full-screen like a normal app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dance Class Helper",
    short_name: "Dance Helper",
    description: "Batches, students, attendance and fees for dance classes.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7f9",
    theme_color: "#0f766e",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
