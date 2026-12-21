'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { browserClient } from '@/lib/supabase-browser';
import { ProfileForm, SignInPanel } from '@/components/polls/PollsBoard';
import { USERNAME_RE } from '@/lib/polls';
import { formatValue } from '@/lib/format';
import { QUIZ_NAME, QUIZ_QUESTIONS, QUIZ_THEMES, THEME_LABEL, flagEmoji, type QuizGame as Game, type QuizReveal } from '@/lib/quiz';

// Le jeu : cinq questions, quinze secondes chacune. Tout se joue dans le navigateur avec le compte lecteur ;
// la base choisit les questions, garde la bonne réponse et ne l'envoie qu'après la réponse du joueur.

type Country = { id: string; name: string };
type Phase = 'idle' | 'starting' | 'question' | 'sending' | 'reveal' | 'done';

// Durée de l'écran de réponse. La base laisse 4 secondes avant de faire courir le temps de la question suivante.
const REVEAL_MS = 3500;
const primary = 'inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60';
const secondary = 'inline-flex h-11 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';
const card = 'rounded-xl border border-border bg-panel p-4 sm:p-6';
const nf = new Intl.NumberFormat('en-US');

function flagUrl(iso: string) {
  return `https://flagcdn.com/w320/${iso.toLowerCase()}.png`;
}

export default function QuizGame({ countries }: { countries: Country[] }) {
  const sbRef = useRef<SupabaseClient | null>(null);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{ username: string } | null | undefined>(undefined);
  const [profileError, setProfileError] = useState('');
  const [signIn, setSignIn] = useState(false);

  const [theme, setTheme] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [game, setGame] = useState<Game | null>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [reveals, setReveals] = useState<QuizReveal[]>([]);
  const [left, setLeft] = useState(0);
  const [error, setError] = useState('');
  const sending = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = browserClient();
    sbRef.current = sb;
    sb.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Profil du lecteur : créé à la première connexion à partir du formulaire d'inscription (même règle que sur /polls).
  const userId = user?.id ?? null;
  useEffect(() => {
    const sb = sbRef.current;
    if (!sb || !user) {
      setProfile(user ? undefined : null);
      return;
    }
    let off = false;
    (async () => {
      let { data: prof } = await sb.from('reader_profiles').select('username').eq('id', user.id).maybeSingle();
      const meta = (user.user_metadata ?? {}) as Record<string, any>;
      if (!prof && typeof meta.username === 'string' && USERNAME_RE.test(meta.username) && meta.nationality_id) {
        const { data: created, error: err } = await sb
          .from('reader_profiles')
          .insert({ id: user.id, username: meta.username, nationality_id: meta.nationality_id, residence_id: meta.residence_id || null, age_band: meta.age_band || null })
          .select('username')
          .maybeSingle();
        if (created) prof = created;
        else if (err?.code === '23505') setProfileError(`The username ${meta.username} is already taken. Choose another one.`);
      }
      if (off) return;
      setProfile((prof as { username: string }) ?? null);
      setSignIn(false);
    })();
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const start = useCallback(async () => {
    const sb = sbRef.current;
    if (!sb) return;
    setError('');
    setPhase('starting');
    const { data, error: err } = await sb.rpc('quiz_start', { p_theme: theme });
    if (err || !data) {
      setPhase('idle');
      setError(err?.message && !/fetch|network/i.test(err.message) ? err.message : 'The game could not start. Check your connection and try again.');
      return;
    }
    const g = data as Game;
    sending.current = false;
    setGame(g);
    setStep(0);
    setPicked(null);
    setReveals([]);
    setLeft(g.seconds);
    setPhase('question');
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [theme]);

  const answer = useCallback(
    async (choice: number | null) => {
      const sb = sbRef.current;
      if (!sb || !game || sending.current) return;
      sending.current = true;
      setPicked(choice);
      setPhase('sending');
      const { data, error: err } = await sb.rpc('quiz_answer', { p_game: game.game_id, p_choice: choice });
      if (err || !data) {
        // Partie interrompue : la base la soldera au prochain départ (les questions restantes comptent comme fausses).
        setPhase('idle');
        setGame(null);
        setError(err?.message && !/fetch|network/i.test(err.message) ? err.message : 'Your answer could not be sent, so this game was stopped. Check your connection and start again.');
        return;
      }
      setReveals((r) => [...r, data as QuizReveal]);
      setPhase('reveal');
    },
    [game],
  );

  // Compte à rebours de la question en cours ; à zéro, la question part sans réponse.
  useEffect(() => {
    if (phase !== 'question' || !game) return;
    const end = Date.now() + game.seconds * 1000;
    const t = setInterval(() => {
      const rest = Math.max(0, (end - Date.now()) / 1000);
      setLeft(rest);
      if (rest <= 0) {
        clearInterval(t);
        answer(null);
      }
    }, 100);
    return () => clearInterval(t);
  }, [phase, step, game, answer]);

  // Après l'écran de réponse : question suivante, ou résultat.
  useEffect(() => {
    if (phase !== 'reveal' || !game) return;
    const last = reveals[reveals.length - 1];
    const t = setTimeout(() => {
      if (last?.finished) return setPhase('done');
      sending.current = false;
      setPicked(null);
      setLeft(game.seconds);
      setStep((s) => s + 1);
      setPhase('question');
    }, REVEAL_MS);
    return () => clearTimeout(t);
  }, [phase, reveals, game]);

  const playing = phase === 'question' || phase === 'sending' || phase === 'reveal';
  const q = game?.questions[step];
  const reveal = phase === 'reveal' ? reveals[reveals.length - 1] : null;
  const final = phase === 'done' ? reveals[reveals.length - 1] : null;

  return (
    <div ref={topRef} className="max-w-3xl scroll-mt-24">
      {error && <p role="alert" className="mb-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14.5px] text-red">{error}</p>}

      {!ready || (user && profile === undefined) ? (
        <div className={`${card} text-[15px] text-textSecondary`} aria-busy="true">Loading the game…</div>
      ) : !user ? (
        signIn ? (
          <SignInPanel countries={countries} sb={sbRef.current} redirectPath="/quiz" />
        ) : (
          <div className={card}>
            <h2 className="font-serif text-[24px] font-semibold">Play for your country</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">
              Five questions, 15 seconds each. Your answers are added to your country&rsquo;s score. A free reader account takes one email and tells us which country you play for.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => setSignIn(true)} className={primary}>Play</button>
              <a href="#ranking" className={secondary + ' h-12'}>See the ranking</a>
            </div>
          </div>
        )
      ) : !profile ? (
        <ProfileForm
          countries={countries}
          lead="You are signed in. One last step: tell us which country you play for."
          defaults={{ nationality_id: user.user_metadata?.nationality_id || undefined, residence_id: user.user_metadata?.residence_id || undefined, age_band: user.user_metadata?.age_band || undefined }}
          initialError={profileError}
          onSave={async (values) => {
            const sb = sbRef.current;
            if (!sb) return 'Not connected.';
            const { error: err } = await sb.from('reader_profiles').insert({ id: user.id, ...values });
            if (err) return err.code === '23505' ? 'That username is already taken. Choose another one.' : 'Your profile could not be saved. Try again.';
            setProfile({ username: values.username });
            return '';
          }}
          onSignOut={() => sbRef.current?.auth.signOut()}
        />
      ) : playing && game && q ? (
        <div className={card}>
          <div className="flex items-center justify-between gap-3 text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">
            <span>Question {step + 1} of {game.questions.length} · {THEME_LABEL[q.theme] ?? q.theme}</span>
            <span aria-hidden="true" className={`tabular-nums ${phase === 'question' && left <= 5 ? 'text-red' : ''}`}>{phase === 'question' ? `${Math.ceil(left)} s` : ''}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel2" role="progressbar" aria-label="Time left" aria-valuemin={0} aria-valuemax={game.seconds} aria-valuenow={Math.ceil(phase === 'question' ? left : 0)}>
            <div className={`h-full rounded-full ${left <= 5 ? 'bg-red' : 'bg-accent'}`} style={{ width: `${phase === 'question' ? (left / game.seconds) * 100 : 0}%` }} />
          </div>

          <h2 className="mt-5 font-serif text-[24px] font-semibold leading-snug sm:text-[28px]">
            {q.kind === 'flag' ? <>Which one is the flag of {q.prompt}?</> : q.prompt}
          </h2>

          <div className={`mt-5 grid gap-3 ${q.kind === 'flag' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {q.options.map((o, i) => {
              const shown = reveal?.options[i];
              const isRight = reveal ? i === reveal.correct_idx : false;
              const isPicked = picked === i;
              const state = reveal ? (isRight ? 'border-green bg-[#E8F5EE]' : isPicked ? 'border-red bg-[#FBE9E7]' : 'border-border opacity-70') : isPicked ? 'border-accent' : 'border-borderStrong hover:border-text';
              return (
                <button
                  key={i}
                  type="button"
                  disabled={phase !== 'question'}
                  onClick={() => answer(i)}
                  aria-label={q.kind === 'flag' ? `Flag ${i + 1}${shown ? `: ${shown.label}` : ''}` : undefined}
                  className={`flex min-h-[64px] w-full items-center gap-3 rounded-lg border-2 bg-panel px-4 py-3 text-left text-[16px] font-medium text-text disabled:cursor-default ${q.kind === 'flag' ? 'flex-col justify-center' : ''} ${state}`}
                >
                  {q.kind === 'flag' ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={flagUrl(o.iso)} alt="" className="h-[84px] w-auto max-w-full rounded-sm border border-border object-contain sm:h-[104px]" />
                      <span className="min-h-[20px] text-center text-[14px] text-textSecondary">{shown?.label ?? ''}</span>
                    </>
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={flagUrl(o.iso)} alt="" className="h-5 w-7 shrink-0 rounded-sm border border-border object-cover" />
                      <span className="min-w-0 flex-1">{o.label}</span>
                      {shown && shown.value !== undefined && <span className="shrink-0 text-[14.5px] font-semibold tabular-nums text-textSecondary">{formatValue(shown.value, reveal?.unit)}</span>}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div role="status" aria-live="polite" className="mt-4 min-h-[48px] text-[14.5px] text-textSecondary">
            {reveal && (
              <>
                <strong className={`font-semibold ${reveal.is_correct ? 'text-green' : 'text-red'}`}>
                  {reveal.is_correct ? 'Correct.' : reveal.timed_out || picked === null ? 'Time is up.' : 'Not this one.'}
                </strong>{' '}
                {!reveal.is_correct && <>The answer was {reveal.options[reveal.correct_idx]?.label}. </>}
                {reveal.source && <>Source: {reveal.source}{reveal.year ? `, ${reveal.year}` : ''}.</>}
              </>
            )}
          </div>
        </div>
      ) : final && game ? (
        <Result game={game} reveals={reveals} final={final} username={profile.username} onAgain={start} />
      ) : (
        <div className={card}>
          <h2 className="font-serif text-[24px] font-semibold">Ready, {profile.username}?</h2>
          <p className="mt-1.5 text-[15px] text-textSecondary">Five questions, 15 seconds each. Every answer counts for your country.</p>
          <fieldset className="mt-4">
            <legend className="text-[13.5px] text-textSecondary">Theme</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {QUIZ_THEMES.map((t) => (
                <button key={t.label} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)} className={`h-11 rounded-full border px-4 text-[14.5px] ${theme === t.id ? 'border-text bg-text font-semibold text-white' : 'border-borderStrong bg-panel text-text hover:border-text'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={start} disabled={phase === 'starting'} className={primary}>{phase === 'starting' ? 'Starting…' : 'Start a game'}</button>
            <button type="button" onClick={() => sbRef.current?.auth.signOut()} className={secondary + ' h-12'}>Sign out</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Result({ game, reveals, final, username, onAgain }: { game: Game; reveals: QuizReveal[]; final: QuizReveal; username: string; onAgain: () => void }) {
  const score = final.score ?? reveals.filter((r) => r.is_correct).length;
  const c = final.country ?? null;
  const [shareUrl, setShareUrl] = useState('');
  useEffect(() => {
    const text = c
      ? `I scored ${score}/${QUIZ_QUESTIONS} for ${c.name} ${flagEmoji(c.iso)} on ${QUIZ_NAME}, the Statlas quiz. Can your country do better?`
      : `I scored ${score}/${QUIZ_QUESTIONS} on ${QUIZ_NAME}, the Statlas quiz. Can you do better?`;
    setShareUrl(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(`${window.location.origin}/quiz`)}`);
  }, [c, score]);

  return (
    <div className={card}>
      <p className="text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">Your game, {username}</p>
      <p className="mt-1 font-serif text-[44px] font-semibold leading-none sm:text-[56px]">
        {score}<span className="text-textMuted">/{QUIZ_QUESTIONS}</span>
      </p>

      {c && (
        <div className="mt-5 flex items-center gap-3.5 rounded-lg border border-border bg-panel2 px-4 py-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(c.iso)} alt="" className="h-9 w-[54px] shrink-0 rounded-sm border border-border object-cover" />
          <p className="text-[15px] leading-snug text-textSecondary">
            {c.rank ? (
              <>
                <strong className="font-semibold text-text">{c.name} is #{c.rank}</strong> of {c.of} ranked {c.of === 1 ? 'country' : 'countries'}, with {c.pct}% correct over {nf.format(c.games)} games.
              </>
            ) : (
              <>
                <strong className="font-semibold text-text">{c.name}</strong> has {nf.format(c.games)} {c.games === 1 ? 'game' : 'games'} so far. It needs {nf.format(c.games_needed)} more to enter the ranking.
              </>
            )}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={onAgain} className={primary}>Play again</button>
        {shareUrl && <a href={shareUrl} target="_blank" rel="noopener noreferrer" className={secondary + ' h-12'}>Share on X</a>}
        <a href="#ranking" className={secondary + ' h-12'}>See the ranking</a>
      </div>

      <h3 className="mt-7 border-b border-border pb-1.5 text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">The answers</h3>
      <ol className="mt-1 divide-y divide-border">
        {reveals.map((r, i) => {
          const q = game.questions[i];
          const right = r.options[r.correct_idx];
          return (
            <li key={i} className="flex gap-3 py-3 text-[15px]">
              <span aria-hidden="true" className={`mt-0.5 font-semibold ${r.is_correct ? 'text-green' : 'text-red'}`}>{r.is_correct ? '✓' : '✗'}</span>
              <div className="min-w-0">
                <p className="font-medium text-text">
                  <span className="sr-only">{r.is_correct ? 'Correct: ' : 'Wrong: '}</span>
                  {q?.kind === 'flag' ? `The flag of ${q.prompt}` : q?.prompt}
                </p>
                {q?.kind !== 'flag' && right && (
                  <p className="mt-0.5 text-[14px] text-textSecondary">
                    {right.label}
                    {right.value !== undefined ? `: ${formatValue(right.value, r.unit)}` : ''}
                    {r.year ? ` (${r.year})` : ''}
                    {r.source ? `. Source: ${r.source}` : ''}
                    {r.indicator && (
                      <>
                        . <Link href={`/rankings/${r.indicator}`} className="font-semibold text-accent hover:underline">See the full ranking</Link>
                      </>
                    )}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
