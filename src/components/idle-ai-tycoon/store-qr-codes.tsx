import { install, listings } from "@/content/idle-ai-tycoon";
import { qrCode, qrPath } from "@/lib/qr-code";
import styles from "./game.module.css";

/** Quiet zone, in modules, as the standard asks. */
const MARGIN = 4;

/** Encoded when the page is built, so the page ships finished SVGs and no script. */
const codes = listings.map((listing) => {
  const modules = qrCode(listing.href);
  return { ...listing, side: modules.length + MARGIN * 2, path: qrPath(modules, MARGIN) };
});

/**
 * Desktop only (hidden on touch screens, where the store buttons are one tap away): each listing as a QR code, named
 * under it. Drawn at 2 or 3 CSS pixels a module (90 or 135px for 45 modules), so every module has the same width on
 * any screen.
 */
export function StoreQrCodes({ large = false }: { large?: boolean }) {
  return (
    <figure className={styles.qr}>
      <div className={styles.qrCodes}>
        {codes.map((code) => (
          <div key={code.store} className={styles.qrItem}>
            <svg
              className={large ? `${styles.qrCode} ${styles.qrLarge}` : styles.qrCode}
              viewBox={`0 0 ${code.side} ${code.side}`}
              role="img"
              aria-label={code.qrLabel}
              shapeRendering="crispEdges"
            >
              <rect width={code.side} height={code.side} fill="#F4F4F4" />
              <path d={code.path} fill="#1A1C2C" />
            </svg>
            <span className={styles.qrStore} aria-hidden="true">
              {code.name}
            </span>
          </div>
        ))}
      </div>
      <figcaption className={styles.qrCaption}>{install.qr.caption}</figcaption>
    </figure>
  );
}
