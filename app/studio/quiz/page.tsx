import Link from 'next/link';
import StudioShell, { Eyebrow, Notice } from '@/components/studio/Shell';
import SubmitButton from '@/components/studio/SubmitButton';
import { QUIZ_LANGS, findCountries, findPrompts, optionText, questionText, type QuizI18n } from '@/lib/quiz-i18n';
import { getQuizByNationality, getQuizCheers, getQuizReturn, getQuizDemo, getQuizExamples, getQuizFriends, getQuizFunnel, getQuizGuests, getQuizMetrics, getQuizModels, getQuizPlayers, getQuizProposals, getQuizSummary, getQuizWatch, type QOption } from '@/lib/studio-quiz';
import { approveQuestion, deleteProposal, postponeQuestion, removeModel, removeQuestion, restoreModel, restoreQuestion, setModelLevel } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Quiz · Studio', robots: { index: false, follow: false } };

// Les questions sont affichées en français (demande de Clem) ; le reste du Studio est en anglais.
const LANG = 'fr' as const;
const ALL_LANGS = QUIZ_LANGS.filter((l) => l.id !== 'en').map((l) => l.id as string);
const LEVEL = ['', 'Easy', 'Medium', 'Hard'];
const LEVEL_TONE = ['', 'bg-[#E3F3EA] text-green', 'bg-[#FDF6DC] text-[#5C4300]', 'bg-[#FBE9E7] text-red'];
const FAMILY: Record<string, string> = { stat: 'Statistics', top: 'World number one', flag: 'Flags', capital: 'Capitals', capital_of: 'Capitals', text: 'Written question' };
const THEME: Record<string, string> = { flags: 'Flags', capitals: 'Capitals', people: 'People', economy: 'Economy', sport: 'Sport', planet: 'Planet', science: 'Science', history: 'History', geography: 'Geography', culture: 'Culture', cinema: 'Movies', food: 'Food', math: 'Maths', shapes: 'Country shapes' };
const PAGE = 40;
const small = 'h-10 rounded-lg border border-borderStrong bg-panel px-3 text-[13.5px] font-medium hover:border-text';
const field = 'h-10 rounded-lg border border-borderStrong bg-panel px-2.5 text-[14px]';
const pct = (r: number, n: number) => (n > 0 ? `${Math.round((100 * r) / n)}%` : 'n/a');
const nf = (n: number) => Number(n).toLocaleString('en-US');

type SP = Record<string, string | undefined>;

function href(sp: SP, patch: Record<string, string | null>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...sp, ...patch })) if (v && k !== 'e' && k !== 'm') q.set(k, v);
  const s = q.toString();
  return `/studio/quiz${s ? `?${s}` : ''}`;
}

function Num({ id }: { id: number }) {
  return <span className="mr-2 rounded bg-panel2 px-1.5 py-0.5 font-mono text-[12px] text-textSecondary">#{id}</span>;
}
function Pill({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-[12px] ${tone ?? 'bg-panel2 text-textSecondary'}`}>{children}</span>;
}
function Act({ action, id, back, label, pending, extra, tone }: { action: (f: FormData) => void; id: number; back: string; label: string; pending?: string; extra?: [string, string]; tone?: 'primary' }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      {extra && <input type="hidden" name={extra[0]} value={extra[1]} />}
      <SubmitButton pending={pending} className={tone === 'primary' ? 'h-10 rounded-lg bg-accent px-4 text-[13.5px] font-semibold text-white' : small}>{label}</SubmitButton>
    </form>
  );
}
function Answers({ options, correct, i18n, unit }: { options: QOption[]; correct: number; i18n: QuizI18n; unit?: string | null }) {
  return (
    <div className="mt-2 grid grid-cols-2 gap-1.5 lg:grid-cols-4">
      {options.map((o, i) => (
        <div key={i} className={`rounded-lg border px-2.5 py-1.5 text-[13.5px] ${i === correct ? 'border-green bg-[#E3F3EA] font-semibold text-green' : 'border-border'}`}>
          {i === correct && <span className="sr-only">Right answer: </span>}
          {optionText(LANG, i18n, i, o.iso, o.label)}
          {o.value !== undefined && <span className="ml-1.5 font-normal tabular-nums text-textSecondary">{nf(Math.round(o.value * 100) / 100)}{unit ? ` ${unit}` : ''}</span>}
        </div>
      ))}
    </div>
  );
}

export default async function StudioQuizPage({ searchParams }: { searchParams: SP }) {
  const sp = searchParams;
  const view = ['approve', 'bank', 'watch', 'players', 'metrics'].includes(sp.view ?? '') ? (sp.view as string) : 'approve';
  const here = href(sp, {});
  const { data: sum, error: sumError } = await getQuizSummary();

  const tab = (id: string, label: string) => (
    <Link href={href({}, { view: id })} aria-current={view === id ? 'page' : undefined} className={`flex h-11 items-center rounded-lg border px-4 text-[14px] ${view === id ? 'border-text bg-panel font-semibold' : 'border-borderStrong bg-panel text-textSecondary hover:border-text'}`}>
      {label}
    </Link>
  );
  const metric = (label: string, value: React.ReactNode) => (
    <div className="rounded-xl bg-panel2 px-4 py-3">
      <div className="text-[13px] text-textSecondary">{label}</div>
      <div className="mt-0.5 text-[22px] font-semibold tabular-nums">{value}</div>
    </div>
  );

  return (
    <StudioShell active="Quiz">
      <Eyebrow>Know the World</Eyebrow>
      <h1 className="mt-1 font-serif text-[30px] font-bold leading-tight">Quiz</h1>
      <p className="mt-1 max-w-[760px] text-[14.5px] text-textSecondary">Every question has a number. Questions are shown here in French; each one exists in every language of the game.</p>
      {sumError && <Notice>The quiz data could not be read: {sumError}</Notice>}
      {sp.e && <Notice>{sp.e}</Notice>}
      {sp.m && <p role="status" className="mt-5 rounded-lg border border-[#BFE0CC] bg-[#E3F3EA] px-4 py-3 text-[13.5px] text-green">{sp.m}</p>}

      {sum && (
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metric('Active questions', nf(sum.active))}
          {metric('To approve', nf(sum.to_approve))}
          {metric('Easy / medium / hard', `${nf(sum.easy)} / ${nf(sum.medium)} / ${nf(sum.hard)}`)}
          {metric('Games played', <>{nf(sum.games)}<span className="ml-2 text-[13px] font-normal text-textSecondary">+ {nf(sum.practice)} practice</span></>)}
        </div>
      )}

      <nav aria-label="Quiz views" className="mt-6 flex flex-wrap gap-2">
        {tab('approve', `To approve · ${sum ? nf(sum.to_approve) : '…'}`)}
        {tab('bank', 'Question bank')}
        {tab('watch', `Watch list · ${sum ? nf(sum.watch) : '…'}`)}
        {tab('players', `Players · ${sum ? nf(sum.players) : '…'}`)}
        {tab('metrics', 'Metrics')}
      </nav>

      {view === 'approve' && <Approve sp={sp} here={here} notYet={sum?.not_yet ?? 0} />}
      {view === 'bank' && <Bank sp={sp} here={here} themes={sum?.themes ?? []} isos={sum?.isos ?? []} removed={sum?.removed ?? 0} />}
      {view === 'watch' && <Watch sp={sp} here={here} />}
      {view === 'players' && <Players sp={sp} />}
      {view === 'metrics' && <Metrics sp={sp} />}
    </StudioShell>
  );
}

async function Approve({ sp, here, notYet }: { sp: SP; here: string; notYet: number }) {
  const later = sp.later === '1';
  const { data, error } = await getQuizProposals(later ? 'not_yet' : 'to_approve', 20);
  const rows = data ?? [];
  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-serif text-[21px] font-semibold">{later ? 'Set aside' : 'To approve'}</h2>
        {later ? <Link href={href({}, { view: 'approve' })} className="text-[14px] underline">Back to the list to approve</Link> : notYet > 0 && <Link href={href({}, { view: 'approve', later: '1' })} className="text-[14px] underline">Set aside · {nf(notYet)}</Link>}
      </div>
      <p className="mt-1 text-[13.5px] text-textSecondary">Questions written by Claude. One by one: read the question, the right answer in green and the source. A question enters the game only when you approve it.</p>
      {error && <Notice>{error}</Notice>}
      {!error && rows.length === 0 && <p className="mt-5 rounded-xl border border-border bg-panel px-5 py-6 text-[14.5px] text-textSecondary">{later ? 'Nothing set aside.' : 'Nothing to approve. New lists of questions will arrive here.'}</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((q) => {
          const ready = ALL_LANGS.filter((l) => q.i18n?.[l]?.prompt).length + 1;
          return (
            <li key={q.id} className="rounded-xl border border-border bg-panel px-5 py-4">
              <div className="flex flex-wrap items-start gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5"><Num id={q.id} /><Pill>{THEME[q.theme] ?? q.theme}</Pill><Pill tone={LEVEL_TONE[q.level]}>{LEVEL[q.level]} · estimate</Pill><Pill tone={ready === ALL_LANGS.length + 1 ? undefined : 'bg-[#FBE9E7] text-red'}>{ready} of {ALL_LANGS.length + 1} languages</Pill></div>
                  <p className="mt-2 text-[17px] font-semibold">{questionText(LANG, q.kind, q.prompt, null, false, q.i18n)}</p>
                  <Answers options={q.options} correct={q.correct_idx} i18n={q.i18n} />
                  <p className="mt-2 text-[13px] text-textSecondary">English: {q.prompt}</p>
                  <p className="text-[13px] text-textSecondary">Source: {q.source ?? 'none'}{q.note ? ` · Note: ${q.note}` : ''}</p>
                </div>
                <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
                  <Act action={approveQuestion} id={q.id} back={here} label="Approve" pending="Approving…" tone="primary" />
                  {!later && <Act action={postponeQuestion} id={q.id} back={here} label="Not yet" />}
                  <Act action={deleteProposal} id={q.id} back={here} label="Delete" pending="Deleting…" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {rows.length === 20 && <p className="mt-3 text-[13px] text-textSecondary">Showing 20 at a time. The next ones appear as you go.</p>}
    </section>
  );
}

async function Nationality({ id, close }: { id: number; close: string }) {
  const { data, error } = await getQuizByNationality(id);
  if (error || !data?.question) return <Notice>{error ?? `Question #${id} was not found.`}</Notice>;
  const q = data.question;
  const wrong = (i: number | null) => (i === null || i < 0 || !q.options[i] ? 'none' : optionText(LANG, q.i18n, i, q.options[i].iso, q.options[i].label));
  return (
    <div className="mt-3 rounded-xl border border-borderStrong bg-bg px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="text-[15px] font-semibold"><Num id={q.id} />{questionText(LANG, q.kind, q.prompt, q.iso, false, q.i18n)}</p>
        <Link href={close} className="text-[13.5px] underline">Close</Link>
      </div>
      <Answers options={q.options} correct={q.correct_idx} i18n={q.i18n} />
      <p className="mt-3 text-[13.5px] text-textSecondary">All players: {pct(data.right, data.answers)} right over {nf(data.answers)} answers. A nationality is detailed from 30 answers.</p>
      {data.rows.length === 0 ? (
        <p className="mt-2 text-[14px]">No nationality has 30 answers on this question yet.</p>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[520px] text-[14px]">
            <thead><tr className="text-left text-[12.5px] text-textSecondary"><th className="py-1.5 font-normal">Players’ nationality</th><th className="py-1.5 text-right font-normal">Answers</th><th className="py-1.5 text-right font-normal">Right</th><th className="py-1.5 pl-4 font-normal">Most common wrong answer</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.iso} className="border-t border-border"><td className="py-1.5">{r.country}</td><td className="py-1.5 text-right tabular-nums">{nf(r.answers)}</td><td className="py-1.5 text-right font-semibold tabular-nums">{pct(r.right, r.answers)}</td><td className="py-1.5 pl-4 text-textSecondary">{wrong(r.wrong)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.others.nationalities > 0 && <p className="mt-2 text-[13px] text-textSecondary">{nf(data.others.nationalities)} other {data.others.nationalities === 1 ? 'nationality' : 'nationalities'} under 30 answers each ({nf(data.others.answers)} answers): not shown.</p>}
    </div>
  );
}

async function Examples({ firstId, sp, here }: { firstId: number; sp: SP; here: string }) {
  const { data, error } = await getQuizExamples(firstId);
  if (error) return <Notice>{error}</Notice>;
  const rows = data ?? [];
  return (
    <div className="mt-3 space-y-3 rounded-xl border border-border bg-bg px-4 py-3">
      {rows.length === 0 && <p className="text-[14px] text-textSecondary">No example found.</p>}
      {rows.map((q) => (
        <div key={q.id}>
          <div className="flex flex-wrap items-center gap-2">
            <Num id={q.id} />
            <span className="text-[13px] text-textSecondary">{q.shown === 0 ? 'never asked yet' : q.shown >= 30 ? `shown ${nf(q.shown)} · ${pct(q.right_count, q.shown)} right` : `shown ${nf(q.shown)} · ${pct(q.right_count, q.shown)} right, not rated yet (30 answers needed)`} · {LEVEL[q.level]}{q.locked ? ' (set by hand)' : ''}{q.source ? ` · ${q.source}${q.data_year ? `, ${q.data_year}` : ''}` : ''}</span>
            <span className="ml-auto flex gap-2">
              <Link href={href(sp, { nat: String(q.id) })} className={`${small} flex items-center`}>By nationality</Link>
              {q.active ? <Act action={removeQuestion} id={q.id} back={here} label="Remove" /> : <Act action={restoreQuestion} id={q.id} back={here} label="Put back" />}
            </span>
          </div>
          <Answers options={q.options} correct={q.correct_idx} i18n={q.i18n} unit={q.unit} />
          {sp.nat === String(q.id) && <Nationality id={q.id} close={href(sp, { nat: null })} />}
        </div>
      ))}
    </div>
  );
}

async function Bank({ sp, here, themes, isos, removed }: { sp: SP; here: string; themes: string[]; isos: string[]; removed: number }) {
  const page = Math.max(1, Number(sp.page) || 1);
  const active = sp.removed !== '1';
  const level = ['1', '2', '3'].includes(sp.level ?? '') ? Number(sp.level) : null;
  const word = sp.s?.trim() || null;
  const isWord = !!word && !/^#?\d+$/.test(word);
  const { data, error } = await getQuizModels({ theme: sp.theme || null, kind: sp.kind || null, level, search: word, active, limit: PAGE, offset: (page - 1) * PAGE, prompts: isWord ? findPrompts(LANG, word) : [], isos: isWord ? findCountries(LANG, word, isos) : [] });
  const rows = data?.rows ?? [];
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE));
  const open = Number(sp.open) || 0;
  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-serif text-[21px] font-semibold">{active ? 'Question bank' : 'Removed questions'}</h2>
        {active ? removed > 0 && <Link href={href({}, { view: 'bank', removed: '1' })} className="text-[14px] underline">Removed · {nf(removed)}</Link> : <Link href={href({}, { view: 'bank' })} className="text-[14px] underline">Back to the active questions</Link>}
      </div>
      <p className="mt-1 text-[13.5px] text-textSecondary">Grouped by model: the same sentence asked with other countries is one line. Open the examples to see real questions and their numbers.</p>
      <form action="/studio/quiz" className="mt-4 flex flex-wrap gap-2">
        <input type="hidden" name="view" value="bank" />
        {!active && <input type="hidden" name="removed" value="1" />}
        <select name="theme" defaultValue={sp.theme ?? ''} aria-label="Theme" className={field}><option value="">All themes</option>{themes.map((t) => <option key={t} value={t}>{THEME[t] ?? t}</option>)}</select>
        <select name="kind" defaultValue={sp.kind ?? ''} aria-label="Family" className={field}><option value="">All families</option><option value="flag">Flags</option><option value="capital">Capitals</option><option value="top">World number one</option><option value="stat">Statistics</option><option value="text">Written questions</option></select>
        <select name="level" defaultValue={sp.level ?? ''} aria-label="Level" className={field}><option value="">All levels</option><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select>
        <input name="s" defaultValue={sp.s ?? ''} aria-label="Search by number or word" placeholder="Number (#2841), word or country" className={`${field} min-w-[200px] flex-1`} />
        <button type="submit" className={small}>Filter</button>
        {(sp.theme || sp.kind || sp.level || sp.s) && <Link href={href({}, { view: 'bank', removed: active ? null : '1' })} className={`${small} flex items-center`}>Clear</Link>}
      </form>
      {error && <Notice>{error}</Notice>}
      {data && <p className="mt-3 text-[13px] text-textSecondary">{nf(data.total)} {data.total === 1 ? 'model' : 'models'}, {nf(data.questions)} {data.questions === 1 ? 'question' : 'questions'}.{sp.s && /^#?\d+$/.test(sp.s.trim()) && data.total === 0 ? ' No question has this number in this list.' : ''}</p>}
      <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-panel">
        {rows.map((m) => {
          const isOpen = open === m.first_id;
          return (
            <li key={`${m.kind}|${m.prompt}`} className="px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold"><Num id={m.first_id} />{questionText(LANG, m.kind, m.prompt, m.iso, false, m.i18n)}</p>
                  <p className="mt-0.5 text-[13px] text-textSecondary">{FAMILY[m.kind] ?? m.kind} · {THEME[m.theme] ?? m.theme} · {nf(m.variants)} {m.variants === 1 ? 'variant' : 'variants'} · {m.shown > 0 ? `shown ${nf(m.shown)} · ${pct(m.right_count, m.shown)} right` : 'never asked yet'}</p>
                </div>
                <Pill tone={LEVEL_TONE[m.level_max]}>{m.level_min === m.level_max ? LEVEL[m.level_max] : `${LEVEL[m.level_min]} to ${LEVEL[m.level_max]}`}{m.locked ? ' · by hand' : ''}</Pill>
                <Link href={href(sp, { open: isOpen ? null : String(m.first_id), nat: null })} aria-expanded={isOpen} className={`${small} flex items-center`}>{isOpen ? 'Hide examples' : 'Examples'}</Link>
                {active ? <Act action={removeModel} id={m.first_id} back={here} label={m.variants === 1 ? 'Remove' : 'Remove all'} pending="Removing…" /> : <Act action={restoreModel} id={m.first_id} back={here} label={m.variants === 1 ? 'Put back' : 'Put back all'} />}
              </div>
              {isOpen && (
                <>
                  {active && (
                    <form action={setModelLevel} className="mt-3 flex flex-wrap items-center gap-2 text-[13.5px]">
                      <input type="hidden" name="id" value={m.first_id} />
                      <input type="hidden" name="back" value={here} />
                      <label htmlFor={`lvl-${m.first_id}`} className="text-textSecondary">Level of this model</label>
                      <select id={`lvl-${m.first_id}`} name="level" defaultValue={m.locked ? String(m.level_max) : 'auto'} className={field}><option value="auto">Computed from the answers</option><option value="1">Easy, set by hand</option><option value="2">Medium, set by hand</option><option value="3">Hard, set by hand</option></select>
                      <SubmitButton className={small}>Set level</SubmitButton>
                    </form>
                  )}
                  <Examples firstId={m.first_id} sp={sp} here={here} />
                </>
              )}
            </li>
          );
        })}
        {!error && rows.length === 0 && <li className="px-4 py-6 text-[14.5px] text-textSecondary">No question matches.</li>}
      </ul>
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center gap-3 text-[14px]">
          {page > 1 ? <Link href={href(sp, { page: String(page - 1), open: null, nat: null })} className={`${small} flex items-center`}>Previous</Link> : <span />}
          <span className="text-textSecondary">Page {page} of {pages}</span>
          {page < pages && <Link href={href(sp, { page: String(page + 1), open: null, nat: null })} className={`${small} flex items-center`}>Next</Link>}
        </nav>
      )}
    </section>
  );
}

async function Watch({ sp, here }: { sp: SP; here: string }) {
  const { data, error } = await getQuizWatch();
  const rows = data ?? [];
  return (
    <section className="mt-6">
      <h2 className="font-serif text-[21px] font-semibold">Watch list</h2>
      <p className="mt-1 text-[13.5px] text-textSecondary">Questions asked at least 30 times that almost everyone misses (under 15% right) or almost everyone gets (over 97%). A question missed by nearly all players is often badly worded.</p>
      {error && <Notice>{error}</Notice>}
      {!error && rows.length === 0 && <p className="mt-5 rounded-xl border border-border bg-panel px-5 py-6 text-[14.5px] text-textSecondary">Nothing to watch yet. Questions appear here once they have 30 answers.</p>}
      <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-panel empty:hidden">
        {rows.map((q) => (
          <li key={q.id} className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold"><Num id={q.id} />{questionText(LANG, q.kind, q.prompt, q.iso, false, q.i18n)}</p>
                <p className="mt-0.5 text-[13px] text-textSecondary">{FAMILY[q.kind] ?? q.kind} · {pct(q.right_count, q.shown)} right over {nf(q.shown)} answers</p>
              </div>
              <Pill tone={q.rate < 0.5 ? 'bg-[#FBE9E7] text-red' : undefined}>{q.rate < 0.5 ? 'Almost always missed' : 'Too obvious?'}</Pill>
              <Link href={href(sp, { nat: sp.nat === String(q.id) ? null : String(q.id) })} aria-expanded={sp.nat === String(q.id)} className={`${small} flex items-center`}>By nationality</Link>
              <Act action={removeQuestion} id={q.id} back={here} label="Remove" pending="Removing…" />
            </div>
            <Answers options={q.options} correct={q.correct_idx} i18n={q.i18n} />
            {sp.nat === String(q.id) && <Nationality id={q.id} close={href(sp, { nat: null })} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Players({ sp }: { sp: SP }) {
  const sort = ['games', 'rate', 'new'].includes(sp.sort ?? '') ? (sp.sort as string) : 'games';
  const nat = /^[0-9a-f-]{36}$/i.test(sp.pnat ?? '') ? (sp.pnat as string) : null;
  // Combien de joueurs par page : 100, 500 ou tous (5 000 au plus par page, au-delà on tourne les pages).
  const per = ['100', '500', 'all'].includes(sp.pn ?? '') ? (sp.pn as string) : '100';
  const size = per === 'all' ? 5000 : Number(per);
  const from = Math.max(0, Math.floor(Number(sp.po) || 0));
  const { data, error, capped } = await getQuizPlayers(nat, sort, size, from);
  const rows = data?.rows ?? [];
  const total = data?.total ?? 0;
  const start = capped ? 0 : from;
  const pageHref = (o: number) => `/studio/quiz?${new URLSearchParams({ view: 'players', ...(nat ? { pnat: nat } : {}), sort, pn: per, ...(o > 0 ? { po: String(o) } : {}) }).toString()}`;
  const cell = (r: number, n: number) => <td className="py-2 text-right tabular-nums">{n > 0 ? pct(r, n) : <span className="text-textMuted">n/a</span>}</td>;
  return (
    <section className="mt-6">
      <h2 className="font-serif text-[21px] font-semibold">Players</h2>
      <p className="mt-1 text-[13.5px] text-textSecondary">Success rate of each player, in total and by level. Practice games against bots are left out. This list stays in the Studio: the public page never shows individual games.</p>
      <form action="/studio/quiz" className="mt-4 flex flex-wrap gap-2">
        <input type="hidden" name="view" value="players" />
        <select name="pnat" defaultValue={nat ?? ''} aria-label="Nationality" className={field}><option value="">All nationalities</option>{(data?.nationalities ?? []).map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select>
        <select name="sort" defaultValue={sort} aria-label="Sort" className={field}><option value="games">Most games</option><option value="rate">Best rate</option><option value="new">Newest</option></select>
        <select name="pn" defaultValue={per} aria-label="Players per page" className={field}><option value="100">100 per page</option><option value="500">500 per page</option><option value="all">All players</option></select>
        <button type="submit" className={small}>Show</button>
      </form>
      {error && <Notice>{error}</Notice>}
      {!error && rows.length === 0 && from === 0 && <p className="mt-5 rounded-xl border border-border bg-panel px-5 py-6 text-[14.5px] text-textSecondary">No player has finished a counted game yet.</p>}
      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel px-4 py-2">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead><tr className="text-left text-[12.5px] text-textSecondary"><th className="py-2 font-normal">Player</th><th className="py-2 text-right font-normal">Games</th><th className="py-2 text-right font-normal">Right</th><th className="py-2 text-right font-normal">Easy</th><th className="py-2 text-right font-normal">Medium</th><th className="py-2 text-right font-normal">Hard</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.username} className="border-t border-border">
                  <td className="py-2">{p.username}<span className="text-textSecondary"> · {p.country ?? 'unknown'}</span>{p.guest && <span className="ml-2"><Pill>No email</Pill></span>}{p.staff && <span className="ml-2"><Pill>Team · not counted</Pill></span>}</td>
                  <td className="py-2 text-right tabular-nums">{nf(p.games)}</td>
                  <td className="py-2 text-right font-semibold tabular-nums">{pct(p.right_count, p.answers)}</td>
                  {cell(p.r1, p.n1)}{cell(p.r2, p.n2)}{cell(p.r3, p.n3)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-textSecondary">
          <span>Players {nf(start + 1)} to {nf(start + rows.length)} of {nf(total)}.</span>
          {!capped && start > 0 && <a href={pageHref(Math.max(0, start - size))} className={`${small} inline-flex items-center`}>Previous</a>}
          {!capped && start + rows.length < total && <a href={pageHref(start + size)} className={`${small} inline-flex items-center`}>Next</a>}
        </div>
      )}
      {capped && total > rows.length && <Notice>Only the first 100 players are shown for now: run the block of migration 106 in Supabase to see everyone.</Notice>}
      {!error && rows.length === 0 && from > 0 && <p className="mt-3 text-[13px] text-textSecondary">No player on this page. <a href={pageHref(0)} className="underline">Back to the first page</a></p>}
    </section>
  );
}

// Chiffres du jeu, pour Clem et ses documents investisseurs (maquette validée le 22 déc. 2026). Rien de tout cela n'est public.
const PERIODS: [string, string, number | null][] = [['7', '7 days', 7], ['30', '30 days', 30], ['all', 'Since launch', null]];

async function Metrics({ sp }: { sp: SP }) {
  const period = PERIODS.find((p) => p[0] === sp.period) ?? PERIODS[1];
  const [{ data: m, error }, { data: demo }, { data: guests }, { data: funnel }, { data: friends }, { data: cheers }, { data: back }] = await Promise.all([getQuizMetrics(period[2]), getQuizDemo(period[2]), getQuizGuests(period[2]), getQuizFunnel(period[2]), getQuizFriends(period[2]), getQuizCheers(period[2]), getQuizReturn(period[2])]);
  const span = period[2] === null ? 'since launch' : `in the last ${period[2]} days`;
  const tile = (label: string, value: string, sub?: string) => (
    <div className="rounded-xl bg-panel2 px-4 py-3">
      <div className="text-[13px] text-textSecondary">{label}</div>
      <div className="mt-0.5 text-[24px] font-semibold tabular-nums">{value}</div>
      {sub && <div className="text-[12.5px] text-textSecondary">{sub}</div>}
    </div>
  );
  const top = m ? Math.max(1, ...m.daily.map((d) => d.games), ...m.daily.map((d) => d.new)) : 1;
  const themeGames = m ? m.themes.reduce((a, t) => a + t.games, 0) : 0;
  const ageGiven = m ? m.ages.reduce((a, t) => a + t.players, 0) : 0;
  const shown = m ? m.by_country.slice(0, 25) : [];
  const rest = m ? m.by_country.slice(25) : [];
  const sumRest = (k: 'players' | 'active7' | 'games' | 'new' | 'answers' | 'correct') => rest.reduce((a, r) => a + r[k], 0);
  return (
    <section className="mt-6">
      <h2 className="font-serif text-[21px] font-semibold">Metrics</h2>
      <p className="mt-1 max-w-[760px] text-[13.5px] text-textSecondary">Confidential: these figures stay in the Studio. Team accounts are left out everywhere. Days are Paris days. Totals of players are all-time; games, duels, challenges and new players follow the period.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {PERIODS.map(([id, label]) => (
          <Link key={id} href={href({}, { view: 'metrics', period: id })} aria-current={period[0] === id ? 'true' : undefined} className={`flex h-10 items-center rounded-lg border px-3 text-[13.5px] ${period[0] === id ? 'border-text bg-panel font-semibold' : 'border-borderStrong bg-panel hover:border-text'}`}>{label}</Link>
        ))}
        <a href={`/studio/quiz/metrics-export?period=${period[0]}`} className={`${small} ml-auto flex items-center`}>Export CSV</a>
        <a href={`/studio/quiz/metrics-export?period=${period[0]}&group=50`} className={`${small} flex items-center`}>Export CSV, small countries grouped</a>
      </div>
      {error && <Notice>{error}</Notice>}
      {m && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="metrics-tiles">
            {tile('Players', nf(m.registered), guests ? `${nf(guests.all_with_email)} with an email · ${nf(guests.all_without_email)} without` : `+${nf(m.registered_new)} ${span}`)}
            {tile('Played at least once', nf(m.played), `${pct(m.played, m.registered)} of players · +${nf(m.registered_new)} new ${span}`)}
            {tile('Active, last 7 days', nf(m.active7), `${nf(m.active_yesterday)} yesterday`)}
            {tile('Came back another day', pct(m.returned, m.played), `${nf(m.returned)} of ${nf(m.played)} players`)}
            {tile('Games played', nf(m.games), `${m.game_players > 0 ? (m.games / m.game_players).toFixed(1) : '0'} per player · + ${nf(m.practice_games)} practice`)}
            {tile('Duels finished', nf(m.duels), `${nf(m.ties)} ties · ${nf(m.replays)} replays`)}
            {tile('Friend challenges', nf(m.challenge_links), `${m.challenge_links > 0 ? (m.challenge_friends / m.challenge_links).toFixed(1) : '0'} friends per link`)}
            {tile('Countries with players', nf(m.countries), `${nf(m.countries_ranked)} in the public ranking`)}
          </div>

          {funnel && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-funnel">
              <h3 className="text-[14.5px] font-semibold">Where new visitors stop</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">{funnel.since ? `Counted since ${funnel.since}. ` : 'Nothing counted yet. '}Visitors without an account, each step once per visit. Anonymous totals. Your own tests in a private window are counted too.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {tile('Saw the first screen', nf(funnel.total.view))}
                {tile('Pressed Play', nf(funnel.total.tap), `${pct(funnel.total.tap, funnel.total.view)} of those who saw it`)}
                {tile('Started a game', nf(funnel.total.start), `${pct(funnel.total.start, funnel.total.view)} of those who saw it`)}
                {tile('Finished it', nf(funnel.total.finish), `${pct(funnel.total.finish, funnel.total.start)} of started`)}
                {tile('Played again', nf(funnel.total.again), `${pct(funnel.total.again, funnel.total.finish)} of finished`)}
              </div>
              <p className="mt-3 text-[13px] text-textSecondary">Blocked on the way: <strong className="font-semibold text-text">{nf(funnel.total.form)}</strong> form refused (empty field, username taken) · <strong className="font-semibold text-text">{nf(funnel.total.check)}</strong> robot check · <strong className="font-semibold text-text">{nf(funnel.total.error)}</strong> technical error</p>
              {funnel.rows.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[640px] text-[13px]">
                    <thead><tr className="text-left text-[12.5px] text-textSecondary">{['Came from', 'Country', 'Saw it', 'Pressed Play', 'Started', 'Finished', 'Again', 'Blocked'].map((h, i) => <th key={h} className={`py-1.5 font-normal ${i > 1 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
                    <tbody>
                      {funnel.rows.map((r) => (
                        <tr key={`${r.source}|${r.country}`} className="border-t border-border">
                          <td className="py-1.5 pr-3">{r.source}</td>
                          <td className="py-1.5 pr-3">{r.country || '—'}</td>
                          {[r.view, r.tap, r.start, r.finish, r.again, r.form + r.check + r.error].map((v, i) => <td key={i} className="py-1.5 text-right tabular-nums">{nf(v)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {friends && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-friends">
              <h3 className="text-[14.5px] font-semibold">Challenge a friend</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">The window shown after a game. Anonymous totals, each step once per visit. “Tapped a share button” does not prove that the message was sent.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {tile('Saw the window', nf(friends.shown))}
                {tile('Tapped a share button', nf(friends.sent), `${pct(friends.sent, friends.shown)} of those who saw it`)}
                {tile('Links opened', nf(friends.opened))}
                {tile('Challenges accepted', nf(friends.joined), `${pct(friends.joined, friends.opened)} of opened`)}
                {tile('Friend games finished', nf(friends.played))}
              </div>
            </div>
          )}

          {cheers && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-cheers">
              <h3 className="text-[14.5px] font-semibold">Congratulation windows</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">Ranking news (number 1, podium, top 10 / 50 / 100, ten places gained) and player milestones (100th game, 10th and 100th duel won). Anonymous totals, each step once per visit. “Tapped a share button” does not prove that the message was sent.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
                {tile('Ranking windows shown', nf(cheers.rank))}
                {tile('Milestone windows shown', nf(cheers.mile))}
                {tile('Tapped a share button', nf(cheers.share), `${pct(cheers.share, cheers.rank + cheers.mile)} of windows shown`)}
              </div>
            </div>
          )}

          {back && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-return">
              <h3 className="text-[14.5px] font-semibold">Return link on WhatsApp</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">The personal link a player sends to themselves to find their score again. “Tapped” means the WhatsApp button was touched, not that the message was sent. The last two tiles count players, not visits.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {tile('Card shown', nf(back.shown))}
                {tile('Tapped the WhatsApp button', nf(back.sent), `${pct(back.sent, back.shown)} of cards shown`)}
                {tile('Came back through a link', nf(back.back))}
                {tile('Players with a link', nf(back.players))}
                {tile('Players who used it', nf(back.returned), `${pct(back.returned, back.players)} of players with a link`)}
              </div>
            </div>
          )}

          {guests && guests.since && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-free">
              <h3 className="text-[14.5px] font-semibold">Playing without an email: from visit to regular player</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">Counted since {guests.since}. Page views, not people. A person who plays on two devices without an email counts as two players: quote the players with an email when a figure must be exact.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {tile('Views of the quiz page', nf(guests.visits))}
                {tile('Players who joined', nf(guests.players), `${pct(guests.players, guests.visits)} of views`)}
                {tile('Finished a game', nf(guests.finished), `${pct(guests.finished, guests.players)} of players · ${nf(guests.three)} played 3 or more`)}
                {tile('Came back another day', nf(guests.returned), `${pct(guests.returned, guests.players)} of players`)}
                {tile('Added an email', nf(guests.email), `${pct(guests.email, guests.players)} of players`)}
              </div>
            </div>
          )}

          {demo && (
            <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4" data-testid="metrics-guest">
              <h3 className="text-[14.5px] font-semibold">From visit to account: the trial game without an account</h3>
              <p className="mt-1 text-[12.5px] text-textSecondary">{demo.since ? `Counted since ${demo.since}. ` : 'Nothing counted yet. '}Page views, not people: one visitor can open the page several times.</p>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {tile('Views of the quiz page', nf(demo.visits))}
                {tile('Trial games started', nf(demo.start), `${pct(demo.start, demo.visits)} of views`)}
                {tile('Trial games finished', nf(demo.finish), `${pct(demo.finish, demo.start)} of started`)}
                {tile('Accounts created after', nf(demo.signup), `${pct(demo.signup, demo.finish)} of finished`)}
              </div>
            </div>
          )}

          <div className="mt-5 rounded-xl border border-border bg-panel px-4 py-4">
            <h3 className="text-[14.5px] font-semibold">New players and games per day, last 14 days</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-[13px]" data-testid="metrics-daily">
                <thead><tr className="text-left text-[12.5px] text-textSecondary"><th className="py-1.5 font-normal">Day</th><th className="py-1.5 font-normal">Games</th><th className="w-[70px] py-1.5 text-right font-normal" /><th className="py-1.5 pl-4 font-normal">New players</th><th className="w-[70px] py-1.5 text-right font-normal" /></tr></thead>
                <tbody>
                  {m.daily.map((d) => (
                    <tr key={d.day} className="border-t border-border">
                      <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums text-textSecondary">{d.day}</td>
                      <td className="py-1.5"><div className="h-3 rounded-sm bg-accent" style={{ width: `${Math.max(d.games > 0 ? 1 : 0, (100 * d.games) / top)}%` }} /></td>
                      <td className="py-1.5 text-right tabular-nums">{nf(d.games)}</td>
                      <td className="py-1.5 pl-4"><div className="h-3 rounded-sm bg-[#B5651D]" style={{ width: `${Math.max(d.new > 0 ? 1 : 0, (100 * d.new) / top)}%` }} /></td>
                      <td className="py-1.5 text-right tabular-nums">{nf(d.new)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-panel px-4 py-3">
            <h3 className="text-[14.5px] font-semibold">By country of the player</h3>
            {m.by_country.length === 0 ? <p className="py-4 text-[14px] text-textSecondary">No player yet.</p> : (
              <table className="mt-2 w-full min-w-[640px] text-[14px]" data-testid="metrics-countries">
                <thead><tr className="text-left text-[12.5px] text-textSecondary"><th className="py-2 font-normal">Country</th><th className="py-2 text-right font-normal">Players</th><th className="py-2 text-right font-normal">Active 7 d</th><th className="py-2 text-right font-normal">Games</th><th className="py-2 text-right font-normal">Right answers</th><th className="py-2 text-right font-normal">New</th></tr></thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.country} className="border-t border-border">
                      <td className="py-2">{r.country}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">{nf(r.players)}</td>
                      <td className="py-2 text-right tabular-nums">{nf(r.active7)}</td>
                      <td className="py-2 text-right tabular-nums">{nf(r.games)}</td>
                      <td className="py-2 text-right tabular-nums">{pct(r.correct, r.answers)}</td>
                      <td className="py-2 text-right tabular-nums">+{nf(r.new)}</td>
                    </tr>
                  ))}
                  {rest.length > 0 && (
                    <tr className="border-t border-border text-textSecondary">
                      <td className="py-2">{nf(rest.length)} other countries</td>
                      <td className="py-2 text-right tabular-nums">{nf(sumRest('players'))}</td>
                      <td className="py-2 text-right tabular-nums">{nf(sumRest('active7'))}</td>
                      <td className="py-2 text-right tabular-nums">{nf(sumRest('games'))}</td>
                      <td className="py-2 text-right tabular-nums">{pct(sumRest('correct'), sumRest('answers'))}</td>
                      <td className="py-2 text-right tabular-nums">+{nf(sumRest('new'))}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
            <p className="mt-2 text-[12.5px] text-textSecondary">Games and new players follow the period; right answers are all-time and leave out practice games. The export holds every country.</p>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-panel px-4 py-3" data-testid="metrics-themes">
              <h3 className="text-[14.5px] font-semibold">Themes played</h3>
              {themeGames === 0 ? <p className="mt-2 text-[14px] text-textSecondary">No game in this period.</p> : (
                <ul className="mt-2 space-y-1 text-[14px]">
                  {m.themes.map((t) => <li key={t.theme} className="flex justify-between"><span>{t.theme === 'all' ? 'All themes' : THEME[t.theme] ?? t.theme}</span><span className="tabular-nums text-textSecondary">{pct(t.games, themeGames)} · {nf(t.games)}</span></li>)}
                </ul>
              )}
            </div>
            <div className="rounded-xl border border-border bg-panel px-4 py-3" data-testid="metrics-ages">
              <h3 className="text-[14.5px] font-semibold">Age, when given</h3>
              {ageGiven === 0 ? <p className="mt-2 text-[14px] text-textSecondary">No player has given an age yet.</p> : (
                <ul className="mt-2 space-y-1 text-[14px]">
                  {m.ages.map((a) => <li key={a.band} className="flex justify-between"><span>{a.band}</span><span className="tabular-nums text-textSecondary">{pct(a.players, ageGiven)} · {nf(a.players)}</span></li>)}
                </ul>
              )}
              <p className="mt-2 text-[12.5px] text-textSecondary">Not given: {pct(m.age_missing, m.registered)} of players.</p>
            </div>
          </div>
          <p className="mt-4 text-[12.5px] text-textSecondary">Not counted here: the language of the game (not recorded) and how players sign in (see Supabase › Authentication › Users).</p>
        </>
      )}
    </section>
  );
}
