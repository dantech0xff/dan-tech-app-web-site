import type { Metadata } from "next";
import { preload } from "react-dom";
import gameStyles from "@/components/idle-ai-tycoon/game.module.css";
import { PixelImage } from "@/components/idle-ai-tycoon/pixel-image";
import { InviteActions } from "@/components/idle-ai-tycoon-invite/invite-actions";
import styles from "@/components/idle-ai-tycoon-invite/invite.module.css";
import { SiteLink } from "@/components/site-link";
import { invite } from "@/content/garage-to-agi-invite";
import { game } from "@/content/idle-ai-tycoon";
import { unlistedPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  ...unlistedPageMetadata({ title: invite.title, description: invite.description, image: game.shareImage }),
  // The address holds the player's code: a tap on a store's button does not tell the store that address.
  referrer: "no-referrer",
  // Nothing here is a phone number to call, least of all a code's digits.
  formatDetection: { telephone: false },
};

export default function InvitePage() {
  // The game's pixel font, declared in game.module.css.
  preload("/fonts/jersey-10.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    // The game page's class brings the game's palette and font.
    <main className={`${gameStyles.page} ${styles.page}`}>
      <SiteLink href={routes.home} className={styles.siteBar}>
        dantech.app
      </SiteLink>
      <div className={styles.scene}>
        <PixelImage file="invite-you.png" width={192} height={192} alt={invite.pictures.you} className={styles.face} eager />
        <PixelImage file="invite-chips.png" width={200} height={140} alt={invite.pictures.chips} className={styles.chips} eager />
        <PixelImage file="invite-friend.png" width={192} height={192} alt={invite.pictures.friend} className={styles.face} eager />
      </div>
      <h1 className={styles.heading}>{invite.heading}</h1>
      <div className={styles.reward}>
        <p className={styles.amount}>
          {invite.reward.amount} <span className={styles.each}>{invite.reward.each}</span>
        </p>
        <p className={styles.when}>{invite.reward.when}</p>
      </div>
      <InviteActions />
    </main>
  );
}
