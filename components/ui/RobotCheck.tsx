'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { TURNSTILE_SITE_KEY } from '@/lib/site';

// Test anti-robot (Cloudflare Turnstile) du formulaire d'inscription et de connexion.
// Sans clé de site (lib/site.ts), rien n'est affiché et rien n'est chargé : le formulaire reste celui d'avant.
// Un jeton ne sert qu'une fois : le formulaire appelle reset() après chaque essai pour en obtenir un neuf.
export const ROBOT_CHECK_ON = TURNSTILE_SITE_KEY !== '';
export type RobotCheckHandle = { reset: () => void };

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
// Langues du jeu → codes attendus par Cloudflare.
const LANG: Record<string, string> = { pt: 'pt-br', zh: 'zh-cn' };

let loading: Promise<void> | null = null;
function load(): Promise<void> {
  if ((window as any).turnstile) return Promise.resolve();
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { loading = null; reject(new Error('turnstile')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

const RobotCheck = forwardRef<RobotCheckHandle, { lang?: string; quiet?: boolean; onToken: (token: string) => void; onFail?: () => void }>(function RobotCheck({ lang = 'en', quiet = false, onToken, onFail }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  const cb = useRef({ onToken, onFail });
  cb.current = { onToken, onFail };

  useImperativeHandle(ref, () => ({
    reset: () => {
      cb.current.onToken('');
      try { if (id.current !== null) (window as any).turnstile?.reset(id.current); } catch {}
    },
  }));

  useEffect(() => {
    if (!ROBOT_CHECK_ON) return;
    let off = false;
    load()
      .then(() => {
        if (off || !box.current) return;
        id.current = (window as any).turnstile.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          // Discret : la case n'apparaît que si Cloudflare a besoin d'un geste du visiteur.
          appearance: quiet ? 'interaction-only' : 'always',
          language: LANG[lang] ?? lang,
          callback: (token: string) => cb.current.onToken(token),
          'expired-callback': () => cb.current.onToken(''),
          'error-callback': () => { cb.current.onToken(''); cb.current.onFail?.(); },
        });
      })
      .catch(() => cb.current.onFail?.());
    return () => {
      off = true;
      try { if (id.current !== null) (window as any).turnstile?.remove(id.current); } catch {}
      id.current = null;
    };
  }, [lang, quiet]);

  if (!ROBOT_CHECK_ON) return null;
  return <div ref={box} className={quiet ? '' : 'mt-4 min-h-[65px]'} data-testid="robot-check" />;
});

export default RobotCheck;
