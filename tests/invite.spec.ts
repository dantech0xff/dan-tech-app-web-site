import { expect, test, type Page } from "@playwright/test";
import { unlistedRoutes } from "../src/lib/routes";

// The page an invite link opens, per device: what the friend sees, and where each button goes.

const INVITE = unlistedRoutes.garageToAgiInvite;
const WITH_CODE = `${INVITE}?c=38a4f1`;
const PLAY = "https://play.google.com/store/apps/details?id=com.dantech.idle_ai_lab";
const PLAY_WITH_CODE = `${PLAY}&referrer=utm_source%3Dinvite%26utm_medium%3Dfriend%26invite%3D38a4f1`;
const APP_STORE = "https://apps.apple.com/us/app/garage-to-agi-idle-llm-lab/id6822002286";
const APP = "garagetoagi://invite?code=38a4f1";

const ANDROID = "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Safari/605.1.15";

/** The visible links of the page below its bar, as "words -> address", in order. */
async function links(page: Page): Promise<string[]> {
  await expect(page.locator("main [data-waiting]")).toHaveCount(0);
  return page.locator('main a:not([href="/"])').evaluateAll((list) => list.map((link) => `${link.textContent} -> ${link.getAttribute("href")}`));
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

test.describe("on Android", () => {
  test.use({ userAgent: ANDROID });

  test("one button carries the code, and a small one hands it to an installed game", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(WITH_CODE);
    expect(await links(page)).toEqual([`Get the game -> ${PLAY_WITH_CODE}`, `Play with the code -> ${APP}`]);
    await expect(page.getByText("The code comes with it.")).toBeVisible();
    await expect(page.getByText("38# 4@1", { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("without a code there is the plain button and no word of a code", async ({ page }) => {
    for (const query of ["", "?c=", "?c=38a4g1", "?c=%3Cscript%3E"]) {
      await page.goto(INVITE + query);
      expect(await links(page), query).toEqual([`Get the game -> ${PLAY}`]);
      await expect(page.locator("main")).not.toContainText(/code/i);
    }
  });
});

test.describe("on an iPhone", () => {
  test.use({ userAgent: IPHONE });

  test("two steps: install, then come back and tap", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(WITH_CODE);
    expect(await links(page)).toEqual([`Get the game -> ${APP_STORE}`, `Play with the code -> ${APP}`]);
    await expect(page.locator("main").getByRole("heading")).toHaveText(["A friend invites you", "1. Install", "2. Come back and tap", "Your code"]);
    await expect(page.getByText("38# 4@1", { exact: true })).toBeVisible();
    // Step 2 needs this page still in front after the App Store.
    for (const link of await page.locator("main a").all()) await expect(link).not.toHaveAttribute("target");
    expect(errors).toEqual([]);
  });

  test("without a code there is one plain step", async ({ page }) => {
    await page.goto(INVITE);
    expect(await links(page)).toEqual([`Get the game -> ${APP_STORE}`]);
    await expect(page.locator("main")).not.toContainText(/code|1\. /i);
  });
});

test.describe("on a Mac's browser", () => {
  test.use({ userAgent: MAC, hasTouch: false });

  test("an iPad, told by its touch screen, gets the iPhone's steps", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 }));
    await page.goto(WITH_CODE);
    expect(await links(page)).toEqual([`Get the game -> ${APP_STORE}`, `Play with the code -> ${APP}`]);
  });

  test("a computer gets both stores, the code and a QR code for the phone", async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 0 }));
    await page.goto(WITH_CODE);
    expect(await links(page)).toEqual([`Google Play -> ${PLAY_WITH_CODE}`, `App Store -> ${APP_STORE}`]);
    await expect(page.getByText("38# 4@1", { exact: true })).toBeVisible();
    await expect(page.getByRole("img", { name: "QR code that opens this invite on your phone" })).toBeVisible();

    await page.goto(INVITE);
    expect(await links(page)).toEqual([`Google Play -> ${PLAY}`, `App Store -> ${APP_STORE}`]);
    await expect(page.locator("main")).not.toContainText(/code/i);
    await expect(page.getByRole("img", { name: /QR code/ })).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test("the static page holds the plain store links and shows them when no script runs", async ({ browser, request, baseURL }) => {
  const html = await (await request.get(INVITE)).text();
  expect(html).toContain(APP_STORE);
  expect(html).not.toMatch(/referrer=utm|garagetoagi:/);

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto(WITH_CODE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A friend invites you");
  await expect(page.getByRole("link", { name: "Google Play" })).toBeVisible();
  await expect(page.getByRole("link", { name: "App Store" })).toHaveAttribute("href", APP_STORE);
  await expect(page.locator("main")).not.toContainText(/code/i);
  await context.close();
});

test("the plain links show by themselves when the script never arrives, with reduced motion too", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto(WITH_CODE);
    await expect(page.getByRole("link", { name: "Google Play" })).toBeHidden();
    await expect(page.getByRole("link", { name: "Google Play" })).toBeVisible();
  }
});

test("the code reaches no other host but in the Google Play link itself, and nothing is stored", async ({ page, context, baseURL }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto(WITH_CODE);
  await expect(page.getByText("38# 4@1", { exact: true })).toBeVisible();
  await page.waitForLoadState("networkidle");

  // The page's own address is the only one with the code, and every file comes from the site itself.
  expect(requests.filter((url) => url.includes("38a4f1"))).toEqual([baseURL + WITH_CODE]);
  expect(requests.length).toBeGreaterThan(5);
  for (const url of requests) expect(url.startsWith(`${baseURL}/`), url).toBe(true);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("a store that a visitor goes on to is not told the page's address", async ({ browser, baseURL }) => {
  // A computer's page has both stores.
  const context = await browser.newContext({ userAgent: MAC, baseURL });
  const page = await context.newPage();
  await context.route(/^https:\/\/(play\.google|apps\.apple)\.com\//, (route) => route.fulfill({ body: "store" }));
  for (const [name, host] of [["App Store", "https://apps.apple.com/"], ["Google Play", "https://play.google.com/"]]) {
    await page.goto(WITH_CODE);
    const [request] = await Promise.all([
      context.waitForEvent("request", (request) => request.url().startsWith(host)),
      page.getByRole("link", { name }).click(),
    ]);
    expect((await request.allHeaders())["referer"], name).toBeUndefined();
  }
  await context.close();
});

test("a link pasted in a chat shows the invite's title, line and the game's picture", async ({ page, request }) => {
  await page.goto(INVITE);
  const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`);
  await expect(page).toHaveTitle("A friend invites you to Garage to AGI");
  for (const name of ["og:title", "twitter:title"]) await expect(meta(name)).toHaveAttribute("content", "A friend invites you to Garage to AGI");
  const line = "Build AI in a garage. Sell your first startup and you both get 300 chips.";
  for (const name of ["description", "og:description", "twitter:description"]) await expect(meta(name)).toHaveAttribute("content", line);
  for (const name of ["og:image", "twitter:image"]) {
    await expect(meta(name)).toHaveAttribute("content", "https://dantech.app/assets/share/idle-ai-tycoon.png");
  }
  expect((await request.get("/assets/share/idle-ai-tycoon.png")).status()).toBe(200);
  // An app that opens a link at either address would lose the code in the query.
  await expect(page.locator('meta[property="og:url"], link[rel="canonical"]')).toHaveCount(0);
});

test("says once what the reward is for, and nothing of a price or real money", async ({ page }) => {
  await page.goto(WITH_CODE);
  const main = page.locator("main");
  await expect(main.getByText("Paid when you sell your first startup in Garage to AGI.")).toHaveCount(1);
  const words = [
    await main.innerText(),
    await page.title(),
    ...(await main.locator("img").evaluateAll((list) => list.map((image) => image.getAttribute("alt") ?? ""))),
    ...(await page.locator('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]').evaluateAll((list) => list.map((tag) => tag.getAttribute("content") ?? ""))),
  ].join("\n");
  expect(words).toMatch(/\+300 chips each/i);
  // The one "$" the page may show is a code's symbol.
  expect(words).not.toMatch(/\b(free|earn\w*|money|cash|price\w*|prize\w*|win|usd|dollars?)\b|\$/i);
  expect(words).not.toMatch(/[—·]/);
});

for (const [name, userAgent] of Object.entries({ android: ANDROID, iphone: IPHONE, computer: MAC })) {
  test(`fits every screen with buttons big enough to tap (${name})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ userAgent, baseURL });
    const page = await context.newPage();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(WITH_CODE);
      await links(page);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${width}px`).toBe(0);
      for (const link of await page.locator("main a").all()) {
        const box = (await link.boundingBox())!;
        expect(box.height, `${await link.textContent()} at ${width}px`).toBeGreaterThanOrEqual(44);
        // The words stay on one line.
        expect(box.height, `${await link.textContent()} at ${width}px`).toBeLessThan(70);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
    }
    await context.close();
  });
}

test("stands without the site's header and footer, and its bar leads to a home page that has them", async ({ page }) => {
  await page.goto(WITH_CODE);
  await expect(page.locator("body > header")).toBeHidden();
  await expect(page.locator("body > footer")).toBeHidden();
  await page.getByRole("link", { name: "dantech.app" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("body > header")).toBeVisible();
  await expect(page.locator("body > footer")).toBeVisible();
});

test("keyboard focus shows on every link", async ({ page }) => {
  await page.goto(WITH_CODE);
  await links(page);
  for (const link of await page.locator("main a").all()) {
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(link).toHaveCSS("outline-width", "3px");
  }
});
