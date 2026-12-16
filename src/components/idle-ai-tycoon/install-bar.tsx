"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { StoreButton } from "@/components/store-button";
import { anchors, game, install, listings, type Listing } from "@/content/idle-ai-tycoon";
import styles from "./game.module.css";

/** Room the bar takes at the bottom of the screen, kept clear for focused elements while it shows. */
const BAR_CLEARANCE = "96px";

type Device = "android" | "ios" | "other";

const LISTINGS: Record<Device, readonly Listing[]> = {
  android: listings.filter((listing) => listing.store === "googlePlay"),
  ios: listings.filter((listing) => listing.store === "appStore"),
  other: listings,
};

/** iPadOS Safari calls itself a Mac, so a Mac with a touch screen is an iPad. */
function currentDevice(): Device {
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return "android";
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  return "other";
}

const neverChanges = () => () => {};

/**
 * The game's name and its store buttons, pinned to the bottom of the screen between the hero's buttons and the
 * closing download section, so the store is one tap away anywhere in between. A phone or tablet gets only its own
 * store, which leaves room for the name; anything else gets both. Off screen it is inert: no focus, no announcement.
 */
export function InstallBar() {
  const [visible, setVisible] = useState(false);
  // The static HTML holds both stores; the visitor's device is known once the page runs.
  const shown = LISTINGS[useSyncExternalStore(neverChanges, currentDevice, (): Device => "other")];

  useEffect(() => {
    const hero = document.getElementById(install.heroButtonsId);
    const closing = document.getElementById(anchors.download);
    if (!hero || !closing) return;

    // Read positions on every scroll and resize, once a frame: an observer misses a jump (a dragged scrollbar, a
    // wheel without smooth scrolling) that skips both targets without either crossing the viewport.
    let frame = 0;
    const update = () => {
      frame = 0;
      const heroPassed = hero.getBoundingClientRect().bottom <= 0;
      const closingReached = closing.getBoundingClientRect().top < window.innerHeight;
      setVisible(heroPassed && !closingReached);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // While the bar shows, focus scrolling keeps the focused element above it.
  useEffect(() => {
    const root = document.documentElement;
    root.style.scrollPaddingBottom = visible ? BAR_CLEARANCE : "";
    return () => {
      root.style.scrollPaddingBottom = "";
    };
  }, [visible]);

  return (
    <aside
      className={styles.installBar}
      data-visible={visible}
      data-stores={shown.length}
      aria-label={install.bar.name}
      aria-hidden={!visible}
      inert={!visible}
    >
      <img className={styles.installIcon} src={game.icon.src} alt="" width={48} height={48} />
      <div className={styles.installText}>
        <span className={styles.installName}>{install.bar.name}</span>
        <span className={styles.installLine}>{install.bar.line}</span>
      </div>
      {shown.map(({ store, href }) => (
        <StoreButton key={store} store={store} href={href} />
      ))}
    </aside>
  );
}
