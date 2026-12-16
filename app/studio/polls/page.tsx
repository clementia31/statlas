import StudioShell, { Eyebrow, Notice } from '@/components/studio/Shell';
import CopyButton from '@/components/studio/CopyButton';
import PollForm from '@/components/studio/PollForm';
import { closePollNow, createPoll, deletePoll, schedulePoll, setPollBanner, unschedulePoll } from '../actions';
import { getPollFormData, getStudioPolls, type StudioPoll } from '@/lib/studio-polls';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Polls · Studio', robots: { index: false, follow: false } };

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const small = 'h-11 rounded-lg border border-borderStrong bg-panel px-3.5 text-[13.5px] font-medium hover:border-text';

function status(p: StudioPoll, now: number): 'Draft' | 'Scheduled' | 'Open' | 'Closed' {
  const end = Math.min(Date.parse(p.closes_at), p.closed_early_at ? Date.parse(p.closed_early_at) : Infinity);
  if (p.is_published && now >= end) return 'Closed';
  if (!p.is_published) return 'Draft';
  return now >= Date.parse(p.opens_at) ? 'Open' : 'Scheduled';
}

const BADGE: Record<string, string> = {
  Draft: 'bg-panel2 text-textSecondary',
  Scheduled: 'bg-[#EEF2FD] text-accent',
  Open: 'bg-[#E3F3EA] text-green',
  Closed: 'bg-panel2 text-textSecondary',
};

function Act({ action, id, label, extra }: { action: (f: FormData) => void; id: string; label: string; extra?: [string, string] }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {extra && <input type="hidden" name={extra[0]} value={extra[1]} />}
      <button className={small}>{label}</button>
    </form>
  );
}

export default async function StudioPollsPage({ searchParams }: { searchParams: { e?: string } }) {
  const [{ polls, votes7d, readers, error }, formData] = await Promise.all([getStudioPolls(), getPollFormData()]);
  const now = Date.now();
  const openCount = polls.filter((p) => status(p, now) === 'Open').length;
  const broken = polls.filter((p) => !p.chain_ok);

  const metric = (label: string, value: React.ReactNode) => (
    <div className="rounded-xl bg-panel2 px-4 py-3">
      <div className="text-[13px] text-textSecondary">{label}</div>
      <div className="mt-0.5 text-[24px] font-semibold">{value}</div>
    </div>
  );

  return (
    <StudioShell active="Polls">
      <Eyebrow>Polls</Eyebrow>
      <h1 className="mt-1 font-serif text-[34px] font-bold leading-tight sm:text-[40px]">Polls</h1>
      {error && <Notice>{error}</Notice>}
      {searchParams.e && <p role="alert" className="mt-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{searchParams.e}</p>}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metric('Open polls', openCount)}
        {metric('Votes, last 7 days', votes7d.toLocaleString('en-US'))}
        {metric('Reader accounts', readers.toLocaleString('en-US'))}
        {metric('Audit chain', broken.length === 0 ? <span className="text-green">Intact</span> : <span className="text-red">Broken</span>)}
      </div>
      {broken.length > 0 && (
        <p role="alert" className="mt-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">
          A stored vote no longer matches its fingerprint: {broken.map((p) => `${p.slug} (first broken vote no. ${p.first_broken_seq})`).join(', ')}. Someone changed the vote table directly in the database.
        </p>
      )}

      <section className="mt-9">
        <div className="flex items-end justify-between gap-3 border-b-2 border-text pb-1.5">
          <h2 className="font-serif text-[22px] font-semibold">All polls</h2>
          <a href="#new" className="inline-flex h-11 items-center text-[14px] font-semibold text-accent hover:underline">New poll ↓</a>
        </div>
        {polls.length === 0 && !error && <p className="mt-4 text-[14.5px] text-textMuted">No poll yet. Create the first one below.</p>}
        <ul className="mt-2 divide-y divide-border">
          {polls.map((p) => {
            const s = status(p, now);
            const answer = p.options.find((o) => o.is_correct)?.label;
            return (
              <li key={p.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <div className="min-w-0 flex-1 basis-[320px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ${BADGE[s]}`}>{s}</span>
                      <span className="text-[13px] text-textMuted">{p.poll_type === 'guess' ? 'Guess the stat' : 'Debate'}{p.in_banner ? ' · in banner' : ''}</span>
                    </div>
                    <div className="mt-1.5 text-[16.5px] font-semibold leading-snug">{p.question}</div>
                    <div className="mt-1 text-[13.5px] text-textSecondary">
                      {p.options.map((o) => o.label).join(' · ')}
                      {answer && <> — answer: <strong className="font-semibold text-text">{answer}</strong>{p.data_year ? ` (${p.data_year})` : ''}</>}
                    </div>
                    <div className="mt-1 text-[13.5px] text-textMuted">
                      {when(p.opens_at)} → {when(p.closed_early_at ?? p.closes_at)} (Paris){p.closed_early_at ? ' · closed early' : ''} · {p.votes.toLocaleString('en-US')} {p.votes === 1 ? 'vote' : 'votes'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {s === 'Draft' && <Act action={schedulePoll} id={p.id} label="Schedule" />}
                    {s === 'Scheduled' && <Act action={unschedulePoll} id={p.id} label="Back to draft" />}
                    {(s === 'Draft' || s === 'Scheduled') && <Act action={deletePoll} id={p.id} label="Delete" />}
                    {s === 'Open' && <Act action={closePollNow} id={p.id} label="Close now" />}
                    {s !== 'Closed' && <Act action={setPollBanner} id={p.id} label={p.in_banner ? 'Remove from banner' : 'Add to banner'} extra={['on', p.in_banner ? '0' : '1']} />}
                    {(s === 'Open' || s === 'Closed') && <a href={`/polls#${p.slug}`} target="_blank" rel="noopener" className={`inline-flex items-center ${small}`}>View ↗</a>}
                    {(s === 'Open' || s === 'Closed') && <a href={`/studio/polls/${p.id}/audit`} className={`inline-flex items-center ${small}`}>Audit file</a>}
                  </div>
                </div>
                {s === 'Closed' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <label htmlFor={`hash-${p.id}`} className="text-[13px] text-textSecondary">Final fingerprint, to post on X</label>
                    <input id={`hash-${p.id}`} readOnly value={`Statlas poll "${p.question}" closed with ${p.votes.toLocaleString('en-US')} votes. Audit fingerprint: ${p.final_hash}`} className="h-11 min-w-0 flex-1 basis-[280px] rounded-lg border border-borderStrong bg-panel px-3 font-mono text-[12.5px]" />
                    <CopyButton targetId={`hash-${p.id}`} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section id="new" className="mt-10 scroll-mt-6">
        <h2 className="border-b-2 border-text pb-1.5 font-serif text-[22px] font-semibold">New poll</h2>
        <PollForm action={createPoll} indicators={formData.indicators} countries={formData.countries} articles={formData.articles} />
      </section>
    </StudioShell>
  );
}
