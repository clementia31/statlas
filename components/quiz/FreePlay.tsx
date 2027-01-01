'use client';

import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import RobotCheck, { ROBOT_CHECK_ON, type RobotCheckHandle } from '@/components/ui/RobotCheck';
import Flag from '@/components/ui/Flag';
import { trackStep, type FunnelStep } from '@/lib/quiz-funnel';
import { cleanUsername, USERNAME_IS_EMAIL, USERNAME_RE, USERNAME_RESERVED } from '@/lib/polls';
import { countryName, localeOf, type QuizLang } from '@/lib/quiz-i18n';
import { flagEmoji, type QuizInvite } from '@/lib/quiz';
import { READER_UI } from '@/lib/reader-i18n';
import { QUIZ_FREE_UI, fillFree } from '@/lib/quiz-free-i18n';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';
import { QUIZ_GUEST_UI } from '@/lib/quiz-guest-i18n';
import { QUIZ_KEEP_UI } from '@/lib/quiz-keep-i18n';
import { RESET_UI } from '@/lib/reset-i18n';
import { QUIZ_UI } from '@/lib/quiz-i18n';
import { GUEST_DAILY_GAMES, QUIZ_LIMIT_UI, QUIZ_SHEET_UI, playForLabel, suggestName } from '@/lib/quiz-sheet-i18n';
import { guessCountry } from '@/lib/tz-country';

// Jouer sans e-mail (migration 098) : un pseudo, une nationalité, et la première partie compte.
// Le joueur est un compte anonyme de Supabase, gardé dans ce navigateur ; il peut y ajouter un e-mail plus tard sans rien perdre.
type Country = { id: string; name: string; iso: string | null };
const card = 'rounded-xl border border-border bg-panel p-4 sm:p-6';
const field = 'mt-1 h-12 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px] text-text outline-none focus:border-accent';
const primary = 'inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60';
const secondary = 'inline-flex h-12 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';
const alertBox = 'mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red';

export type FreePlayer = { username: string; nationality_id: string };

export function FreeStart({ lang, countries, sb, user, invite, pending = false, onJoining, onJoined, onKnown, onLater }: {
  lang: QuizLang; countries: Country[]; sb: SupabaseClient | null; user: User | null; invite: QuizInvite | null; pending?: boolean;
  onJoining: (on: boolean) => void; onJoined: (p: FreePlayer) => void; onKnown: () => void; onLater: () => void;
}) {
  const f = QUIZ_FREE_UI[lang], g = QUIZ_GUEST_UI[lang], r = READER_UI[lang], fr = QUIZ_FRIEND_UI[lang];
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [fixed, setFixed] = useState<'' | 'eEmailName' | 'eUsername'>('');
  const sh = QUIZ_SHEET_UI[lang];
  // Écran déjà rempli (28 déc. 2026) : la page arrive avec le formulaire, puis le navigateur propose un pays (fuseau horaire
  // du téléphone, rien n'est envoyé) et un pseudo. Le bouton attend que le jeu soit chargé.
  const [live, setLive] = useState(false);
  const [nat, setNat] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const suggested = useRef('');
  const suggest = () => { suggested.current = suggestName(); if (nameRef.current) nameRef.current.value = suggested.current; setFixed(''); setError(''); };
  useEffect(() => {
    const iso = guessCountry(), c = iso ? countries.find((x) => x.iso?.toLowerCase() === iso) : null;
    if (c) setNat((v) => v || c.id);
    if (nameRef.current && !nameRef.current.value) suggest();
    setLive(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const robotRef = useRef<RobotCheckHandle>(null);
  // Le test anti-robot se fait en silence : si le joueur est plus rapide que lui, on attend son feu vert quelques secondes.
  const token = useRef('');
  const down = useRef(false);
  const list = live ? countries.map((c) => ({ id: c.id, iso: c.iso, name: countryName(c.iso, lang, c.name) })).sort((a, b) => a.name.localeCompare(b.name, localeOf(lang))) : [];
  const mine = list.find((c) => c.id === nat);
  const tidy = (el: HTMLInputElement) => { const v = cleanUsername(el.value); if (v !== el.value) { setFixed(/.@/.test(el.value) ? 'eEmailName' : 'eUsername'); el.value = v; } };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sb || busy) return;
    const form = new FormData(e.currentTarget);
    let username = String(form.get('username') ?? '').trim();
    const nationality_id = String(form.get('nationality_id') ?? '');
    const refuse = (msg: string) => { trackStep(sb, 'form'); setError(msg); };
    if (!USERNAME_RE.test(username)) return refuse(r.eUsername);
    if (USERNAME_IS_EMAIL(username)) return refuse(r.eEmailName);
    if (USERNAME_RESERVED(username)) return refuse(r.eReserved);
    if (!nationality_id) return refuse(r.eNationality.split(/(?<=[.。])\s*/)[0]);
    trackStep(sb, 'tap');
    setBusy(true); setError(''); onJoining(true);
    const stop = (msg: string, step: FunnelStep) => { trackStep(sb, step); setBusy(false); onJoining(false); setError(msg); };
    let free = await sb.rpc('quiz_username_free', { p_name: username });
    // Un pseudo proposé par nous et déjà pris : on en propose un autre sans déranger le joueur.
    for (let i = 0; i < 4 && free.data === false && username === suggested.current; i++) {
      suggest(); username = suggested.current;
      free = await sb.rpc('quiz_username_free', { p_name: username });
    }
    if (free.data === false) return stop(f.taken, 'form');
    let id = user?.id ?? null;
    if (!id && ROBOT_CHECK_ON) {
      for (let i = 0; i < 40 && !token.current && !down.current; i++) await new Promise((ok) => setTimeout(ok, 200));
      if (!token.current) return stop(down.current ? r.eCheckLoad : r.eCheck, 'check');
    }
    if (!id) {
      const res = await sb.auth.signInAnonymously({ options: { captchaToken: ROBOT_CHECK_ON ? token.current : undefined } });
      robotRef.current?.reset();
      if (res.error || !res.data.user) {
        const robot = /captcha/i.test(res.error?.message ?? '');
        return stop(robot ? r.eCheck : res.error?.status === 429 ? r.eTooMany : f.joinFailed, robot ? 'check' : 'error');
      }
      id = res.data.user.id;
    }
    const { error: err } = await sb.from('reader_profiles').insert({ id, username, nationality_id });
    if (err) return stop(err.code === '23505' ? f.taken : err.code === 'P0002' ? r.eReserved : f.joinFailed, err.code === '23505' || err.code === 'P0002' ? 'form' : 'error');
    onJoined({ username, nationality_id });
  };

  return (
    <form noValidate onSubmit={submit} className={invite || pending ? 'rounded-xl border-2 border-accent bg-panel p-4 sm:p-6' : card} data-testid="free-start">
      {pending && !invite ? (
        // Le défi d'un ami se charge : ni le titre ni le bouton d'une partie ordinaire ne s'affichent en attendant.
        <div aria-busy="true" data-testid="free-pending">
          <div className="h-[30px] w-4/5 rounded bg-panel2" />
          <div className="mt-2.5 h-[18px] w-3/5 rounded bg-panel2" />
        </div>
      ) : invite ? (
        <>
          <h2 className="font-serif text-[24px] font-semibold leading-snug">{fr.invite(invite.name, countryName(invite.iso, lang, invite.country))} <Flag iso={invite.iso} /></h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">{fr.inviteNote}</p>
        </>
      ) : (
        <>
          <h2 className="font-serif text-[24px] font-semibold" data-generic>{g.tryTitle}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary" data-generic>{f.lead}</p>
        </>
      )}
      <div className="mt-3 grid gap-2.5 sm:mt-4 sm:grid-cols-2 sm:items-end sm:gap-3">
        <label className="block text-[14px] font-medium text-text">{f.nationality}
          <select name="nationality_id" required value={nat} onChange={(e) => { setNat(e.target.value); setError(''); }} className={field} data-testid="free-country">
            <option value="" disabled>{r.chooseNationality}</option>
            {list.map((c) => <option key={c.id} value={c.id}>{`${flagEmoji(c.iso)} ${c.name}`.trim()}</option>)}
          </select>
        </label>
        <div>
          <label htmlFor="free-username" className="block text-[14px] font-medium text-text">{f.username}</label>
          <div className="flex gap-2">
            <input ref={nameRef} id="free-username" name="username" required minLength={3} maxLength={30} autoComplete="nickname" autoCapitalize="none" spellCheck={false} className={field + ' min-w-0 flex-1'} data-testid="free-username"
              onInput={(e) => { if (!(e.nativeEvent as InputEvent).isComposing) tidy(e.currentTarget); }} onCompositionEnd={(e) => tidy(e.currentTarget)} onBlur={(e) => tidy(e.currentTarget)} />
            <button type="button" onClick={suggest} disabled={busy || !live} aria-label={sh.newName} title={sh.newName} className="mt-1 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-borderStrong bg-panel text-text hover:border-text" data-testid="free-other-name">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" /></svg>
            </button>
          </div>
        </div>
      </div>
      {fixed && <p role="status" className="mt-1.5 text-[13px] text-textSecondary">{r[fixed]}</p>}
      {!user && <div className="[&>div:not(:empty)]:mt-3"><RobotCheck ref={robotRef} quiet lang={lang} onToken={(tk) => { token.current = tk; if (tk) down.current = false; }} onFail={() => { down.current = true; }} /></div>}
      {error && <p role="alert" className={alertBox}>{error}</p>}
      <div className="mt-3 flex flex-col sm:mt-4 gap-2.5 sm:flex-row">
        <button type="submit" disabled={busy || !live || pending} className={primary} data-testid="free-go">{busy ? QUIZ_UI[lang].starting : invite || pending ? fr.take : mine ? playForLabel(lang, mine.iso, mine.name, g.playNow) : g.playNow}</button>
        <button type="button" onClick={onKnown} disabled={busy} className={secondary} data-testid="free-known">{g.haveAccount}</button>
        {invite && <button type="button" onClick={onLater} disabled={busy} className={secondary}>{fr.later}</button>}
      </div>
      <p className="mt-3 text-[13px] leading-snug text-textMuted">{invite ? `${f.lead.split(/(?<=[.。])\s*/)[0]} ` : ''}{f.note} <a href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-accent">{f.privacy}</a></p>
    </form>
  );
}

// Ajouter un e-mail au joueur en cours, sans mot de passe (maquette validée le 1er janv. 2027) : même joueur, mêmes parties.
// Supabase envoie un code à 6 chiffres à la nouvelle adresse ; tapé ici, il la prouve. Si Supabase accepte l'adresse sans
// rien envoyer (« Confirm email » coupé), on s'arrête là : le score est gardé, mais l'adresse n'est pas prouvée.
export function KeepScore({ lang, sb, open: initial = false, onNotNow, onSaved, plain = false, doneText }: { lang: QuizLang; sb: SupabaseClient | null; open?: boolean; onNotNow?: () => void; onSaved?: () => void; plain?: boolean; doneText?: string }) {
  const f = QUIZ_FREE_UI[lang], r = READER_UI[lang], k = QUIZ_KEEP_UI[lang], t = RESET_UI[lang];
  const [open, setOpen] = useState(initial);
  const [step, setStep] = useState<'mail' | 'code' | 'done'>('mail');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const finish = () => { setStep('done'); setError(''); setInfo(''); onSaved?.(); };
  const send = async (to: string, again = false) => {
    if (!sb || busy) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return setError(r.eEmail);
    setBusy(true); setError(''); setInfo('');
    const { data, error: err } = await sb.auth.updateUser({ email: to }, { emailRedirectTo: `${window.location.origin}/quiz` });
    setBusy(false);
    if (err) {
      if (err.code === 'email_exists' || /already (been )?registered/i.test(err.message)) return setError(r.eExists);
      if (err.status === 429 || /rate limit|security purposes/i.test(err.message)) return setError(r.eTooManyEmails);
      return setError(t.eSend);
    }
    setEmail(to);
    if (data.user?.email === to) { sb.auth.refreshSession().then(() => undefined, () => undefined); return finish(); }
    setStep('code');
    if (again) setInfo(k.resent);
  };
  const verify = async (form: FormData) => {
    if (!sb || busy) return;
    const token = String(form.get('code') ?? '').normalize('NFKC').replace(/\D/g, '');
    if (token.length < 6) return setError(t.eCode);
    setBusy(true); setError(''); setInfo('');
    const { error: err } = await sb.auth.verifyOtp({ email, token, type: 'email_change' });
    setBusy(false);
    if (err) return setError(err.status === 429 ? r.eTooMany : err.status && err.status >= 400 && err.status < 500 ? t.eBadCode : r.eSignIn);
    finish();
  };
  const box = plain ? '' : 'mt-4 rounded-lg border border-border bg-panel2/60 px-4 py-3.5';
  const later = 'inline-flex h-12 items-center px-3 text-[14px] font-medium text-textSecondary hover:text-text';
  if (step === 'done') return <div role="status" className={`${box} text-[14.5px] leading-relaxed text-text`} data-testid="keep-done">{doneText ?? `${k.done.replace('{email}', email)} ${k.noLimit}`}</div>;
  if (step === 'code') return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void verify(new FormData(e.currentTarget)); }} className={box} data-testid="keep-code">
      <p className="text-[15.5px] font-semibold text-text">{k.codeTitle}</p>
      <p role="status" className="mt-0.5 break-words text-[14.5px] text-textSecondary">{k.codeSent.replace('{email}', email)}</p>
      <label className="mt-3 block text-[13.5px] text-textSecondary">{t.code}
        <input name="code" type="text" required inputMode="numeric" autoComplete="one-time-code" maxLength={14} autoFocus className={`${field} text-center text-[22px] font-semibold tracking-[0.3em]`} data-testid="keep-code-input" />
      </label>
      {error && <p role="alert" className={alertBox}>{error}</p>}
      {info && <p role="status" className="mt-3 rounded-lg bg-[#E8F5EE] px-3 py-2.5 text-[14px] text-text">{info}</p>}
      <button type="submit" disabled={busy} className={primary + ' mt-3 w-full'} data-testid="keep-confirm">{busy ? r.moment : k.confirm}</button>
      <div className="mt-2.5 flex flex-wrap gap-2.5">
        <button type="button" disabled={busy} onClick={() => void send(email, true)} className={secondary + ' flex-1'} data-testid="keep-resend">{t.again}</button>
        <button type="button" disabled={busy} onClick={() => { setStep('mail'); setError(''); setInfo(''); }} className={secondary + ' flex-1'} data-testid="keep-change">{k.change}</button>
      </div>
      <p className="mt-2.5 text-[13px] leading-snug text-textMuted">{k.spam}</p>
    </form>
  );
  return (
    <div className={box} data-testid="keep-score">
      <p className="text-[15.5px] font-semibold text-text">{f.keepTitle}</p>
      <p className="mt-0.5 text-[14.5px] text-textSecondary">{open ? k.lead : f.keepText}</p>
      {open ? (
        <form noValidate onSubmit={(e) => { e.preventDefault(); void send(String(new FormData(e.currentTarget).get('email') ?? '').trim().toLowerCase()); }} className="mt-3">
          <label className="block text-[13.5px] text-textSecondary">{r.email}<input name="email" type="email" required autoComplete="email" inputMode="email" defaultValue={email} placeholder="name@example.com" className={field} /></label>
          {error && <p role="alert" className={alertBox}>{error}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button type="submit" disabled={busy} className={primary} data-testid="keep-save">{busy ? r.sending : k.getCode}</button>
            {onNotNow && <button type="button" onClick={onNotNow} className={later}>{f.notNow}</button>}
          </div>
          <p className="mt-2 text-[13px] leading-snug text-textMuted">{k.note} <a href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-accent">{f.privacy}</a></p>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button type="button" onClick={() => setOpen(true)} className={secondary} data-testid="keep-open">{f.addEmail}</button>
          {onNotNow && <button type="button" onClick={onNotNow} className={later} data-testid="keep-later">{f.notNow}</button>}
        </div>
      )}
    </div>
  );
}

// Téléphone partagé : passer la main à quelqu'un d'autre. Sans e-mail, le score du joueur en cours est perdu : on le dit avant.
export function OtherPlayer({ lang, username, onLeave }: { lang: QuizLang; username: string; onLeave: () => void }) {
  const f = QUIZ_FREE_UI[lang];
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className="mt-4 inline-flex min-h-[44px] items-center text-left text-[14px] font-medium text-accent hover:underline" data-testid="other-player">{fillFree(f.other, { u: username })}</button>;
  return (
    <div className="mt-4 rounded-lg border border-borderStrong px-4 py-3" role="alert">
      <p className="text-[14.5px] text-text">{fillFree(f.otherWarn, { u: username })}</p>
      <div className="mt-2.5 flex flex-wrap gap-2.5">
        <button type="button" onClick={onLeave} className={secondary} data-testid="other-yes">{f.otherYes}</button>
        <button type="button" onClick={() => setAsk(false)} className={secondary}>{f.otherNo}</button>
      </div>
    </div>
  );
}

// Le pays proposé d'avance était le mauvais : le corriger, jusqu'à la troisième partie (migration 104).
export function CountryFix({ lang, countries, sb, current, onSaved }: { lang: QuizLang; countries: Country[]; sb: SupabaseClient | null; current: string | null | undefined; onSaved: (id: string) => void }) {
  const sh = QUIZ_SHEET_UI[lang], g = QUIZ_GUEST_UI[lang];
  const [open, setOpen] = useState(false);
  const [nat, setNat] = useState(current ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!open) return <button type="button" onClick={() => { setNat(current ?? ''); setError(''); setOpen(true); }} className="mt-2 flex min-h-[44px] items-center text-left text-[14px] font-medium text-accent hover:underline" data-testid="nat-open">{sh.wrong}</button>;
  const list = countries.map((c) => ({ id: c.id, iso: c.iso, name: countryName(c.iso, lang, c.name) })).sort((a, b) => a.name.localeCompare(b.name, localeOf(lang)));
  const save = async () => {
    if (!sb || busy) return;
    if (nat === current) return setOpen(false);
    setBusy(true);
    const { error: err } = await sb.rpc('quiz_change_nationality', { p_nat: nat });
    setBusy(false);
    if (err) return setError(sh.failed);
    setOpen(false);
    onSaved(nat);
  };
  return (
    <div className="mt-3 rounded-lg border border-borderStrong px-4 py-3" data-testid="nat-form">
      <label className="block text-[14px] font-medium text-text">{g.country}
        <select value={nat} onChange={(e) => setNat(e.target.value)} className={field} data-testid="nat-select">
          {list.map((c) => <option key={c.id} value={c.id}>{`${flagEmoji(c.iso)} ${c.name}`.trim()}</option>)}
        </select>
      </label>
      <p className="mt-2 text-[13.5px] text-textSecondary">{sh.wrongNote}</p>
      {error && <p role="alert" className={alertBox}>{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={save} disabled={busy} className={primary} data-testid="nat-save">{sh.save}</button>
        <button type="button" onClick={() => setOpen(false)} disabled={busy} className={secondary}>{QUIZ_FREE_UI[lang].notNow}</button>
      </div>
    </div>
  );
}

// Limite du jour atteinte sans e-mail : l'encadré placé en haut du résultat (maquette validée le 29 déc. 2026).
// La partie qui vient d'être jouée n'a pas compté ; un e-mail lève la limite pour les suivantes. On ne bloque personne.
export function LimitCard({ lang, sb, onSaved, points, pointsLabel }: { lang: QuizLang; sb: SupabaseClient | null; onSaved: () => void; points?: string | null; pointsLabel?: string }) {
  const l = QUIZ_LIMIT_UI[lang], n = String(GUEST_DAILY_GAMES);
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 rounded-xl border-2 border-accent bg-panel px-4 py-4" data-testid="limited">
      <p className="text-[12.5px] font-bold uppercase tracking-wide text-accent">{fillFree(l.tag, { n })}</p>
      <h3 className="mt-1.5 font-serif text-[21px] font-semibold leading-snug text-text">{fillFree(l.title, { n })}</h3>
      {points && <p className="mt-2 inline-flex items-baseline gap-2 rounded-lg bg-panel2 px-3 py-1.5" data-testid="limit-points"><span className="text-[22px] font-bold tabular-nums text-text">{points}</span><span className="text-[13.5px] text-textSecondary">{pointsLabel}</span></p>}
      <p className="mt-2 text-[15px] leading-relaxed text-textSecondary">{fillFree(l.text, { n })}</p>
      {open ? <div className="mt-3 border-t border-border pt-3"><KeepScore lang={lang} sb={sb} open plain onSaved={onSaved} doneText={l.saved} /></div> : (
        <button type="button" onClick={() => setOpen(true)} className={primary + ' mt-3.5 w-full'} data-testid="limit-go">{l.go}</button>
      )}
      <p className="mt-2.5 text-[13px] leading-snug text-textMuted">{l.note}</p>
    </div>
  );
}
