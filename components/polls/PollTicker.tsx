'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { TickerItem } from '@/lib/polls';

// Bandeau défilant des questions en cours, présent sur toutes les pages (Gazette comprise).
// Il ne se ferme pas ; le bouton pause arrête seulement le défilement (accessibilité).
// Les questions sont triées ici, à l'heure réelle du visiteur : la page elle-même peut dater d'une heure.
// Le premier affichage reprend l'heure à laquelle la page a été préparée (renderedAt) : le bandeau est déjà dans la page
// reçue, sans saut de mise en page ; l'heure du visiteur prend le relais juste après.
export default function PollTicker({ items, renderedAt, paper = false }: { items: TickerItem[]; renderedAt: number; paper?: boolean }) {
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(renderedAt);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const at = now;
  const shown = items.filter((i) => Date.parse(i.opens_at) <= at && Date.parse(i.ends_at) > at - 2 * 86400000);
  if (shown.length === 0) return null;

  const tone = paper
    ? { bar: 'border-ink bg-paper text-ink', label: 'text-press', muted: 'text-inkMuted', link: 'hover:text-press', q: 'font-headline italic' }
    : { bar: 'border-border bg-panel text-text', label: 'text-accent', muted: 'text-textMuted', link: 'hover:text-accent', q: 'font-serif' };

  // Chaque moitié répète la liste assez de fois pour remplir un grand écran : la boucle n'a alors aucune couture.
  const reps = Math.max(1, Math.ceil(6 / shown.length));
  const half = (copy: boolean) =>
    Array.from({ length: reps }, (_, r) => {
      const hidden = copy || r > 0;
      return (
        <ul key={r} aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
          {shown.map((i) => {
            const open = at < Date.parse(i.ends_at);
            return (
              <li key={i.slug} className="shrink-0">
                <Link href={`/polls#${i.slug}`} tabIndex={hidden ? -1 : undefined} className={`inline-flex h-11 items-center gap-2 whitespace-nowrap px-6 text-[14px] ${tone.link}`}>
                  <span className={`text-[11.5px] font-semibold uppercase tracking-[0.14em] ${tone.label}`}>{open ? 'Open poll' : 'Poll closed'}</span>
                  <span className={`text-[15px] ${tone.q}`}>{i.question}</span>
                  {i.votes > 0 && <span className={tone.muted}>· {i.votes.toLocaleString('en-US')} {i.votes === 1 ? 'vote' : 'votes'}</span>}
                  <span className="font-semibold underline underline-offset-4">{open ? 'Vote' : 'See the result'}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      );
    });

  return (
    <aside aria-label="Polls" className={`flex items-stretch border-b ${tone.bar}`}>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Resume the polls banner' : 'Pause the polls banner'}
        className={`flex h-11 w-11 shrink-0 items-center justify-center border-r ${paper ? 'border-ink' : 'border-border'} ${tone.link}`}
      >
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          {paused ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
        </svg>
      </button>
      <div className="poll-ticker min-w-0 flex-1 overflow-hidden" data-paused={paused ? 'true' : 'false'}>
        <div className="poll-ticker-track flex w-max" style={{ animationDuration: `${shown.length * reps * 14}s` }}>
          <div className="poll-ticker-half flex shrink-0">{half(false)}</div>
          <div className="poll-ticker-half flex shrink-0" aria-hidden="true">{half(true)}</div>
        </div>
      </div>
    </aside>
  );
}
