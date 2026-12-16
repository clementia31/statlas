import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

// Fabrique d'une question, commune au formulaire du Studio, à l'import collé et à la porte des propositions.
// « Guess the stat » : la bonne réponse est toujours calculée depuis la base, jamais fournie par l'appelant.

export type PollInput = {
  type: 'guess' | 'debate';
  question: string;
  indicator?: string; // slug
  year?: number;
  countries?: string[]; // identifiants, slugs ou noms anglais
  answer?: 'highest' | 'lowest';
  options?: string[];
  article?: string; // identifiant ou slug
  opens: { date: string; time: string }; // heure de Paris
  closes: { date: string; time: string };
  banner: boolean;
  publish: boolean;
  proposedBy?: 'claude';
  note?: string;
};

export type PollBuilt = { ok: true; id: string; slug: string; answer: string | null } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Heure de Paris -> instant UTC, été comme hiver.
export function parisToIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = new Date(`${date}T${time}:00Z`);
  if (Number.isNaN(guess.getTime())) return null;
  const shown = new Date(guess.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const asUtc = new Date(guess.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(guess.getTime() - (shown.getTime() - asUtc.getTime())).toISOString();
}

type CountryRow = { id: string; slug: string; name_default: string };

export async function loadCountryRows(db: SupabaseClient): Promise<CountryRow[]> {
  const { data } = await db.from('entities').select('id, slug, name_default').eq('entity_type', 'country').not('iso_code', 'is', null).limit(1000);
  return (data as CountryRow[]) ?? [];
}

export async function buildPoll(db: SupabaseClient, input: PollInput, countryRows?: CountryRow[]): Promise<PollBuilt> {
  const fail = (error: string): PollBuilt => ({ ok: false, error });
  const question = String(input.question ?? '').trim().replace(/\s+/g, ' ');
  const opens = parisToIso(input.opens.date, input.opens.time);
  const closes = parisToIso(input.closes.date, input.closes.time);
  if (question.length < 5 || question.length > 300) return fail('Write the question (5 to 300 characters).');
  if (!opens || !closes) return fail('Give an opening and a closing date.');
  if (Date.parse(closes) <= Date.parse(opens)) return fail('The poll must close after it opens.');
  if (Date.parse(closes) <= Date.now()) return fail('The closing date is already past.');

  let options: { label: string; entity_id: string | null; position: number; is_correct: boolean }[] = [];
  let indicator_id: string | null = null;
  let data_year: number | null = null;
  let answer: string | null = null;

  if (input.type === 'guess') {
    const year = Number(input.year);
    const wanted = Array.from(new Set((input.countries ?? []).map((c) => String(c).trim()).filter(Boolean)));
    if (wanted.length < 2 || wanted.length > 4) return fail('Choose two to four different countries.');
    if (!Number.isInteger(year) || year < 1000 || year > 2100) return fail('Give the year of the data.');
    const { data: ind } = await db.from('indicators').select('id, slug, name_default').eq('slug', String(input.indicator ?? '')).maybeSingle();
    if (!ind) return fail(`Unknown indicator: ${input.indicator || 'none given'}.`);
    const all = countryRows ?? (await loadCountryRows(db));
    const rows: { id: string; slug: string; name_default: string }[] = [];
    for (const w of wanted) {
      const found = all.find((e) => (UUID.test(w) ? e.id === w : e.slug === w.toLowerCase() || e.name_default.toLowerCase() === w.toLowerCase()));
      if (!found) return fail(`Unknown country: ${w}.`);
      if (rows.some((r) => r.id === found.id)) return fail('Choose different countries.');
      rows.push(found);
    }
    const { data: obs } = await db.from('obs_values').select('entity_slug, value').eq('indicator_slug', ind.slug).eq('year', year).in('entity_slug', rows.map((e) => e.slug));
    const value = new Map<string, number>(((obs as any[]) ?? []).filter((o) => o.value !== null).map((o) => [o.entity_slug, Number(o.value)]));
    const missing = rows.find((e) => !Number.isFinite(value.get(e.slug)));
    if (missing) return fail(`No ${ind.name_default} value for ${missing.name_default} in ${year}. Pick another year or country.`);
    const sorted = [...rows].sort((a, b) => value.get(b.slug)! - value.get(a.slug)!);
    const lowest = input.answer === 'lowest';
    const best = lowest ? sorted[sorted.length - 1] : sorted[0];
    const second = lowest ? sorted[sorted.length - 2] : sorted[1];
    if (value.get(best.slug) === value.get(second.slug)) return fail('Two countries have exactly the same value: there is no single right answer.');
    options = rows.map((e, i) => ({ label: e.name_default, entity_id: e.id, position: i + 1, is_correct: e.id === best.id }));
    indicator_id = ind.id;
    data_year = year;
    answer = best.name_default;
  } else {
    const labels = Array.from(new Set((input.options ?? []).map((l) => String(l).trim().replace(/\s+/g, ' ').slice(0, 120)).filter(Boolean)));
    if (labels.length < 2 || labels.length > 8) return fail('A debate needs 2 to 8 different options.');
    options = labels.map((label, i) => ({ label, entity_id: null, position: i + 1, is_correct: false }));
  }

  let article_id: string | null = null;
  const art = String(input.article ?? '').trim();
  if (art) {
    const { data: a } = await db.from('articles').select('id').eq(UUID.test(art) ? 'id' : 'slug', art).maybeSingle();
    if (!a) return fail(`Unknown Gazette article: ${art}.`);
    article_id = a.id;
  }

  const slug = `${question.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')}-${input.opens.date.replace(/-/g, '')}`;
  const { data: poll, error } = await db
    .from('polls')
    .insert({
      slug, poll_type: input.type, question, indicator_id, data_year, article_id, opens_at: opens, closes_at: closes, in_banner: input.banner, is_published: false,
      proposed_by: input.proposedBy ?? null, proposal_note: input.proposedBy ? String(input.note ?? '').trim().slice(0, 600) || null : null,
    })
    .select('id')
    .maybeSingle();
  if (error || !poll) return fail(error?.code === '23505' ? 'A poll with the same question already opens that day.' : `The poll could not be created${error?.message ? ` (${error.message})` : ''}.`);
  const { error: optError } = await db.from('poll_options').insert(options.map((o) => ({ ...o, poll_id: poll.id })));
  if (optError) {
    await db.from('polls').delete().eq('id', poll.id);
    console.error('buildPoll options:', optError.message);
    // Écran privé du Studio : la raison donnée par la base est affichée telle quelle, pour pouvoir corriger vite.
    return fail(`The options could not be saved (${optError.message}). Nothing was created.`);
  }
  if (input.publish) {
    const { error: pubError } = await db.from('polls').update({ is_published: true }).eq('id', poll.id);
    if (pubError) return fail('The poll was saved as a draft but could not be scheduled.');
  }
  return { ok: true, id: poll.id, slug, answer };
}

// Propositions de Claude (porte /api/robot/polls ou texte collé dans le Studio) : toujours des brouillons à valider.
// Format d'une proposition : { type, question, indicator, year, countries, answer, options, article, opens, closes, banner, note }
// avec opens / closes au format « AAAA-MM-JJ HH:MM », heure de Paris.
export async function importProposals(db: SupabaseClient, raw: unknown): Promise<{ added: number; refused: { question: string; reason: string }[]; error?: string }> {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' && Array.isArray((raw as any).proposals) ? (raw as any).proposals : null;
  if (!list) return { added: 0, refused: [], error: 'Expected a list of proposals.' };
  if (list.length === 0 || list.length > 20) return { added: 0, refused: [], error: 'Send 1 to 20 proposals at a time.' };
  const when = (v: unknown) => {
    const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(String(v ?? ''));
    return { date: m?.[1] ?? '', time: m?.[2] ?? '' };
  };
  const countryRows = list.some((p: any) => p?.type !== 'debate') ? await loadCountryRows(db) : [];
  // Les propositions sont traitées côte à côte (quelques secondes au lieu de dizaines) ; l'ordre d'affichage vient des dates.
  const results = await Promise.all(
    list.map(async (p: unknown) => {
      const o = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
      const question = String(o.question ?? '').trim().slice(0, 300) || '(no question)';
      try {
        const built = await buildPoll(db, {
          type: o.type === 'debate' ? 'debate' : 'guess',
          question,
          indicator: typeof o.indicator === 'string' ? o.indicator : undefined,
          year: Number(o.year),
          countries: Array.isArray(o.countries) ? o.countries.map(String) : [],
          answer: o.answer === 'lowest' ? 'lowest' : 'highest',
          options: Array.isArray(o.options) ? o.options.map(String) : [],
          article: typeof o.article === 'string' ? o.article : undefined,
          opens: when(o.opens),
          closes: when(o.closes),
          banner: o.banner !== false,
          publish: false,
          proposedBy: 'claude',
          note: typeof o.note === 'string' ? o.note : undefined,
        }, countryRows);
        return { question, error: built.ok ? null : built.error };
      } catch (e) {
        console.error('importProposals:', e);
        return { question, error: 'The database did not answer in time. Try this question again.' };
      }
    })
  );
  const refused = results.filter((r) => r.error).map((r) => ({ question: r.question, reason: r.error as string }));
  const added = results.length - refused.length;
  if (refused.length) await db.from('poll_proposal_rejections').insert(refused.map((r) => ({ question: r.question, reason: r.reason.slice(0, 400) })));
  return { added, refused };
}
