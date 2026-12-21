import AppShell from '@/components/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import PollsBoard from '@/components/polls/PollsBoard';
import { getCountries } from '@/lib/data';
import { loadPollLinks, loadPolls } from '@/lib/polls';
import { CONTACT_EMAIL } from '@/lib/site';
import { supabase } from '@/lib/supabase';
import { withShare } from '@/lib/share-meta';

export const revalidate = 3600;

export const metadata = withShare({
  title: 'Polls — guess the numbers, weigh in on history | Statlas',
  description: 'Guess the numbers, weigh in on history, then see what the data says. One vote per reader, timestamped and auditable.',
  alternates: { canonical: '/polls' },
});

export default async function PollsPage() {
  const [polls, countries] = await Promise.all([loadPolls(supabase), getCountries()]);
  const links = await loadPollLinks(supabase, polls);
  return (
    <AppShell active="Polls">
      <PageHeader kicker="Polls" title="Polls" description="Guess the numbers, weigh in on history, then see what the data says." />
      <PollsBoard initialPolls={polls} initialLinks={links} countries={countries.map((c) => ({ id: c.id, name: c.name }))} renderedAt={Date.now()} />

      <section id="how" aria-labelledby="how-title" className="mt-14 max-w-3xl scroll-mt-24">
        <h2 id="how-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">How polls work</h2>
        <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-textSecondary">
          <p>
            <strong className="font-semibold text-text">Not a survey.</strong> Anyone can take part, so the results describe the readers who voted, not a country or a population. Every result is shown with its number of voters.
          </p>
          <p>
            <strong className="font-semibold text-text">One reader, one vote.</strong> Voting needs a free account with a confirmed email. A vote is final. The answer and the results appear once you have voted, and to signed-in readers once the poll has closed.
          </p>
          <p>
            <strong className="font-semibold text-text">Timestamped and auditable.</strong> The server records the time of each vote. Votes can&rsquo;t be edited or deleted, and each one carries a fingerprint of the vote before it, so a later change would break the chain. You get a receipt for your vote, and each closed poll shows the final fingerprint of its chain.
          </p>
          <p>
            <strong className="font-semibold text-text">What we keep.</strong> Your email, to sign you in. Your username. Your nationality, which every reader gives, and, if you choose to give them, your country of residence and age group. These are copied onto each vote to compare groups. A group appears in the results only from 50 voters. Individual votes are never shown.
          </p>
          <p>
            <strong className="font-semibold text-text">Leaving.</strong> You can delete your account at any time from this page. Your past votes then stay in the totals, detached from you. Questions:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent hover:underline">{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
