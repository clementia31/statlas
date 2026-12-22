'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Flag from '@/components/ui/Flag';
import ShareImage, { SHARE_SITE } from '@/components/quiz/ShareImage';
import { HATCH, MAP_REGIONS, MEDALS, NOT_RANKED, inRegion, layoutMap, loadWorld, type MapFeature, type MapRegion } from '@/lib/quiz-map';
import { QUIZ_MAP_UI, regionName } from '@/lib/quiz-map-i18n';
import { QUIZ_RACE_UI } from '@/lib/quiz-race-i18n';
import { countryName, type QuizLang } from '@/lib/quiz-i18n';
import type { QuizRankRow } from '@/lib/quiz';

// Carte du classement affiché (thème choisi au-dessus). Rien n'est lu dans la base : les rangs sont déjà dans la page,
// et le fond de carte (130 Ko) n'est demandé que lorsque la carte approche de l'écran.
export default function QuizMap({ lang, ranking, home, title, detail }: { lang: QuizLang; ranking: QuizRankRow[]; home: string; title: string; detail: (row: QuizRankRow) => string }) {
  const t = QUIZ_MAP_UI[lang];
  const [region, setRegion] = useState<MapRegion>('world');
  const [world, setWorld] = useState<MapFeature[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState('');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const size = new ResizeObserver(() => setWidth(Math.round(el.clientWidth))); size.observe(el);
    const near = new IntersectionObserver((x) => { if (!x.some((e) => e.isIntersecting)) return; near.disconnect(); loadWorld().then(setWorld).catch(() => setFailed(true)); }, { rootMargin: '500px' });
    near.observe(el);
    return () => { size.disconnect(); near.disconnect(); };
  }, []);

  const ranks = useMemo(() => new Map(ranking.map((x) => [x.iso.toLowerCase(), x.rank])), [ranking]);
  const height = Math.round(width * (region === 'world' ? 0.49 : 0.72));
  const m = useMemo(() => (world && width > 0 ? layoutMap(world, region, ranks, ranking.length, width, height, { min: width < 500 ? 10 : 12, max: width < 500 ? 16 : 24, reach: width < 500 ? 4 : 10 }) : null), [world, region, ranks, ranking.length, width, height]);

  const here = ranking.filter((x) => inRegion(region, x.iso));
  const name = regionName(region, lang);
  const full = region === 'world' ? title : `${title} ${name}`;
  const iso = picked || (home && inRegion(region, home) ? home : '');
  const row = ranking.find((x) => x.iso.toLowerCase() === iso);
  const top = here.slice(0, 10).map((x) => ({ iso: x.iso, name: countryName(x.iso, lang, x.country), rank: x.rank }));

  return (
    <div className="mt-8" data-testid="quiz-map">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="font-serif text-[19px] font-semibold">{t.title}</h3>
        <label className="flex max-w-full items-center gap-2 text-[14px] text-textSecondary">{t.region}
          <select value={region} onChange={(e) => { setRegion(e.target.value as MapRegion); setPicked(''); }} className="h-11 min-w-0 rounded-lg border border-borderStrong bg-panel px-3 text-[15px] font-medium text-text">
            {MAP_REGIONS.map((r) => <option key={r} value={r}>{regionName(r, lang)}</option>)}
          </select>
        </label>
      </div>
      <div ref={box} className="mt-3 overflow-hidden" style={{ minHeight: height || 160 }}>
        {m ? (
          <svg viewBox={`0 0 ${m.w} ${m.h}`} width={m.w} height={m.h} role="img" aria-label={`${full}. ${top.map((x) => `${x.rank} ${x.name}`).join(', ')}`} className="block" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            <defs><pattern id="quiz-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill={HATCH[0]} /><line x1="0" y1="0" x2="0" y2="5" stroke={HATCH[1]} strokeWidth="1.6" /></pattern></defs>
            {m.shapes.map((s, i) => <path key={i} d={s.d} fill={s.kind === 'disputed' ? 'url(#quiz-hatch)' : s.fill} stroke="#F7F5EF" strokeWidth={0.7} onClick={s.iso ? () => setPicked(s.iso) : undefined} className={s.iso ? 'cursor-pointer' : undefined} />)}
            {iso && m.shapes.filter((s) => s.iso === iso).map((s) => <path key={s.iso} d={s.d} fill="none" stroke="#15171A" strokeWidth={1.8} pointerEvents="none" />)}
            {m.dots.map((d) => <circle key={d.iso} cx={d.x} cy={d.y} r={d.r} fill={d.fill} stroke="#5B6270" strokeWidth={0.8} onClick={() => setPicked(d.iso)} className="cursor-pointer" />)}
            {m.pills.map((p) => <line key={p.iso} x1={p.cx} y1={p.cy} x2={p.x} y2={p.y} stroke="#3F4550" strokeWidth={1} pointerEvents="none" />)}
            {m.pills.map((p) => <g key={p.iso} onClick={() => setPicked(p.iso)} className="cursor-pointer"><rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} rx={3} fill={p.fill} stroke="#F7F5EF" /><text x={p.x} y={p.y + p.size * 0.36} textAnchor="middle" fontSize={p.size} fontWeight={700} fill={p.ink}>{p.text}</text></g>)}
            {m.labels.map((l) => <text key={l.iso} x={l.x} y={l.y + l.size * 0.36} textAnchor="middle" fontSize={l.size} fontWeight={700} fill={l.ink} pointerEvents="none">{l.text}</text>)}
          </svg>
        ) : <p role="status" className="py-14 text-center text-[15px] text-textSecondary">{failed ? t.failed : t.loading}</p>}
      </div>
      <p role="status" data-testid="map-pick" className="mt-2 flex min-h-[28px] flex-wrap items-center gap-x-2.5 text-[15px] text-textSecondary">
        {here.length === 0 && !picked ? t.empty : !iso ? t.hint : <><Flag iso={iso} /><strong className="font-semibold text-text">{countryName(iso, lang, row?.country ?? iso.toUpperCase())}</strong>{row ? <><span className="font-semibold text-text">{t.rank(row.rank)}</span><span>{detail(row)}</span></> : <span>{t.notRanked}</span>}</>}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-textSecondary">
        <span className="flex items-center gap-1.5" aria-hidden="true">{MEDALS.map((c, i) => <span key={c} className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11.5px] font-bold text-text" style={{ background: c }}>{i + 1}</span>)}</span>
        <span className="flex items-center gap-2">{t.first}<span aria-hidden="true" className="h-3 w-24 rounded-full" style={{ background: 'linear-gradient(90deg,#12502B,#2E8B4E 25%,#CBE7C3 50%,#F7CFC7 50%,#D9584A 78%,#7F1510)' }} />{t.last}</span>
        <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm" style={{ background: NOT_RANKED, boxShadow: 'inset 0 0 0 1px #CFCABD' }} />{t.notRanked}</span>
        <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm" style={{ background: `repeating-linear-gradient(45deg,${HATCH[0]} 0 2px,${HATCH[1]} 2px 3.5px)` }} />{t.disputed}</span>
      </div>
      {here.length > 0 && <ShareImage lang={lang} label={t.share} card={{ title: full, note: t.note }} className="mt-4 inline-flex h-12 items-center rounded-lg border border-borderStrong bg-panel px-5 text-[15.5px] font-semibold text-text"
        draw={async (serif, sans) => (await import('@/lib/quiz-map-card')).drawMapCard({ region, title: full, note: t.note, ranks, total: ranking.length, rows: top, site: SHARE_SITE, play: QUIZ_RACE_UI[lang].play }, serif, sans)} />}
    </div>
  );
}
