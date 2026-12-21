'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { QuizScore } from '@/lib/quiz';
import { QUIZ_UI, localeOf, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_SCORE_UI } from '@/lib/quiz-score-i18n';
import { RematchInbox } from '@/components/quiz/QuizRematch';

// Carte du joueur (migration 069) : total de points, meilleur strike, part des points possibles, comparaison avec les autres joueurs
// quand elle a un sens (50 réponses, 100 joueurs), puis ses trois meilleurs thèmes et les trois à travailler.
export function ScoreCard({ lang, score }: { lang: QuizLang; score: QuizScore }) {
  const s = QUIZ_SCORE_UI[lang];
  const themes = QUIZ_UI[lang].themes as Record<string, string>;
  const nf = new Intl.NumberFormat(localeOf(lang));
  const me = score.me;
  if (!me) return null;
  const best = score.themes.slice(0, 3);
  // Les moins bons, du plus faible au moins faible, sans reprendre un thème déjà cité parmi les meilleurs.
  const weak = score.themes.slice(Math.max(3, score.themes.length - 3)).reverse();
  const list = (title: string, rows: QuizScore['themes']) => (
    <div className="min-w-0 flex-1">
      <h4 className="text-[13px] font-semibold uppercase tracking-wide text-textMuted">{title}</h4>
      <ul className="mt-1 divide-y divide-border">
        {rows.map((r) => (
          <li key={r.theme} className="flex items-baseline justify-between gap-3 py-1.5 text-[15px]">
            <span>{themes[r.theme] ?? r.theme}</span>
            <span className="tabular-nums font-semibold">{nf.format(r.pct)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <section aria-labelledby="my-score-title" className="mt-6 rounded-xl border border-border bg-panel p-4 sm:p-6" data-testid="score-card">
      <h3 id="my-score-title" className="font-serif text-[20px] font-semibold">{s.title}</h3>
      <dl className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-lg bg-panel2 px-3.5 py-3">
          <dt className="text-[13px] text-textSecondary">{s.total}</dt>
          <dd className="font-serif text-[26px] font-semibold tabular-nums" data-testid="score-total">{nf.format(me.points)}</dd>
        </div>
        <div className="rounded-lg bg-panel2 px-3.5 py-3">
          <dt className="text-[13px] text-textSecondary">{s.bestStrike}</dt>
          <dd className="font-serif text-[26px] font-semibold tabular-nums" data-testid="score-best">×{nf.format(me.best_strike)}</dd>
        </div>
      </dl>
      {me.pct !== null && <p className="mt-3 text-[15px] font-medium text-text">{s.share(nf.format(me.pct))}</p>}
      <p className="mt-0.5 text-[14.5px] text-textSecondary">
        {me.better_than !== null ? s.better(nf.format(me.better_than)) : me.answers_needed > 0 ? s.needAnswers(me.answers_needed) : s.needPlayers}
      </p>
      {score.themes.length === 0 ? (
        <p className="mt-3 text-[14.5px] text-textSecondary">{s.themesEmpty}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:gap-8">
          {list(s.best, best)}
          {weak.length > 0 && list(s.weak, weak)}
        </div>
      )}
      <p className="mt-3 text-[13.5px] text-textMuted">{s.strikeHint}</p>
    </section>
  );
}

// La même carte hors partie : une seule lecture à l'ouverture de la page pour un joueur connecté.
export function MyScore({ sb, lang, refreshKey, onRematch }: { sb: SupabaseClient | null; lang: QuizLang; refreshKey: number; onRematch: () => void }) {
  const [score, setScore] = useState<QuizScore | null>(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!sb) return;
    let off = false;
    sb.rpc('get_my_quiz_score').then(({ data }) => { if (!off && data) setScore(data as QuizScore); });
    return () => { off = true; };
  }, [sb, refreshKey, again]);
  // Les revanches reçues montent en haut de l'écran (emplacement prévu par QuizGame), pour ne pas être ratées sur téléphone.
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => { setSlot(document.getElementById('quiz-rematch-slot')); }, [score]);
  if (!score) return null;
  const inbox = <RematchInbox sb={sb} lang={lang} rematch={score.rematch} onPlay={onRematch} onChange={() => setAgain((n) => n + 1)} />;
  return (
    <>
      {slot ? createPortal(inbox, slot) : inbox}
      {score.me && <ScoreCard lang={lang} score={score} />}
    </>
  );
}
