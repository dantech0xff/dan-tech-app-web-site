import { site, storeLinks } from "@/content/site";
import { unlistedRoutes } from "./routes";

/*
 * The invite link of Garage to AGI, https://dantech.app/idle-ai-tycoon/invite/?c=38a4f1: how its code is read and
 * shown, and the links the page builds from it. A code is six hex digits, one of them a letter at least, everywhere
 * (address, store referrer, app link); only the screen, here and in the game, shows its letters as symbols.
 */

const SYMBOLS: Record<string, string> = { a: "#", b: "%", c: "*", d: "$", e: "&", f: "@" };

/** The code in a page's query (`location.search`), in lower case; null when there is none or the game would not take it. */
export function inviteCode(search: string): string | null {
  const code = new URLSearchParams(search).get("c") ?? "";
  return /^(?=.*[a-f])[0-9a-f]{6}$/i.test(code) ? code.toLowerCase() : null;
}

/** The code as a player reads it: 38a4f1 is "38# 4@1". */
export function shownCode(code: string): string {
  const symbols = [...code].map((digit) => SYMBOLS[digit] ?? digit).join("");
  return `${symbols.slice(0, 3)} ${symbols.slice(3)}`;
}

/** The Google Play listing. With a code it carries the install referrer, which the game reads on its first launch. */
export function googlePlayLink(code: string | null): string {
  if (!code) return storeLinks.garageToAgiGooglePlay;
  return `${storeLinks.garageToAgiGooglePlay}&referrer=${encodeURIComponent(`utm_source=invite&utm_medium=friend&invite=${code}`)}`;
}

/** Opens the installed game and hands it the code. */
export const appLink = (code: string) => `garagetoagi://invite?code=${code}`;

/** The invite's own address, for the QR code that moves it from a computer to a phone. */
export const inviteAddress = (code: string) => `${site.url}${unlistedRoutes.garageToAgiInvite}?c=${code}`;

export type Device = "android" | "ios" | "other";

/** iPadOS Safari calls itself a Mac, so a Mac with a touch screen is an iPad. */
export function deviceOf(userAgent: string, maxTouchPoints: number): Device {
  if (/Android/i.test(userAgent)) return "android";
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return "ios";
  return "other";
}
