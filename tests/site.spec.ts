import { expect, test, type Page } from "@playwright/test";
import { BANNED, NOT_YET } from "./copy-rules";

const GAME_LISTINGS = {
  googlePlay: "https://play.google.com/store/apps/details?id=com.dantech.idle_ai_lab",
  appStore: "https://apps.apple.com/us/app/garage-to-agi-idle-llm-lab/id6822002286",
};
const BLOCK_PUZZLE_LISTINGS = {
  googlePlay: "https://play.google.com/store/apps/details?id=com.creative.bbpuzzle",
  appStore: "https://apps.apple.com/vn/app/block-puzzle-original/id1268716035",
};

const PAGES = [
  { path: "/", title: /Apps make life more convenient/, heading: "Apps make life more convenient." },
  { path: "/products/", title: /^Products · Dan Tech Indiv\.$/, heading: "Every app, built end-to-end by one person." },
  { path: "/about/", title: /^About · Dan Tech Indiv\.$/, heading: "One person, all the way through." },
  { path: "/contact/", title: /^Contact · Dan Tech Indiv\.$/, heading: "Talk to Dan." },
  { path: "/faq/", title: /^FAQ · Dan Tech Indiv\.$/, heading: "Quick answers." },
  { path: "/privacy/", title: /^Privacy Policy · Dan Tech Indiv\.$/, heading: "Privacy Policy" },
  { path: "/terms/", title: /^Terms of Service · Dan Tech Indiv\.$/, heading: "Terms of Service" },
  { path: "/idle-ai-tycoon/", title: /^Garage to AGI: Idle AI Tycoon · Dan Tech Indiv\.$/, heading: "Garage to AGI" },
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Waits until smooth scrolling has come to rest. */
async function scrollSettled(page: Page) {
  await expect
    .poll(async () => {
      const first = await page.evaluate(() => window.scrollY);
      await page.waitForTimeout(120);
      return first === (await page.evaluate(() => window.scrollY));
    })
    .toBe(true);
}

/** A section opened by link or hash sits 72px from the top on desktop, just under the header when it wraps. */
async function expectSectionBelowHeader(page: Page, id: string) {
  const { top, headerBottom } = await page.evaluate((sectionId) => {
    const header = document.querySelector("[data-site-header]")!.getBoundingClientRect();
    return { top: document.getElementById(sectionId)!.getBoundingClientRect().top, headerBottom: header.bottom };
  }, id);
  expect(top).toBeGreaterThanOrEqual(headerBottom);
  expect(Math.abs(top - Math.max(72, headerBottom + 3))).toBeLessThanOrEqual(2);
}

/** Records mailto: navigations, which the browser hands to the OS mail app. */
function captureMailto(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith("mailto:")) urls.push(request.url());
  });
  return urls;
}

for (const { path, title, heading } of PAGES) {
  test(`${path} renders its heading without console errors`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator("footer")).toContainText("Made in Vietnam · one person, all the way through");
    // The site presents the mobile apps only; the Academy is not part of it.
    await expect(page.locator("body")).not.toContainText(/academy/i);
    await expect(page.locator('meta[name="description"]')).not.toHaveAttribute("content", /academy/i);
    expect(errors).toEqual([]);
  });
}

// Small Android phones, the most common Android width, iPhone SE/mini and iPhone 12–16.
for (const width of [320, 360, 375, 390]) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const { path } of PAGES) {
      await page.goto(path);
      // Fallback fonts are wider (icons show their names), so measure only once the real ones are in.
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect.soft(overflow, `${path} is ${overflow}px wider than the screen`).toBe(0);
    }
  });
}

test("pages hydrate cleanly after the build year has passed", async ({ page }) => {
  await page.clock.setFixedTime(new Date(new Date().getFullYear() + 1, 0, 2));
  const errors = collectErrors(page);
  await page.goto("/about/");
  await expect(page.locator("footer")).toContainText(`© ${new Date().getFullYear() + 1} Dan Tech Indiv.`);
  expect(errors).toEqual([]);
});

test("each page shares its own title and URL", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "About · Dan Tech Indiv.");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://dantech.app/about/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dantech.app/about/");
});

test("header marks the current page", async ({ page }) => {
  await page.goto("/about/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "About", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Products", exact: true })).not.toHaveAttribute("aria-current");
});

test("a product card opens its section just below the sticky header", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Kim Tài · Tick Vàng Online/ }).first().click();
  await expect(page).toHaveURL(/\/products\/#kim-tai$/);
  await scrollSettled(page);
  await expectSectionBelowHeader(page, "kim-tai");
});

test.describe("home page games", () => {
  test("the marquee names both games", async ({ page }) => {
    await page.goto("/");
    const marquee = page.locator("main > section").nth(1);
    await expect(marquee).toContainText("1010! BLOCK PUZZLE");
    await expect(marquee).toContainText("GARAGE TO AGI");
  });

  test("the 1010! card opens its two store listings", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("div", { has: page.getByRole("heading", { level: 3, name: "1010! Block Puzzle", exact: true }) }).last();
    await expect(card.getByRole("img", { name: /10×10 board/ })).toBeVisible();
    await expect(card.getByRole("link", { name: /Google Play/ })).toHaveAttribute("href", BLOCK_PUZZLE_LISTINGS.googlePlay);
    await expect(card.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", BLOCK_PUZZLE_LISTINGS.appStore);
    // Its store buttons stay clickable where the tilted phone reaches them.
    await card.getByRole("link", { name: /App Store/ }).click({ trial: true });
  });

  test("the Garage to AGI card opens the game's page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Garage to AGI/ }).click();
    await expect(page).toHaveURL(/\/idle-ai-tycoon\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Garage to AGI");
  });

  test("the Garage to AGI card keeps the game's copy rules", async ({ page }) => {
    await page.goto("/");
    const card = page.getByRole("link", { name: /Garage to AGI/ });
    const text = await card.innerText();
    const alts = await card.locator("img").evaluateAll((list) => list.map((image) => image.getAttribute("alt") ?? ""));
    const files = await card.locator("img").evaluateAll((list) => list.map((image) => image.getAttribute("src") ?? ""));
    // Guards against checking nothing.
    expect(text.length).toBeGreaterThan(100);
    expect(files.length).toBe(2);
    for (const value of [text, ...alts, ...files]) {
      expect(value, "the card mentions a banned topic").not.toMatch(BANNED);
      expect(value, "the card mentions a feature the app lacks").not.toMatch(NOT_YET);
    }
  });
});

test("a link to the current page scrolls in place", async ({ page }) => {
  await page.goto("/products/");
  await page.getByRole("link", { name: "Earlier work" }).first().click();
  await expect(page).toHaveURL(/\/products\/#earlier$/);
  await scrollSettled(page);
  await expectSectionBelowHeader(page, "earlier");
});

test("opening a section URL directly clears the header", async ({ page }) => {
  await page.goto("/products/#kim-tai");
  await scrollSettled(page);
  await expectSectionBelowHeader(page, "kim-tai");
});

test("with reduced motion, in-page jumps happen without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/products/");
  await page.getByRole("link", { name: "Kim Tài", exact: true }).click();
  await page.waitForTimeout(50);
  await expectSectionBelowHeader(page, "kim-tai");
});

test("another page opens at the top", async ({ page }) => {
  await page.goto("/");
  await page.locator("footer").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One person, all the way through.");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("FAQ keeps at most one answer open", async ({ page }) => {
  await page.goto("/faq/");
  const first = page.getByRole("button", { name: "What is Dan Tech Indiv.?" });
  const second = page.getByRole("button", { name: "Are the apps free?" });

  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("An independent, one-person software studio")).toBeVisible();

  await second.click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("An independent, one-person software studio")).toHaveCount(0);
  await expect(page.getByText("Each has an optional Premium tier")).toBeVisible();

  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "false");
});

test("contact form opens a prefilled email and confirms", async ({ page }) => {
  const mailto = captureMailto(page);
  await page.goto("/contact/");
  await page.getByLabel("NAME").fill("Linh");
  await page.getByLabel("EMAIL").fill("linh@example.com");
  await page.getByLabel("TOPIC").selectOption("Press");
  await page.getByLabel("MESSAGE").fill("Interview request");
  await page.getByRole("button", { name: /Send message/ }).click();

  const confirmation = page.getByRole("status");
  await expect(confirmation).toContainText("Your mail app should be open with the message ready.");
  await expect(confirmation).toBeFocused();
  await expect.poll(() => mailto.length).toBe(1);
  const url = new URL(mailto[0]);
  expect(url.pathname).toBe("admin@dantech.app");
  expect(url.searchParams.get("subject")).toBe("[dantech.app] Press — Linh");
  expect(url.searchParams.get("body")).toBe("Interview request\r\n\r\n— Linh <linh@example.com>");

  await page.getByRole("button", { name: "Write another" }).click();
  await expect(page.getByLabel("NAME")).toBeFocused();
});

test("newsletter falls back to an email request without an endpoint", async ({ page }) => {
  test.skip(!!process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT, "build uses a real newsletter endpoint");
  const mailto = captureMailto(page);
  await page.goto("/");
  await page.getByRole("textbox", { name: "Email address" }).fill("reader@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();

  const confirmation = page.getByRole("status");
  await expect(confirmation).toContainText("Your mail app should be open with the request ready");
  await expect(confirmation).toBeFocused();
  await expect.poll(() => mailto.length).toBe(1);
  expect(new URL(mailto[0]).searchParams.get("body")).toBe("Please add reader@example.com to the Ship notes list.");
});

test.describe("Garage to AGI page", () => {
  const GAME = "/idle-ai-tycoon/";

  test("shares the game's card, title and URL", async ({ page }) => {
    await page.goto(GAME);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Garage to AGI: Idle AI Tycoon · Dan Tech Indiv.",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://dantech.app/idle-ai-tycoon/");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dantech.app/idle-ai-tycoon/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://dantech.app/assets/share/idle-ai-tycoon.png",
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      "https://dantech.app/assets/share/idle-ai-tycoon.png",
    );
  });

  test("other pages share the studio's card", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://dantech.app/assets/share/site.jpg");
  });

  test("is listed in the sitemap", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(await response.text()).toContain("<loc>https://dantech.app/idle-ai-tycoon/</loc>");
  });

  test("links its Google Play and App Store listings", async ({ page }) => {
    await page.goto(GAME);
    await expect(page.getByText("Out now on Google Play and the App Store").first()).toBeVisible();
    // The hero and the closing section each have both store buttons.
    for (const place of [page.locator("#hero-install"), page.locator("#download")]) {
      await expect(place.getByRole("link", { name: /Google Play/ })).toHaveAttribute("href", GAME_LISTINGS.googlePlay);
      await expect(place.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", GAME_LISTINGS.appStore);
    }
    const stores = page.locator("main a[href*='play.google.com'], main a[href*='apps.apple.com']");
    for (const store of await stores.all()) {
      expect(Object.values(GAME_LISTINGS)).toContain(await store.getAttribute("href"));
      await expect(store).toHaveAttribute("target", "_blank");
    }
  });

  test("the install bar shows only between the hero's buttons and the closing section", async ({ page, isMobile }) => {
    await page.goto(GAME);
    const bar = page.getByRole("complementary", { name: "Garage to AGI", includeHidden: true });
    await expect(bar).toHaveAttribute("data-visible", "false");
    // Off screen it can be neither reached nor heard.
    await expect(bar).toHaveAttribute("inert", "");
    await expect(page.getByRole("complementary", { name: "Garage to AGI" })).toHaveCount(0);

    await page.locator("#worlds").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("data-visible", "true");
    await expect(bar).not.toHaveAttribute("inert", "");
    await expect(bar.getByRole("link", { name: /Google Play/ })).toBeVisible();
    // A phone gets only its own store (the mobile project is an Android phone); a computer gets both.
    await expect(bar.getByRole("link", { name: /App Store/ })).toHaveCount(isMobile ? 0 : 1);

    await page.locator("#download").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("data-visible", "false");
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("data-visible", "false");
  });

  test("the install bar follows jumps that skip the hero and the closing section", async ({ page }) => {
    await page.goto(GAME);
    const bar = page.getByRole("complementary", { name: "Garage to AGI", includeHidden: true });
    // Instant jumps, as a dragged scrollbar makes them: nothing crosses the viewport on the way.
    const jumpTo = (id: string) =>
      page.evaluate((target) => {
        document.documentElement.style.scrollBehavior = "auto";
        if (target === "bottom") window.scrollTo(0, document.documentElement.scrollHeight);
        else document.getElementById(target)?.scrollIntoView({ block: "start" });
      }, id);
    await jumpTo("worlds");
    await expect(bar).toHaveAttribute("data-visible", "true");
    await jumpTo("bottom");
    await expect(bar).toHaveAttribute("data-visible", "false");
    await jumpTo("events");
    await expect(bar).toHaveAttribute("data-visible", "true");
  });

  test("the gameplay loop plays on its own and its button pauses it", async ({ page }) => {
    await page.goto(GAME);
    const video = page.locator("video");
    await expect(video).toHaveJSProperty("paused", false);
    await page.getByRole("button", { name: "Pause the gameplay video" }).click();
    await expect(video).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Play the gameplay video" }).click();
    await expect(video).toHaveJSProperty("paused", false);
  });

  test("a computer gets a QR code of each listing, a phone does not", async ({ page, hasTouch }) => {
    await page.goto(GAME);
    const codes = page.getByRole("img", { name: /^QR code that opens Garage to AGI on (Google Play|the App Store)$/, includeHidden: true });
    // Both stores, in the hero and in the closing section.
    await expect(codes).toHaveCount(4);
    if (hasTouch) {
      for (const code of await codes.all()) await expect(code).toBeHidden();
      return;
    }
    const hero = page.locator("#hero-install ~ figure").getByRole("img");
    await expect(hero).toHaveCount(2);
    for (const code of await hero.all()) await expect(code).toBeVisible();
    // Chromium has a QR decoder on macOS and Windows, not on Linux.
    const decoded = await hero.evaluateAll(async (svgs) => {
      if (!("BarcodeDetector" in window)) return null;
      type Detector = { detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]> };
      const BarcodeDetector = (window as unknown as { BarcodeDetector: new (options: object) => Detector }).BarcodeDetector;
      const values: string[] = [];
      for (const svg of svgs) {
        const source = new XMLSerializer().serializeToString(svg);
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
        await image.decode();
        const canvas = new OffscreenCanvas(360, 360);
        canvas.getContext("2d")?.drawImage(image, 0, 0, 360, 360);
        const codes = await new BarcodeDetector({ formats: ["qr_code"] }).detect(await createImageBitmap(canvas));
        values.push(...codes.map((code) => code.rawValue));
      }
      return values;
    });
    test.skip(decoded === null, "this Chromium has no BarcodeDetector");
    expect(decoded).toEqual([GAME_LISTINGS.googlePlay, GAME_LISTINGS.appStore]);
  });

  test("the gameplay loop is silent, loops and stays still for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(GAME);
    const video = page.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveJSProperty("loop", true);
    await expect(video).toHaveAttribute("playsinline", "");
    await expect(video).toHaveAttribute("aria-label", /gameplay/i);
    await page.waitForTimeout(500);
    await expect(video).toHaveJSProperty("paused", true);
    // The visitor can still choose to play it.
    await page.getByRole("button", { name: "Play the gameplay video" }).click();
    await expect(video).toHaveJSProperty("paused", false);
  });

  test("every answer of the game's questions is in the page", async ({ page }) => {
    await page.goto(GAME);
    const questions = page.locator("#faq details");
    expect(await questions.count()).toBeGreaterThan(4);
    await expect(questions.first()).toHaveAttribute("open", "");
    const closed = questions.nth(1);
    await expect(closed.locator("p")).toBeHidden();
    await closed.locator("summary").click();
    await expect(closed.locator("p")).toBeVisible();
  });

  test("never mentions ads, purchases or upgrades, nor features the app lacks", async ({ page }) => {
    await page.goto(GAME);
    // The studio newsletter near the end is the only form; it is not the game's copy, so it is left out. The aside is
    // the install bar.
    const sections = page.locator("main > :is(section, aside):not(:has(form))");
    const text = (await sections.allInnerTexts()).join("\n");
    const images = sections.locator("img");
    const alts = (await images.evaluateAll((list) => list.map((image) => image.getAttribute("alt") ?? ""))).filter(Boolean);
    const files = [
      ...(await images.evaluateAll((list) => list.map((image) => image.getAttribute("src") ?? ""))),
      ...(await sections.locator("video source").evaluateAll((list) => list.map((source) => source.getAttribute("src") ?? ""))),
    ];
    const labels = await sections.locator("[aria-label]").evaluateAll((list) => list.map((element) => element.getAttribute("aria-label") ?? ""));
    const meta = await page.evaluate(() => [
      document.title,
      ...[...document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')].map(
        (tag) => tag.getAttribute("content") ?? "",
      ),
    ]);
    // The structured data is public metadata too: the same words must stay out of it.
    const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
    // Guards against checking nothing: the page is much bigger than this.
    expect(text.length).toBeGreaterThan(4000);
    expect(jsonLd.length).toBeGreaterThan(1500);
    expect(alts.length).toBeGreaterThan(15);
    expect(files.length).toBeGreaterThan(50);
    expect(meta.length).toBeGreaterThan(5);

    const surfaces = { text, alts: alts.join("\n"), labels: labels.join("\n"), files: files.join("\n"), meta: meta.join("\n"), jsonLd };
    for (const [name, value] of Object.entries(surfaces)) {
      expect(value, `${name} mentions a banned topic`).not.toMatch(BANNED);
      expect(value, `${name} mentions a feature the app lacks`).not.toMatch(NOT_YET);
    }
  });

  test("the hero link jumps to the gameplay section below the sticky header", async ({ page }) => {
    await page.goto(GAME);
    await page.getByRole("link", { name: /See how it plays/ }).click();
    await expect(page).toHaveURL(/\/idle-ai-tycoon\/#gameplay$/);
    await scrollSettled(page);
    await expectSectionBelowHeader(page, "gameplay");
  });

  test("every picture, the gameplay loop and the pixel font are served", async ({ page, request }) => {
    await page.goto(GAME);
    const sources = await page.evaluate(() => [
      ...new Set([
        ...[...document.images].map((image) => image.getAttribute("src") ?? ""),
        ...[...document.querySelectorAll("video source")].map((source) => source.getAttribute("src") ?? ""),
        ...[...document.querySelectorAll("video[poster]")].map((video) => video.getAttribute("poster") ?? ""),
      ]),
    ]);
    expect(sources.length).toBeGreaterThan(50);
    expect(sources.filter((src) => src.endsWith(".mp4"))).toHaveLength(1);
    // The share card uses the full-size icon, which no <img> shows.
    for (const src of [...sources, "/assets/idle-ai-tycoon/icon-512.png", "/fonts/jersey-10.woff2"]) {
      const response = await request.get(src);
      expect(response.status(), `${src} did not load`).toBe(200);
    }
  });

  test("pixel art is drawn with hard edges and the title uses the pixel font", async ({ page }) => {
    await page.goto(GAME);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const scene = page.getByRole("img", { name: /Pixel-art garage lab/ }).first();
    await expect(scene).toHaveCSS("image-rendering", "pixelated");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-family", /Jersey 10/);
    const loaded = await page.evaluate(() => [...document.fonts].some((font) => font.family.includes("Jersey 10") && font.status === "loaded"));
    expect(loaded, "Jersey 10 should be downloaded and in use").toBe(true);
  });

  test("the pixel font is preloaded on this page only", async ({ page }) => {
    await page.goto(GAME);
    // Without `crossorigin` a font preload is fetched twice.
    await expect(
      page.locator('head link[rel="preload"][as="font"][type="font/woff2"][crossorigin][href="/fonts/jersey-10.woff2"]'),
    ).toHaveCount(1);
    await page.goto("/");
    await expect(page.locator('link[href="/fonts/jersey-10.woff2"]')).toHaveCount(0);
  });

  test("the loss-spike picture and the hidden minds have text for assistive tech", async ({ page }) => {
    await page.goto(GAME);
    const picture = page.getByRole("img", { name: /LOSS SPIKE!.*ROLL BACK: Safe: lose 8% progress.*PUSH THROUGH: 50%: \+3 BENCH/ });
    await expect(picture).toBeVisible();
    // Three minds are still hidden; each is announced as not found yet, not as "???".
    await expect(page.getByText("Not found yet.")).toHaveCount(3);
  });
});

test("the privacy page publishes Garage to AGI's own policy in full", async ({ page }) => {
  await page.goto("/privacy/");
  const policy = page.locator("#garage-to-agi");
  await expect(policy.getByRole("heading", { level: 2, name: "Privacy Policy: Garage to AGI" })).toBeVisible();
  await expect(policy).toContainText(/Last updated \d{1,2} \w+ \d{4}/);
  const sections = policy.getByRole("heading", { level: 3 });
  await expect(sections).toHaveCount(15);
  await expect(sections.first()).toHaveText("1. Who we are");
  await expect(sections.last()).toHaveText("15. Contact");
  await expect(policy).toContainText("The WORLD map.");
  await expect(policy).toContainText("the furthest day of the daily reward claimed");
  // Duoly's photos uploaded from newer versions are stored with Cloudflare; the studio's clauses say so.
  await expect(page.locator("main")).toContainText("with Cloudflare (R2)");
  await expect(policy.locator("table")).toHaveCount(4);
  await expect(page.locator("main")).not.toContainText(/TO BE COMPLETED|Notes for the owner/);
  // The studio's clause for the game points to it.
  await page.getByRole("link", { name: "Privacy Policy: Garage to AGI" }).click();
  await expect(page).toHaveURL(/\/privacy\/#garage-to-agi$/);
});

test("the terms page publishes Garage to AGI's own terms in full", async ({ page }) => {
  await page.goto("/terms/");
  const terms = page.locator("#garage-to-agi");
  await expect(terms.getByRole("heading", { level: 2, name: "Terms of Service: Garage to AGI" })).toBeVisible();
  await expect(terms).toContainText(/Last updated \d{1,2} \w+ \d{4}/);
  const sections = terms.getByRole("heading", { level: 3 });
  await expect(sections).toHaveCount(17);
  await expect(sections.first()).toHaveText("1. Agreement");
  await expect(sections.last()).toHaveText("17. Contact");
  await expect(terms).toContainText("The WORLD map shows your lab only after you choose to show it");
  await expect(page.locator("main")).not.toContainText(/TO BE COMPLETED|Notes for the owner|Postal address/);
  // The owner's rule: the terms describe the apps and their service, with no word on law, courts or legal matters.
  await expect(page.locator("body")).not.toContainText(
    /\b(laws?|legal\w*|illegal|courts?|statutory|liab\w*|warrant\w*|disputes?|governing|jurisdiction)\b/i,
  );
  // The studio's clause for the game points to it.
  await page.getByRole("link", { name: "Terms of Service: Garage to AGI" }).click();
  await expect(page).toHaveURL(/\/terms\/#garage-to-agi$/);
  // Its Privacy Policy link opens the game's own policy on this site, in the same tab.
  const privacy = terms.getByRole("link", { name: "https://dantech.app/privacy/#garage-to-agi" });
  await expect(privacy).not.toHaveAttribute("target");
  await privacy.click();
  await expect(page).toHaveURL(/\/privacy\/#garage-to-agi$/);
  await expect(page.locator("#garage-to-agi")).toBeInViewport();
});

test("the terms link the licence an App Store app comes with", async ({ page }) => {
  await page.goto("/terms/");
  await expect(page.getByRole("link", { name: "Licensed Application End User License Agreement" })).toHaveAttribute(
    "href",
    "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
  );
});

test("the addresses Rutbreak links open on its own words", async ({ page }) => {
  // The app's Help, Terms and Privacy rows, its store listings and Google Play's account deletion field use these.
  for (const [address, id, words] of [
    ["/privacy/#rutbreak", "rutbreak", "Rutbreak works without an account"],
    ["/privacy/#rutbreak-delete-account", "rutbreak-delete-account", "Settings → Account → Delete account"],
    ["/terms/#rutbreak", "rutbreak", "New subscribers can try Pro free for 7 days"],
    ["/faq/#rutbreak", "rutbreak", "How do I cancel Pro?"],
  ]) {
    await page.goto("about:blank");
    await page.goto(address);
    await expect(page.locator(`#${id}`)).toContainText(words);
    await scrollSettled(page);
    await expectSectionBelowHeader(page, id);
  }
  // Someone without the app can still ask for their account to be deleted.
  await page.goto("/privacy/");
  await expect(page.locator("#rutbreak-delete-account").getByRole("link")).toHaveAttribute("href", "mailto:admin@dantech.app");
});

test("a missing file is never served from a cache", async ({ request }) => {
  // A new file requested before its deploy is live must not stay "not found" in a CDN or a browser once it exists:
  // the 404 is either not stored (the local preview server) or revalidated on every request (Cloudflare Workers).
  const response = await request.get("/assets/not-deployed-yet.jpg");
  expect(response.status()).toBe(404);
  expect(response.headers()["cache-control"]).toMatch(/^(no-store|public, max-age=0, must-revalidate)$/);
});

test("unknown paths get the 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found.");
});
