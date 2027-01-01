'use client';

import { isTechEmail } from '@/lib/quiz-return';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { browserClient, recoveryClient } from '@/lib/supabase-browser';
import { AGE_BANDS, USERNAME_IS_EMAIL, USERNAME_RE, USERNAME_RESERVED, cleanUsername, endsAt, loadPollLinks, loadPolls, pollState, type Poll, type PollLinks } from '@/lib/polls';
import { formatValue, unitLabel } from '@/lib/format';
import { X_URL } from '@/lib/site';
import { KeepScore } from '@/components/quiz/FreePlay';
import RobotCheck, { ROBOT_CHECK_ON, type RobotCheckHandle } from '@/components/ui/RobotCheck';

// Page /polls : voter, s'inscrire par lien reçu par e-mail, puis voir la réponse et les résultats.
// La page est préparée à l'avance (comme tout le site) ; tout ce qui dépend du lecteur se passe ici, dans le navigateur.

import { READER_UI, type ReaderUi } from '@/lib/reader-i18n';
import { countryName, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_KEEP_UI } from '@/lib/quiz-keep-i18n';
import { RESET_UI } from '@/lib/reset-i18n';

type Country = { id: string; name: string; iso?: string | null };

// Texte avec une partie en gras : « {email} » ou « {label} » dans la phrase traduite.
function Rich({ text, token, value }: { text: string; token: string; value: string }) {
  const [a, b = ''] = text.split(token);
  return <>{a}<strong className="font-semibold text-text">{value}</strong>{b}</>;
}
// Pays du formulaire dans la langue du lecteur, triés dans cette langue.
function localCountries(countries: Country[], lang: QuizLang): Country[] {
  if (lang === 'en') return countries;
  return countries.map((c) => ({ ...c, name: c.iso ? countryName(c.iso, lang, c.name) : c.name })).sort((x, y) => x.name.localeCompare(y.name, lang));
}
type Profile = { username: string };
type MyVote = { option_id: string; voted_at: string; receipt_hash: string };
type ResultRow = { option_id: string; label: string; entity_id: string | null; votes: number; pct: number | null; is_correct: boolean };
type DataValue = { name: string; value: number; is_projection: boolean };
type Result = { rows: ResultRow[]; values: DataValue[] };
type Breakdown = { country: string; group_votes: number; option_id: string; votes: number; pct: number }[];
type Proof = { closed_at: string; votes: number; final_hash: string };
type Pending = { pollId: string; optionId: string };

const PENDING_KEY = 'statlas-pending-vote';
const field = 'h-11 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px] text-text outline-none focus:border-accent';
const lab = 'block text-[13.5px] text-textSecondary';
const primary = 'inline-flex h-11 items-center justify-center rounded-lg bg-accent px-5 text-[14.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60';
const secondary = 'inline-flex h-11 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';

function readPending(): Pending | null {
  try {
    const v = JSON.parse(localStorage.getItem(PENDING_KEY) ?? 'null');
    return v && typeof v.pollId === 'string' && typeof v.optionId === 'string' ? v : null;
  } catch {
    return null;
  }
}
function writePending(p: Pending | null) {
  try {
    if (p) localStorage.setItem(PENDING_KEY, JSON.stringify(p));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* stockage indisponible : le lecteur votera après connexion */
  }
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const fmtDateTime = (iso: string) => `${new Date(iso).toISOString().slice(0, 19).replace('T', ' ')} UTC`;
const votesLabel = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'vote' : 'votes'}`;

function timeLeft(endIso: string, now: number) {
  const ms = Date.parse(endIso) - now;
  if (ms <= 0) return 'Closing';
  const h = Math.floor(ms / 3600000);
  if (h >= 48) return `Closes in ${Math.floor(h / 24)} days`;
  if (h >= 1) return `Closes in ${h} h`;
  return `Closes in ${Math.max(1, Math.floor(ms / 60000))} min`;
}

export default function PollsBoard({ initialPolls, initialLinks, countries, renderedAt }: { initialPolls: Poll[]; initialLinks: PollLinks; countries: Country[]; renderedAt: number }) {
  const sbRef = useRef<SupabaseClient | null>(null);
  const [polls, setPolls] = useState(initialPolls);
  const [links, setLinks] = useState(initialLinks);
  const [now, setNow] = useState(renderedAt);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [profileError, setProfileError] = useState('');
  const [myVotes, setMyVotes] = useState<Record<string, MyVote>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signIn, setSignIn] = useState(false);
  const [notice, setNotice] = useState('');
  const [needConfirm, setNeedConfirm] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const setErr = (id: string, msg: string) => setErrors((e) => ({ ...e, [id]: msg }));

  // Horloge du visiteur + liste à jour (la page elle-même peut dater d'une heure)
  useEffect(() => {
    const sb = browserClient();
    sbRef.current = sb;
    setNow(Date.now());
    setPending(readPending());
    const tick = setInterval(() => setNow(Date.now()), 30000);
    (async () => {
      const fresh = await loadPolls(sb);
      if (fresh.length > 0) {
        setPolls(fresh);
        setLinks(await loadPollLinks(sb, fresh));
      }
    })();
    sb.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => {
      clearInterval(tick);
      sub.subscription.unsubscribe();
    };
  }, []);

  // Compte du lecteur : profil (créé à la première connexion à partir du formulaire d'inscription) et votes déjà faits
  const userId = user?.id ?? null;
  useEffect(() => {
    const sb = sbRef.current;
    if (!sb || !user) {
      setProfile(user ? undefined : null);
      setMyVotes({});
      setResults({});
      return;
    }
    let off = false;
    (async () => {
      let { data: prof } = await sb.from('reader_profiles').select('username').eq('id', user.id).maybeSingle();
      const meta = (user.user_metadata ?? {}) as Record<string, any>;
      if (!prof && typeof meta.username === 'string' && USERNAME_RE.test(meta.username) && meta.nationality_id) {
        const { data: created, error } = await sb
          .from('reader_profiles')
          .insert({ id: user.id, username: meta.username, nationality_id: meta.nationality_id, residence_id: meta.residence_id || null, age_band: meta.age_band || null })
          .select('username')
          .maybeSingle();
        if (created) prof = created;
        else if (error?.code === '23505') setProfileError(`The username ${meta.username} is already taken. Choose another one.`);
        else if (error?.code === 'P0002') setProfileError(READER_UI.en.eReserved);
      }
      const { data: votes } = await sb.rpc('my_poll_votes');
      if (off) return;
      setProfile((prof as Profile) ?? null);
      setMyVotes(Object.fromEntries(((votes as any[]) ?? []).map((v) => [v.poll_id, { option_id: v.option_id, voted_at: v.voted_at, receipt_hash: v.receipt_hash }])));
      setSignIn(false);
    })();
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const loadResult = useCallback(
    async (poll: Poll) => {
      const sb = sbRef.current;
      if (!sb) return;
      const { data, error } = await sb.rpc('get_poll_results', { p_poll_id: poll.id });
      if (error) return setErr(poll.id, error.message);
      const rows: ResultRow[] = ((data as any[]) ?? []).map((r) => ({ ...r, votes: Number(r.votes), pct: r.pct === null ? null : Number(r.pct) }));
      let values: DataValue[] = [];
      const ind = poll.indicator_id ? links.indicators[poll.indicator_id] : null;
      const slugs = poll.options.map((o) => (o.entity_id ? links.entities[o.entity_id]?.slug : null)).filter((s): s is string => !!s);
      if (poll.poll_type === 'guess' && ind && poll.data_year && slugs.length > 0) {
        const { data: obs } = await sb.from('obs_values').select('entity_name, value, is_projection').eq('indicator_slug', ind.slug).eq('year', poll.data_year).in('entity_slug', slugs);
        values = ((obs as any[]) ?? []).map((o) => ({ name: o.entity_name, value: Number(o.value), is_projection: !!o.is_projection })).sort((a, b) => b.value - a.value);
      }
      setResults((r) => ({ ...r, [poll.id]: { rows, values } }));
    },
    [links]
  );

  const castVote = useCallback(
    async (poll: Poll, optionId: string) => {
      const sb = sbRef.current;
      if (!sb) return;
      setBusy((b) => ({ ...b, [poll.id]: true }));
      setErr(poll.id, '');
      const { data, error } = await sb.rpc('cast_vote', { p_poll_id: poll.id, p_option_id: optionId });
      setBusy((b) => ({ ...b, [poll.id]: false }));
      const row = Array.isArray(data) ? data[0] : data;
      if (error && /confirm your email/i.test(error.message)) {
        // Compte créé par mot de passe (jeu) : l'adresse n'est pas encore prouvée. Le vote attend dans le navigateur.
        writePending({ pollId: poll.id, optionId });
        setNeedConfirm(true);
        accountRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return setErr(poll.id, 'Confirm your email to vote. Your choice is kept.');
      }
      if (error || !row) return setErr(poll.id, error?.message ?? 'Your vote could not be recorded. Try again.');
      setMyVotes((v) => ({ ...v, [poll.id]: { option_id: optionId, voted_at: row.voted_at, receipt_hash: row.receipt_hash } }));
      setPolls((ps) => ps.map((p) => (p.id === poll.id ? { ...p, votes: p.votes + 1 } : p)));
      await loadResult(poll);
    },
    [loadResult]
  );

  // Vote choisi avant l'inscription : il part dès que le lecteur revient connecté, avec un profil.
  useEffect(() => {
    if (!user || !profile || !pending) return;
    const poll = polls.find((p) => p.id === pending.pollId);
    writePending(null);
    setPending(null);
    if (!poll || myVotes[poll.id] || pollState(poll, Date.now()) !== 'open' || !poll.options.some((o) => o.id === pending.optionId)) return;
    castVote(poll, pending.optionId).then(() => document.getElementById(poll.slug)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, profile, pending]);

  // Résultats des questions déjà votées
  useEffect(() => {
    if (!user) return;
    for (const p of polls) if (myVotes[p.id] && !results[p.id] && !errors[p.id]) loadResult(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, myVotes, polls]);

  const openSignIn = () => {
    setSignIn(true);
    setTimeout(() => accountRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const pick = (poll: Poll, optionId: string) => {
    setPicks((p) => ({ ...p, [poll.id]: optionId }));
    setErr(poll.id, '');
    if (!user) {
      const next = { pollId: poll.id, optionId };
      writePending(next);
      setPending(next);
    }
  };

  const { open, closed } = useMemo(() => {
    const open: Poll[] = [];
    const closed: Poll[] = [];
    for (const p of polls) {
      const s = pollState(p, now);
      if (s === 'open') open.push(p);
      else if (s === 'closed') closed.push(p);
    }
    open.sort((a, b) => Date.parse(endsAt(a)) - Date.parse(endsAt(b)));
    closed.sort((a, b) => Date.parse(endsAt(b)) - Date.parse(endsAt(a)));
    return { open, closed };
  }, [polls, now]);

  const pendingPoll = pending ? polls.find((p) => p.id === pending.pollId) : undefined;
  const pendingLabel = pendingPoll?.options.find((o) => o.id === pending?.optionId)?.label;

  const card = (poll: Poll, isOpen: boolean) => (
    <PollCard
      key={poll.id}
      poll={poll}
      links={links}
      isOpen={isOpen}
      now={now}
      signedIn={!!user}
      hasProfile={!!profile}
      vote={myVotes[poll.id]}
      result={results[poll.id]}
      picked={picks[poll.id] ?? (pending?.pollId === poll.id ? pending.optionId : undefined)}
      busy={!!busy[poll.id]}
      error={errors[poll.id] ?? ''}
      onPick={(id) => pick(poll, id)}
      onConfirm={(id) => castVote(poll, id)}
      onSignIn={openSignIn}
      onShowResult={() => loadResult(poll)}
      sb={sbRef.current}
    />
  );

  return (
    <div>
      <div ref={accountRef} className="scroll-mt-24">
        {notice && <p role="status" className="mb-4 rounded-lg border border-border bg-panel px-4 py-3 text-[14.5px] text-text">{notice}</p>}
        {needConfirm && user?.email && !isTechEmail(user.email) && <ConfirmEmailPanel email={user.email} sb={sbRef.current} />}
        {/* Joueur du quiz sans e-mail : un vote demande une adresse, ajoutée ici au même joueur, puis confirmée. */}
        {needConfirm && user && (!user.email || isTechEmail(user.email)) && (
          <div className="mb-4 rounded-xl border border-borderStrong bg-panel p-4 sm:p-5">
            <p className="mb-3 text-[14.5px] text-textSecondary">Playing the quiz needs no email, but a vote does: one reader, one vote. Your choice is kept in the meantime.</p>
            <KeepScore lang="en" sb={sbRef.current} open plain />
          </div>
        )}
        {!ready ? null : user ? (
          profile === undefined ? null : profile ? (
            <AccountBar
              username={profile.username}
              email={isTechEmail(user.email) ? '' : user.email ?? ''}
              onSignOut={async () => {
                await sbRef.current?.auth.signOut();
                setNotice('You are signed out.');
              }}
              onDelete={async () => {
                const sb = sbRef.current;
                if (!sb) return 'Not connected.';
                const { error } = await sb.rpc('delete_my_reader_account');
                if (error) return error.message;
                await sb.auth.signOut({ scope: 'local' });
                setNotice('Your account is deleted. Your past votes stay in the totals, detached from you.');
                return '';
              }}
            />
          ) : (
            <ProfileForm
              countries={countries}
              defaults={{ nationality_id: user.user_metadata?.nationality_id || undefined, residence_id: user.user_metadata?.residence_id || undefined, age_band: user.user_metadata?.age_band || undefined }}
              initialError={profileError}
              onSave={async (values) => {
                const sb = sbRef.current;
                if (!sb) return 'Not connected.';
                const { error } = await sb.from('reader_profiles').insert({ id: user.id, ...values });
                if (error) return error.code === '23505' ? 'That username is already taken. Choose another one.' : error.code === 'P0002' ? READER_UI.en.eReserved : 'Your profile could not be saved. Try again.';
                setProfile({ username: values.username });
                return '';
              }}
              onSignOut={() => sbRef.current?.auth.signOut()}
            />
          )
        ) : signIn || pending ? (
          <SignInPanel countries={countries} pendingLabel={pendingLabel} sb={sbRef.current} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-panel px-4 py-3 sm:px-5">
            <p className="text-[14.5px] text-textSecondary">Pick an answer below, or sign in to see your results. A free reader account takes one email.</p>
            <button type="button" onClick={openSignIn} className={secondary}>Sign in</button>
          </div>
        )}
      </div>

      <section aria-labelledby="polls-open" className="mt-8">
        <h2 id="polls-open" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">Open now</h2>
        {open.length === 0 ? (
          <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6">
            No poll is open right now. New questions are announced on{' '}
            <a href={X_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">X</a>.
          </p>
        ) : (
          <div className="mt-4 space-y-5">{open.map((p) => card(p, true))}</div>
        )}
      </section>

      {closed.length > 0 && (
        <section aria-labelledby="polls-past" className="mt-12">
          <h2 id="polls-past" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">Past results</h2>
          <div className="mt-4 space-y-5">{closed.map((p) => card(p, false))}</div>
        </section>
      )}
    </div>
  );
}

function PollCard({
  poll, links, isOpen, now, signedIn, hasProfile, vote, result, picked, busy, error, onPick, onConfirm, onSignIn, onShowResult, sb,
}: {
  poll: Poll; links: PollLinks; isOpen: boolean; now: number; signedIn: boolean; hasProfile: boolean; vote?: MyVote; result?: Result; picked?: string;
  busy: boolean; error: string; onPick: (id: string) => void; onConfirm: (id: string) => void; onSignIn: () => void; onShowResult: () => void; sb: SupabaseClient | null;
}) {
  const article = poll.article_id ? links.articles[poll.article_id] : null;
  const indicator = poll.indicator_id ? links.indicators[poll.indicator_id] : null;
  const canVote = isOpen && !vote;
  const kind = poll.poll_type === 'guess' ? 'Guess the stat' : 'Debate';

  return (
    <article id={poll.slug} className="scroll-mt-24 rounded-xl border border-border bg-panel p-4 sm:p-6">
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px] text-textMuted">
        <span className="font-semibold uppercase tracking-[0.12em] text-accent">{kind}</span>
        <span>
          {isOpen ? timeLeft(endsAt(poll), now) : `Closed ${fmtDate(endsAt(poll))}`} · {votesLabel(poll.votes)}
        </span>
      </div>
      <h3 className="mt-2 font-serif text-[22px] font-semibold leading-snug sm:text-[24px]">{poll.question}</h3>

      {canVote && (
        <>
          <div role="radiogroup" aria-label={poll.question} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {poll.options.map((o) => {
              const on = picked === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={busy}
                  onClick={() => onPick(o.id)}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-[16px] ${on ? 'border-accent bg-[#EEF2FD] font-semibold' : 'border-borderStrong bg-panel hover:border-text'}`}
                >
                  {o.label}
                  <span aria-hidden="true" className={`h-4 w-4 shrink-0 rounded-full border-2 ${on ? 'border-accent bg-accent' : 'border-borderStrong'}`} />
                </button>
              );
            })}
          </div>
          {picked && !signedIn && (
            <p className="mt-3 text-[14.5px] text-textSecondary">
              Your vote is on hold.{' '}
              <button type="button" onClick={onSignIn} className="font-semibold text-accent underline underline-offset-4">Create a free account or sign in</button>{' '}
              to confirm it and see the answer.
            </p>
          )}
          {picked && signedIn && !hasProfile && (
            <p className="mt-3 text-[14.5px] text-textSecondary">
              <button type="button" onClick={onSignIn} className="font-semibold text-accent underline underline-offset-4">Complete your reader profile</button> to confirm this vote.
            </p>
          )}
          {picked && signedIn && hasProfile && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" disabled={busy} onClick={() => onConfirm(picked)} className={primary}>{busy ? 'Recording…' : 'Confirm my vote'}</button>
              <span className="text-[13.5px] text-textMuted">A vote is final: it can&rsquo;t be changed afterwards.</span>
            </div>
          )}
        </>
      )}

      {!canVote && !result && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {signedIn ? (
            <button type="button" onClick={onShowResult} className={secondary}>Show the result</button>
          ) : (
            <>
              <span className="inline-flex h-8 items-center rounded-full bg-panel2 px-3 text-[13px] font-medium text-textSecondary">Members only</span>
              <button type="button" onClick={onSignIn} className={secondary}>Sign in to see the result</button>
            </>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}

      {result && (
        <div className="mt-4">
          <ResultBars poll={poll} result={result} vote={vote} />
          {poll.poll_type === 'guess' && result.values.length > 0 && indicator && (
            <div className="mt-4 rounded-lg bg-panel2 px-4 py-3">
              <div className="text-[13px] font-semibold uppercase tracking-[0.1em] text-textSecondary">What the data says</div>
              <ul className="mt-1.5 text-[15px]">
                {result.values.map((v) => (
                  <li key={v.name} className="flex justify-between gap-4 border-b border-border/70 py-1.5 last:border-0">
                    <span>{v.name}{v.is_projection && <span className="text-textMuted"> (projection)</span>}</span>
                    <span className="font-mono">{formatValue(v.value, indicator.unit)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[13px] text-textMuted">
                {indicator.name}, {poll.data_year} · {unitLabel(indicator.unit)}{indicator.source ? ` · Source: ${indicator.source}` : ''}
              </p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2.5">
            {indicator && <Link href={`/rankings/${indicator.slug}`} className={secondary}>Full ranking: {indicator.name}</Link>}
            {article && <Link href={`/gazette/${article.slug}`} className={secondary}>Read in The Gazette: {article.title}</Link>}
          </div>
          <BreakdownBlock poll={poll} sb={sb} />
          {vote && (
            <p className="mt-4 break-all text-[12.5px] text-textMuted">
              Your vote was recorded on {fmtDateTime(vote.voted_at)}. Receipt: <span className="font-mono">{vote.receipt_hash}</span>
            </p>
          )}
        </div>
      )}

      {!isOpen && <ProofBlock poll={poll} sb={sb} />}
      <p className="mt-4 text-[12.5px] text-textMuted">
        Not a representative survey. <a href="#how" className="underline underline-offset-2 hover:text-accent">How polls work</a>
      </p>
    </article>
  );
}

function ResultBars({ poll, result, vote }: { poll: Poll; result: Result; vote?: MyVote }) {
  const correct = result.rows.find((r) => r.is_correct);
  const mine = vote ? result.rows.find((r) => r.option_id === vote.option_id) : undefined;
  return (
    <div>
      {poll.poll_type === 'guess' && correct && (
        <p className="mb-3 text-[16px]">
          The answer: <strong className="font-semibold">{correct.label}</strong>
          {mine && <span className={mine.is_correct ? 'text-green' : 'text-textSecondary'}> · {mine.is_correct ? 'You got it right.' : `You picked ${mine.label}.`}</span>}
        </p>
      )}
      {poll.poll_type === 'debate' && mine && <p className="mb-3 text-[15px] text-textSecondary">You picked {mine.label}.</p>}
      <ul className="space-y-3">
        {result.rows.map((r) => (
          <li key={r.option_id}>
            <div className="flex justify-between gap-4 text-[14.5px]">
              <span className={r.is_correct ? 'font-semibold' : ''}>{r.label}{r.is_correct && <span className="text-green"> ✓</span>}</span>
              <span className="font-mono text-textSecondary">{r.pct === null ? '–' : `${r.pct.toFixed(1)}%`} · {r.votes.toLocaleString('en-US')}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-panel2">
              <div className={`h-full rounded-full ${r.is_correct ? 'bg-green' : 'bg-accent'}`} style={{ width: `${r.pct ?? 0}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BreakdownBlock({ poll, sb }: { poll: Poll; sb: SupabaseClient | null }) {
  const [data, setData] = useState<Breakdown | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    if (!sb) return;
    setBusy(true);
    const { data, error } = await sb.rpc('get_poll_breakdown', { p_poll_id: poll.id, p_dimension: 'nationality' });
    setBusy(false);
    if (error) return setError(error.message);
    setData(((data as any[]) ?? []).map((r) => ({ ...r, group_votes: Number(r.group_votes), votes: Number(r.votes), pct: Number(r.pct) })));
  };
  if (!data) {
    return (
      <div className="mt-3">
        <button type="button" onClick={load} disabled={busy} className={secondary}>{busy ? 'Loading…' : 'Results by nationality'}</button>
        {error && <p role="alert" className="mt-2 text-[14px] text-red">{error}</p>}
      </div>
    );
  }
  const groups = Array.from(new Set(data.map((d) => d.country)));
  if (groups.length === 0) return <p className="mt-3 text-[14px] text-textMuted">Results by nationality appear once 50 readers of the same nationality have voted.</p>;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[420px] text-[14px]">
        <thead>
          <tr className="border-b border-border text-left text-[12px] uppercase tracking-[0.08em] text-textMuted">
            <th className="py-2 pr-3 font-medium">Nationality</th>
            {poll.options.map((o) => <th key={o.id} className="px-2 py-2 text-right font-medium">{o.label}</th>)}
            <th className="py-2 pl-2 text-right font-medium">Voters</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const rows = data.filter((d) => d.country === g);
            return (
              <tr key={g} className="border-b border-border/60">
                <td className="py-2 pr-3">{g}</td>
                {poll.options.map((o) => <td key={o.id} className="px-2 py-2 text-right font-mono">{(rows.find((r) => r.option_id === o.id)?.pct ?? 0).toFixed(1)}%</td>)}
                <td className="py-2 pl-2 text-right font-mono text-textSecondary">{rows[0]?.group_votes.toLocaleString('en-US')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Preuve publique d'une question close : nombre de votes et empreinte finale de la chaîne.
function ProofBlock({ poll, sb }: { poll: Poll; sb: SupabaseClient | null }) {
  const [proof, setProof] = useState<Proof | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'none'>('idle');
  const load = async () => {
    if (!sb) return;
    setState('busy');
    const { data } = await sb.rpc('get_poll_final_hash', { p_poll_id: poll.id });
    const row = Array.isArray(data) ? data[0] : data;
    if (row) setProof({ closed_at: row.closed_at, votes: Number(row.votes), final_hash: row.final_hash });
    setState(row ? 'idle' : 'none');
  };
  if (proof) {
    return (
      <p className="mt-4 break-all rounded-lg bg-panel2 px-3 py-2.5 text-[12.5px] text-textSecondary">
        Closed {fmtDateTime(proof.closed_at)} with {votesLabel(proof.votes)}. Final fingerprint of the vote chain: <span className="font-mono">{proof.final_hash}</span>
      </p>
    );
  }
  return (
    <div className="mt-4">
      <button type="button" onClick={load} disabled={state === 'busy'} className="text-[13.5px] text-textSecondary underline underline-offset-4 hover:text-accent">
        {state === 'busy' ? 'Loading…' : 'Audit proof'}
      </button>
      {state === 'none' && <span className="ml-2 text-[13.5px] text-textMuted">Not available yet.</span>}
    </div>
  );
}

function AccountBar({ username, email, onSignOut, onDelete }: { username: string; email: string; onSignOut: () => void; onDelete: () => Promise<string> }) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-panel px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-[14.5px] text-textSecondary">
          Signed in as <strong className="font-semibold text-text">{username}</strong> {email && <span className="break-all text-textMuted">({email})</span>}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onSignOut} className={secondary}>Sign out</button>
          {!confirm && <button type="button" onClick={() => setConfirm(true)} className={secondary}>Delete my account</button>}
        </div>
      </div>
      {confirm && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-[14.5px] text-text">Delete your account and profile? Your past votes stay in the totals, detached from you. This can&rsquo;t be undone.</p>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const e = await onDelete();
                setBusy(false);
                if (e) setError(e);
              }}
              className="inline-flex h-11 items-center rounded-lg bg-red px-5 text-[14.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {busy ? 'Deleting…' : 'Delete my account'}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className={secondary}>Keep my account</button>
          </div>
          {error && <p role="alert" className="mt-2 text-[14px] text-red">{error}</p>}
        </div>
      )}
    </div>
  );
}

type ProfileValues = { username: string; nationality_id: string; residence_id: string | null; age_band: string | null };

type ProfileDefaults = { nationality_id?: string; residence_id?: string; age_band?: string };

function ProfileFields({ countries: all, idPrefix, defaults = {}, lang = 'en' }: { countries: Country[]; idPrefix: string; defaults?: ProfileDefaults; lang?: QuizLang }) {
  const r = READER_UI[lang];
  const countries = localCountries(all, lang);
  // Le pseudo se corrige tout seul pendant la saisie (retour de Clem, 22 déc. 2026 : une erreur après coup « fait galérer ») :
  // accents retirés, espaces changés en tiret bas, tout autre signe enlevé. Une ligne explique alors la règle.
  const [fixed, setFixed] = useState('');
  const tidy = (el: HTMLInputElement) => {
    const clean = cleanUsername(el.value);
    if (clean !== el.value) { setFixed(/.@/.test(el.value) ? r.eEmailName : r.eUsername); el.value = clean; }
  };
  return (
    <>
      <label className={lab}>
        {r.username}
        <input name="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.\-]{3,30}" autoComplete="nickname" placeholder="datafan42" className={`mt-1 ${field}`} id={`${idPrefix}-username`}
          aria-describedby={fixed ? `${idPrefix}-username-note` : undefined}
          onInput={(e) => { if (!(e.nativeEvent as InputEvent).isComposing) tidy(e.currentTarget); }}
          onCompositionEnd={(e) => tidy(e.currentTarget)}
          onBlur={(e) => tidy(e.currentTarget)} />
        {fixed && <span id={`${idPrefix}-username-note`} role="status" className="mt-1 block text-[13px] font-normal text-textSecondary">{fixed}</span>}
      </label>
      <label className={lab}>
        {r.nationality}
        <select name="nationality_id" required defaultValue={defaults.nationality_id ?? ''} className={`mt-1 ${field}`}>
          <option value="" disabled>{r.chooseNationality}</option>
          {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className={lab}>
        {r.residence}
        <select name="residence_id" defaultValue={defaults.residence_id ?? ''} className={`mt-1 ${field}`}>
          <option value="">{r.preferNot}</option>
          {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className={lab}>
        {r.age}
        <select name="age_band" defaultValue={defaults.age_band ?? ''} className={`mt-1 ${field}`}>
          <option value="">{r.preferNot}</option>
          {AGE_BANDS.map(([v, l], i) => <option key={v} value={v}>{r.ages[i] ?? l}</option>)}
        </select>
      </label>
    </>
  );
}

function ConsentBox({ lang = 'en' }: { lang?: QuizLang }) {
  return (
    <label className="mt-4 flex items-start gap-2.5 text-[14px] text-textSecondary">
      <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0" />
      <span>{READER_UI[lang].consent}</span>
    </label>
  );
}

function profileValues(form: FormData, r: ReaderUi = READER_UI.en): ProfileValues | string {
  const username = String(form.get('username') ?? '').trim();
  if (!USERNAME_RE.test(username)) return r.eUsername;
  if (USERNAME_IS_EMAIL(username)) return r.eEmailName;
  if (USERNAME_RESERVED(username)) return r.eReserved;
  const pickId = (k: string) => String(form.get(k) ?? '') || null;
  const nationality_id = pickId('nationality_id');
  if (!nationality_id) return r.eNationality;
  if (!form.get('consent')) return r.eConsent;
  return { username, nationality_id, residence_id: pickId('residence_id'), age_band: pickId('age_band') };
}

export function ProfileForm({ countries, defaults, initialError, onSave, onSignOut, lead, lang = 'en' }: { countries: Country[]; defaults: ProfileDefaults; initialError: string; onSave: (v: ProfileValues) => Promise<string>; onSignOut: () => void; lead?: string; lang?: QuizLang }) {
  const r = READER_UI[lang];
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  useEffect(() => setError(initialError), [initialError]);
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const values = profileValues(new FormData(e.currentTarget), r);
        if (typeof values === 'string') return setError(values);
        setBusy(true);
        const err = await onSave(values);
        setBusy(false);
        setError(err);
      }}
      className="rounded-xl border border-border bg-panel p-4 sm:p-6"
    >
      <h2 className="font-serif text-[22px] font-semibold">{r.profileTitle}</h2>
      <p className="mt-1 text-[14.5px] text-textSecondary">{lead ?? r.profileLead}</p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"><ProfileFields countries={countries} idPrefix="profile" defaults={defaults} lang={lang} /></div>
      <ConsentBox lang={lang} />
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button disabled={busy} className={primary}>{busy ? r.saving : r.save}</button>
        <button type="button" onClick={onSignOut} className={secondary}>{r.signOut}</button>
      </div>
    </form>
  );
}

// Un vote demande une adresse prouvée : le lecteur inscrit par mot de passe reçoit un lien, une seule fois.
function ConfirmEmailPanel({ email, sb }: { email: string; sb: SupabaseClient | null }) {
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [robot, setRobot] = useState('');
  const robotRef = useRef<RobotCheckHandle>(null);
  return (
    <div role="status" className="mb-4 rounded-xl border border-borderStrong bg-panel p-4 sm:p-5">
      <h2 className="font-serif text-[20px] font-semibold">Confirm your email to vote</h2>
      {state === 'sent' ? (
        <p className="mt-1.5 text-[14.5px] text-textSecondary">We sent a link to <strong className="font-semibold text-text">{email}</strong>. Open it on this device and your vote will be confirmed.</p>
      ) : (
        <>
          <p className="mt-1.5 text-[14.5px] text-textSecondary">Playing the quiz needs no confirmation, but a vote does: one reader, one vote. We email a link to <strong className="font-semibold text-text">{email}</strong>, once. Your choice is kept in the meantime.</p>
          {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}
          <RobotCheck ref={robotRef} onToken={setRobot} />
          <button
            type="button"
            disabled={state === 'busy'}
            className={`mt-3 ${primary}`}
            onClick={async () => {
              if (!sb) return;
              if (ROBOT_CHECK_ON && !robot) return setError(READER_UI.en.eCheck);
              setState('busy');
              setError('');
              const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/polls`, shouldCreateUser: false, captchaToken: ROBOT_CHECK_ON ? robot : undefined } });
              robotRef.current?.reset();
              if (error) {
                setState('idle');
                if (/captcha/i.test(error.message)) return setError(READER_UI.en.eCheck);
                return setError(error.status === 429 || /rate limit|security purposes/i.test(error.message) ? 'Too many emails were requested. Wait a few minutes, then try again.' : 'The email could not be sent. Try again in a moment.');
              }
              setState('sent');
            }}
          >
            {state === 'busy' ? 'Sending…' : 'Email me the link'}
          </button>
        </>
      )}
    </div>
  );
}

// Google refuse la connexion dans le navigateur interne de ces applications (erreur « disallowed_useragent ») : on n'y montre pas son bouton,
// le formulaire e-mail + mot de passe reste seul. C'est le navigateur de quiconque clique sur une publicité Facebook ou Instagram.
const NO_GOOGLE = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|LinkedInApp|BytedanceWebview|musical_ly|TikTok/i;

type AuthSettings = { google: boolean; apple: boolean; password: boolean; anonymous: boolean; loaded: boolean };

// Ce que le projet Supabase accepte aujourd'hui (réglage public) : les boutons Google et Apple et l'inscription par mot de passe
// n'apparaissent que s'ils sont activés dans Supabase › Authentication. Aucun bouton mort, aucune variable à tenir à la main.
export function useAuthSettings(): AuthSettings {
  const [settings, setSettings] = useState<AuthSettings>({ google: false, apple: false, password: false, anonymous: false, loaded: false });
  useEffect(() => {
    let off = false;
    fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! } })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (off) return;
        if (!j) return setSettings((x) => ({ ...x, loaded: true }));
        setSettings({ loaded: true, anonymous: !!j.external?.anonymous_users, google: !!j.external?.google && !NO_GOOGLE.test(navigator.userAgent), apple: !!j.external?.apple, password: !!j.mailer_autoconfirm && j.external?.email !== false });
      })
      .catch(() => { if (!off) setSettings((x) => ({ ...x, loaded: true })); });
    return () => {
      off = true;
    };
  }, []);
  return settings;
}

const textLink = 'inline-flex h-11 items-center text-[14px] font-medium text-accent hover:underline';

// Champ mot de passe avec son œil (afficher / masquer).
function PasswordField({ r, label, fresh }: { r: ReaderUi; label: string; fresh: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <label className={lab}>
      {label}
      <span className="relative mt-1 block">
        <input name="password" type={show ? 'text' : 'password'} required minLength={8} autoComplete={fresh ? 'new-password' : 'current-password'} className={`${field} pr-11`} />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? r.hidePassword : r.showPassword}
          aria-pressed={show}
          title={show ? r.hidePassword : r.showPassword}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-textSecondary hover:text-text"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </span>
    </label>
  );
}

// Mot de passe oublié (maquette validée le 22 déc. 2026) : un code reçu par e-mail, tapé ici avec le nouveau mot de passe.
// Un code plutôt qu'un lien, pour que le joueur ne quitte pas la page (navigateur interne de Facebook, Instagram).
// Le code est vérifié par un client à part : la session du joueur ne s'ouvre qu'une fois le mot de passe enregistré.
function ForgotPassword({ sb, lang, email: initial, onBack }: { sb: SupabaseClient | null; lang: QuizLang; email: string; onBack: () => void }) {
  const r = READER_UI[lang];
  const t = RESET_UI[lang];
  const [email, setEmail] = useState(initial);
  const [step, setStep] = useState<'ask' | 'code'>('ask');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [robot, setRobot] = useState('');
  const [robotDown, setRobotDown] = useState(false);
  const robotRef = useRef<RobotCheckHandle>(null);
  const recovery = useRef<{ client: SupabaseClient; done: boolean } | null>(null);

  const ask = async () => {
    const to = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return setError(r.eEmail);
    if (ROBOT_CHECK_ON && !robot) return setError(robotDown ? r.eCheckLoad : r.eCheck);
    setBusy(true);
    setError('');
    const { error } = await sb!.auth.resetPasswordForEmail(to, { captchaToken: ROBOT_CHECK_ON ? robot : undefined });
    setBusy(false);
    robotRef.current?.reset();
    if (!error) {
      recovery.current = null;
      setEmail(to);
      return setStep('code');
    }
    if (/captcha/i.test(error.message)) return setError(r.eCheck);
    if (error.status === 429 || /rate limit|security purposes/i.test(error.message)) return setError(r.eTooManyEmails);
    setError(t.eSend);
  };

  const save = async (form: FormData) => {
    const token = String(form.get('code') ?? '').normalize('NFKC').replace(/\D/g, '');
    const password = String(form.get('password') ?? '');
    if (token.length < 6) return setError(t.eCode);
    if (password.length < 8) return setError(r.ePwNew);
    setBusy(true);
    setError('');
    const fail = (m: string) => { setBusy(false); setError(m); };
    if (!recovery.current) recovery.current = { client: recoveryClient(), done: false };
    const rec = recovery.current;
    // Le code ne sert qu'une fois : si seul le mot de passe est refusé, l'essai suivant ne le revérifie pas.
    if (!rec.done) {
      const { error } = await rec.client.auth.verifyOtp({ email, token, type: 'recovery' });
      if (error) return fail(error.status === 429 ? r.eTooMany : error.status && error.status >= 400 && error.status < 500 ? t.eBadCode : r.eSignIn);
      rec.done = true;
    }
    const { error } = await rec.client.auth.updateUser({ password });
    // Même mot de passe qu'avant : il est bon, on laisse entrer le joueur.
    if (error && !/different from the old/i.test(error.message)) return fail(/password/i.test(error.message) ? r.ePwRejected : r.eSignIn);
    const { data } = await rec.client.auth.getSession();
    if (!data.session) return fail(r.eSignIn);
    const { error: opened } = await sb!.auth.setSession({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
    if (opened) fail(r.eSignIn);
  };

  return (
    <form
      key={step}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!sb || busy) return;
        if (step === 'ask') void ask();
        else void save(new FormData(e.currentTarget));
      }}
      className="rounded-xl border border-border bg-panel p-4 sm:p-6"
    >
      <h2 className="font-serif text-[22px] font-semibold">{step === 'ask' ? t.title : t.title2}</h2>
      <p role={step === 'code' ? 'status' : undefined} className="mt-1 break-words text-[14.5px] text-textSecondary">
        {step === 'ask' ? t.lead : <Rich text={t.sent} token="{email}" value={email} />}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {step === 'ask' ? (
          <label className={lab}>
            {r.email}
            <input name="email" type="email" required autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={`mt-1 ${field}`} />
          </label>
        ) : (
          <>
            <label className={lab}>
              {t.code}
              <input name="code" type="text" required inputMode="numeric" autoComplete="one-time-code" maxLength={14} className={`mt-1 ${field} text-center text-[20px] tracking-[0.2em]`} />
            </label>
            <PasswordField r={r} label={`${t.newPassword}${r.passwordHint}`} fresh />
          </>
        )}
      </div>
      {step === 'ask' && <RobotCheck ref={robotRef} lang={lang} onToken={(tk) => { setRobot(tk); if (tk) setRobotDown(false); }} onFail={() => setRobotDown(true)} />}
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button disabled={busy} className={primary} data-testid="forgot-submit">{busy ? (step === 'ask' ? r.sending : r.moment) : step === 'ask' ? t.send : t.save}</button>
        {step === 'code' && <button type="button" onClick={() => { setError(''); setStep('ask'); }} className={textLink}>{t.again}</button>}
        <button type="button" onClick={onBack} className={textLink}>{t.back}</button>
      </div>
    </form>
  );
}

// Le code à 6 chiffres de l'e-mail de connexion, tapé sur place : le joueur reste dans le navigateur où il joue (celui de Facebook
// ouvre les liens ailleurs). Le modèle d'e-mail « Magic Link » de Supabase doit contenir {{ .Token }} (data/emails/magic-link.html).
function CodeEntry({ sb, lang, email }: { sb: SupabaseClient | null; lang: QuizLang; email: string }) {
  const r = READER_UI[lang], t = RESET_UI[lang], k = QUIZ_KEEP_UI[lang];
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form noValidate className="mt-4 border-t border-border pt-4" data-testid="code-entry" onSubmit={async (e) => {
      e.preventDefault();
      if (!sb || busy) return;
      const token = String(new FormData(e.currentTarget).get('code') ?? '').normalize('NFKC').replace(/\D/g, '');
      if (token.length < 6) return setError(t.eCode);
      setBusy(true); setError('');
      const { error: err } = await sb.auth.verifyOtp({ email, token, type: 'email' });
      setBusy(false);
      if (err) setError(err.status === 429 ? r.eTooMany : err.status && err.status >= 400 && err.status < 500 ? t.eBadCode : r.eSignIn);
    }}>
      <p className="text-[14.5px] text-textSecondary">{k.typeCode}</p>
      <label className={`mt-3 ${lab}`}>{t.code}
        <input name="code" type="text" required inputMode="numeric" autoComplete="one-time-code" maxLength={14} className={`mt-1 ${field} text-center text-[20px] tracking-[0.2em]`} data-testid="code-input" />
      </label>
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}
      <button disabled={busy} className={`mt-3 ${primary}`} data-testid="code-submit">{busy ? r.moment : k.confirm}</button>
    </form>
  );
}

// redirectPath : page où le lecteur revient après le lien reçu par e-mail, Google ou Apple (/polls par défaut, /quiz pour le jeu).
// allowPassword : le jeu accepte e-mail + mot de passe, sans e-mail de vérification (décision de Clem) ; les Polls non.
export function SignInPanel({ countries, pendingLabel, sb, redirectPath = '/polls', allowPassword = false, lang = 'en', nationality, returning = false }: { nationality?: string; returning?: boolean; countries: Country[]; pendingLabel?: string; sb: SupabaseClient | null; redirectPath?: string; allowPassword?: boolean; lang?: QuizLang }) {
  const r = READER_UI[lang];
  const [mode, setMode] = useState<'new' | 'returning'>(returning ? 'returning' : 'new');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');
  // Un joueur qui revient reçoit d'abord un code par e-mail (les scores gardés depuis le 1er janv. 2027 n'ont pas de mot de passe).
  const [useLink, setUseLink] = useState(returning);
  // Mot de passe oublié : adresse déjà saisie, reprise dans l'écran suivant (null = écran fermé).
  const [forgot, setForgot] = useState<string | null>(null);
  const settings = useAuthSettings();
  // Test anti-robot : un jeton par essai, redemandé après chaque envoi (il ne sert qu'une fois).
  const [robot, setRobot] = useState('');
  const [robotDown, setRobotDown] = useState(false);
  const robotRef = useRef<RobotCheckHandle>(null);
  const canPassword = allowPassword && settings.password;
  const withPassword = canPassword && !useLink;

  const oauth = async (provider: 'google' | 'apple') => {
    if (!sb) return;
    setError('');
    const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}${redirectPath}` } });
    if (error) setError(r.eOauth);
  };

  if (forgot !== null) return <ForgotPassword sb={sb} lang={lang} email={forgot} onBack={() => setForgot(null)} />;

  if (sentTo) {
    return (
      <div role="status" className="rounded-xl border border-border bg-panel p-4 sm:p-6">
        <h2 className="font-serif text-[22px] font-semibold">{r.inboxTitle}</h2>
        <p className="mt-1.5 text-[15px] text-textSecondary">
          <Rich text={pendingLabel ? r.inboxVote : r.inbox} token="{email}" value={sentTo} />
        </p>
        {allowPassword && <CodeEntry sb={sb} lang={lang} email={sentTo} />}
        <button type="button" onClick={() => setSentTo('')} className={`mt-4 ${secondary}`}>{r.anotherEmail}</button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (!sb) return;
        const form = new FormData(e.currentTarget);
        const email = String(form.get('email') ?? '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError(r.eEmail);
        const password = String(form.get('password') ?? '');
        if (withPassword && password.length < 8) return setError(mode === 'new' ? r.ePwNew : r.ePwEnter);
        let data: Record<string, unknown> | undefined;
        if (mode === 'new') {
          const values = profileValues(form, r);
          if (typeof values === 'string') return setError(values);
          data = { ...values, consent: true };
        }
        if (ROBOT_CHECK_ON && !robot) return setError(robotDown ? r.eCheckLoad : r.eCheck);
        const captchaToken = ROBOT_CHECK_ON ? robot : undefined;
        setBusy(true);
        setError('');
        if (withPassword) {
          const res = mode === 'new'
            ? await sb.auth.signUp({ email, password, options: { data, emailRedirectTo: `${window.location.origin}${redirectPath}`, captchaToken } })
            : await sb.auth.signInWithPassword({ email, password, options: { captchaToken } });
          setBusy(false);
          robotRef.current?.reset();
          if (!res.error) {
            // Compte créé sans session : Supabase attend encore une confirmation par e-mail.
            if (!res.data.session) setSentTo(email);
            return;
          }
          const msg = res.error.message;
          if (/captcha/i.test(msg)) return setError(r.eCheck);
          if (/already registered/i.test(msg)) return setError(r.eExists);
          if (/invalid login credentials/i.test(msg)) return setError(r.eWrong);
          if (res.error.status === 429 || /rate limit|security purposes/i.test(msg)) return setError(r.eTooMany);
          if (/password/i.test(msg)) return setError(r.ePwRejected);
          return setError(mode === 'new' ? r.eCreate : r.eSignIn);
        }
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}${redirectPath}`, shouldCreateUser: mode === 'new', data, captchaToken } });
        setBusy(false);
        robotRef.current?.reset();
        if (!error) return setSentTo(email);
        if (/captcha/i.test(error.message)) return setError(r.eCheck);
        if (mode === 'returning' && /signups? not allowed/i.test(error.message)) return setError(r.eNoAccount);
        if (error.status === 429 || /rate limit|security purposes/i.test(error.message)) return setError(r.eTooManyEmails);
        setError(r.eSend);
      }}
      className="rounded-xl border border-border bg-panel p-4 sm:p-6"
    >
      <h2 className="font-serif text-[22px] font-semibold">{mode === 'new' ? r.titleNew : r.titleReturning}</h2>
      <p className="mt-1 text-[14.5px] text-textSecondary">
        {pendingLabel ? <Rich text={r.pending} token="{label}" value={pendingLabel} /> : null}
        {withPassword ? r.leadPassword : r.leadLink}
      </p>

      {(settings.google || settings.apple) && (
        <>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {settings.google && <button type="button" onClick={() => oauth('google')} className={`${secondary} h-12 px-5 text-[15px] font-semibold`}>{r.google}</button>}
            {settings.apple && <button type="button" onClick={() => oauth('apple')} className="inline-flex h-12 items-center justify-center rounded-lg bg-text px-5 text-[15px] font-semibold text-white hover:opacity-90">{r.apple}</button>}
          </div>
          <p className="mt-4 flex items-center gap-3 text-[13px] uppercase tracking-wide text-textMuted">
            <span className="h-px flex-1 bg-border" />{r.orEmail}<span className="h-px flex-1 bg-border" />
          </p>
        </>
      )}

      <div role="tablist" aria-label="Account" className="mt-4 inline-flex rounded-lg border border-borderStrong p-0.5">
        {(['new', 'returning'] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setError(''); }} className={`h-10 rounded-md px-4 text-[14px] ${mode === m ? 'bg-text font-semibold text-white' : 'text-textSecondary hover:text-text'}`}>
            {m === 'new' ? r.tabNew : r.tabReturning}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={lab}>
          {r.email}
          <input name="email" type="email" required autoComplete="email" placeholder="name@example.com" className={`mt-1 ${field}`} />
        </label>
        {withPassword && (
          <PasswordField r={r} label={`${r.password}${mode === 'new' ? r.passwordHint : ''}`} fresh={mode === 'new'} />
        )}
        {mode === 'new' && <ProfileFields countries={countries} idPrefix="signup" defaults={nationality ? { nationality_id: nationality } : undefined} lang={lang} />}
      </div>
      {mode === 'new' && <ConsentBox lang={lang} />}
      <RobotCheck ref={robotRef} lang={lang} onToken={(tk) => { setRobot(tk); if (tk) setRobotDown(false); }} onFail={() => setRobotDown(true)} />
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button disabled={busy} className={primary} data-testid="auth-submit">{busy ? (withPassword ? r.moment : r.sending) : withPassword ? (mode === 'new' ? r.create : r.signIn) : r.emailLink}</button>
        {withPassword && mode === 'returning' && (
          <button type="button" data-testid="forgot-open" onClick={(e) => { setError(''); setForgot(String(new FormData(e.currentTarget.form!).get('email') ?? '').trim()); }} className={textLink}>
            {RESET_UI[lang].link}
          </button>
        )}
        {canPassword && (
          <button type="button" onClick={() => { setUseLink((v) => !v); setError(''); }} className="inline-flex h-11 items-center text-[14px] font-medium text-accent hover:underline">
            {useLink ? r.usePassword : r.useLink}
          </button>
        )}
      </div>
      {withPassword && <p className="mt-3 text-[13px] text-textMuted">{r.voteNote}</p>}
    </form>
  );
}
