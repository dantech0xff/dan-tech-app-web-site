/*
 * The words of the page a Garage to AGI invite link opens (/idle-ai-tycoon/invite/), as the owner approved them. Apart
 * from the game page's copy (idle-ai-tycoon.ts) because its rules differ: this page names the chips both players get.
 * They are paid when the friend sells their first startup, never for the install, and the page has to say so. No
 * "free", no price and nothing about real money. The CSS sets most of it in capitals.
 */
export const invite = {
  /** Browser tab and share card. */
  title: "A friend invites you to Garage to AGI",
  description: "Build AI in a garage. Sell your first startup and you both get 300 chips.",
  heading: "A friend invites you",
  reward: { amount: "+300 chips", each: "each", when: "Paid when you sell your first startup in Garage to AGI." },
  pictures: {
    you: "You, a founder in an orange hoodie",
    chips: "A pile of chips",
    friend: "Your friend, a founder in a blue hoodie",
  },
  getTheGame: "Get the game",
  playWithTheCode: "Play with the code",
  yourCode: "Your code",
  android: { codeComes: "The code comes with it." },
  ios: { install: "1. Install", comeBack: "2. Come back and tap" },
  computer: {
    googlePlay: "Google Play",
    appStore: "App Store",
    scan: "Scan with your phone",
    qrLabel: "QR code that opens this invite on your phone",
  },
} as const;
