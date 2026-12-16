import StudioShell, { Eyebrow, Notice } from '@/components/studio/Shell';
import CopyButton from '@/components/studio/CopyButton';
import PollForm from '@/components/studio/PollForm';
import SubmitButton from '@/components/studio/SubmitButton';
import { closePollNow, createPoll, deletePoll, dismissRejections, pasteProposals, schedulePoll, setPollBanner, setPollDates, setProposalAside, unschedulePoll } from '../actions';
import { getPollFormData, getStudioPolls, type StudioPoll } from '@/lib/studio-polls';

export const dynamic = 'force-dynamic';
// Un import de plusieurs questions interroge la base plusieurs fois : on laisse au serveur le temps de finir.
export const maxDuration = 60;
export const metadata = { title: 'Polls · Studio', robots: { index: false, follow: false } };

const day = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
const hour = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const whenLong = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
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
      <SubmitButton className={small}>{label}</SubmitButton>
    </form>
  );
}

export default async function StudioPollsPage({ searchParams }: { searchParams: { e?: string; m?: string } }) {
  const [{ polls: allPolls, rejections, votes7d, readers, error }, formData] = await Promise.all([getStudioPolls(), getPollFormData()]);
  const now = Date.now();
  const toApprove = allPolls.filter((p) => p.proposed_by && !p.reviewed_at && !p.is_published).sort((a, b) => Date.parse(a.opens_at) - Date.parse(b.opens_at));
  const polls = allPolls.filter((p) => !toApprove.includes(p));
  const dateField = 'mt-1 h-11 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px]';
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
      {searchParams.m && <p role="status" className="mt-4 rounded-lg bg-[#E3F3EA] px-3 py-2.5 text-[14px] text-green">{searchParams.m}</p>}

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


      <section id="approve" className="mt-9 scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-text pb-1.5">
          <h2 className="font-serif text-[22px] font-semibold">
            To approve{toApprove.length > 0 && <span className="ml-2 text-[14px] font-normal text-textSecondary">{toApprove.length} proposed</span>}
          </h2>
          <span className="pb-1 text-[13px] text-textMuted">Nothing is public until you schedule it</span>
        </div>
        {toApprove.length === 0 && <p className="mt-4 text-[14.5px] text-textMuted">No proposal is waiting.</p>}
        <ul className="mt-3 space-y-3">
          {toApprove.map((p) => {
            const answer = p.options.find((o) => o.is_correct)?.label;
            const late = Date.parse(p.closes_at) <= now;
            return (
              <li key={p.id} className="rounded-xl border border-border bg-panel p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EEF2FD] px-2.5 py-0.5 text-[12.5px] font-semibold text-accent">Proposed by Claude</span>
                  <span className="rounded-full bg-panel2 px-2.5 py-0.5 text-[12.5px] font-medium text-textSecondary">{p.poll_type === 'guess' ? 'Guess the stat' : 'Debate'}</span>
                  {p.poll_type === 'debate' && <span className="rounded-full bg-[#FDF6DC] px-2.5 py-0.5 text-[12.5px] font-semibold text-[#5C4300]">Read the wording</span>}
                </div>
                <div className="mt-2 text-[16.5px] font-semibold leading-snug">{p.question}</div>
                <div className="mt-1 text-[14px] text-textSecondary">
                  {p.options.map((o) => o.label).join(' · ')}
                  {answer && <> — answer from the database: <strong className="font-semibold text-text">{answer}</strong> ({[p.source, p.data_year].filter(Boolean).join(', ')})</>}
                </div>
                <div className={`mt-1 text-[14px] ${late ? 'text-red' : 'text-textSecondary'}`}>
                  {whenLong(p.opens_at)} → {whenLong(p.closes_at)} (Paris){p.in_banner ? ' · in banner' : ''}{late ? ' · these dates are past: change them before scheduling' : ''}
                </div>
                {p.article_title && <div className="mt-1 text-[14px] text-textSecondary">Linked article: {p.article_title}</div>}
                {p.proposal_note && <p className="mt-3 rounded-lg bg-panel2 px-3 py-2.5 text-[14px] leading-relaxed text-textSecondary">Why: {p.proposal_note}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Act action={schedulePoll} id={p.id} label="Schedule" />
                  <Act action={setProposalAside} id={p.id} label="Not yet" />
                  <Act action={deletePoll} id={p.id} label="Delete" />
                </div>
                <details className="mt-3">
                  <summary className="inline-flex h-11 cursor-pointer items-center text-[14px] font-medium text-accent hover:underline">Change dates</summary>
                  <form action={setPollDates} className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <input type="hidden" name="id" value={p.id} />
                    <label className="block text-[13px] text-textSecondary">Opens (Paris)<input type="date" name="opens_date" required defaultValue={day(p.opens_at)} className={dateField} /></label>
                    <label className="block text-[13px] text-textSecondary">at<input type="time" name="opens_time" required defaultValue={hour(p.opens_at)} className={dateField} /></label>
                    <label className="block text-[13px] text-textSecondary">Closes (Paris)<input type="date" name="closes_date" required defaultValue={day(p.closes_at)} className={dateField} /></label>
                    <label className="block text-[13px] text-textSecondary">at<input type="time" name="closes_time" required defaultValue={hour(p.closes_at)} className={dateField} /></label>
                    <SubmitButton className={`col-span-2 self-end sm:col-span-1 ${small}`} pending="Saving…">Save the dates</SubmitButton>
                  </form>
                </details>
              </li>
            );
          })}
        </ul>
        {rejections.length > 0 && (
          <div className="mt-4 rounded-lg border border-[#E7D9A8] bg-[#FDF6DC] px-4 py-3 text-[14px] text-[#5C4300]">
            <div className="font-semibold">{rejections.length} {rejections.length === 1 ? 'proposal was' : 'proposals were'} refused on arrival. Nothing was created for {rejections.length === 1 ? 'it' : 'them'}.</div>
            <ul className="mt-1.5 list-disc pl-5">
              {rejections.map((r) => <li key={r.id}>{r.question} — {r.reason}</li>)}
            </ul>
            <form action={dismissRejections} className="mt-2"><SubmitButton className={small}>Clear this list</SubmitButton></form>
          </div>
        )}
        <details className="mt-4">
          <summary className="inline-flex h-11 cursor-pointer items-center text-[14px] font-medium text-accent hover:underline">Paste proposals from Claude</summary>
          <form action={pasteProposals} className="mt-1 rounded-xl border border-border bg-panel p-4">
            <label htmlFor="proposals" className="block text-[13px] text-textSecondary">Paste the whole block Claude gave you. Each question arrives here as a draft to approve.</label>
            <textarea id="proposals" name="proposals" required rows={7} spellCheck={false} className="mt-1 w-full rounded-lg border border-borderStrong bg-panel px-3 py-2 font-mono text-[13px]" />
            <SubmitButton className="mt-3 h-11 rounded-lg bg-accent px-5 text-[14.5px] font-semibold text-white hover:opacity-90" pending="Adding the questions…">Add to approve</SubmitButton>
          </form>
        </details>
      </section>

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
