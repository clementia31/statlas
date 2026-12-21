'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminClient } from '@/lib/supabase-admin';

// Actions du Studio › Quiz. Décision de Clem : on ne corrige pas le texte d'une question ici, on la valide, on la retire
// ou on la supprime. « Remove » retire du jeu sans effacer (les parties déjà jouées gardent leur historique).
type Db = NonNullable<ReturnType<typeof adminClient>>;

function backTo(form: FormData, kind?: 'e' | 'm', text?: string): never {
  const raw = String(form.get('back') ?? '');
  const base = raw.startsWith('/studio/quiz') ? raw : '/studio/quiz';
  revalidatePath('/studio/quiz');
  if (!kind || !text) redirect(base);
  const url = new URL(base, 'http://x');
  url.searchParams.delete('e');
  url.searchParams.delete('m');
  url.searchParams.set(kind, text);
  redirect(url.pathname + url.search);
}

async function change(form: FormData, done: string, run: (db: Db, id: number) => PromiseLike<{ error: { message: string } | null; count?: number | null }>) {
  const db = adminClient();
  const id = Number(form.get('id'));
  if (!db) backTo(form, 'e', 'Service key missing: add SUPABASE_SERVICE_ROLE_KEY in Vercel.');
  if (!Number.isInteger(id) || id <= 0) backTo(form, 'e', 'Unknown question.');
  const { error, count } = await run(db, id);
  if (error) backTo(form, 'e', error.message);
  if (count === 0) backTo(form, 'e', `Nothing changed for #${id}: it may have been handled already.`);
  backTo(form, 'm', done.replace('#', `#${id}`));
}

const opt = { count: 'exact' as const };

export async function approveQuestion(form: FormData) {
  await change(form, 'Question # approved: it is now in the game.', (db, id) => db.from('quiz_questions').update({ active: true, review: null }, opt).eq('id', id).not('review', 'is', null));
}
export async function postponeQuestion(form: FormData) {
  await change(form, 'Question # set aside.', (db, id) => db.from('quiz_questions').update({ review: 'not_yet' }, opt).eq('id', id).eq('review', 'to_approve'));
}
// Suppression définitive : seulement pour une proposition jamais jouée.
export async function deleteProposal(form: FormData) {
  await change(form, 'Proposal # deleted.', (db, id) => db.from('quiz_questions').delete(opt).eq('id', id).not('review', 'is', null).eq('shown', 0));
}
export async function removeQuestion(form: FormData) {
  await change(form, 'Question # removed from the game.', (db, id) => db.from('quiz_questions').update({ active: false }, opt).eq('id', id).is('review', null).eq('active', true));
}
export async function restoreQuestion(form: FormData) {
  await change(form, 'Question # is back in the game.', (db, id) => db.from('quiz_questions').update({ active: true }, opt).eq('id', id).is('review', null).eq('active', false));
}

// Tout un modèle : les questions qui ont le même type et la même phrase que la question donnée.
async function model(db: Db, id: number) {
  const { data } = await db.from('quiz_questions').select('kind, prompt').eq('id', id).is('review', null).maybeSingle();
  return data as { kind: string; prompt: string } | null;
}
export async function removeModel(form: FormData) {
  await change(form, 'All variants of # removed from the game.', async (db, id) => {
    const m = await model(db, id);
    if (!m) return { error: { message: 'Unknown question.' } };
    return db.from('quiz_questions').update({ active: false }, opt).eq('kind', m.kind).eq('prompt', m.prompt).is('review', null).eq('active', true);
  });
}
export async function restoreModel(form: FormData) {
  await change(form, 'All variants of # are back in the game.', async (db, id) => {
    const m = await model(db, id);
    if (!m) return { error: { message: 'Unknown question.' } };
    return db.from('quiz_questions').update({ active: true }, opt).eq('kind', m.kind).eq('prompt', m.prompt).is('review', null).eq('active', false);
  });
}
// Niveau fixé à la main (1, 2, 3) ou rendu au calcul (« auto »), pour tout le modèle.
export async function setModelLevel(form: FormData) {
  const level = String(form.get('level') ?? '');
  await change(form, level === 'auto' ? 'Level of # is computed again from the answers.' : 'Level of # set by hand.', async (db, id) => {
    const m = await model(db, id);
    if (!m) return { error: { message: 'Unknown question.' } };
    if (level === 'auto') return db.from('quiz_questions').update({ level_locked: false }, opt).eq('kind', m.kind).eq('prompt', m.prompt).is('review', null);
    if (!['1', '2', '3'].includes(level)) return { error: { message: 'Choose a level.' } };
    return db.from('quiz_questions').update({ difficulty: Number(level), level_locked: true }, opt).eq('kind', m.kind).eq('prompt', m.prompt).is('review', null);
  });
}
