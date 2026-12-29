import type { Metadata } from "next";
import { site } from "@/data/site";

/** Pages that set their own openGraph lose the shared image, so it is added back here. */
const previewImage = { url: "/opengraph-image.png", width: 1200, height: 630, alt: `${site.name}. ${site.headline} ${site.tagline}` };

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | ${site.name}`, description, url: path, siteName: site.name, locale: "en_PK", type: "website", images: [previewImage] },
  };
}
