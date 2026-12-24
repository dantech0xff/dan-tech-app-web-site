import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { routes, unlistedRoutes } from "../src/lib/routes";

// The Cloudflare Worker's rule files (public/_redirects, public/_headers): pure text checks, no browser page needed.

const rules = (file: string) =>
  readFileSync(join(__dirname, "..", "public", file), "utf8")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"));

test("every folder route answers its slash-less URL with a 301", () => {
  const redirects = rules("_redirects").map((line) => line.trim().split(/\s+/));
  const expected = [...Object.values(routes), ...Object.values(unlistedRoutes)]
    .filter((path) => path !== routes.home)
    .map((path) => [path.replace(/\/$/, ""), path, "301"]);
  expect(redirects).toEqual(expected);
});

test("hashed bundles and fonts are immutable, the root text files say UTF-8, and Apple's file says JSON", () => {
  const utf8 = (path: string) => [path, "  Content-Type: text/plain; charset=utf-8"];
  expect(rules("_headers")).toEqual([
    "/_next/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "/fonts/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    ...utf8("/llms.txt"),
    ...utf8("/robots.txt"),
    ...utf8("/app-ads.txt"),
    "/.well-known/apple-app-site-association",
    "  Content-Type: application/json",
  ]);
});

// The two files that let https://dantech.app/duoly open Duoly in Love on a phone that has it. A phone reads them once,
// when the app is installed, and says nothing when they do not fit: the address then just opens the browser.
const wellKnown = (file: string) => JSON.parse(readFileSync(join(__dirname, "..", "public", ".well-known", file), "utf8"));

test("Android finds Duoly's package and one signing certificate", () => {
  const [statement, ...others] = wellKnown("assetlinks.json");
  expect(others).toEqual([]);
  expect(statement.relation).toEqual(["delegate_permission/common.handle_all_urls"]);
  expect(statement.target.namespace).toBe("android_app");
  expect(statement.target.package_name).toBe("com.creative.lovedays");
  expect(statement.target.sha256_cert_fingerprints).toEqual([expect.stringMatching(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/)]);
});

test("iOS finds Duoly's app id, for the address in an invitation and no other page", () => {
  const { applinks } = wellKnown("apple-app-site-association");
  expect(applinks.details).toHaveLength(1);
  expect(applinks.details[0].appIDs).toEqual(["CTSG43U4D8.com.creative.amorai"]);
  expect(applinks.details[0].components.map((component: Record<string, string>) => component["/"])).toEqual(["/duoly", "/duoly/"]);
});
