import type { MetadataRoute } from "next";
import { urlDelSitio } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", urlDelSitio()).toString(), changeFrequency: "monthly", priority: 1 }];
}
