import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { LegalDocument, type LegalClause } from "@/components/legal-document";
import { LegalText } from "@/components/legal-text";
import { SiteLink } from "@/components/site-link";
import { garageToAgiPrivacy } from "@/content/garage-to-agi-privacy";
import { pageDescriptions } from "@/content/pages";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { routes, rutbreakAnchors } from "@/lib/routes";
import { breadcrumbs } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: pageDescriptions[routes.privacy],
  path: routes.privacy,
});

// The apps link this page as their privacy policy (store listings, paywalls, settings), so each app's clauses follow
// what that app collects today. Duoly in Love's come from the privacy boundary in its docs/system-architecture.md, its
// iOS privacy manifest and its Supabase migrations. Rutbreak's come from the privacy answers for the stores in its
// docs/store-listing.md, its Firestore rules and its coach's server. Garage to AGI's policy is published whole, word
// for word as its owner approved it (src/content/garage-to-agi-privacy.ts), at the end of the page.

/** Anchor of Garage to AGI's own policy, for links from the game and its store listings. */
const GAME_POLICY_ID = "garage-to-agi";

const CLAUSES: LegalClause[] = [
  {
    title: "Who we are",
    body: [
      <>
        Dan Tech Indiv. (“Dan Tech”, “we”) is the independent studio of Danh Tran (Trần Hữu Danh) in Vietnam, who
        decides how the personal data described here is used (the “controller”). For anything in this policy, write
        to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </>,
      "This policy covers dantech.app and every app we publish on Google Play and the Apple App Store. Clauses named after one app describe that app only; the others apply to all of them, except Garage to AGI, whose own policy follows at the end of this page.",
    ],
  },
  {
    title: "This website",
    body: "dantech.app has no accounts, no advertising and no tracking pixels. Our host, Cloudflare, processes each request (IP address, browser, page requested) to serve the site and protect it. If you subscribe to Ship notes we store your email address to send product updates; every email carries an unsubscribe link. Messages sent through the contact page travel as ordinary email to admin@dantech.app.",
  },
  {
    title: "Duoly in Love: your account and what it stores",
    body: [
      "Duoly works without an account on one phone. Signing in with Google or Apple gives us your name, email address and an account ID, and keeps your couple’s data on our servers (Supabase) so it syncs and survives a new phone: the couple’s names and start date, the wallpaper photo you pick from your own photos and the avatars, your notes and their photos, and the daily mood you share. Your notes sync only between the phones signed in to your own account; your partner never sees them.",
      "Once you pair with your partner, the two accounts share a private space that only the two of you can read: Duo messages and the photos sent in them, the chat theme, your Secret Questions cards and both answers, and reminders. To tell your partner’s phone that something new arrived, we keep its push token (Firebase Cloud Messaging) with the account; a push names the sender but never carries what was written or sent. Unpairing, or deleting either account, deletes that shared space with all its messages, photos, cards and answers.",
      "Note photos added since 6 August 2026 and Duo photos are stored privately and opened only through links that expire after an hour. Note photos added before that date, the wallpaper photo and the avatars are stored at long, unguessable addresses that open for anyone who has the exact address; nobody can list them.",
      "As we switch it on, newer versions of the app store the note photos, avatars and wallpaper photos you upload with Cloudflare (R2), through a service we run on Cloudflare Workers, instead of Supabase. Your account, your other data, Duo messages and Duo photos stay with Supabase, and photos uploaded before stay where they are. On Cloudflare too, note photos are stored privately and opened only through links that expire after an hour, which the app asks for on behalf of your own account, while avatars and wallpaper photos open for anyone who has the exact address. When the app uploads or deletes a photo on Cloudflare, or opens a note photo stored there, it sends your sign-in token so that this service can check your account with Supabase; it does not log the token, your account ID or the photo’s address. Like any web service, Cloudflare receives the IP address of each request.",
    ],
  },
  {
    title: "Duoly in Love: what stays on your phone",
    body: "Widgets and notifications never show the text or photos of a note: the widget knows only whether you wrote today, plus the one line you leave for yourself on your own page. The full text of a note opens only when you tap it. The app never makes up activity for your partner. App lock asks for your phone’s fingerprint or face unlock before the app opens; it is a lock, not encryption.",
  },
  {
    title: "Duoly in Love: AI write",
    body: "When you use AI write, the text of the note you are writing and your request go to Google’s Gemini model through Firebase AI Logic to produce the draft. We use Google’s paid tier, whose terms do not let Google use that text to improve its products. Text the AI wrote is labelled as AI-generated in the app.",
  },
  {
    title: "Duoly in Love: ads, analytics and purchases",
    body: [
      "The only ad is a rewarded ad you choose to watch to unlock one AI write on the free version. Google AdMob’s software starts only when you tap to watch, never for Premium. Where the law requires consent (the EEA, the UK and US states with privacy laws), Google’s consent form decides whether the ad is personalised, and you can change your choice under Ad choices in the Us tab. On iPhone, Apple’s tracking prompt may appear when you tap to watch (never after you declined in the consent form); without permission, ads are not personalised, and you still get the reward. AdMob receives your device’s advertising identifier, IP address, approximate location and ad interactions.",
      "Firebase Analytics, Crashlytics and Performance Monitoring receive how features are used, crash reports and performance data, with an app instance ID; they never receive the text, titles or photos of your notes or messages, and analytics never reads the advertising identifier.",
      "Purchases are validated and restored through RevenueCat, which receives an app user ID and your purchase history. If you have Premium, your account records it so the partner you are paired with gets Premium too.",
    ],
  },
  {
    title: "Duoly in Love: signing out and deleting your account",
    body: "Signing out erases everything Duoly kept on the phone and restarts the app as if newly installed; notes that have not synced yet are lost, and the app warns you first. Delete account, at the bottom of the Us tab, deletes your photos and files, your notes, moods, couple data, Duo conversation and Secret Questions from our servers, then your account itself, and erases Duoly’s data on the phone. If a step fails the app says so and keeps your account as it was. If a file could not be deleted, email us and we will remove it. Deleting a note asks for its photos to be deleted wherever they are stored. If that fails, or an upload was cut off after Cloudflare received the photo, the copy left behind stays until your account is deleted. Deleting your account deletes your photos on Cloudflare before anything else; any it misses, and avatars and wallpaper photos you have replaced there, are removed in a monthly clean-up. Cloudflare keeps no backup of them, so a deleted photo is gone for good, though a phone that has shown it may still hold a copy in its cache. Purchases belong to your store account and are not affected.",
  },
  {
    title: "Garage to AGI",
    body: (
      <>
        Garage to AGI has a privacy policy of its own, given in full at the end of this page (
        <a href={`#${GAME_POLICY_ID}`}>Privacy Policy: Garage to AGI</a>). It describes everything the game collects,
        including its online features and the WORLD map, and for that game it takes the place of the other clauses of
        this policy.
      </>
    ),
  },
  {
    title: "Kim Tài",
    body: "Kim Tài stores the quantities and cost you record locally on your device; your book never leaves it. Reference prices come from listed providers. The app shows ads through Google AdMob, and Premium removes them.",
  },
  {
    title: "1010!",
    body: "1010! asks you to accept its privacy policy before ads start, and on iPhone shows Apple’s tracking prompt. Ads are served through Unity LevelPlay (ironSource), with Google AdMob and Unity Ads, which receive your device’s advertising identifier, IP address, device information and ad interactions; ads are personalised only with your consent where the law requires it, and Remove Ads is available as a purchase. Firebase Analytics, Crashlytics and Remote Config receive how the game is played, crash reports and an installation ID.",
  },
  {
    id: rutbreakAnchors.start,
    title: "Rutbreak: what stays on your phone",
    body: [
      "Rutbreak works without an account: your onboarding answers, path, moves, days, slips, rules, nudge answers, reset days and settings are kept on your phone. If your phone backs up its apps, that backup holds a copy too, kept by Apple or Google under your own account; you turn backups on and off in your phone’s settings.",
      "Reminders and nudges are set on your phone; no server sends them. Add to calendar opens your phone’s own event screen, so Rutbreak adds the event without reading your calendar. That screen may suggest places and people from your contacts; Rutbreak never sees them.",
      "The web version of Rutbreak keeps everything in your browser instead, and uses no analytics. Its coach sends the answers it reads to our server, which writes a reply and keeps none of them; to stop abuse, the server counts each IP address’s requests for a short time.",
    ],
  },
  {
    title: "Rutbreak: your account",
    body: "If you log in with Apple, Google or email, we keep your account with Firebase, a Google service, so that your data can reach your other phones. Firebase Authentication keeps your email address and how you log in. Apple can give a private relay address in place of your email; with Google it also keeps your Google account’s name and picture, which Rutbreak does not use. Cloud Firestore keeps a copy of your onboarding answers, your journal (moves, days, slips, rules and nudge answers) and your reset days, and its rules let only your account read or change them. Your settings, the notices you have seen and why you cancelled Pro stay on the phone.",
  },
  {
    title: "Rutbreak: the coach",
    body: [
      "The coach is part of Pro. The first time it would send something, Rutbreak says what it reads and where it goes, and asks you once for all of the coach; nothing is sent until you allow it. After that it writes on our server, and only when you ask it to. Refresh on Progress sends your numbers and up to three of your moves. Opening the weekly review sends that week: how each day went, your slips with their weekday, hour and reason, and your rules, moves and boss. Reaching the end of a reset day, or Draft again, sends that day’s answers. If you say Not now, nothing is sent, and Refresh or Draft again asks you again first. Turn the coach off or on at any time in Settings → Coach.",
      "Our server runs on Cloudflare. It checks your login with Firebase and your Pro with RevenueCat, and to stop abuse it counts how many requests your account makes in a minute. An AI model that Cloudflare runs for us (Workers AI) then writes the answer. Our server keeps none of what you send, and Cloudflare does not use it to train AI models.",
      "If the coach writes something wrong or hurtful, tap Report next to its words. After you confirm, we get those words, which screen they were on and when, so we can see what went wrong. They are stored in Firebase without your account, so deleting your account does not remove them.",
    ],
  },
  {
    title: "Rutbreak: usage data, crash reports and purchases",
    body: [
      "Rutbreak has no ads and reads no advertising identifier. Usage data and crash reports stay off until you choose to share them: Rutbreak asks on its welcome screen and sends nothing before you say Share; crash reports from before then are deleted on your phone, not sent. If you start before it asks, or close the question, both stay off. Change your answer at any time in Settings → Share usage data. Your answers about usage data and the coach stay on that phone until you log out or delete everything, which clears the phone and asks again.",
      "If you share them, Google Analytics for Firebase gets fixed event names: which screen or onboarding step opened, which plan was picked, where a purchase started, and the reason picked from a list when cancelling. It never gets what you write. Firebase’s software adds standard events such as first open, sessions and in-app purchases, with your device model, system and app version, and a rough location worked out from your IP address; Google keeps this data for at most 14 months. Firebase Crashlytics gets a report when the app crashes or hits an error: what the code was doing, your device model, and your system and app version. Reports are kept for 90 days. Both know your copy of the app by an ID of its own, not by your account.",
      "RevenueCat gets your purchases from the store, so the app knows whether you have Pro. It starts with the app whatever you answer about usage data, since the app needs it for Pro’s prices. While you are logged in, RevenueCat knows your purchases by your account’s ID; otherwise by a random ID made on your phone. It works out your country from your IP address. We see your purchases and that country there, and use them for charts such as how many trials become Pro and how many renew.",
    ],
  },
  {
    id: rutbreakAnchors.deleteAccount,
    title: "Rutbreak: deleting your account and data",
    body: [
      <>
        In the app, open <strong>Settings → Account → Delete account</strong>, or{" "}
        <strong>Settings → Delete everything</strong> while you are logged in, and confirm; Rutbreak may ask you to log
        in again first. This deletes your account and email address, your synced path, days, slips, rules, nudge answers
        and reset days on every phone, and Rutbreak’s sign-in with Apple if you used it. It cannot be undone.
      </>,
      <>
        No longer have the app? Write to <a href={`mailto:${site.email}`}>{site.email}</a> from your account’s email
        address, and we will delete your account within 30 days.
      </>,
      "Deleting your account does not cancel Pro, so cancel it in your store first. Purchase records stay with Apple or Google, and with RevenueCat under an ID that no longer leads to an account. Usage data and crash reports were never tied to your account; they expire on their own: usage data after at most 14 months, crash reports after 90 days.",
      "Not logged in? Settings → Delete everything clears the phone; there is no account to delete. To keep a copy first, Settings → Download my data saves everything Rutbreak keeps on your phone as one file you can read.",
    ],
  },
  {
    title: "Purchases",
    body: "Purchases in every app are billed by Google Play or the Apple App Store. We receive purchase status, never your card details. Restores use the same store account that made the purchase.",
  },
  {
    title: "Who receives data",
    body: [
      "Depending on the app: Google Play and the App Store (distribution, billing), Apple and Google (signing in), RevenueCat (purchases), Google AdMob and its consent platform, Unity LevelPlay and Unity Ads (ads), Firebase (analytics, crash reports, performance, remote settings, push, AI write, Rutbreak’s accounts, sync and coach reports, and Garage to AGI’s online features), Supabase (Duoly’s accounts, sync, pairing, Duo and photos) and Cloudflare (this website, storing and delivering Duoly’s photos, and the server and AI model of Rutbreak’s coach). Each processes data under its own policy, and we configure them to collect what the feature needs.",
      "Firebase, RevenueCat and Cloudflare handle Rutbreak’s data only to run their part of the app, under terms that protect it at least as well as this policy does.",
      "We also share data with authorities when the law requires it, and with a buyer of an app if it is ever transferred (we will tell you first). We do not sell your personal information.",
    ],
  },
  {
    title: "Legal bases and international transfers",
    body: "Where laws such as the GDPR apply, we rely on the contract with you to run accounts, sync, pairing, Duo and purchases; on your consent for personalised ads, for storing or reading advertising information on your device, and for analytics where consent is required; on legitimate interests for crash reports, remote settings, non-personalised ads, fraud prevention and fair online rankings; and on legal obligation for records the law requires. In Rutbreak we rely on your consent for all analytics, for crash reports and for what the coach sends, and on legitimate interests for our purchase charts and for the coach’s words you report. These providers may process data outside your country, including in the United States; transfers from the EEA, the UK and Switzerland rely on the safeguards they offer, such as the EU Standard Contractual Clauses.",
  },
  {
    title: "Your rights",
    body: "Depending on where you live, you may have the right to access, correct, delete or port your data, to object to or restrict its use, to withdraw consent at any time, and to complain to your data protection authority; US state residents may also opt out of sale or sharing and must not be treated differently for using these rights. In Duoly, delete notes, photos and your account from the Us tab. In Garage to AGI, delete the game for its on-device data and use Delete online data for its servers. In Rutbreak, use Settings to download your data, turn off the coach or usage data, and delete your account. For anything else, email us; we answer within the time the law sets (one month under the GDPR, 45 days under the CCPA), usually within 2–3 working days, and act on verified requests without charge.",
  },
  {
    title: "Children",
    body: "Our apps are for people aged 13 and over and are not directed to children under 13; we do not knowingly collect their data. If you believe a child under 13 has used an app and data about them was collected, contact us and we will delete what we can. If you are under the age at which you can consent on your own in your country, ask a parent or guardian before you agree to personalised ads.",
  },
  {
    title: "Security",
    body: "The apps send data only over encrypted connections (HTTPS). Duoly’s servers let each account read only its own data and its couple’s shared space; Rutbreak’s let each account read only its own.",
  },
  {
    title: "Changes",
    body: "We post changes here with a new effective date. Material changes to an app’s data practices are also announced inside that app or on its store listing before they apply.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={breadcrumbs(routes.privacy)} />
      <LegalDocument
        title="Privacy Policy"
        effective="24 December 2026"
        clauses={CLAUSES}
        appendix={<LegalText id={GAME_POLICY_ID} source={garageToAgiPrivacy} />}
        seeAlso={
          <>
            See also the <SiteLink href={routes.terms}>Terms of Service</SiteLink>.
          </>
        }
      />
    </>
  );
}
