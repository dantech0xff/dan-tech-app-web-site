// Trailing slashes match `trailingSlash: true` in next.config.ts.
export const routes = {
  home: "/",
  products: "/products/",
  about: "/about/",
  contact: "/contact/",
  faq: "/faq/",
  privacy: "/privacy/",
  terms: "/terms/",
  idleAiTycoon: "/idle-ai-tycoon/",
} as const;

export type SitePath = (typeof routes)[keyof typeof routes];

/**
 * Pages reached only by a link somebody was sent. They are left out on purpose of everything that is built from
 * `routes` (the sitemap, llms.txt, breadcrumbs, internal links), and `unlistedPageMetadata` says noindex.
 */
export const unlistedRoutes = {
  /** The page a Garage to AGI player's invite link opens, with the player's code in `?c=`. */
  garageToAgiInvite: "/idle-ai-tycoon/invite/",
} as const;

/** Name of each page in breadcrumbs. A page's <title> starts with its name (the home page has its own title). */
export const pageNames = {
  [routes.home]: "Home",
  [routes.products]: "Products",
  [routes.about]: "About",
  [routes.contact]: "Contact",
  [routes.faq]: "FAQ",
  [routes.privacy]: "Privacy Policy",
  [routes.terms]: "Terms of Service",
  [routes.idleAiTycoon]: "Garage to AGI",
} satisfies Record<SitePath, string>;

/** Section ids on /products that the rest of the site deep-links into. */
export const productAnchors = {
  duoly: "duoly",
  kimTai: "kim-tai",
  earlier: "earlier",
} as const;

/**
 * Rutbreak's own words on the privacy, terms and FAQ pages. The app and its store listings link these addresses, so an
 * anchor stays once the app is out.
 */
export const rutbreakAnchors = {
  /** Its first clause on /privacy/ and /terms/, and its questions on /faq/. */
  start: "rutbreak",
  /** How to delete an account, on /privacy/: the address Google Play asks for. */
  deleteAccount: "rutbreak-delete-account",
} as const;

/** Compares paths regardless of a trailing slash ("/about" equals "/about/"). */
export function isSamePath(a: string, b: string): boolean {
  const strip = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);
  return strip(a) === strip(b);
}
