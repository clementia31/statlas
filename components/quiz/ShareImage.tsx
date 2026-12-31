'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { localeOf, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_RACE_UI } from '@/lib/quiz-race-i18n';
import { drawShareCard, type ShareCard } from '@/lib/share-card';

const SERIF = '"Source Serif 4", Georgia, serif';
const SANS = 'Inter, system-ui, sans-serif';
export const SHARE_SITE = 'statlasresearch.com/quiz';
// Adresse mise dans un message partagé : l'étiquette dit au tableau de suivi que la visite vient d'un partage (31 déc. 2026).
// L'image, elle, garde l'adresse courte.
export const shareLink = (tag: string) => `https://www.${SHARE_SITE}?utm_source=${tag}`;

// Bouton « partager en image ». L'image s'affiche d'abord : le joueur voit ce qu'il publie, et peut toujours l'enregistrer
// en gardant le doigt dessus dans les navigateurs (Facebook, Instagram) qui n'ont ni partage ni téléchargement.
export default function ShareImage({ lang, card, draw, label, className }: { lang: QuizLang; card: ShareCard | { title: string; note: string }; draw?: (serif: string, sans: string) => Promise<Blob>; label: string; className: string }) {
  const t = QUIZ_RACE_UI[lang];
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    let off = false; let made = '';
    setFailed(false); setFile(null); setUrl('');
    (draw ? draw(SERIF, SANS) : drawShareCard(card as ShareCard, SERIF, SANS)).then((blob) => {
      if (off) return;
      made = URL.createObjectURL(blob);
      setFile(new File([blob], 'know-the-world.png', { type: 'image/png' })); setUrl(made);
    }).catch(() => { if (!off) setFailed(true); });
    const opener = openRef.current;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', key);
    const before = document.body.style.overflow; document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => { off = true; if (made) URL.revokeObjectURL(made); document.removeEventListener('keydown', key); document.body.style.overflow = before; opener?.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const canShare = !!file && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file] });
  const share = async () => { try { if (file) await navigator.share({ files: [file], text: shareLink('share-image') }); } catch { /* partage annulé par le joueur */ } };
  const main = 'inline-flex h-12 items-center rounded-lg px-5 text-[15.5px] font-semibold';

  return (
    <>
      <button ref={openRef} type="button" onClick={() => setOpen(true)} className={className} data-testid="share-image">{label}</button>
      {open && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-text/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label={label} lang={localeOf(lang)} className="flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-xl bg-panel p-4">
            <div className="flex min-h-[200px] items-center justify-center">
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt={`${card.title.replaceAll(' · ', ', ')}. ${card.note}`} className="max-h-[58vh] w-auto rounded-lg border border-border" data-testid="share-preview" />
              ) : <p role="status" className="text-[15px] text-textSecondary">{failed ? t.failed : t.making}</p>}
            </div>
            {url && <p className="mt-3 text-center text-[13.5px] text-textSecondary">{t.hint}</p>}
            <div className="mt-3 flex flex-wrap justify-center gap-2.5">
              {canShare && <button type="button" onClick={share} className={`${main} bg-accent text-white`}>{t.share}</button>}
              {url && <a href={url} download="know-the-world.png" className={`${main} ${canShare ? 'border border-borderStrong bg-panel text-text' : 'bg-accent text-white'}`}>{t.save}</a>}
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} className={`${main} border border-borderStrong bg-panel text-text`}>{t.close}</button>
            </div>
          </div>
        </div>, document.body)}
    </>
  );
}
