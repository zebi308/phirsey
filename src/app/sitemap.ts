import type { MetadataRoute } from "next";
import { site } from "@/data/site";

const paths = ["", "/how-it-works", "/for-customers", "/for-businesses", "/pricing", "/about", "/contact", "/join", "/register", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: `${site.url}${path}`, priority: path === "" ? 1 : 0.7 }));
}
