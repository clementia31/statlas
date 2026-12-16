'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminClient } from '@/lib/supabase-admin';
import { BUCKET, FORMATS, NETWORKS, isIdeaKind, isProject, isUuid } from '@/lib/studio';

// Heure de Paris -> instant UTC, été comme hiver (le décalage est lu dans le fuseau, pas fixé à +01:00).
function parisToIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = new Date(`${date}T${time}:00Z`);
  const shown = new Date(guess.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const asUtc = new Date(guess.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(guess.getTime() - (shown.getTime() - asUtc.getTime())).toISOString();
}

function common(form: FormData) {
  const date = String(form.get('date') || '');
  const time = String(form.get('time') || '12:00');
  const project = form.get('project');
  const format = String(form.get('format') || '');
  return {
    scheduled_at: date ? parisToIso(date, time) : null,
    platforms: form.getAll('platforms').map(String).filter((p) => p in NETWORKS),
    project: isProject(project) ? project : 'statlas',
    format: format in FORMATS ? format : null,
  };
}

export async function savePost(form: FormData) {
  const db = adminClient();
  if (!db) return;
  const id = String(form.get('id'));
  const c = common(form);
  const links: Record<string, string> = {};
  for (const p of Object.keys(NETWORKS)) {
    const v = String(form.get(`link_${p}`) ?? '').trim();
    if (/^https?:\/\//.test(v)) links[p] = v;
  }
  const current = String(form.get('current_status') || 'draft');
  // Une publication en cours de validation garde son état ; sinon, datée = prête, sans date = idée.
  const status = ['published', 'to_approve', 'approved'].includes(current) ? current : c.scheduled_at ? 'scheduled' : 'draft';
  const account = String(form.get('account') ?? '');
  await db
    .from('social_posts')
    .update({
      ...c,
      status,
      ...(form.has('account') ? { account: /^[a-z0-9-]{2,40}$/.test(account) ? account : null } : {}),
      links,
      title: String(form.get('title') || '').trim() || undefined,
      caption: String(form.get('caption') ?? '') || null,
      notes: String(form.get('notes') ?? '') || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  revalidatePath('/studio', 'layout');
}

export async function setPublished(form: FormData) {
  const db = adminClient();
  if (!db) return;
  const id = String(form.get('id'));
  const publish = form.get('publish') === '1';
  const scheduled = String(form.get('scheduled_at') || '');
  await db
    .from('social_posts')
    .update(
      publish
        ? { status: 'published', published_at: new Date().toISOString(), published_by: 'studio', updated_at: new Date().toISOString() }
        : { status: scheduled ? 'scheduled' : 'draft', published_at: null, updated_at: new Date().toISOString() },
    )
    .eq('id', id);
  revalidatePath('/studio', 'layout');
}

const POST_MEDIA = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|quicktime|webm))$/;
const MAX_MEDIA = 50 * 1024 * 1024;

export async function createPost(input: {
  title: string; project: string; format: string; date: string; time: string; platforms: string[]; mediaPath: string;
}): Promise<{ id?: string; error?: string }> {
  const db = adminClient();
  if (!db) return { error: 'Service key missing.' };
  const title = input.title.trim();
  if (!title) return { error: 'A title is needed.' };
  const media = input.mediaPath.trim();
  if (media && !/^(\/|https:\/\/)/.test(media)) return { error: 'The path must start with / (a file of the site) or https://. Leave it empty to add the visual later.' };
  const scheduled_at = input.date ? parisToIso(input.date, input.time || '12:00') : null;
  const platforms = input.platforms.filter((p) => p in NETWORKS);
  const project = isProject(input.project) ? input.project : 'statlas';
  const social = (platforms.length ? platforms : ['instagram', 'x']).some((p) => p === 'x' || p === 'instagram');
  const slug = `${title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'post'}-${Date.now().toString(36)}`;
  const { data, error } = await db
    .from('social_posts')
    .insert({
      slug,
      title: title.slice(0, 200),
      project,
      format: input.format in FORMATS ? input.format : null,
      scheduled_at,
      platforms: platforms.length ? platforms : ['instagram', 'x'],
      media_url: media || null,
      kind: /\.(mp4|mov|webm)$/i.test(media) ? 'video' : 'image',
      // Une publication datée pour X ou Instagram entre dans le circuit de validation ; le reste garde l'ancien fonctionnement.
      status: scheduled_at ? (social && project !== 'gazette' ? 'to_approve' : 'scheduled') : 'draft',
      account: social && (project === 'statlas' || project === 'myinvesta') ? project : null,
    })
    .select('id')
    .maybeSingle();
  revalidatePath('/studio', 'layout');
  if (error || !data) return { error: error?.message?.includes('media_url') ? 'A publication without a visual needs the latest database update (migration 015).' : error?.message ?? 'Could not create the publication.' };
  return { id: data.id };
}

// Envoi du visuel d'une publication : même principe que pour les idées (adresse d'envoi à usage unique, stockage privé).
export async function signPostUpload(postId: string, file: { name: string; type: string; size: number }): Promise<{ path?: string; signedUrl?: string; error?: string }> {
  const db = adminClient();
  if (!db || !isUuid(postId)) return { error: 'Not available.' };
  if (!POST_MEDIA.test(file.type)) return { error: `${file.name}: only images (JPG, PNG, WebP, GIF) and videos (MP4, MOV, WebM) are accepted.` };
  if (!(file.size > 0) || file.size > MAX_MEDIA) return { error: `${file.name}: larger than 50 MB.` };
  const safe = file.name.normalize('NFD').replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';
  const path = `posts/${postId}/${crypto.randomUUID()}-${safe}`;
  const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
  return error || !data ? { error: error?.message ?? 'Could not prepare the upload.' } : { path, signedUrl: data.signedUrl };
}

export async function attachPostMedia(postId: string, path: string, file: { name: string; type: string }): Promise<{ error?: string }> {
  const db = adminClient();
  if (!db || !isUuid(postId) || !path.startsWith(`posts/${postId}/`) || path.includes('..')) return { error: 'Not available.' };
  const folder = path.slice(0, path.lastIndexOf('/'));
  const { data: found } = await db.storage.from(BUCKET).list(folder, { search: path.slice(folder.length + 1) });
  if (!found || found.length === 0) return { error: `${file.name}: the file did not arrive.` };
  const { error } = await db
    .from('social_posts')
    .update({ media_url: `studio://${path}`, kind: file.type.startsWith('video/') ? 'video' : 'image', poster_url: null, updated_at: new Date().toISOString() })
    .eq('id', postId);
  revalidatePath('/studio', 'layout');
  return error ? { error: error.message } : {};
}

const METRICS = ['followers_instagram', 'followers_x', 'visitors', 'page_views', 'google_clicks'];

export async function addReading(form: FormData) {
  const db = adminClient();
  if (!db) return;
  const project = form.get('project');
  const metric = String(form.get('metric') || '');
  const value = Number(form.get('value'));
  const date = String(form.get('date') || '');
  if (!isProject(project) || !METRICS.includes(metric) || !Number.isFinite(value) || value < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  await db
    .from('studio_metric_readings')
    .upsert({ project, metric, value, reading_date: date, note: String(form.get('note') ?? '') || null }, { onConflict: 'project,metric,reading_date' });
  revalidatePath('/studio/metrics');
}

// ---- Idées

const MAX_FILE = 20 * 1024 * 1024;
const FILE_TYPES = /^(image\/(jpeg|png|webp|gif|heic|heif)|application\/pdf|text\/(plain|markdown|csv)|application\/(msword|rtf|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.oasis\.opendocument\.text))$/;

export async function createIdea(input: { title: string; body: string; kind: string; project: string }): Promise<{ id?: string; error?: string }> {
  const db = adminClient();
  if (!db) return { error: 'Service key missing.' };
  const title = input.title.trim();
  if (!title) return { error: 'A title is needed.' };
  const { data, error } = await db
    .from('studio_ideas')
    .insert({ title: title.slice(0, 200), body: input.body.trim() || null, kind: isIdeaKind(input.kind) ? input.kind : 'article', project: isProject(input.project) ? input.project : 'gazette' })
    .select('id')
    .maybeSingle();
  revalidatePath('/studio/ideas');
  return error || !data ? { error: error?.message ?? 'Could not save.' } : { id: data.id };
}

export async function addIdeaNote(ideaId: string, text: string): Promise<{ error?: string }> {
  const db = adminClient();
  if (!db || !isUuid(ideaId)) return { error: 'Not available.' };
  const body = text.trim();
  if (!body) return {};
  const { error } = await db.from('studio_idea_items').insert({ idea_id: ideaId, kind: 'note', body });
  await db.from('studio_ideas').update({ updated_at: new Date().toISOString() }).eq('id', ideaId);
  revalidatePath('/studio/ideas', 'layout');
  return error ? { error: error.message } : {};
}

// Étape 1 d'un envoi de fichier : le serveur vérifie le type et la taille, puis donne une adresse d'envoi à usage unique.
// Le fichier part ensuite directement du navigateur vers le stockage privé, sans passer par le site.
export async function signIdeaUpload(ideaId: string, file: { name: string; type: string; size: number }): Promise<{ path?: string; signedUrl?: string; error?: string }> {
  const db = adminClient();
  if (!db || !isUuid(ideaId)) return { error: 'Not available.' };
  if (!FILE_TYPES.test(file.type)) return { error: `${file.name}: this kind of file is not accepted (photo, PDF or text document only).` };
  if (!(file.size > 0) || file.size > MAX_FILE) return { error: `${file.name}: larger than 20 MB.` };
  const safe = file.name.normalize('NFD').replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';
  const path = `ideas/${ideaId}/${crypto.randomUUID()}-${safe}`;
  const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
  return error || !data ? { error: error?.message ?? 'Could not prepare the upload.' } : { path, signedUrl: data.signedUrl };
}

// Étape 2 : une fois le fichier arrivé, on l'inscrit sur l'idée (après avoir vérifié qu'il est bien dans son dossier).
export async function attachIdeaFile(ideaId: string, path: string, file: { name: string; type: string; size: number }): Promise<{ error?: string }> {
  const db = adminClient();
  if (!db || !isUuid(ideaId) || !path.startsWith(`ideas/${ideaId}/`) || path.includes('..')) return { error: 'Not available.' };
  const folder = path.slice(0, path.lastIndexOf('/'));
  const { data: found } = await db.storage.from(BUCKET).list(folder, { search: path.slice(folder.length + 1) });
  if (!found || found.length === 0) return { error: `${file.name}: the file did not arrive.` };
  const { error } = await db.from('studio_idea_items').insert({ idea_id: ideaId, kind: 'file', file_path: path, file_name: file.name.slice(0, 200), mime: file.type, size_bytes: file.size });
  await db.from('studio_ideas').update({ updated_at: new Date().toISOString() }).eq('id', ideaId);
  revalidatePath('/studio/ideas', 'layout');
  return error ? { error: error.message } : {};
}

export async function saveIdea(form: FormData) {
  const db = adminClient();
  const id = String(form.get('id'));
  if (!db || !isUuid(id)) return;
  const title = String(form.get('title') || '').trim();
  const kind = form.get('kind');
  const project = form.get('project');
  await db
    .from('studio_ideas')
    .update({ ...(title ? { title: title.slice(0, 200) } : {}), body: String(form.get('body') ?? '').trim() || null, ...(isIdeaKind(kind) ? { kind } : {}), ...(isProject(project) ? { project } : {}), updated_at: new Date().toISOString() })
    .eq('id', id);
  revalidatePath('/studio/ideas', 'layout');
}

export async function setIdeaDone(form: FormData) {
  const db = adminClient();
  const id = String(form.get('id'));
  if (!db || !isUuid(id)) return;
  const done = form.get('done') === '1';
  await db.from('studio_ideas').update({ status: done ? 'done' : 'open', done_at: done ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/studio/ideas', 'layout');
}

// Crée le brouillon d'article à partir de l'idée : son texte et ses notes servent de point de départ.
// L'idée reste ouverte, pour continuer à y ajouter des éléments jusqu'à la rédaction.
export async function ideaToDraft(form: FormData) {
  const db = adminClient();
  const id = String(form.get('id'));
  if (!db || !isUuid(id)) return;
  const { data: idea } = await db.from('studio_ideas').select('*').eq('id', id).maybeSingle();
  if (!idea || idea.draft_slug) return;
  const { data: notes } = await db.from('studio_idea_items').select('body').eq('idea_id', id).eq('kind', 'note').order('created_at', { ascending: true });
  const slug = `${String(idea.title).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${id.slice(0, 6)}`;
  const body = [idea.body, ...(notes ?? []).map((n) => n.body)].filter(Boolean).join('\n\n');
  const { error } = await db.from('article_drafts').insert({ slug, title: idea.title, lang: 'en', status: 'idea', project: 'gazette', body: body || null, notes: 'Created from a Studio idea' });
  if (!error) await db.from('studio_ideas').update({ draft_slug: slug, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/studio', 'layout');
}

// ---- Circuit de validation des publications (page Publications) :
// Claude prépare (« to_approve ») -> Clem valide (« approved ») -> le robot publie (« published », voir app/api/robot).
const now = () => new Date().toISOString();
const ids = (form: FormData) => form.getAll('id').map(String).filter(isUuid).slice(0, 200);

async function move(form: FormData, from: string[], patch: Record<string, unknown>) {
  const db = adminClient();
  const list = ids(form);
  if (!db || list.length === 0) return;
  await db.from('social_posts').update({ ...patch, updated_at: now() }).in('id', list).in('status', from);
  revalidatePath('/studio', 'layout');
}

// « Publish » (une ou toutes) : validé, le robot pourra la publier à l'heure prévue.
export async function approvePosts(form: FormData) {
  await move(form, ['to_approve'], { status: 'approved', approved_at: now() });
}
// « Not yet » : la publication retourne dans les idées, sans être supprimée.
export async function postponePost(form: FormData) {
  await move(form, ['to_approve'], { status: 'draft', approved_at: null });
}
// « Undo » : une publication validée, pas encore partie, revient à valider.
export async function undoApproval(form: FormData) {
  await move(form, ['approved'], { status: 'to_approve', approved_at: null });
}
// Date passée sans trace de publication : « Yes, it went out » ou « No » (elle revient à valider).
export async function confirmWentOut(form: FormData) {
  const db = adminClient();
  const [id] = ids(form);
  if (!db || !id) return;
  const { data } = await db.from('social_posts').select('scheduled_at').eq('id', id).maybeSingle();
  await db.from('social_posts').update({ status: 'published', published_at: data?.scheduled_at ?? now(), published_by: 'studio', updated_at: now() }).eq('id', id).eq('status', 'scheduled');
  revalidatePath('/studio', 'layout');
}
export async function confirmNotOut(form: FormData) {
  await move(form, ['scheduled'], { status: 'to_approve' });
}
// Doublon réglé (l'exemplaire en trop a été supprimé sur X) : le signalement disparaît.
export async function clearDuplicate(form: FormData) {
  await move(form, ['published'], { duplicate_note: null });
}

// ---- Comptes de publication (Studio › Settings)
export async function addAccount(form: FormData) {
  const db = adminClient();
  if (!db) return;
  const label = String(form.get('label') ?? '').trim().slice(0, 60);
  const handle = String(form.get('handle') ?? '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(x|twitter|instagram)\.com\//, '').replace(/\/.*$/, '');
  const network = form.get('network') === 'instagram' ? 'instagram' : 'x';
  const project = form.get('project');
  const color = String(form.get('color') ?? '');
  const slug = label.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const back = (msg: string) => redirect(`/studio/settings?e=${encodeURIComponent(msg)}#accounts`);
  if (!label || slug.length < 2) back('Give the account a name.');
  if (!/^[A-Za-z0-9_.]{1,30}$/.test(handle)) back('The handle is the name after @, letters, digits, _ and . only.');
  if (!isProject(project)) back('Choose a project.');
  const { error } = await db.from('studio_social_accounts').insert({ slug, label, handle, network, project, color: /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#0A66D6' });
  revalidatePath('/studio', 'layout');
  if (error) back(error.code === '23505' ? `An account named ${label} already exists.` : 'The account could not be added.');
  redirect('/studio/settings#accounts');
}
export async function setAccountActive(form: FormData) {
  const db = adminClient();
  const slug = String(form.get('slug') ?? '');
  if (!db || !/^[a-z0-9-]{2,40}$/.test(slug)) return;
  await db.from('studio_social_accounts').update({ active: form.get('active') === '1' }).eq('slug', slug);
  revalidatePath('/studio', 'layout');
}

// ---- Polls (Studio › Polls)
const pollsBack = (msg: string) => redirect(`/studio/polls?e=${encodeURIComponent(msg)}#new`);

// Crée une question. « Guess the stat » : la bonne réponse est calculée depuis la base (jamais saisie à la main).
export async function createPoll(form: FormData) {
  const db = adminClient();
  if (!db) return;
  const type = form.get('poll_type') === 'debate' ? 'debate' : 'guess';
  const question = String(form.get('question') ?? '').trim().replace(/\s+/g, ' ');
  const opens = parisToIso(String(form.get('opens_date') ?? ''), String(form.get('opens_time') || '09:00'));
  const closes = parisToIso(String(form.get('closes_date') ?? ''), String(form.get('closes_time') || '09:00'));
  const publish = form.get('intent') === 'schedule';
  if (question.length < 5 || question.length > 300) pollsBack('Write the question (5 to 300 characters).');
  if (!opens || !closes) pollsBack('Give an opening and a closing date.');
  if (Date.parse(closes!) <= Date.parse(opens!)) pollsBack('The poll must close after it opens.');
  if (Date.parse(closes!) <= Date.now()) pollsBack('The closing date is already past.');

  let options: { label: string; entity_id: string | null; position: number; is_correct: boolean }[] = [];
  let indicator_id: string | null = null;
  let data_year: number | null = null;
  const articleId = String(form.get('article_id') ?? '');

  if (type === 'guess') {
    const slug = String(form.get('indicator') ?? '');
    const year = Number(form.get('year'));
    const ids = Array.from(new Set(form.getAll('country').map(String).filter(isUuid)));
    if (ids.length < 2) pollsBack('Choose at least two different countries.');
    if (!Number.isInteger(year) || year < 1000 || year > 2100) pollsBack('Give the year of the data.');
    const { data: ind } = await db.from('indicators').select('id, slug, name_default').eq('slug', slug).maybeSingle();
    if (!ind) pollsBack('Choose an indicator.');
    const { data: ents } = await db.from('entities').select('id, slug, name_default').in('id', ids);
    const { data: obs } = await db.from('obs_values').select('entity_slug, value').eq('indicator_slug', slug).eq('year', year).in('entity_slug', (ents ?? []).map((e: any) => e.slug));
    const value = new Map<string, number>((obs ?? []).map((o: any) => [o.entity_slug, Number(o.value)]));
    const rows = ids.map((id) => (ents ?? []).find((e: any) => e.id === id)).filter(Boolean) as { id: string; slug: string; name_default: string }[];
    const missing = rows.find((e) => !Number.isFinite(value.get(e.slug)));
    if (rows.length !== ids.length || missing) pollsBack(`No ${ind!.name_default} value for ${missing?.name_default ?? 'one of the countries'} in ${year}. Pick another year or country.`);
    const sorted = [...rows].sort((a, b) => value.get(b.slug)! - value.get(a.slug)!);
    const lowest = form.get('answer_rule') === 'lowest';
    const best = lowest ? sorted[sorted.length - 1] : sorted[0];
    const second = lowest ? sorted[sorted.length - 2] : sorted[1];
    if (value.get(best.slug) === value.get(second.slug)) pollsBack('Two countries have exactly the same value: there is no single right answer.');
    options = rows.map((e, i) => ({ label: e.name_default, entity_id: e.id, position: i + 1, is_correct: e.id === best.id }));
    indicator_id = ind!.id;
    data_year = year;
  } else {
    const labels = Array.from(new Set(String(form.get('options') ?? '').split('\n').map((l) => l.trim().slice(0, 120)).filter(Boolean)));
    if (labels.length < 2 || labels.length > 8) pollsBack('A debate needs 2 to 8 different options, one per line.');
    options = labels.map((label, i) => ({ label, entity_id: null, position: i + 1, is_correct: false }));
  }

  const slug = `${question.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')}-${String(form.get('opens_date')).replace(/-/g, '')}`;
  const { data: poll, error } = await db
    .from('polls')
    .insert({ slug, poll_type: type, question, indicator_id, data_year, article_id: isUuid(articleId) ? articleId : null, opens_at: opens, closes_at: closes, in_banner: form.get('in_banner') === 'on', is_published: false })
    .select('id')
    .maybeSingle();
  if (error || !poll) pollsBack(error?.code === '23505' ? 'A poll with the same question already opens that day.' : 'The poll could not be created.');
  const { error: optError } = await db.from('poll_options').insert(options.map((o) => ({ ...o, poll_id: poll!.id })));
  if (optError) {
    await db.from('polls').delete().eq('id', poll!.id);
    pollsBack('The options could not be saved. Nothing was created.');
  }
  if (publish) await db.from('polls').update({ is_published: true }).eq('id', poll!.id);
  revalidatePath('/studio/polls');
  redirect('/studio/polls');
}

async function pollChange(form: FormData, run: (db: NonNullable<ReturnType<typeof adminClient>>, id: string) => PromiseLike<{ error: { message: string } | null }>) {
  const db = adminClient();
  const id = String(form.get('id') ?? '');
  if (!db || !isUuid(id)) return;
  const { error } = await run(db, id);
  revalidatePath('/studio/polls');
  // La base refuse elle-même tout changement sur une question ouverte ou close : son message est affiché tel quel.
  if (error) redirect(`/studio/polls?e=${encodeURIComponent(error.message)}`);
  redirect('/studio/polls');
}
export async function schedulePoll(form: FormData) {
  await pollChange(form, (db, id) => db.from('polls').update({ is_published: true }).eq('id', id));
}
export async function unschedulePoll(form: FormData) {
  await pollChange(form, (db, id) => db.from('polls').update({ is_published: false }).eq('id', id));
}
export async function deletePoll(form: FormData) {
  await pollChange(form, (db, id) => db.from('polls').delete().eq('id', id));
}
export async function closePollNow(form: FormData) {
  await pollChange(form, (db, id) => db.rpc('close_poll_now', { p_poll_id: id }));
}
export async function setPollBanner(form: FormData) {
  await pollChange(form, (db, id) => db.from('polls').update({ in_banner: form.get('on') === '1' }).eq('id', id));
}
