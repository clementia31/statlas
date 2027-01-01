import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { CONTACT_EMAIL } from '@/lib/site';
import { withShare } from '@/lib/share-meta';

export const revalidate = 3600;

export const metadata = withShare({
  title: 'Privacy | Statlas',
  description: 'What Statlas keeps about readers and players, why, who can see it, and how to delete your account.',
  alternates: { canonical: '/privacy' },
});

// Chaque phrase décrit ce que fait réellement le site (vérifié dans le code et la base le 25 déc. 2026).
// Si une collecte change (compte, jeu, compteur de visites, service extérieur), cette page change dans le même envoi.
const SECTIONS: [string, string[]][] = [
  ['Reading the site', [
    'You can read every page without an account. We set no advertising or tracking cookies.',
    'We count visits as daily totals by page, origin and country. To avoid counting the same visitor twice in a day, a scrambled fingerprint is computed from the network address and the browser. It is erased the next day; the address itself is not stored. Browsers that ask not to be tracked are not counted.',
    'On the quiz page we also count, as daily totals by origin and country, how many visitors without an account see the first screen, press Play, meet an error, and start or finish a game. We count the same way how often the “challenge a friend” window is shown and used, and how often a challenge link is opened and accepted. The same goes for the congratulation windows (a place in the ranking of players, a hundredth game): how often one is shown and how often a share button is pressed. Nothing in these totals identifies a person. Links shared from the game (a challenge, a result) end with a short label such as “friend” or “share”, so that the visit is counted under that origin; the label is the same for everyone and does not say who shared the link.',
  ]],
  ['Your account', [
    'You can play the quiz with a username and your nationality, without an email. An account with an email is needed to answer polls. To find your score on another device, you can add an email or send yourself your return link. For an account we keep your email address, your username and your nationality and, only if you give them, your country of residence and your age group.',
    'Your email is used to sign you in: we email you a 6-digit code or a link, and a code if you forget your password. We do not send newsletters and we do not sell or rent personal data.',
    'If you choose “Continue with Google”, Google sends us your email address, your name and your profile picture. They are stored with your account; your name and picture are never shown on the site. We get no access to your Gmail, contacts or files.',
  ]],
  ['Playing the quiz', [
    'If you play without an email, we keep your username, your nationality and your games. Your player is tied to the browser you use: if you clear its data, we cannot find your score again. You can add an email at any time.',
    'You can also send yourself a personal return link, for example on WhatsApp: opening it signs you in as the same player on any device. Whoever has this link can play as you, so keep it to yourself. We keep a fingerprint of the link, not the link itself, and it stops working a year after its last use. The message is sent by you from your own WhatsApp: we do not receive your phone number and we read nothing in WhatsApp. To make the link work, a player without an email is given a technical address that is never shown and never written to.',
    'We record your games: the questions, your answers, the time taken for each answer and how many times you left the game screen during a question. The last two help us find automated or assisted play; a person decides whether an account is taken out of the rankings.',
    'Your answers count towards the total of your country. Your opponents see your username, your country and your answers to the questions you both played.',
    'After 10 ranked duels, your username, country, rating, number of duels and share of right answers appear in the public ranking of players.',
  ]],
  ['Answering polls', [
    'Each vote is recorded with its time and cannot be changed. Results are published as totals. Breakdowns by group are only shown for groups of at least 50 voters.',
  ]],
  ['What stays in your browser', [
    'Your browser keeps your session, with or without an email, the language you chose for the quiz, and small reminders such as an invitation you opened, your return link or the place you last held in the ranking of players. Signing out ends the session.',
  ]],
  ['Services we rely on', [
    'Supabase stores accounts and game data. Vercel hosts the site. Resend delivers our sign-in and password emails. Cloudflare Turnstile checks that a new player or a sign-up is a person. Google handles sign-in if you choose it. Flags, fonts and map outlines are loaded from flagcdn.com, Google Fonts and jsDelivr. These services receive your network address, as any website does.',
  ]],
  ['Deleting your account', [
    'In the browser where you play or are signed in, open the Polls page and choose to delete your account. Your email, profile, statistics and place in the rankings are removed immediately. Past votes and answers stay in the totals, no longer linked to an account. The username you used in past duels stays visible to the opponents you played; write to us to have it removed.',
  ]],
  ['Your requests', [
    'You can ask for a copy of your data, a correction, or its deletion. If you live in the European Union, you can also complain to your national data protection authority.',
  ]],
];

export default function PrivacyPage() {
  return (
    <AppShell active="">
      <div className="text-[13px] text-textMuted">Privacy</div>
      <h1 className="mt-2.5 font-serif text-[34px] font-semibold leading-[1.05] tracking-[-0.02em] text-text sm:text-[48px]">Privacy</h1>
      <p className="mt-4 max-w-[760px] text-[17px] leading-[1.55] text-textSecondary">What Statlas keeps about you, why, and how to have it removed. Last updated on 26 December 2026.</p>
      <div className="mt-8 max-w-[760px]">
        {SECTIONS.map(([title, paragraphs]) => (
          <section key={title} className="border-t border-border py-6">
            <h2 className="font-serif text-[22px] font-semibold text-text">{title}</h2>
            {paragraphs.map((p) => <p key={p.slice(0, 40)} className="mt-2.5 text-[16px] leading-[1.6] text-textSecondary">{p}</p>)}
            {title === 'Deleting your account' && <Link href="/polls" className="mt-1.5 inline-flex h-11 items-center text-[14px] font-semibold text-accent hover:underline">Open the Polls page →</Link>}
            {title === 'Your requests' && <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1.5 inline-flex h-11 items-center break-all text-[14px] font-semibold text-accent hover:underline">{CONTACT_EMAIL}</a>}
          </section>
        ))}
      </div>
    </AppShell>
  );
}
