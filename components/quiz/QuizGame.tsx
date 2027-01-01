'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { browserClient } from '@/lib/supabase-browser';
import { ProfileForm, SignInPanel, useAuthSettings } from '@/components/polls/PollsBoard';
import { USERNAME_RE } from '@/lib/polls';
import { formatValue } from '@/lib/format';
import { QUIZ_QUESTIONS, QUIZ_THEMES, flagEmoji, type QuizGame as Game, type QuizReveal, type QuizScore } from '@/lib/quiz';
import { useQuizLang } from '@/lib/quiz-lang';
import { READER_UI } from '@/lib/reader-i18n';
import ShareImage, { SHARE_SITE } from '@/components/quiz/ShareImage';
import { setQuizBoard } from '@/lib/quiz-board-store';
import { QUIZ_RACE_UI } from '@/lib/quiz-race-i18n';
import type { ShareCard } from '@/lib/share-card';
import { QUIZ_LANGS, QUIZ_UI, countryName, guessLang, localeOf, optionText, questionText, type QuizLang, withYear } from '@/lib/quiz-i18n';
import { QUIZ_DUEL_UI } from '@/lib/quiz-duel-i18n';
import { AnswerChip, BrandFooter, DuelBoard, DuelOutcome, MyDuels } from '@/components/quiz/QuizDuels';
import { QUIZ_FAIR_UI } from '@/lib/quiz-fair-i18n';
import { MyScore, ScoreCard } from '@/components/quiz/QuizScore';
import { CHALLENGE_KEY, ChallengeInvite, ChallengeReady, RematchAfter, RematchInbox } from '@/components/quiz/QuizRematch';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';
import type { QuizBot, QuizInvite, QuizRace } from '@/lib/quiz';
import { QUIZ_GUEST_UI, fillGuest } from '@/lib/quiz-guest-i18n';
import { trackStep } from '@/lib/quiz-funnel';
import FriendSheet, { friendSheetDue } from '@/components/quiz/FriendSheet';
import RankSheet from '@/components/quiz/RankSheet';
import { QUIZ_STATS_UI } from '@/lib/quiz-stats-i18n';
import { milestone, rankEvent, type Milestone, type RankEvent } from '@/lib/quiz-rank-i18n';
import { QUIZ_LIMIT_UI } from '@/lib/quiz-sheet-i18n';
import { QUIZ_KEEP_UI } from '@/lib/quiz-keep-i18n';
import { CountryFix, FreeStart, KeepScore, LimitCard, OtherPlayer, type FreePlayer } from '@/components/quiz/FreePlay';
import { ReturnArrival, ReturnCard, ReturnWait } from '@/components/quiz/ReturnLink';
import { isTechEmail, returnRegistered } from '@/lib/quiz-return';
import { QUIZ_FREE_UI, fillFree } from '@/lib/quiz-free-i18n';
import Flag from '@/components/ui/Flag';
import { QUIZ_SCORE_UI } from '@/lib/quiz-score-i18n';

// Le jeu : cinq questions, quinze secondes chacune. Tout se joue dans le navigateur avec le compte lecteur ;
// la base choisit les questions, garde la bonne réponse et ne l'envoie qu'après la réponse du joueur.

type Country = { id: string; name: string; iso: string | null };
type Me = { username: string; nationality_id?: string | null };
// Partie d'essai sans compte (migration 095) : les réponses arrivent avec les questions, prises dans une petite réserve à part.
type GuestAnswer = { correct_idx: number; options: QuizReveal['options']; unit: string | null; source: string | null; year: number | null; bot: number };
type GuestGame = { seconds: number; bot: QuizBot; questions: Game['questions']; answers: GuestAnswer[] };
// Gardé dans le navigateur : l'essai a été fait, et le pays choisi à la fin (pour le retrouver après un passage par Google).
const GUEST_KEY = 'statlas-quiz-guest';
const readGuest = (): { nat: string } | null => { try { const v = window.localStorage.getItem(GUEST_KEY); return v ? { nat: String(JSON.parse(v).nat ?? '') } : null; } catch { return null; } };
const saveGuest = (nat: string) => { try { window.localStorage.setItem(GUEST_KEY, JSON.stringify({ nat })); } catch { /* sans stockage : l'essai reste possible */ } };
type Phase = 'idle' | 'starting' | 'question' | 'sending' | 'reveal' | 'done';

// Durée de l'écran de réponse. La base laisse 4 secondes avant de faire courir le temps de la question suivante.
const REVEAL_MS = 3500;
// Même limite que la règle « quiz-play » de app/globals.css.
const PHONE = '(max-width: 639px), (max-height: 500px)';
const primary = 'inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60';
const secondary = 'inline-flex h-11 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';
const card = 'rounded-xl border border-border bg-panel p-4 sm:p-6';

function flagUrl(iso: string) {
  return `https://flagcdn.com/w320/${iso.toLowerCase()}.png`;
}

export default function QuizGame({ countries, race }: { countries: Country[]; race: QuizRace }) {
  const sbRef = useRef<SupabaseClient | null>(null);
  const [ready, setReady] = useState(false);
  // L'écran de départ est affiché tout de suite, déjà dans la page préparée. Seul un joueur connu (session gardée, retour de Google
  // ou lien reçu par e-mail) voit l'attente ; app/quiz/page.tsx lui cache le formulaire avant même le chargement du jeu.
  const [known, setKnown] = useState(false);
  useLayoutEffect(() => { let kept = false; try { kept = !!window.localStorage.getItem('statlas-reader'); } catch { /* sans stockage : visiteur */ } setKnown(kept || document.documentElement.hasAttribute('data-quiz-known')); }, []);
  useEffect(() => { if (ready) document.documentElement.removeAttribute('data-quiz-known'); }, [ready]);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Me | null | undefined>(undefined);
  // Recharge « My duels » après chaque partie terminée.
  const [duelsKey, setDuelsKey] = useState(0);
  // Parties déjà jouées : les trois premières sont des entraînements contre un bot ; ensuite le bot est proposé au choix.
  const [games, setGames] = useState<number | null>(null);
  const [profileError, setProfileError] = useState('');
  const [signIn, setSignIn] = useState(false);
  // Langue du jeu : choisie par le joueur (gardée dans le navigateur), sinon celle du navigateur. La page reste en anglais.
  const [lang] = useQuizLang();
  const t = QUIZ_UI[lang];

  const [theme, setTheme] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [game, setGame] = useState<Game | null>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [reveals, setReveals] = useState<QuizReveal[]>([]);
  const [left, setLeft] = useState(0);
  const [error, setError] = useState('');
  const sending = useRef(false);
  // Jouer sans e-mail (migration 098) : proposé dès que Supabase accepte les comptes anonymes ; sinon, l'ancienne partie d'essai.
  const auth = useAuthSettings();
  const [kept, setKept] = useState(false);
  // Enregistré depuis l'encadré « limite du jour » : le message dit que les parties comptent de nouveau.
  const [keptLimit, setKeptLimit] = useState(false);
  const joining = useRef(false);
  const [joinBusy, setJoinBusy] = useState(false);
  const setJoining = (on: boolean) => { joining.current = on; setJoinBusy(on); };
  // Sans e-mail : compte anonyme, ou compte qui n'a que l'adresse technique du lien de retour (migration 118).
  const anonymous = !!user?.is_anonymous || isTechEmail(user?.email);
  // Arrivée par un lien de retour : l'écran de départ attend que le joueur soit retrouvé.
  const [backPending, setBackPending] = useState(false);
  const guest = useRef<GuestGame | null>(null);
  const [guestDone, setGuestDone] = useState(false);
  const [guestNat, setGuestNat] = useState('');
  const [returning, setReturning] = useState(false);
  useEffect(() => { const g = readGuest(); if (g) { setGuestDone(true); setGuestNat(g.nat); } }, []);
  // Signal anti-triche (migration 079) : nombre de fois où l'écran du jeu a été quitté pendant la question en cours.
  const away = useRef(0);
  // Défi entre amis (migration 080) : la partie en cours est-elle un défi que je lance ; l'invitation reçue par un lien.
  const [challenging, setChallenging] = useState(false);
  const [invite, setInvite] = useState<QuizInvite | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [inviteLate, setInviteLate] = useState(false);   // le défi n'a pas pu être lu en 7 s : on rend la main
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState('');
  // Le lien vient d'être ouvert (et non retrouvé dans le navigateur) : à compter une fois.
  const opened = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  // Survol d'une réponse : un fond léger, jamais un contour noir (Clem le lisait comme une réponse désignée). Il ne suit que la souris,
  // et seulement si elle a bougé depuis l'arrivée de la question.
  const [mouse, setMouse] = useState(false);
  // Un formulaire (inscription ou profil) a été affiché : une fois rempli, on ramène le joueur sur « Start a game ».
  const formSeen = useRef(false);
  const landed = useRef(false);

  useEffect(() => {
    const sb = browserClient();
    sbRef.current = sb;
    sb.auth.getSession().then(({ data }) => {
      if (data.session) setProfile(undefined);
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); if (!session) setQuizBoard(null); });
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
    // Inscription sans e-mail en cours : le formulaire crée lui-même le profil.
    if (joining.current) return;
    let off = false;
    (async () => {
      let { data: prof } = await sb.from('reader_profiles').select('username, nationality_id').eq('id', user.id).maybeSingle();
      const meta = (user.user_metadata ?? {}) as Record<string, any>;
      if (!prof && typeof meta.username === 'string' && USERNAME_RE.test(meta.username) && meta.nationality_id) {
        const { data: created, error: err } = await sb
          .from('reader_profiles')
          .insert({ id: user.id, username: meta.username, nationality_id: meta.nationality_id, residence_id: meta.residence_id || null, age_band: meta.age_band || null })
          .select('username, nationality_id')
          .maybeSingle();
        if (created) prof = created;
        else if (err?.code === '23505') setProfileError(`The username ${meta.username} is already taken. Choose another one.`);
        else if (err?.code === 'P0002') setProfileError(READER_UI[lang].eReserved);
      }
      // L'essai sans compte remplace les trois parties d'entraînement : à dire à la base avant la première vraie partie.
      if (prof && readGuest()) { await sb.rpc('quiz_demo_claim'); try { window.localStorage.removeItem(GUEST_KEY); } catch { /* rien à effacer */ } }
      if (off) return;
      setProfile((prof as Me) ?? null);
      setSignIn(false);
    })();
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // allThemes : une revanche se joue toujours tous thèmes confondus, pour que les deux joueurs aient la même partie.
  const start = useCallback(async (bot?: unknown, allThemes = false, challenge = false) => {
    const sb = sbRef.current;
    if (!sb) return;
    setError('');
    setChallenging(challenge);
    setPhase('starting');
    const { data, error: err } = await sb.rpc('quiz_start', typeof bot === 'string' ? { p_theme: theme, p_bot: bot } : { p_theme: allThemes ? null : theme });
    if (err || !data) {
      setPhase('idle');
      setError(err?.message && !/fetch|network/i.test(err.message) ? err.message : QUIZ_UI[lang].startFailed);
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
  }, [theme, lang]);

  // Partie d'essai sans compte. Si elle ne peut pas démarrer, le visiteur arrive sur l'inscription, comme avant.
  const startGuest = async () => {
    const sb = sbRef.current;
    if (!sb || phase === 'starting') return;
    setError('');
    setPhase('starting');
    trackStep(sb, 'tap');
    const { data, error: err } = await sb.rpc('quiz_demo_start');
    if (err || !data) { trackStep(sb, 'error'); setPhase('idle'); setSignIn(true); return; }
    const g = data as GuestGame;
    guest.current = g;
    sending.current = false;
    setGame({ game_id: 'guest', seconds: g.seconds, questions: g.questions, bot: g.bot });
    setStep(0); setPicked(null); setReveals([]); setLeft(g.seconds);
    setPhase('question');
  };
  const leaveGuest = (nat: string, known: boolean) => {
    guest.current = null;
    setGame(null); setPhase('idle'); setReturning(known); setGuestNat(nat);
    if (guestDone) saveGuest(nat);
    setSignIn(true);
  };

  const forgetInvite = () => {
    setInvite(null);
    setInviteCode(null);
    try { window.localStorage.removeItem(CHALLENGE_KEY); } catch { /* rien à effacer */ }
  };
  // « Défier un ami » : la base note l'intention, puis la partie démarre comme d'habitude (tous thèmes).
  const challenge = async () => {
    const sb = sbRef.current;
    if (!sb || phase === 'starting') return;
    setError('');
    const { error: err } = await sb.rpc('quiz_challenge_new');
    if (err) return setError(err.message && !/fetch|network/i.test(err.message) ? err.message : QUIZ_FRIEND_UI[lang].failed);
    start(undefined, true, true);
  };
  // « Relever le défi » : sans compte, on ouvre d'abord l'inscription ; le code attend dans le navigateur.
  const takeInvite = async () => {
    const sb = sbRef.current;
    if (!sb || !inviteCode) return;
    if (!user) return setSignIn(true);
    if (!profile) return;
    setInviteBusy(true);
    setInviteError('');
    const { error: err } = await sb.rpc('quiz_challenge_join', { p_code: inviteCode });
    setInviteBusy(false);
    if (err) return setInviteError(err.message && !/fetch|network/i.test(err.message) ? err.message : QUIZ_FRIEND_UI[lang].failed);
    trackStep(sb, 'f_join');
    forgetInvite();
    start(undefined, true);
  };

  // Pseudo et nationalité donnés : la partie démarre aussitôt, ou le défi reçu par lien.
  const joined = async (p: FreePlayer) => {
    const sb = sbRef.current;
    if (!sb) return;
    landed.current = true;
    if (inviteCode && (invite ? invite.open && !invite.played && invite.mine !== true : true)) {
      const { error: err } = await sb.rpc('quiz_challenge_join', { p_code: inviteCode });
      // Défi pas encore lu et refusé par la base (fermé, expiré) : partie ordinaire, sans message.
      if (err && !invite) { forgetInvite(); await start(); }
      else if (err) setInviteError(err.message && !/fetch|network/i.test(err.message) ? err.message : QUIZ_FRIEND_UI[lang].failed);
      else { trackStep(sb, 'f_join'); forgetInvite(); await start(undefined, true); }
    } else await start();
    try { window.localStorage.removeItem(GUEST_KEY); } catch { /* rien à effacer */ }
    setProfile(p);
    setJoining(false);
  };

  const answer = useCallback(
    async (choice: number | null) => {
      const sb = sbRef.current;
      if (!sb || !game || sending.current) return;
      sending.current = true;
      setPicked(choice);
      setPhase('sending');
      if (game.game_id === 'guest' && guest.current) {
        const all = guest.current.answers, a = all[step], finished = step + 1 === all.length;
        setReveals((r) => [...r, { step: step + 1, is_correct: choice === a.correct_idx, timed_out: choice === null, correct_idx: a.correct_idx, options: a.options, unit: a.unit, source: a.source, year: a.year, indicator: null, finished, opponent_choice: a.bot, opponent_score: all.slice(0, step + 1).filter((x) => x.bot === x.correct_idx).length }]);
        setPhase('reveal');
        if (finished) { setGuestDone(true); saveGuest(''); sb.rpc('quiz_demo_finish').then(() => undefined); }
        return;
      }
      const { data, error: err } = await sb.rpc('quiz_answer', { p_game: game.game_id, p_choice: choice, p_away: away.current });
      if (err || !data) {
        // Partie interrompue : la base la soldera au prochain départ (les questions restantes comptent comme fausses).
        setPhase('idle');
        setGame(null);
        setError(err?.message && !/fetch|network/i.test(err.message) ? err.message : QUIZ_UI[lang].answerFailed);
        return;
      }
      setReveals((r) => [...r, data as QuizReveal]);
      setPhase('reveal');
    },
    [game, lang, step],
  );

  // Pendant une question, on compte les fois où le joueur quitte l'écran (autre onglet, autre application).
  useEffect(() => {
    if (phase !== 'question') return;
    setMouse(false);
    away.current = 0;
    const left = () => { if (document.visibilityState === 'hidden') away.current += 1; };
    const blur = () => { away.current += 1; };
    document.addEventListener('visibilitychange', left);
    window.addEventListener('blur', blur);
    return () => { document.removeEventListener('visibilitychange', left); window.removeEventListener('blur', blur); };
  }, [phase, step]);

  // Lien de défi (…/quiz#d-CODE) : on garde le code, même si le visiteur doit d'abord créer son compte.
  useLayoutEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#d-([A-Za-z0-9]{6,20})$/);
      let code: string | null = m ? m[1] : null;
      try { if (code) window.localStorage.setItem(CHALLENGE_KEY, code); else code = window.localStorage.getItem(CHALLENGE_KEY); } catch { /* sans stockage : le lien marche tant que la page reste ouverte */ }
      if (m) opened.current = true;
      if (m) window.history.replaceState(null, '', window.location.pathname);
      setInviteCode(code);
      setInviteLate(false);
    };
    read();
    // Le lien peut aussi être ouvert dans un onglet où le jeu est déjà affiché : seule la fin de l'adresse change.
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  useEffect(() => {
    if (!inviteCode || invite) return;
    const t = setTimeout(() => setInviteLate(true), 7000);
    return () => clearTimeout(t);
  }, [inviteCode, invite]);
  useEffect(() => { if (ready && (!inviteCode || invite || inviteLate)) document.documentElement.removeAttribute('data-quiz-invite'); }, [ready, inviteCode, invite, inviteLate]);
  useEffect(() => {
    const sb = sbRef.current;
    if (!ready || !sb || !inviteCode) return;
    let off = false;
    sb.rpc('quiz_challenge_peek', { p_code: inviteCode }).then(({ data }) => {
      if (off) return;
      if (data) { setInvite(data as QuizInvite); if (opened.current && (data as QuizInvite).mine !== true) trackStep(sb, 'f_open'); }
      else forgetInvite();
    });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, inviteCode, userId]);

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
      if (last?.finished) {
        setDuelsKey((k) => k + 1);
        return setPhase('done');
      }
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

  // Téléphone : pendant la partie, la carte occupe tout l'écran et la page derrière ne défile plus (app/globals.css, « quiz-play »).
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('quiz-playing', playing);
    return () => root.classList.remove('quiz-playing');
  }, [playing]);
  const goToGame = useCallback(() => topRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }), []);
  // Début et fin de partie : la carte du jeu revient en haut de l'écran.
  const started = useRef(false);
  useEffect(() => {
    if (playing) started.current = true;
    if (started.current) goToGame();
  }, [playing, goToGame]);
  // Compte créé, ou retour de Google : on arrive sur le bouton de départ, pas en bas de l'ancien formulaire.
  if (signIn || (user && profile === null)) formSeen.current = true;
  useEffect(() => {
    if (signIn && window.matchMedia(PHONE).matches) goToGame();
  }, [signIn, goToGame]);
  useEffect(() => {
    if (!profile || landed.current) return;
    landed.current = true;
    const anchor = /^#[a-z][a-z-]*$/.test(window.location.hash);
    if (!formSeen.current && (anchor || window.scrollY > 120 || !window.matchMedia(PHONE).matches)) return;
    goToGame();
    // Le clavier du téléphone se referme après l'envoi du formulaire et déplace la page : on recale une fois.
    const t2 = setTimeout(goToGame, 400);
    return () => clearTimeout(t2);
  }, [profile, goToGame]);

  const reveal = phase === 'reveal' ? reveals[reveals.length - 1] : null;
  const final = phase === 'done' ? reveals[reveals.length - 1] : null;
  const myIso = (profile?.nationality_id && countries.find((c) => c.id === profile.nationality_id)?.iso) || null;
  const dt = QUIZ_DUEL_UI[lang];
  const bot = game?.bot ?? null;
  const opp = game?.duel?.opponent ?? bot ?? null;
  const free = (auth.anonymous || !auth.loaded) && !signIn && (ready || !known) && !playing;
  const showFree = free && !final && (joinBusy || !user || (anonymous && profile === null));
  // Compteur anonyme (migration 100) : écran de départ vu par un visiteur, première partie commencée, finie, puis une deuxième.
  const stranger = showFree || (ready && auth.loaded && !user && !signIn && !guestDone && !invite && !playing);
  useEffect(() => {
    if (!stranger) return;
    // Un joueur déjà connu voit passer cet écran un instant, le temps de lire son profil : on attend avant de compter.
    const timer = setTimeout(() => trackStep(sbRef.current, 'view'), 700);
    return () => clearTimeout(timer);
  }, [stranger]);
  const gamesSeen = useRef(new Set<string>());
  const gameId = game?.game_id;
  useEffect(() => {
    if (!playing || !gameId) return;
    gamesSeen.current.add(gameId);
    trackStep(sbRef.current, gamesSeen.current.size > 1 ? 'again' : 'start');
  }, [playing, gameId]);
  useEffect(() => { if (phase === 'done') trackStep(sbRef.current, 'finish'); }, [phase]);
  const openInvite = invite && invite.open && !invite.played && invite.mine !== true ? invite : null;
  // Lien de défi ouvert, défi pas encore lu : l'écran de départ attend (sinon l'ami lançait une partie ordinaire, 31 déc. 2026).
  const invitePending = !!inviteCode && !invite && !inviteLate;
  return (
    <div className="max-w-3xl" lang={localeOf(lang)}>
      <div ref={topRef} className="scroll-mt-20">
      {kept && !playing && <p role="status" className="mb-4 rounded-lg border border-green bg-[#E8F5EE] px-3 py-2.5 text-[14.5px] text-text" data-testid="keep-done">{keptLimit ? QUIZ_LIMIT_UI[lang].saved : `${QUIZ_FREE_UI[lang].saved} ${QUIZ_KEEP_UI[lang].noLimit}`}</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14.5px] text-red">{error}</p>}
      {!playing && <ReturnArrival lang={lang} sb={sbRef.current} ready={ready} user={user} current={user ? (profile === undefined ? undefined : profile?.username ?? null) : null} onPending={setBackPending} />}
      {/* Les revanches qu'on demande au joueur s'affichent ici, au-dessus de la carte de départ (MyScore les y dépose). */}
      <div id="quiz-rematch-slot" className="[&>div]:mb-4 [&>div]:mt-0" />
      {invite && !showFree && !playing && phase !== 'starting' && (
        <ChallengeInvite lang={lang} invite={invite} busy={inviteBusy} error={inviteError} onTake={takeInvite} onDismiss={forgetInvite} />
      )}

      {backPending && (showFree || !user) ? <ReturnWait lang={lang} /> : showFree ? (
        <FreeStart lang={lang} countries={countries} sb={sbRef.current} user={user} invite={openInvite} pending={invitePending} onJoining={setJoining} onJoined={joined} onLater={forgetInvite}
          onKnown={async () => { if (anonymous) await sbRef.current?.auth.signOut(); setReturning(true); setSignIn(true); }} />
      ) : !ready || (user && profile === undefined && !playing) ? (
        <div className={`${card} text-[15px] text-textSecondary`} aria-busy="true">{t.loading}</div>
      ) : playing && game && q ? (
        <div className={`${card} quiz-play`} data-testid="play">
          {game.game_id === 'guest' && <p className="quiz-play-note mb-3 rounded-lg border border-border bg-panel2/60 px-3 py-2 text-center text-[13.5px] font-medium text-textSecondary">{QUIZ_GUEST_UI[lang].banner}</p>}
          {game.practice && <p className="quiz-play-note mb-3 rounded-lg border border-border bg-panel2/60 px-3 py-2 text-center text-[13.5px] font-medium text-textSecondary">{dt.practiceBanner(game.practice.n, game.practice.of)}</p>}
          {opp && <DuelBoard lang={lang} myIso={myIso} myScore={reveals.filter((r) => r.is_correct).length} opponent={opp} theirScore={reveals[reveals.length - 1]?.opponent_score ?? 0} botLevel={bot?.level} replay={!!game.duel?.replay} />}
          <div className="flex items-center justify-between gap-3 text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">
            <span>{t.questionOf(step + 1, game.questions.length)} · {t.themes[q.theme] ?? q.theme}</span>
            <span aria-hidden="true" className={`tabular-nums ${phase === 'question' && left <= 5 ? 'text-red' : ''}`}>{phase === 'question' ? t.seconds(Math.ceil(left)) : ''}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel2" role="progressbar" aria-label={t.timeLeft} aria-valuemin={0} aria-valuemax={game.seconds} aria-valuenow={Math.ceil(phase === 'question' ? left : 0)}>
            <div className={`h-full rounded-full ${left <= 5 ? 'bg-red' : 'bg-accent'}`} style={{ width: `${phase === 'question' ? (left / game.seconds) * 100 : 0}%` }} />
          </div>

          <div className={`quiz-play-question ${q.kind === 'shape' ? 'quiz-play-shape' : ''}`}>
          <h2 className="mt-5 font-serif text-[24px] font-semibold leading-snug sm:text-[28px]">
            {withYear(lang, questionText(lang, q.kind, q.prompt, countries.find((c) => c.name === q.prompt)?.iso, false, q.i18n), q.year)}
          </h2>
          {q.kind === 'shape' && (
            // Silhouette d'un pays : le tracé arrive dans la question (migration 078), aucune adresse d'image ne trahit la réponse.
            <svg viewBox="0 0 100 100" role="img" aria-label={questionText(lang, 'shape', '', null, true)} className="mx-auto mt-5 h-48 w-48 text-text sm:h-56 sm:w-56" data-testid="shape">
              <path d={q.prompt} fill="currentColor" fillRule="evenodd" />
            </svg>
          )}
          </div>

          <div onPointerMove={(e) => { const m = e.pointerType === 'mouse' && (e.movementX !== 0 || e.movementY !== 0); if (m && !mouse) setMouse(true); }} className={`quiz-play-answers mt-6 grid gap-x-3 gap-y-5 ${q.kind === 'flag' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {q.options.map((o, i) => {
              const shown = reveal?.options[i];
              const isRight = reveal ? i === reveal.correct_idx : false;
              const isPicked = picked === i;
              const state = reveal ? (isRight ? 'border-green bg-[#E8F5EE]' : isPicked ? 'border-red bg-[#FBE9E7]' : 'border-border bg-panel opacity-70') : isPicked ? 'border-accent bg-panel' : mouse ? 'border-borderStrong bg-panel hover:bg-panel2' : 'border-borderStrong bg-panel';
              return (
                <button
                  // Un bouton neuf à chaque question : sinon il garde le contour de la réponse touchée à la question d'avant.
                  key={`${step}-${i}`}
                  type="button"
                  disabled={phase !== 'question'}
                  onClick={(e) => { if (e.detail > 0) e.currentTarget.blur(); answer(i); }}
                  aria-label={q.kind === 'flag' ? `${t.flagChoice(i + 1)}${shown ? `: ${countryName(shown.iso, lang, shown.label)}` : ''}` : undefined}
                  className={`relative flex min-h-[64px] w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left text-[16px] font-medium text-text disabled:cursor-default ${q.kind === 'flag' ? 'flex-col justify-center' : ''} ${state}`}
                >
                  {/* Après la réponse : le drapeau de chaque joueur sur l'option qu'il a choisie */}
                  {reveal && isPicked && <AnswerChip iso={myIso} label={dt.you} side="left" good={isRight} />}
                  {reveal && opp && reveal.opponent_choice === i && <AnswerChip iso={opp.iso} label={bot ? `${opp.name} · ${dt.botTag}` : opp.name} side="right" good={isRight} />}
                  {q.kind === 'flag' ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={flagUrl(o.iso ?? "")} alt="" className="h-[84px] w-auto max-w-full rounded-sm border border-border object-contain sm:h-[104px]" />
                      <span className="min-h-[20px] text-center text-[14px] text-textSecondary">{shown ? countryName(shown.iso, lang, shown.label) : ''}</span>
                    </>
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {o.iso && <img src={flagUrl(o.iso)} alt="" className="h-5 w-7 shrink-0 rounded-sm border border-border object-cover" />}
                      <span className="min-w-0 flex-1">{optionText(lang, q.i18n, i, o.iso, o.label)}</span>
                      {shown && shown.value !== undefined && <span className="shrink-0 text-[14.5px] font-semibold tabular-nums text-textSecondary">{formatValue(shown.value, reveal?.unit, localeOf(lang))}</span>}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div role="status" aria-live="polite" className="quiz-play-status mt-4 min-h-[48px] text-[14.5px] text-textSecondary">
            {reveal && (
              <>
                <strong className={`font-semibold ${reveal.is_correct ? 'text-green' : 'text-red'}`}>
                  {reveal.is_correct ? t.correct : reveal.timed_out || picked === null ? t.timeUp : t.wrong}
                </strong>{' '}
                {!reveal.is_correct && reveal.options[reveal.correct_idx] && <>{t.answerWas(optionText(lang, q.i18n, reveal.correct_idx, reveal.options[reveal.correct_idx].iso, reveal.options[reveal.correct_idx].label))} </>}
                {reveal.source && <>{t.source}: {reveal.source}{reveal.year ? `, ${reveal.year}` : ''}.</>}
              </>
            )}
          </div>
          <BrandFooter />
        </div>
      ) : !user && final && game?.game_id === 'guest' ? (
        <GuestResult lang={lang} countries={countries} reveals={reveals} bot={game.bot!} onPlay={leaveGuest} />
      ) : !user ? (
        signIn ? (
          <SignInPanel countries={countries} sb={sbRef.current} redirectPath="/quiz" allowPassword lang={lang} nationality={guestNat || undefined} returning={returning} />
        ) : !guestDone && !invite ? (
          <GuestStart lang={lang} race={race} busy={phase === 'starting'} onPlay={startGuest} onKnown={() => { setReturning(true); setSignIn(true); }} />
        ) : (
          <div className={card}>
            <h2 className="font-serif text-[24px] font-semibold">{t.playTitle}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">
              {t.playText}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => setSignIn(true)} className={primary} data-testid="open-signup">{t.play}</button>
              <a href="#ranking" className={secondary + ' h-12'}>{t.seeRanking}</a>
            </div>
          </div>
        )
      ) : !profile ? (
        <ProfileForm
          countries={countries}
          lang={lang}
          lead={t.profileLead}
          defaults={{ nationality_id: user.user_metadata?.nationality_id || guestNat || undefined, residence_id: user.user_metadata?.residence_id || undefined, age_band: user.user_metadata?.age_band || undefined }}
          initialError={profileError}
          onSave={async (values) => {
            const sb = sbRef.current;
            if (!sb) return 'Not connected.';
            const { error: err } = await sb.from('reader_profiles').insert({ id: user.id, ...values });
            if (err) return err.code === '23505' ? 'That username is already taken. Choose another one.' : err.code === 'P0002' ? READER_UI[lang].eReserved : 'Your profile could not be saved. Try again.';
            if (readGuest()) { await sb.rpc('quiz_demo_claim'); try { window.localStorage.removeItem(GUEST_KEY); } catch { /* rien à effacer */ } }
            setProfile({ username: values.username, nationality_id: values.nationality_id });
            return '';
          }}
          onSignOut={() => sbRef.current?.auth.signOut()}
        />
      ) : final && game && game.game_id !== 'guest' ? (
        <Result game={game} reveals={reveals} final={final} username={profile.username} userId={user?.id ?? ''} anonymous={anonymous} onSaved={() => { setKeptLimit(!!game.limited); setKept(true); goToGame(); }} onChallenge={challenge} onNat={(id) => { setProfile({ ...profile, nationality_id: id }); }} onAgain={() => start()} onRematch={() => start(undefined, true)} challenging={challenging} lang={lang} countries={countries} myIso={myIso} sb={sbRef.current} />
      ) : (
        <div className={card}>
          <h2 className="font-serif text-[24px] font-semibold">{t.ready(profile.username)}</h2>
          <p className="mt-1.5 text-[15px] text-textSecondary">{t.readyText}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => start()} disabled={phase === 'starting'} className={primary + ' w-full sm:w-auto'} data-testid="start-game">{phase === 'starting' ? t.starting : t.start}</button>
            {games !== null && games >= 3 && <button type="button" onClick={challenge} disabled={phase === 'starting'} className={secondary + ' h-12 w-full sm:w-auto'} data-testid="challenge-new">{QUIZ_FREE_UI[lang].challenge}</button>}
          </div>
          <fieldset className="mt-5">
            <legend className="text-[13.5px] text-textSecondary">{t.theme}</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {QUIZ_THEMES.map((th) => (
                <button key={th.label} type="button" aria-pressed={theme === th.id} onClick={() => setTheme(th.id)} className={`h-11 rounded-full border px-4 text-[14.5px] ${theme === th.id ? 'border-text bg-text font-semibold text-white' : 'border-borderStrong bg-panel text-text hover:border-text'}`}>
                  {t.themes[th.id ?? 'all'] ?? th.label}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 text-[13px] text-textMuted" data-testid="fair-play">{QUIZ_FAIR_UI[lang].short}</p>
          {/* « games » compte trois parties d'avance depuis la migration 097. */}
          {games !== null && games <= 6 && <CountryFix lang={lang} countries={countries} sb={sbRef.current} current={profile.nationality_id} onSaved={(id) => setProfile({ ...profile, nationality_id: id })} />}
          {games !== null && games < 3 && <p className="mt-4 rounded-lg border border-border bg-panel2/60 px-3 py-2.5 text-[14px] text-textSecondary">{dt.practiceIntro}</p>}
          {games !== null && games >= 3 && (
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-[13.5px] text-textSecondary">{dt.playBot}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['easy', 'medium', 'expert'] as const).map((lv) => (
                  <button key={lv} type="button" disabled={phase === 'starting'} onClick={() => start(lv)} className={secondary}>
                    {dt.botTag} · {dt.levels[lv]}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-textMuted">{dt.botNote}</p>
            </div>
          )}
          {anonymous ? (
            <>
              {games !== null && games > 3 && <KeepScore lang={lang} sb={sbRef.current} onSaved={() => { setKept(true); goToGame(); }} />}
              {user && games !== null && games >= 1 && <ReturnCard compact lang={lang} sb={sbRef.current} userId={user.id} />}
              <OtherPlayer lang={lang} username={profile.username} onLeave={() => sbRef.current?.auth.signOut()} />
            </>
          ) : <button type="button" onClick={() => sbRef.current?.auth.signOut()} className={secondary + ' mt-5'}>{t.signOut}</button>}
        </div>
      )}
      </div>
      {user && profile && phase === 'idle' && <MyScore sb={sbRef.current} lang={lang} refreshKey={duelsKey} onRematch={() => start(undefined, true)} />}
      {user && profile && !playing && <MyDuels sb={sbRef.current} lang={lang} myIso={myIso} refreshKey={duelsKey} onGames={setGames} />}
    </div>
  );
}

// Arrivée sans compte : une partie tout de suite, et le pays le plus proche d'entrer au classement.
function GuestStart({ lang, race, busy, onPlay, onKnown }: { lang: QuizLang; race: QuizRace; busy: boolean; onPlay: () => void; onKnown: () => void }) {
  const g = QUIZ_GUEST_UI[lang], r = QUIZ_RACE_UI[lang], next = race.next.all?.[0];
  const left = next ? Math.ceil((race.min_all - next.answers) / QUIZ_QUESTIONS) : 0;
  return (
    <>
      <div className={card}>
        <h2 className="font-serif text-[24px] font-semibold">{g.tryTitle}</h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">{g.tryText}</p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button type="button" onClick={onPlay} disabled={busy} className={primary} data-testid="guest-start">{busy ? QUIZ_UI[lang].starting : g.playNow}</button>
          <button type="button" onClick={onKnown} disabled={busy} className={secondary + ' h-12'} data-testid="guest-known">{g.haveAccount}</button>
        </div>
        <ol className="mt-5 grid gap-2.5 border-t border-border pt-4 sm:grid-cols-3 sm:gap-4" data-testid="guest-steps">
          {g.steps.map(([head, rest], i) => (
            <li key={i} className="flex gap-3 text-[14.5px] leading-snug text-textSecondary">
              <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-text text-[13px] font-semibold text-text">{i + 1}</span>
              <span className="pt-0.5"><strong className="font-semibold text-text">{head}</strong> {rest}</span>
            </li>
          ))}
        </ol>
      </div>
      {next && left > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-border bg-panel px-4 py-3 text-[14.5px] text-textSecondary" data-testid="guest-next">
          <span>{r.next}</span><Flag iso={next.iso} /><strong className="font-semibold text-text">{countryName(next.iso, lang, next.country)}</strong><span>{r.toGo(new Intl.NumberFormat(localeOf(lang)).format(left), left, true)}</span>
        </p>
      )}
    </>
  );
}

// Fin de l'essai : le score, puis le choix du pays, repris dans l'inscription.
function GuestResult({ lang, countries, reveals, bot, onPlay }: { lang: QuizLang; countries: Country[]; reveals: QuizReveal[]; bot: QuizBot; onPlay: (nat: string, known: boolean) => void }) {
  const g = QUIZ_GUEST_UI[lang];
  const [nat, setNat] = useState('');
  const you = reveals.filter((x) => x.is_correct).length, them = reveals[reveals.length - 1]?.opponent_score ?? 0;
  const list = countries.map((c) => ({ id: c.id, iso: c.iso, name: countryName(c.iso, lang, c.name) })).sort((a, b) => a.name.localeCompare(b.name, localeOf(lang)));
  return (
    <>
      <div className={card} data-testid="guest-result">
        <p className="text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">{g.result}</p>
        <p className="mt-1 font-serif text-[44px] font-semibold leading-none">{you}<span className="text-textMuted">/{QUIZ_QUESTIONS}</span></p>
        <p className="mt-2 text-[15px] text-textSecondary">{fillGuest(you > them ? g.won : you < them ? g.lost : g.tie, bot.name, you, them)}</p>
      </div>
      <div className="mt-3 rounded-xl border-2 border-accent bg-panel p-4 sm:p-6">
        <h2 className="font-serif text-[24px] font-semibold leading-snug">{g.nextTitle}</h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">{g.nextText}</p>
        <label className="mt-3 block text-[14px] font-medium text-text">{g.country}
          <select value={nat} onChange={(e) => setNat(e.target.value)} className="mt-1 h-12 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px] text-text outline-none focus:border-accent" data-testid="guest-country">
            <option value="">—</option>
            {list.map((c) => <option key={c.id} value={c.id}>{`${flagEmoji(c.iso)} ${c.name}`.trim()}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => onPlay(nat, false)} className={primary + ' mt-3 w-full'} data-testid="guest-signup">{g.playFor}</button>
        <p className="mt-2 text-center text-[13px] text-textMuted">{g.free}</p>
        <button type="button" onClick={() => onPlay(nat, true)} className="mx-auto mt-1 flex h-11 items-center text-[14px] font-medium text-accent hover:underline">{g.haveAccount}</button>
      </div>
    </>
  );
}

function Result({ game, reveals, final, username, userId, anonymous, onSaved, onChallenge, onNat, onAgain, onRematch, challenging, lang, countries, myIso, sb }: { game: Game; reveals: QuizReveal[]; final: QuizReveal; username: string; userId: string; anonymous: boolean; onSaved: () => void; onChallenge: () => void; onNat: (id: string) => void; onAgain: () => void; onRematch: () => void; challenging: boolean; lang: QuizLang; countries: Country[]; myIso: string | null; sb: SupabaseClient | null }) {
  const dt = QUIZ_DUEL_UI[lang];
  const fu = QUIZ_FREE_UI[lang];
  // « Plus tard » : la proposition d'ajouter un e-mail revient dix parties plus loin.
  const [later, setLater] = useState(() => { try { return Number(window.localStorage.getItem('statlas-quiz-keep') ?? 0); } catch { return 0; } });
  // Le lien de retour est déjà parti de cet appareil : on ne le repropose pas après chaque partie (il reste sur l'accueil du jeu).
  const [hadLink] = useState(() => !!userId && returnRegistered(userId));
  const duel = final.duel ?? null;
  const opp = game.duel?.opponent ?? game.bot ?? null;
  const t = QUIZ_UI[lang];
  const nf = new Intl.NumberFormat(localeOf(lang));
  const cName = final.country ? countryName(final.country.iso, lang, final.country.name) : '';
  const score = final.score ?? reveals.filter((r) => r.is_correct).length;
  const c = final.country ?? null;
  const [shareUrl, setShareUrl] = useState('');
  // Facebook ne reprend que l'adresse : le titre et l'image viennent de la page (app/quiz/opengraph-image.tsx).
  const [fbUrl, setFbUrl] = useState('');
  // Points de la partie et bilan du joueur : une lecture, une fois la partie finie (migration 069).
  const st = QUIZ_SCORE_UI[lang];
  const [mine, setMine] = useState<QuizScore | null>(null);
  useEffect(() => {
    if (!sb) return;
    let off = false;
    sb.rpc('get_my_quiz_score', { p_game: game.game_id }).then(({ data }) => { if (!off && data) { setMine(data as QuizScore); setQuizBoard((data as QuizScore).board); } });
    return () => { off = true; };
  }, [sb, game.game_id]);
  const pts = mine?.game && !mine.game.practice ? mine.game : null;
  // Fenêtre « Défier un ami » : une seconde après le résultat, le temps de lire son score.
  const [sheet, setSheet] = useState(false);
  const wonDuel = duel?.status === 'done' && duel.result === 'won';
  const played = mine?.me?.games ?? 0;
  // Fenêtre de félicitations du classement des joueurs : elle passe avant « Défier un ami », une seule fenêtre par partie.
  const [rankEv, setRankEv] = useState<RankEvent | null>(null);
  const [mile, setMile] = useState<Milestone | null>(null);
  useEffect(() => {
    const b = mine?.board;
    const ev = b && !b.hidden ? rankEvent(b.username, b.world_rank, b.world_players) : null;
    // Caps du joueur (100e partie, 10e et 100e duel gagné) : ils passent après le n° 1 et le podium, avant le reste.
    const ms = mine?.me && !mine.game?.practice ? milestone(username, mine.me.games, mine.stats?.wins ?? 0) : null;
    if (ms?.event && !(ev && (ev.kind === 'first' || ev.kind === 'podium'))) { const m = ms.event; const timer = setTimeout(() => { setMile(m); ms.seen(); }, 1200); return () => clearTimeout(timer); }
    if (ev) { const timer = setTimeout(() => setRankEv(ev), 1200); return () => clearTimeout(timer); }
    if (!mine?.me || mine.game?.practice || challenging || game.duel?.friendly || game.limited || !friendSheetDue(played, wonDuel)) return;
    const timer = setTimeout(() => setSheet(true), 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine]);
  useEffect(() => {
    const text = duel?.status === 'done' && duel.result === 'won' && !duel.bot && c
      ? dt.shareWon(duel.you, duel.them, cName, flagEmoji(c.iso), countryName(duel.opponent.iso, lang, duel.opponent.country), flagEmoji(duel.opponent.iso))
      : c ? t.share(score, QUIZ_QUESTIONS, cName, flagEmoji(c.iso)) : t.shareAlone(score, QUIZ_QUESTIONS);
    setShareUrl(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(`${window.location.origin}/quiz?utm_source=share-x`)}`);
    setFbUrl(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}/quiz?utm_source=share-fb`)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, score, lang]);

  // Carte de victoire : seulement contre un vrai joueur d'un autre pays, et sans son pseudo (il n'a pas demandé à être affiché).
  const rt = QUIZ_RACE_UI[lang];
  let winCard: ShareCard | null = null;
  if (duel?.status === 'done' && duel.result === 'won' && !duel.bot && myIso && duel.opponent.iso.toLowerCase() !== myIso.toLowerCase()) {
    const oc = countryName(duel.opponent.iso, lang, duel.opponent.country);
    const mc = countryName(myIso, lang, countries.find((x) => x.iso?.toLowerCase() === myIso.toLowerCase())?.name ?? '');
    winCard = { type: 'win', title: rt.won(oc), you: { iso: myIso, name: mc, score: nf.format(duel.you) }, them: { iso: duel.opponent.iso, name: oc, score: nf.format(duel.them) }, note: duel.by_time ? dt.byTime : rt.same, site: SHARE_SITE, play: rt.play };
  }

  return (
    <div className={card}>
      {rankEv && mine?.board && <RankSheet lang={lang} event={rankEv} board={mine.board} who={mine.board} again={t.playAgain} sb={sb} onAgain={onAgain} onClose={() => setRankEv(null)} />}
      {mile && !rankEv && <RankSheet lang={lang} mile={mile} who={{ username, iso: myIso ?? '', country: countries.find((x) => x.iso?.toLowerCase() === myIso?.toLowerCase())?.name ?? '' }} facts={[[nf.format(mine?.me?.games ?? 0), QUIZ_STATS_UI[lang].games], [nf.format(mine?.stats?.wins ?? 0), QUIZ_STATS_UI[lang].duels], ...(mine?.me?.pct != null ? [[`${nf.format(Math.round(mine.me.pct))} %`, QUIZ_STATS_UI[lang].right] as [string, string]] : [])]} again={t.playAgain} sb={sb} onAgain={onAgain} onClose={() => setMile(null)} />}
      {sheet && <FriendSheet lang={lang} sb={sb} gameId={game.game_id} games={played} score={score} of={QUIZ_QUESTIONS} won={wonDuel} onClose={() => setSheet(false)} />}
      <p className="text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">{t.yourGame(username)}</p>
      <p className="mt-1 font-serif text-[44px] font-semibold leading-none sm:text-[56px]">
        {pts ? <><span data-testid="game-points">{pts.points}</span> <span className="text-[20px] font-medium text-textMuted sm:text-[24px]">{st.points(String(pts.points), String(pts.max))}</span></> : <>{score}<span className="text-textMuted">/{QUIZ_QUESTIONS}</span></>}
      </p>
      {pts && <p className="mt-1.5 text-[15px] text-textSecondary">{st.correctOf(score, QUIZ_QUESTIONS)}</p>}
      {pts && pts.bonus > 0 && mine?.me && (
        <p className="mt-3 inline-flex rounded-lg border border-accent bg-panel2 px-3 py-1.5 text-[14.5px] font-semibold text-accent" data-testid="strike">{st.strike(mine.me.strike)}</p>
      )}
      {mine?.game?.practice && <p className="mt-2 text-[14.5px] text-textSecondary">{st.noPoints}</p>}

      {anonymous && game.limited && <LimitCard lang={lang} sb={sb} onSaved={onSaved} points={mine?.me ? nf.format(mine.me.points) : null} pointsLabel={QUIZ_SCORE_UI[lang].total} />}

      {/* Partie de défi : le lien à envoyer remplace l'attente d'un adversaire inconnu. */}
      {challenging && duel?.status !== 'done' ? <ChallengeReady lang={lang} code={mine ? mine.rematch?.challenge?.code ?? null : undefined} /> : duel && <DuelOutcome lang={lang} duel={duel} gameId={game.game_id} myIso={myIso} sb={sb} friendly={!!game.duel?.friendly} />}
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap" data-testid="result-actions">
        <button type="button" onClick={onAgain} className={anonymous && game.limited ? secondary + ' h-12' : primary} data-testid="next-game">{anonymous && game.limited ? QUIZ_LIMIT_UI[lang].free : duel ? dt.nextGame : t.playAgain}</button>
        {!challenging && <button type="button" onClick={onChallenge} className={secondary + ' h-12'} data-testid="challenge-again">{fu.challenge}</button>}
      </div>
      {c && (!myIso || c.iso.toLowerCase() === myIso.toLowerCase()) && (
        <div className="mt-5 flex items-center gap-3.5 rounded-lg border border-border bg-panel2 px-4 py-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(c.iso)} alt="" className="h-9 w-[54px] shrink-0 rounded-sm border border-border object-cover" />
          {c.rank ? <p className="text-[15px] leading-snug text-textSecondary">{t.ranked(cName, c.rank, c.of ?? 0, nf.format(c.pct ?? 0), nf.format(c.games))}</p> : (
            <div className="min-w-0 flex-1" data-testid="country-progress">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15.5px] font-semibold text-text">{cName}<span className="ml-auto rounded-full border border-borderStrong px-2.5 py-0.5 text-[12px] font-semibold text-textSecondary">{fu.provisional}</span></p>
              <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, (100 * c.games) / Math.max(1, c.games + c.games_needed))}%` }} /></div>
              <p className="mt-1.5 text-[14px] text-textSecondary">{fillFree(fu.progress, { a: nf.format(c.games), b: nf.format(c.games + c.games_needed), c: nf.format(c.games_needed) })}</p>
            </div>
          )}
        </div>
      )}

      {mine?.me && played <= 3 && !mine.game?.practice && <CountryFix lang={lang} countries={countries} sb={sb} current={countries.find((x) => x.iso && x.iso.toLowerCase() === myIso?.toLowerCase())?.id} onSaved={onNat} />}
      {/* Dès la première partie (décision de Clem, 2 janv. 2027) : le lien de retour par WhatsApp, l'e-mail en second choix. */}
      {!(anonymous && game.limited) && anonymous && userId && !hadLink && mine?.me && mine.me.games >= 1 && mine.me.games >= later && (
        <ReturnCard lang={lang} sb={sb} userId={userId} onSaved={onSaved} onLater={() => { const n = (mine.me?.games ?? 0) + 10; setLater(n); try { window.localStorage.setItem('statlas-quiz-keep', String(n)); } catch { /* revient à la partie suivante */ } }} />
      )}
      <RematchAfter sb={sb} lang={lang} rematch={mine?.rematch} onPlay={onRematch} />
      <RematchInbox sb={sb} lang={lang} rematch={mine?.rematch} onPlay={onRematch} />
      {mine?.me && <ScoreCard lang={lang} score={mine} />}

      <div className="mt-5 flex flex-wrap gap-2.5">
        {winCard && <ShareImage lang={lang} card={winCard} label={rt.shareImage} className={secondary + ' h-12'} />}
        {shareUrl && <a href={shareUrl} target="_blank" rel="noopener noreferrer" className={secondary + ' h-12'}>{t.shareX}</a>}
        {fbUrl && <a href={fbUrl} target="_blank" rel="noopener noreferrer" className={secondary + ' h-12'}>{t.shareFacebook}</a>}
        <a href="#my-duels" className={secondary + ' h-12'}>{dt.seeMap}</a>
        <a href="#ranking" className={secondary + ' h-12'}>{t.seeRanking}</a>
      </div>

      <h3 className="mt-7 border-b border-border pb-1.5 text-[13.5px] font-semibold uppercase tracking-wide text-textMuted">{t.answers}</h3>
      <ol className="mt-1 divide-y divide-border">
        {reveals.map((r, i) => {
          const q = game.questions[i];
          const right = r.options[r.correct_idx];
          return (
            <li key={i} className="flex gap-3 py-3 text-[15px]">
              <span aria-hidden="true" className={`mt-0.5 font-semibold ${r.is_correct ? 'text-green' : 'text-red'}`}>{r.is_correct ? '✓' : '✗'}</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text">
                  <span className="sr-only">{r.is_correct ? t.rightLabel : t.wrongLabel}</span>
                  {questionText(lang, q?.kind ?? 'stat', q?.prompt ?? '', countries.find((x) => x.name === q?.prompt)?.iso, true, q?.i18n)}
                </p>
                {q?.kind !== 'flag' && right && (
                  <p className="mt-0.5 text-[14px] text-textSecondary">
                    {optionText(lang, q?.i18n, r.correct_idx, right.iso, right.label)}
                    {right.value !== undefined ? `: ${formatValue(right.value, r.unit, localeOf(lang))}` : ''}
                    {r.year ? ` (${r.year})` : ''}
                    {r.source ? `. ${t.source}: ${r.source}` : ''}
                    {r.indicator && (
                      <>
                        . <Link href={`/rankings/${r.indicator}`} className="font-semibold text-accent hover:underline">{t.fullRanking}</Link>
                      </>
                    )}
                  </p>
                )}
                {opp && typeof r.opponent_choice === 'number' && (
                  <p className="mt-0.5 text-[13.5px] text-textSecondary">
                    <span className={r.opponent_choice === r.correct_idx ? 'font-semibold text-green' : 'font-semibold text-red'}>{r.opponent_choice === r.correct_idx ? '✓' : '✗'}</span>{' '}
                    {opp.name}{game.bot ? ` · ${dt.botTag}` : ''}: {r.opponent_choice >= 0 && r.options[r.opponent_choice] ? optionText(lang, q?.i18n, r.opponent_choice, r.options[r.opponent_choice].iso, r.options[r.opponent_choice].label) : dt.noAnswer}
                  </p>
                )}
              </div>
              {pts && pts.levels[i] ? (
                <span className="shrink-0 text-right text-[13.5px] text-textSecondary">
                  {st.levels[pts.levels[i] - 1] ?? ''}
                  <span className={`block text-[15px] font-semibold tabular-nums ${r.is_correct ? 'text-green' : 'text-textMuted'}`}>{r.is_correct ? `+${pts.levels[i]}` : '0'}</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
