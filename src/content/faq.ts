import { rutbreakAnchors } from "@/lib/routes";
import { site } from "./site";

export type FaqGroup = {
  /** Short key; combined with the item index it identifies an answer (e.g. "g0"). */
  key: string;
  /** Anchor, for a link to this group. */
  id?: string;
  name: string;
  items: { q: string; a: string }[];
};

export const faqGroups: FaqGroup[] = [
  {
    key: "g",
    name: "The studio",
    items: [
      {
        q: "What is Dan Tech Indiv.?",
        a: `An independent, one-person software studio from Vietnam founded by ${site.founder}. It builds and publishes consumer mobile apps: Duoly in Love and Kim Tài.`,
      },
      {
        q: "Are the apps free?",
        a: "Yes. Duoly in Love and Kim Tài are free to download. Each has an optional Premium tier bought inside the app through Google Play or the App Store. The core of every app stays free, and nothing you create is locked behind a paywall.",
      },
      {
        q: "Which platforms do you support?",
        a: "Duoly in Love and Kim Tài are on both Android (Google Play) and iOS (App Store).",
      },
      {
        q: "Do you build apps for clients?",
        a: "Occasionally — partnerships, consulting and select freelance work. Write to admin@dantech.app with what you have in mind and where you are in the process.",
      },
    ],
  },
  {
    key: "d",
    name: "Duoly in Love",
    items: [
      {
        q: "Do both of us need the app?",
        a: "No. Duoly works fully even when only one of you uses it — and the app never pretends your partner is online or has “seen” anything. Pairing with a code unlocks Duo, the private chat for two.",
      },
      {
        q: "Are our notes private?",
        a: "Notes are private content: the full text opens only when you tap it yourself. Widgets, notifications and other surfaces use generic content or limited metadata. The widget knows whether something was written today — never what.",
      },
      {
        q: "Is there an iOS version?",
        a: "Yes. Duoly in Love is on the App Store as well as Google Play — both builds share the same codebase, so features arrive together.",
      },
      {
        q: "What does Premium include?",
        a: "AI writing without limits or ads, premium milestone card templates with watermark-free sharing, five premium fonts (eight in total) and biometric app lock. Monthly, yearly and lifetime prices are shown in the app.",
      },
    ],
  },
  {
    key: "k",
    name: "Kim Tài",
    items: [
      {
        q: "Does Kim Tài sell gold or give investment advice?",
        a: "No. Kim Tài is a tracking tool: it does not sell gold, does not set transaction prices for you and does not give investment advice. Prices are reference prices listed per provider, with the source shown when available.",
      },
      {
        q: "Where is my gold data stored?",
        a: "The quantities and cost details you record are stored locally on your device. Deleting the app deletes the book; back up with your device if you want to keep it.",
      },
      {
        q: "Does Kim Tài show ads?",
        a: "Yes, through Google AdMob. If you allow the advertising identifier to be shared, ads are personalised; if you refuse, ads still show in a default, non-personalised form. The Premium plan removes ads.",
      },
    ],
  },
  {
    key: "r",
    id: rutbreakAnchors.start,
    name: "Rutbreak",
    items: [
      {
        q: "How does Rutbreak work?",
        a: "When you start, you pick what to fix and one move, and Rutbreak turns them into a 30-day path. Today shows your moves: do them, mark them done, and your streak grows. Slipped? Tap Fix and say what happened, and the slip becomes a rule on your path. Nudges are three short questions during the day that break autopilot.",
      },
      {
        q: "What is free, and what does Pro add?",
        a: "Free has no time limit: one daily move, Fix, your streak and your 30-day path. Pro gives you three daily moves, the reset day, the weekly review and the coach. If Pro ends, your path, streak and rules stay; moves 2 and 3 pause, and you pick the one move that keeps running.",
      },
      {
        q: "How does the free trial work?",
        a: "New subscribers get 7 days of Pro free. Two days before the trial ends, Rutbreak reminds you. Cancel at least 24 hours before it ends and you will not be charged; Pro stays on until the trial’s last day.",
      },
      {
        q: "How do I cancel Pro?",
        a: "In Rutbreak, open Settings → Plan and tap Cancel plan, or Cancel trial; it takes you to your store. You can also go there yourself. On iPhone: Settings → your name → Subscriptions → Rutbreak → Cancel Subscription. On Android, in the Google Play app: your profile picture → Payments & subscriptions → Subscriptions → Rutbreak → Cancel subscription. Pro stays on until the end of the period you paid for. Deleting the app or your account does not cancel it.",
      },
      {
        q: "Pro is missing. How do I get it back?",
        a: "In Rutbreak, open Settings → Plan and tap Restore purchase, on a phone logged in to the same Apple or Google account you bought Pro with.",
      },
      {
        q: "How do I move to a new phone?",
        a: "On your old phone, log in from Settings → Account with Apple, Google or email; your path, days, rules and reset days go to your account. Log in the same way on the new phone, and they come back. If Pro does not show up, use Restore purchase.",
      },
      {
        q: "How do I change the reminders?",
        a: "Settings → Daily reminder sets the time of your one reminder a day, or turns it off. Nudges turn on and off below it. If your phone blocks Rutbreak’s notifications, Settings shows Phone notifications: tap it to allow them again.",
      },
      {
        q: "What leaves my phone?",
        a: "What you write stays on your phone, and in your phone’s own backup if you keep one, unless you log in, which brings it to your other phones, or allow the coach. The coach asks before it first sends anything; turn it off or on in Settings → Coach. Usage data and crash reports stay off until you choose to share them, in Settings → Share usage data. The Privacy Policy has the details.",
      },
      {
        q: "The coach wrote something wrong. What can I do?",
        a: "Tap Report next to its words. They come to us without your account, so we can see what went wrong, and the app’s own words take their place. An AI model writes for the coach, so it can be wrong; it does not replace a professional.",
      },
      {
        q: "How do I delete my Rutbreak account?",
        a: "Open Settings → Account → Delete account, or Settings → Delete everything while you are logged in, and confirm. This deletes your account and everything synced with it, on every phone, and cannot be undone. It does not cancel Pro, so cancel that in your store first. No longer have the app? Write to admin@dantech.app from your account’s email address, and we will delete your account within 30 days.",
      },
    ],
  },
  {
    key: "s",
    name: "Account & support",
    items: [
      {
        q: "How do I delete my data or account?",
        a: "In Duoly, delete notes, photos and your account from the Us tab. In Rutbreak, open Settings → Account → Delete account. In Kim Tài your book lives only on your device, so deleting the app removes it. For anything else, email admin@dantech.app — replies take 2–3 working days.",
      },
      {
        q: "How do I restore Premium on a new phone?",
        a: "Use “Restore purchases” inside the app with the same Google Play or Apple account that bought it. Premium is tied to that store account.",
      },
      {
        q: "I found a bug. Where do I report it?",
        a: "Email admin@dantech.app with the app name, your device model and OS version, and what you expected to happen. Screenshots help. Crash reports arrive automatically through Firebase (in Rutbreak, only if you chose to share them), but a sentence from you is worth ten of them.",
      },
    ],
  },
];

/** The first studio question starts expanded, as in the design. */
export const DEFAULT_OPEN_FAQ = "g0";
