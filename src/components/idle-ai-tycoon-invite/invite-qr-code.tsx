import { invite } from "@/content/garage-to-agi-invite";
import { qrCode, qrPath } from "@/lib/qr-code";
import styles from "./invite.module.css";

/** Quiet zone, in modules, as the standard asks. */
const MARGIN = 4;

/** Pixels a module: a whole number keeps every module the same width. */
const SCALE = 4;

/** The invite's own address, to open on a phone. Drawn in the browser, since the code is known only there. */
export function InviteQrCode({ address }: { address: string }) {
  const modules = qrCode(address);
  const side = modules.length + MARGIN * 2;
  return (
    <div className={styles.panel}>
      <h2 className={styles.panelLabel}>{invite.computer.scan}</h2>
      <svg
        width={side * SCALE}
        height={side * SCALE}
        viewBox={`0 0 ${side} ${side}`}
        role="img"
        aria-label={invite.computer.qrLabel}
        shapeRendering="crispEdges"
      >
        <rect width={side} height={side} fill="#F4F4F4" />
        <path d={qrPath(modules, MARGIN)} fill="#1A1C2C" />
      </svg>
    </div>
  );
}
