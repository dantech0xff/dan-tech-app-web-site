import type { Metadata } from "next";
import { site } from "@/content/site";
import type { SitePath } from "./routes";

export const HOME_TITLE = "Dan Tech Indiv. — Apps make life more convenient";

/** Lets search results use large image previews and full snippets. Only pages built with `pageMetadata` get it, so the 404 page keeps its noindex. */
const ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

type ShareImage = { url: string; width: number; height: number; alt: string };

/** The studio's card, 1200x630 (made by `npm run share-images`). */
const SHARE_IMAGE: ShareImage = {
  url: "/assets/share/site.jpg",
  width: 1200,
  height: 630,
  alt: "Dan Tech Indiv.: apps make life more convenient. Duoly in Love and Kim Tài on two phones.",
};

type PageMetadataInput = {
  /** Omit for the home page, which uses the full default title. */
  title?: string;
  description: string;
  path: SitePath;
  /** Share card (1200x630) of a page about one product; the studio's card when omitted. */
  image?: ShareImage;
};

/**
 * Title, description, canonical URL and share cards for one page. A page's
 * `openGraph`/`twitter` objects replace the root layout's wholesale, so the
 * shared fields are set here every time.
 */
export function pageMetadata({ title, description, path, image = SHARE_IMAGE }: PageMetadataInput): Metadata {
  const shareTitle = title ? `${title} · ${site.name}` : HOME_TITLE;
  return {
    ...(title ? { title } : {}),
    description,
    robots: ROBOTS,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      url: path,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", creator: "@dan_0xff", title: shareTitle, description, images: [image.url] },
  };
}

/**
 * The same for a page of `unlistedRoutes`: kept out of search results, and its title stands alone, without the
 * studio's name after it. It names no canonical URL and no `og:url` on purpose: such a page is opened with a query
 * that matters, and a chat app that followed either address would open the page without it.
 */
export function unlistedPageMetadata({ title, description, image }: { title: string; description: string; image: ShareImage }): Metadata {
  return {
    title: { absolute: title },
    description,
    robots: { index: false },
    openGraph: { type: "website", siteName: site.name, title, description, images: [image] },
    twitter: { card: "summary_large_image", creator: "@dan_0xff", title, description, images: [image.url] },
  };
}
