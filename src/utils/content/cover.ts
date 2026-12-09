import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import config from "@/config";

type CoverData = { cover?: ImageMetadata; coverAlt?: string };

/** Widest og:image made from a cover. */
const OG_WIDTH = 1200;

/**
 * True when the entry's cover is its og:image (`features.coverImage.ogImage`),
 * so no card is generated for it.
 */
export function usesCoverOgImage(data: CoverData): boolean {
  return config.features.coverImage.ogImage && data.cover !== undefined;
}

/**
 * The og:image made from the entry's cover, as a JPEG at most 1200px wide,
 * or undefined when the cover is not used for it.
 */
export async function coverOgImage(data: CoverData, site: URL | undefined) {
  if (!usesCoverOgImage(data) || !data.cover) return undefined;
  const image = await getImage({
    src: data.cover,
    width: Math.min(data.cover.width, OG_WIDTH),
    format: "jpg",
  });
  return {
    url: new URL(image.src, site).href,
    size: {
      width: Number(image.attributes.width),
      height: Number(image.attributes.height),
    },
    alt: data.coverAlt ?? "",
  };
}
