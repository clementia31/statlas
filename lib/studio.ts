import 'server-only';
import { adminClient } from './supabase-admin';

export type Project = 'statlas' | 'gazette' | 'myinvesta';
export type Post = {
  id: string;
  slug: string;
  title: string;
  kind: 'video' | 'image';
  media_url: string | null;
  media_name: string | null;
  poster_url: string | null;
  platforms: string[];
  status: 'draft' | 'to_approve' | 'approved' | 'scheduled' | 'published';
  scheduled_at: string | null;
  published_at: string | null;
  caption: string | null;
  notes: string | null;
  links: Record<string, string>;
  project: Project;
  format: string | null;
  account: string | null;
  approved_at: string | null;
  published_by: 'studio' | 'robot' | null;
  duplicate_note: string | null;
};
// Comptes de publication (table studio_social_accounts, migration 045) : ajoutés depuis Studio › Settings.
export type Account = { slug: string; label: string; network: 'x' | 'instagram'; handle: string; project: Project; color: string; active: boolean };
export type Reading = { id: number; project: Project; metric: string; reading_date: string; value: number; note: string | null };

export const TZ = 'Europe/Paris';
export const PROJECTS: Record<Project, { label: string; color: string }> = {
  statlas: { label: 'Statlas', color: '#1F4FD1' },
  gazette: { label: 'Gazette', color: '#8B1E1E' },
  myinvesta: { label: 'MyInvesta', color: '#1C7C4A' },
};
export const FORMATS: Record<string, { label: string; color: string }> = {
  ranking: { label: 'Ranking', color: '#1F4FD1' },
  map: { label: 'Map', color: '#1C7C4A' },
  key_figure: { label: 'Key figure', color: '#B4530F' },
  quote: { label: 'Quote', color: '#7A4FB5' },
  article: { label: 'Article', color: '#8B1E1E' },
  list: { label: 'List', color: '#15171A' },
  chart: { label: 'Chart', color: '#2E9C8F' },
};
export const NETWORKS: Record<string, string> = { instagram: 'Instagram', x: 'X', gazette: 'Gazette' };
// Lien de téléchargement : un fichier du stockage privé est servi depuis une autre adresse que le site, où l'attribut
// « download » du navigateur est ignoré ; on demande donc au stockage lui-même de l'envoyer comme fichier à enregistrer.
// Un visuel rangé sur myinvesta.fr : ce site renvoie le fichier comme téléchargement quand l'adresse porte « ?dl=1 » (réglage dans son vercel.json).
// Le navigateur va donc le chercher directement là-bas : le fichier enregistré est exactement celui du site.
export const downloadHref = (url: string, name?: string | null) =>
  /\/storage\/v1\/object\/sign\//.test(url)
    ? `${url}${url.includes('?') ? '&' : '?'}download=${encodeURIComponent(name || 'file')}`
    : /^https:\/\/(www\.)?myinvesta\.fr\/social\//.test(url)
      ? `${url}${url.includes('?') ? '&' : '?'}dl=1`
      : url;

export const STATUS: Record<Post['status'], string> = { draft: 'Idea', to_approve: 'To approve', approved: 'Approved', scheduled: 'Ready', published: 'Published' };
export const ACCOUNT_NETWORKS: Record<Account['network'], string> = { x: 'X', instagram: 'Instagram' };
export const profileUrl = (a: Pick<Account, 'network' | 'handle'>) =>
  a.network === 'x' ? `https://x.com/${a.handle}` : `https://www.instagram.com/${a.handle}/`;

export const dayKey = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: TZ });
export const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const todayKey = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
export const isProject = (v: unknown): v is Project => v === 'statlas' || v === 'gazette' || v === 'myinvesta';

const MISSING = 'Service key missing: add SUPABASE_SERVICE_ROLE_KEY in Vercel.';

// Les visuels envoyés depuis le Studio sont rangés dans le stockage privé (adresse « studio://chemin »).
// Au moment d'afficher, on les remplace par un lien temporaire (1 h) ; les fichiers du site gardent leur adresse.
const STORED = 'studio://';
export async function resolveMedia(posts: Post[]): Promise<Post[]> {
  const db = adminClient();
  const named = posts.map((p) => ({ ...p, media_name: p.media_url ? decodeURIComponent(p.media_url.split('/').pop() ?? '').replace(/^[0-9a-f-]{36}-/, '') || null : null }));
  const paths = named.filter((p) => p.media_url?.startsWith(STORED)).map((p) => p.media_url!.slice(STORED.length));
  if (!db || paths.length === 0) return named;
  const { data } = await db.storage.from('studio').createSignedUrls(paths, 3600);
  const byPath = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return named.map((p) => (p.media_url?.startsWith(STORED) ? { ...p, media_url: byPath.get(p.media_url.slice(STORED.length)) ?? null } : p));
}

export async function getPosts(): Promise<{ posts: Post[]; error: string | null }> {
  const db = adminClient();
  if (!db) return { posts: [], error: MISSING };
  const { data, error } = await db.from('social_posts').select('*').order('scheduled_at', { ascending: true, nullsFirst: false });
  return { posts: await resolveMedia((data as Post[]) ?? []), error: error?.message ?? null };
}

export async function getAccounts(): Promise<{ accounts: Account[]; error: string | null }> {
  const db = adminClient();
  if (!db) return { accounts: [], error: MISSING };
  const { data, error } = await db.from('studio_social_accounts').select('*').order('created_at', { ascending: true });
  return { accounts: (data as Account[]) ?? [], error: error ? 'The accounts table is not in the database yet (migration 045).' : null };
}

export async function getPost(id: string): Promise<Post | null> {
  const db = adminClient();
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from('social_posts').select('*').eq('id', id).maybeSingle();
  return data ? (await resolveMedia([data as Post]))[0] : null;
}

export async function getReadings(): Promise<{ readings: Reading[]; error: string | null }> {
  const db = adminClient();
  if (!db) return { readings: [], error: MISSING };
  const { data, error } = await db.from('studio_metric_readings').select('*').order('reading_date', { ascending: false }).limit(500);
  return { readings: (data as Reading[]) ?? [], error: error?.message ?? null };
}

// ---- Compteur de visites (totaux par jour, voir data/migrations/021_studio_visits.sql)
export type VisitSummary = {
  first_day: string | null;
  views: number;
  visitors: number;
  prev_views: number;
  prev_visitors: number;
  entries: number;
  days: { day: string; views: number; visitors: number }[];
  pages: { path: string; views: number }[];
  sources: { source: string; views: number }[];
  countries: { country: string; views: number }[];
};
export const addDays = (key: string, n: number) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export async function getVisitSummary(project: Project, days: number): Promise<{ summary: VisitSummary | null; from: string; to: string; error: string | null }> {
  const to = todayKey();
  const from = addDays(to, -(days - 1));
  const db = adminClient();
  if (!db) return { summary: null, from, to, error: MISSING };
  const { data, error } = await db.rpc('studio_visit_summary', { p_project: project, p_from: from, p_to: to });
  if (error) return { summary: null, from, to, error: 'The visit counter is not installed in the database yet (migration 021).' };
  return { summary: data as VisitSummary, from, to, error: null };
}

// Vues le jour d'une publication et le lendemain, sur la page liée (ou sur tout le projet si aucune page n'est liée).
export async function getViewsAfter(project: Project, day: string, path: string | null): Promise<number | null> {
  const db = adminClient();
  if (!db) return null;
  const { data, error } = await db.rpc('studio_views_after', { p_project: project, p_day: day, p_path: path });
  return error ? null : Number(data ?? 0);
}

// Page du site liée à une figure de la semaine, retrouvée par son titre.
export async function getFigureLinks(): Promise<Map<string, string>> {
  const db = adminClient();
  if (!db) return new Map();
  const { data } = await db.from('chart_of_the_week').select('title, link_url');
  return new Map(((data as { title: string; link_url: string | null }[]) ?? []).filter((r) => r.link_url).map((r) => [r.title, r.link_url as string]));
}

// ---- Idées et sujets à traiter
export type Idea = {
  id: string;
  title: string;
  body: string | null;
  kind: 'article' | 'chart' | 'topic';
  project: Project;
  status: 'open' | 'done';
  draft_slug: string | null;
  created_at: string;
  updated_at: string;
};
export type IdeaItem = {
  id: string;
  idea_id: string;
  kind: 'note' | 'file';
  body: string | null;
  file_path: string | null;
  file_name: string | null;
  mime: string | null;
  size_bytes: number | null;
  created_at: string;
  url?: string | null;
};
export const IDEA_KINDS: Record<Idea['kind'], { label: string; color: string }> = {
  article: { label: 'Article', color: '#8B1E1E' },
  chart: { label: 'Chart', color: '#1F4FD1' },
  topic: { label: 'Topic to dig', color: '#B4530F' },
};
export const BUCKET = 'studio';
export const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const isIdeaKind = (v: unknown): v is Idea['kind'] => v === 'article' || v === 'chart' || v === 'topic';

// Liens temporaires (1 h) vers les fichiers privés, créés côté serveur au moment d'afficher la page.
async function withUrls(items: IdeaItem[]): Promise<IdeaItem[]> {
  const db = adminClient();
  const paths = items.filter((i) => i.kind === 'file' && i.file_path).map((i) => i.file_path!);
  if (!db || paths.length === 0) return items;
  const { data } = await db.storage.from(BUCKET).createSignedUrls(paths, 3600);
  const byPath = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return items.map((i) => (i.file_path ? { ...i, url: byPath.get(i.file_path) ?? null } : i));
}

export async function getIdeas(): Promise<{ ideas: Idea[]; items: IdeaItem[]; error: string | null }> {
  const db = adminClient();
  if (!db) return { ideas: [], items: [], error: MISSING };
  const [a, b] = await Promise.all([
    db.from('studio_ideas').select('*').order('created_at', { ascending: false }),
    db.from('studio_idea_items').select('*').order('created_at', { ascending: true }),
  ]);
  return { ideas: (a.data as Idea[]) ?? [], items: await withUrls((b.data as IdeaItem[]) ?? []), error: a.error?.message ?? b.error?.message ?? null };
}

export async function getIdea(id: string): Promise<{ idea: Idea; items: IdeaItem[] } | null> {
  const db = adminClient();
  if (!db || !isUuid(id)) return null;
  const [a, b] = await Promise.all([
    db.from('studio_ideas').select('*').eq('id', id).maybeSingle(),
    db.from('studio_idea_items').select('*').eq('idea_id', id).order('created_at', { ascending: true }),
  ]);
  if (!a.data) return null;
  return { idea: a.data as Idea, items: await withUrls((b.data as IdeaItem[]) ?? []) };
}
