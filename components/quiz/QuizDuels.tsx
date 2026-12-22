'use client';

import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { geoCentroid, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { isoNumeric } from '@/lib/iso';
import { QUIZ_UI, countryName, localeOf, optionText, questionText, type QuizI18n, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';
import { QUIZ_DUEL_UI } from '@/lib/quiz-duel-i18n';
import type { QuizDuelEnd, QuizOpponent } from '@/lib/quiz';

// Duels du jeu : tableau de score, drapeaux des deux joueurs sur les réponses, issue du duel, et « My duels »
// (carte du monde et historique). Un duel se joue en différé : le second joueur répond aux cinq questions du premier.

const secondary = 'inline-flex h-11 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';
const GREEN = '#1C7C4A';
const RED = '#B42318';

export function flagSrc(iso: string, w: 80 | 320 = 80) {
  return `https://flagcdn.com/w${w}/${iso.toLowerCase()}.png`;
}

function MiniFlag({ iso, className = 'h-[18px] w-[26px]' }: { iso: string | null | undefined; className?: string }) {
  if (!iso) return <span className={`${className} inline-block shrink-0 rounded-sm border border-border bg-panel2`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={flagSrc(iso)} alt="" className={`${className} inline-block shrink-0 rounded-sm border border-border object-cover`} />;
}

// Score du duel au-dessus de la question : le joueur et son pays à gauche, l'adversaire à droite.
export function DuelBoard({ lang, myIso, myScore, opponent, theirScore, botLevel, replay }: { lang: QuizLang; myIso: string | null; myScore: number; opponent: QuizOpponent; theirScore: number; botLevel?: string; replay?: boolean }) {
  const d = QUIZ_DUEL_UI[lang];
  return (
    <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-border pb-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[13.5px] text-textSecondary">
          <MiniFlag iso={myIso} />
          <span className="truncate">{d.you}</span>
        </div>
        <div className="font-serif text-[34px] font-semibold leading-none text-green">{myScore}</div>
      </div>
      <div className="text-[12px] font-semibold uppercase tracking-wide text-textMuted">vs</div>
      <div className="min-w-0 text-right">
        <div className="flex items-center justify-end gap-2 text-[13.5px] text-textSecondary">
          <span className="truncate">{countryName(opponent.iso, lang, opponent.country)}</span>
          <MiniFlag iso={opponent.iso} />
        </div>
        <div className="flex items-center justify-end gap-2">
          {botLevel && <BotBadge lang={lang} level={botLevel} />}
          {replay && <Tag>{d.replayTag}</Tag>}
          <span className="font-serif text-[34px] font-semibold leading-none text-textMuted">{theirScore}</span>
        </div>
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="inline-block shrink-0 rounded-full border border-borderStrong bg-panel2 px-2 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide text-textSecondary">{children}</span>;
}

// Étiquette d'un bot : toujours visible à côté de son nom ou de son score, avec son niveau.
export function BotBadge({ lang, level }: { lang: QuizLang; level: string }) {
  const d = QUIZ_DUEL_UI[lang];
  return <span className="inline-block shrink-0 rounded-full border border-borderStrong bg-panel2 px-2 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide text-textSecondary">{d.botTag} · {d.levels[level] ?? level}</span>;
}

// Pastille posée sur une réponse : le drapeau du joueur qui l'a choisie.
export function AnswerChip({ iso, label, side, good }: { iso: string | null; label: string; side: 'left' | 'right'; good: boolean }) {
  return (
    <span
      className={`absolute -top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border-[1.5px] bg-panel py-0.5 pl-1 pr-2.5 text-[12px] font-semibold ${side === 'left' ? 'left-2 max-w-[44%]' : 'right-2 max-w-[48%]'}`}
      style={{ borderColor: good ? GREEN : RED, color: good ? GREEN : RED }}
    >
      <MiniFlag iso={iso} className="h-[16px] w-[23px] rounded-full" />
      <span className="truncate">{label}</span>
    </span>
  );
}

// Nom du jeu et adresse dans le cadre : chaque capture d'écran partagée les porte.
export function BrandFooter() {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3 text-[12.5px] text-textMuted">
      <span className="font-serif text-[14px] font-semibold text-text">Know the World</span>
      <span>statlasresearch.com/quiz</span>
    </div>
  );
}

type House = { name: string; you: number; them: number; result: 'won' | 'lost' | 'tie' };

// Issue du duel sur l'écran de fin : résultat si l'adversaire avait déjà joué, sinon attente et joueur maison.
export function DuelOutcome({ lang, duel, gameId, myIso, sb, friendly = false }: { lang: QuizLang; duel: QuizDuelEnd; gameId: string; myIso: string | null; sb: SupabaseClient | null; friendly?: boolean }) {
  const d = QUIZ_DUEL_UI[lang];
  const ft = QUIZ_FRIEND_UI[lang];
  const [house, setHouse] = useState<House | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (duel.status === 'done') {
    const c = countryName(duel.opponent.iso, lang, duel.opponent.country);
    const won = duel.result === 'won';
    const tie = duel.result === 'tie';
    const lv = duel.bot ? d.levels[duel.level ?? ''] ?? duel.level ?? '' : '';
    return (
      <div className="mt-5 rounded-lg border border-border bg-panel p-4">
        <h3 className="font-serif text-[22px] font-semibold">{duel.bot ? (won ? d.botWon(lv) : tie ? d.botTie(lv) : d.botLost(lv)) : friendly ? (won ? ft.fWon : tie ? ft.fTie : ft.fLost)(duel.opponent.name) : won ? d.duelWon(c) : tie ? d.duelTie(c) : d.duelLost(c)}</h3>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
          <div className="text-center">
            <div className={`font-serif text-[42px] font-semibold leading-none ${won ? 'text-green' : 'text-textMuted'}`}>{duel.you}</div>
            <div className="mt-1.5 flex items-center justify-center gap-2 text-[14px] font-semibold"><MiniFlag iso={myIso} /> {d.you}</div>
          </div>
          <div className="text-[12px] font-semibold uppercase tracking-wide text-textMuted">vs</div>
          <div className="text-center">
            <div className={`font-serif text-[42px] font-semibold leading-none ${!won && !tie ? 'text-red' : 'text-textMuted'}`}>{duel.them}</div>
            <div className="mt-1.5 flex items-center justify-center gap-2 text-[14px] font-semibold"><MiniFlag iso={duel.opponent.iso} /> <span className="truncate">{duel.opponent.name}</span></div>
            {duel.bot && <div className="mt-1"><BotBadge lang={lang} level={duel.level ?? ''} /></div>}
          </div>
        </div>
        {duel.bot && <p className="mt-3 rounded-lg border border-border bg-panel2/60 px-3 py-2 text-center text-[14px] text-textSecondary">{d.practiceNote}</p>}
        {duel.replay && <p className="mt-3 rounded-lg border border-border bg-panel2/60 px-3 py-2 text-center text-[14px] text-textSecondary">{d.replayNote(duel.opponent.name)}</p>}
        {friendly && <p className="mt-3 rounded-lg border border-border bg-panel2/60 px-3 py-2 text-center text-[14px] text-textSecondary" data-testid="friendly-note">{ft.fNote}</p>}
        {!tie && !duel.bot && !friendly && (
          <p className="mt-3 rounded-lg border px-3 py-2 text-center text-[14.5px] font-semibold" style={{ borderColor: won ? GREEN : RED, color: won ? GREEN : RED, background: won ? '#E8F5EE' : '#FBE9E7' }}>
            {won ? d.plusWin(c) : d.plusLoss(c)}
          </p>
        )}
        {duel.by_time && <p className="mt-2 text-center text-[13px] text-textMuted">{d.byTime}</p>}
      </div>
    );
  }

  return (
    <div className="mt-5 rounded-lg border border-border bg-panel p-4">
      <h3 className="font-serif text-[20px] font-semibold">{d.waitingTitle}</h3>
      <p className="mt-1 text-[14.5px] leading-relaxed text-textSecondary">{d.waitingText}</p>
      <div className="mt-4 rounded-lg border border-dashed border-borderStrong bg-panel2/50 p-3.5">
        <span className="inline-block rounded-full border border-borderStrong px-2 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide text-textSecondary">{d.houseTag}</span>
        {house ? (
          <p role="status" className="mt-2 text-[15px] text-text">
            <strong className="font-semibold">{d.houseResult(house.name, house.them, house.you)}</strong>{' '}
            {house.result === 'won' ? d.houseWon : house.result === 'lost' ? d.houseLost : d.houseTie}
          </p>
        ) : (
          <>
            <p className="mt-2 text-[15px] font-semibold text-text">{d.houseTitle}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-textSecondary">{d.houseText}</p>
            {error && <p role="alert" className="mt-2 text-[14px] text-red">{error}</p>}
            <button
              type="button"
              disabled={busy}
              className={`mt-3 ${secondary}`}
              onClick={async () => {
                if (!sb) return;
                setBusy(true);
                setError('');
                const { data, error: err } = await sb.rpc('quiz_house_compare', { p_game: gameId });
                setBusy(false);
                if (err || !data) return setError(QUIZ_UI[lang].startFailed);
                setHouse(data as House);
              }}
            >
              {busy ? d.houseBusy : d.houseButton}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

type MapRow = { iso: string; country: string; slug: string; wins: number; losses: number; ties: number };
type DuelQuestion = { kind: string; theme: string; prompt: string; i18n?: QuizI18n; correct_idx: number; options: { label: string; iso: string }[]; you: number | null; them: number | null };
type DuelRow = { id: string; at: string; replay?: boolean; result: 'won' | 'lost' | 'tie'; by_time: boolean; you: number; them: number; opponent: QuizOpponent; questions: DuelQuestion[] };
type DuelList = { waiting: number; wins: number; losses: number; ties: number; duels: DuelRow[] };

let worldCache: any[] | null = null;

function fill(row: MapRow | undefined, mine: boolean) {
  if (mine) return '#1F4FD1';
  if (!row) return '#E4E0D4';
  const diff = row.wins - row.losses;
  return diff > 0 ? (diff >= 3 ? GREEN : '#7FBF9B') : diff < 0 ? (diff <= -2 ? RED : '#E19A92') : '#B9B6AA';
}

function Diff({ row }: { row: MapRow }) {
  const diff = row.wins - row.losses;
  const cls = diff > 0 ? 'border-green bg-[#E8F5EE] text-green' : diff < 0 ? 'border-red bg-[#FBE9E7] text-red' : 'border-borderStrong text-textSecondary';
  return <span className={`inline-block min-w-[40px] rounded-full border-[1.5px] px-2 py-0.5 text-center text-[13.5px] font-bold tabular-nums ${cls}`}>{diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : '0'}</span>;
}

// « My duels » : bilan du joueur contre les joueurs de chaque pays, sur une carte et en liste, puis l'historique.
export function MyDuels({ sb, lang, myIso, refreshKey, onGames }: { sb: SupabaseClient | null; lang: QuizLang; myIso: string | null; refreshKey: number; onGames?: (n: number | null) => void }) {
  const d = QUIZ_DUEL_UI[lang];
  const nf = useMemo(() => new Intl.NumberFormat(localeOf(lang)), [lang]);
  const [tab, setTab] = useState<'map' | 'history'>('map');
  const [rows, setRows] = useState<MapRow[] | null>(null);
  const [list, setList] = useState<DuelList | null>(null);
  const [world, setWorld] = useState<any[] | null>(worldCache);
  const [mapFailed, setMapFailed] = useState(false);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    if (!sb) return;
    let off = false;
    Promise.all([sb.rpc('get_my_duel_map'), sb.rpc('get_my_duels', { p_limit: 20 })]).then(([m, l]) => {
      if (off) return;
      setRows(((m.data as any[]) ?? []).map((r) => ({ ...r, wins: Number(r.wins), losses: Number(r.losses), ties: Number(r.ties) })));
      const j = (l.data as any) ?? {};
      // Nombre de parties jouées : absent tant que la base n'a pas la migration des bots (060).
      onGames?.(typeof j.games === 'number' ? j.games : null);
      setList({ waiting: Number(j.waiting ?? 0), wins: Number(j.wins ?? 0), losses: Number(j.losses ?? 0), ties: Number(j.ties ?? 0), duels: (j.duels as DuelRow[]) ?? [] });
    });
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb, refreshKey]);

  // Contours des pays : chargés seulement quand le joueur a au moins un duel à montrer.
  const hasDuels = !!rows && rows.length > 0;
  useEffect(() => {
    if (!hasDuels || worldCache) return;
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
      .then((r) => r.json())
      .then((topo) => {
        worldCache = (feature(topo, topo.objects.countries as any) as any).features.filter((f: any) => f.properties?.name !== 'Antarctica');
        setWorld(worldCache);
      })
      .catch(() => setMapFailed(true));
  }, [hasDuels]);

  const W = 700;
  const H = 370;
  const shapes = useMemo(() => {
    if (!world) return null;
    const projection = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'FeatureCollection', features: world } as any);
    const path = geoPath(projection as any);
    const byNum = new Map<number, MapRow>();
    for (const r of rows ?? []) {
      const n = isoNumeric(r.iso);
      if (n) byNum.set(Number(n), r);
    }
    const mine = myIso ? Number(isoNumeric(myIso)) : NaN;
    const items = world.map((f: any) => ({ d: path(f) ?? '', row: byNum.get(Number(f.id)), mine: Number(f.id) === mine, c: projection(geoCentroid(f)) as [number, number] | null }));
    const bubbles = items.filter((i) => i.row && i.c && i.row.wins !== i.row.losses).sort((a, b) => Math.abs(b.row!.wins - b.row!.losses) - Math.abs(a.row!.wins - a.row!.losses)).slice(0, 6);
    return { items, bubbles };
  }, [world, rows, myIso]);

  if (!rows || !list) return <p id="my-duels" className="mt-10 scroll-mt-24 text-[14.5px] text-textSecondary" aria-busy="true">{d.loading}</p>;

  const lead = rows.filter((r) => r.wins > r.losses);
  const trail = rows.filter((r) => r.wins < r.losses).reverse();
  const selRow = sel ? rows.find((r) => r.iso === sel) : null;
  const name = (r: { iso: string; country: string }) => countryName(r.iso, lang, r.country);
  const pick = (q: DuelQuestion, idx: number | null) => (idx === null || idx < 0 || !q.options[idx] ? d.noAnswer : optionText(lang, q.i18n, idx, q.options[idx].iso, q.options[idx].label));

  return (
    <section id="my-duels" aria-labelledby="my-duels-title" className="mt-12 scroll-mt-24">
      <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">{d.myDuels}</p>
      <h2 id="my-duels-title" className="mt-1 border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{d.myDuelsTitle}</h2>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-border bg-panel px-3 py-2.5"><b className="block font-serif text-[26px] text-green">{nf.format(list.wins)}</b><span className="text-[12.5px] text-textMuted">{d.duelsWon}</span></div>
        <div className="rounded-xl border border-border bg-panel px-3 py-2.5"><b className="block font-serif text-[26px] text-red">{nf.format(list.losses)}</b><span className="text-[12.5px] text-textMuted">{d.duelsLost}</span></div>
        <div className="rounded-xl border border-border bg-panel px-3 py-2.5"><b className="block font-serif text-[26px]">{nf.format(rows.length)}</b><span className="text-[12.5px] text-textMuted">{d.countriesMet}</span></div>
      </div>
      {list.waiting > 0 && <p className="mt-3 text-[14px] text-textSecondary">{d.waitingCount(nf.format(list.waiting))}</p>}

      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-5 text-[15px] text-textSecondary">{d.noDuels}</p>
      ) : (
        <>
          <div role="tablist" aria-label={d.myDuels} className="mt-4 inline-flex rounded-lg border border-borderStrong p-0.5">
            {(['map', 'history'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={tab === m} onClick={() => setTab(m)} className={`h-10 rounded-md px-4 text-[14px] ${tab === m ? 'bg-text font-semibold text-white' : 'text-textSecondary hover:text-text'}`}>
                {m === 'map' ? d.tabMap : d.tabHistory}
              </button>
            ))}
          </div>

          {tab === 'map' ? (
            <div className="mt-3">
              {mapFailed ? (
                <p className="rounded-xl border border-border bg-panel px-4 py-3 text-[14.5px] text-textSecondary">{d.mapFailed}</p>
              ) : (
                <div className="rounded-xl border border-border bg-panel p-2">
                  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={d.myDuelsTitle} className="block h-auto w-full">
                    {shapes?.items.map((i, k) => (
                      <path
                        key={k}
                        d={i.d}
                        fill={fill(i.row, i.mine)}
                        stroke="#fff"
                        strokeWidth={0.6}
                        className={i.row ? 'cursor-pointer' : undefined}
                        onClick={i.row ? () => setSel(i.row!.iso) : undefined}
                      >
                        {i.row && <title>{`${name(i.row)}: ${d.record(String(i.row.wins), String(i.row.losses))}`}</title>}
                      </path>
                    ))}
                    {shapes?.bubbles.map((b, k) => {
                      const diff = b.row!.wins - b.row!.losses;
                      const col = diff > 0 ? GREEN : RED;
                      return (
                        <g key={k} className="cursor-pointer" onClick={() => setSel(b.row!.iso)}>
                          <rect x={b.c![0] - 16} y={b.c![1] - 11} width={32} height={22} rx={11} fill="#fff" stroke={col} strokeWidth={1.6} />
                          <text x={b.c![0]} y={b.c![1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={col}>{diff > 0 ? `+${diff}` : `−${-diff}`}</text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 px-2 pb-1 pt-2 text-[12.5px] text-textSecondary">
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm align-[-1px]" style={{ background: GREEN }} />{d.legendLead}</span>
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm align-[-1px]" style={{ background: RED }} />{d.legendTrail}</span>
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm align-[-1px]" style={{ background: '#B9B6AA' }} />{d.legendLevel}</span>
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm align-[-1px]" style={{ background: '#1F4FD1' }} />{d.legendYou}</span>
                  </div>
                </div>
              )}
              <div role="status" className="mt-3 rounded-xl border border-border bg-panel px-4 py-3 text-[14.5px]">
                {selRow ? (
                  <span className="flex items-center gap-3">
                    <MiniFlag iso={selRow.iso} />
                    <span className="min-w-0 flex-1"><strong className="font-semibold text-text">{d.against(name(selRow))}</strong><br /><span className="text-textSecondary">{d.record(nf.format(selRow.wins), nf.format(selRow.losses))}</span></span>
                    <Diff row={selRow} />
                  </span>
                ) : (
                  <span className="text-textSecondary">{d.tapCountry}</span>
                )}
              </div>
              {[{ title: d.whereLead, items: lead }, { title: d.whereTrail, items: trail }].map((g) => g.items.length > 0 && (
                <div key={g.title} className="mt-5">
                  <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-textMuted">{g.title}</h3>
                  <ul className="mt-1 divide-y divide-border">
                    {g.items.map((r) => (
                      <li key={r.iso}>
                        <button type="button" onClick={() => setSel(r.iso)} className="flex min-h-[44px] w-full items-center gap-3 py-2 text-left text-[15px] hover:text-accent">
                          <MiniFlag iso={r.iso} />
                          <span className="min-w-0 flex-1 truncate font-medium">{name(r)}</span>
                          <span className="shrink-0 text-[13px] text-textMuted">{d.record(nf.format(r.wins), nf.format(r.losses))}</span>
                          <Diff row={r} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-panel">
              {list.duels.map((x) => (
                <li key={x.id} className="px-4 py-3">
                  <div className="flex items-center gap-3 text-[15px]">
                    <span className={`inline-block min-w-[62px] rounded-full border-[1.5px] px-2 py-0.5 text-center text-[12.5px] font-bold ${x.result === 'won' ? 'border-green bg-[#E8F5EE] text-green' : x.result === 'lost' ? 'border-red bg-[#FBE9E7] text-red' : 'border-borderStrong text-textSecondary'}`}>
                      {x.result === 'won' ? d.won : x.result === 'lost' ? d.lost : d.tie}
                    </span>
                    <MiniFlag iso={x.opponent.iso} />
                    <span className="min-w-0 flex-1 truncate"><strong className="font-semibold">{x.opponent.name}</strong> <span className="text-textMuted">· {name(x.opponent)}{x.replay ? ` · ${d.replayTag}` : ''}</span></span>
                    <span className="shrink-0 font-serif text-[18px] font-semibold tabular-nums">{x.you}–{x.them}</span>
                  </div>
                  <details className="mt-1.5">
                    <summary className="inline-flex min-h-[36px] cursor-pointer items-center text-[13.5px] font-medium text-accent">{d.details}</summary>
                    {x.by_time && <p className="mt-1 text-[13px] text-textMuted">{d.byTime}</p>}
                    <ol className="mt-1 space-y-2 text-[14px]">
                      {x.questions.map((q, i) => (
                        <li key={i}>
                          <p className="font-medium text-text">{questionText(lang, q.kind, q.prompt, q.kind === 'flag' ? q.options[q.correct_idx]?.iso : null, true, q.i18n)}</p>
                          <p className="text-textSecondary">
                            <span className={q.you === q.correct_idx ? 'font-semibold text-green' : 'font-semibold text-red'}>{q.you === q.correct_idx ? '✓' : '✗'}</span> {d.you}: {pick(q, q.you)}
                            <span className="mx-2 text-textMuted">·</span>
                            <span className={q.them === q.correct_idx ? 'font-semibold text-green' : 'font-semibold text-red'}>{q.them === q.correct_idx ? '✓' : '✗'}</span> {x.opponent.name}: {pick(q, q.them)}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
