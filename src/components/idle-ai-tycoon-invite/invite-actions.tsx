"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { invite } from "@/content/garage-to-agi-invite";
import { storeLinks } from "@/content/site";
import { appLink, deviceOf, googlePlayLink, inviteAddress, inviteCode, shownCode } from "@/lib/invite";
import { InviteQrCode } from "./invite-qr-code";
import styles from "./invite.module.css";

const neverChanges = () => () => {};
const currentDevice = () => deviceOf(navigator.userAgent, navigator.maxTouchPoints);
const currentCode = () => inviteCode(window.location.search);
const notKnownYet = () => null;

/**
 * What the visitor does next, by device: Android has one button, because Google Play hands the code to the game; the
 * App Store cannot, so an iPhone or iPad gets two steps; a computer gets both stores and a QR code that moves the
 * invite to a phone. Everything about the code is worked out here, in the browser, and is kept and sent nowhere.
 *
 * The static HTML cannot know the device or the code, so it holds both plain store links; they stay unseen for the
 * moment the script needs (`data-waiting`, see the CSS), so nobody taps a link that lacks the code.
 */
export function InviteActions() {
  const device = useSyncExternalStore(neverChanges, currentDevice, notKnownYet);
  const code = useSyncExternalStore(neverChanges, currentCode, notKnownYet);

  if (device === "android") {
    return (
      <div className={styles.actions}>
        <MainButton href={googlePlayLink(code)}>{invite.getTheGame}</MainButton>
        {code && (
          <>
            <p className={styles.line}>{invite.android.codeComes}</p>
            {/* For somebody who has the game already: Google Play would hand them nothing. */}
            <div className={styles.codeWithButton}>
              <CodeBox code={code} />
              <a href={appLink(code)} className={styles.smallButton}>
                {invite.playWithTheCode}
              </a>
            </div>
          </>
        )}
      </div>
    );
  }

  if (device === "ios") {
    if (!code) {
      return (
        <div className={styles.actions}>
          <MainButton href={storeLinks.garageToAgiAppStore}>{invite.getTheGame}</MainButton>
        </div>
      );
    }
    return (
      <div className={styles.actions}>
        <div className={styles.step}>
          <h2 className={styles.label}>{invite.ios.install}</h2>
          <MainButton href={storeLinks.garageToAgiAppStore}>{invite.getTheGame}</MainButton>
        </div>
        <div className={styles.step}>
          <h2 className={styles.label}>{invite.ios.comeBack}</h2>
          <MainButton href={appLink(code)}>{invite.playWithTheCode}</MainButton>
        </div>
        <CodeBox code={code} />
      </div>
    );
  }

  return (
    <div className={styles.actions} data-waiting={device === null || undefined}>
      <div className={styles.step}>
        <h2 className={styles.label}>{invite.getTheGame}</h2>
        <div className={styles.pair}>
          <MainButton href={googlePlayLink(code)}>{invite.computer.googlePlay}</MainButton>
          <MainButton href={storeLinks.garageToAgiAppStore}>{invite.computer.appStore}</MainButton>
        </div>
      </div>
      {code && (
        <div className={styles.pair}>
          <CodeBox code={code} />
          <InviteQrCode address={inviteAddress(code)} />
        </div>
      )}
    </div>
  );
}

/** Opens in the same tab: on an iPhone a new one would stay in front, blank, when the friend comes back for step 2. */
function MainButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={styles.mainButton}>
      {children}
    </a>
  );
}

function CodeBox({ code }: { code: string }) {
  return (
    <div className={styles.panel}>
      <h2 className={styles.panelLabel}>{invite.yourCode}</h2>
      <p className={styles.code}>{shownCode(code)}</p>
    </div>
  );
}
