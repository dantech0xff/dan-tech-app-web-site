import { expect, test } from "@playwright/test";
import { storeLinks } from "../src/content/site";
import { appLink, deviceOf, googlePlayLink, inviteAddress, inviteCode, shownCode } from "../src/lib/invite";
import { qrCode } from "../src/lib/qr-code";

// The invite link's code and the links built from it: no browser page needed.

test("a code is six hex digits with a letter among them, in either case, wherever it stands in the query", () => {
  expect(inviteCode("?c=38a4f1")).toBe("38a4f1");
  expect(inviteCode("?c=38A4F1")).toBe("38a4f1");
  expect(inviteCode("?fbclid=x&c=00000f")).toBe("00000f");
});

test("anything else counts as no code", () => {
  for (const search of [
    "",
    "?",
    "?c",
    "?c=",
    "?c=38a4f",
    "?c=38a4f12",
    "?c=38g4f1",
    // The game gives no code without a letter, and takes none.
    "?c=384921",
    "?c=38a4f1%20",
    "?c=%0a38a4f1",
    "?c=38a4f1%0a",
    "?c=38%23%204%401",
    "?c=%E0%A4%A",
    "?code=38a4f1",
    "?C=38a4f1",
    "?c=<b>&c=38a4f1",
  ]) {
    expect(inviteCode(search), search).toBeNull();
  }
});

test("the screen shows the six letters as symbols, three and three", () => {
  expect(shownCode("38a4f1")).toBe("38# 4@1");
  expect(shownCode("abcdef")).toBe("#%* $&@");
  expect(shownCode("012345")).toBe("012 345");
  expect(shownCode("678900")).toBe("678 900");
});

test("the Google Play link hands the code to the game, or stays plain without one", () => {
  const link = googlePlayLink("38a4f1");
  expect(link).toBe(
    "https://play.google.com/store/apps/details?id=com.dantech.idle_ai_lab&referrer=utm_source%3Dinvite%26utm_medium%3Dfriend%26invite%3D38a4f1",
  );
  // Read back as Google Play reads it: one parameter that holds the three.
  const query = new URL(link).searchParams;
  expect([...query.keys()]).toEqual(["id", "referrer"]);
  expect(Object.fromEntries(new URLSearchParams(query.get("referrer")!))).toEqual({ utm_source: "invite", utm_medium: "friend", invite: "38a4f1" });
  expect(googlePlayLink(null)).toBe(storeLinks.garageToAgiGooglePlay);
});

test("the app link and the invite's own address carry the code", () => {
  expect(appLink("38a4f1")).toBe("garagetoagi://invite?code=38a4f1");
  const address = inviteAddress("38a4f1");
  expect(address).toBe("https://dantech.app/idle-ai-tycoon/invite/?c=38a4f1");
  expect(inviteCode(new URL(address).search)).toBe("38a4f1");
  // Version 4 (33 modules), which the site's encoder holds.
  expect(qrCode(address)).toHaveLength(33);
});

test("phones and tablets are told apart, an iPad that calls itself a Mac too", () => {
  const android = "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36";
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1";
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Safari/605.1.15";
  const windows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36";
  expect(deviceOf(android, 5)).toBe("android");
  expect(deviceOf(iphone, 5)).toBe("ios");
  expect(deviceOf(mac, 5)).toBe("ios");
  expect(deviceOf(mac, 0)).toBe("other");
  // A Windows laptop with a touch screen is a computer.
  expect(deviceOf(windows, 10)).toBe("other");
});
