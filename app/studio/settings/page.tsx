import StudioShell, { Eyebrow, Notice } from '@/components/studio/Shell';
import { addAccount, setAccountActive } from '../actions';
import { ACCOUNT_NETWORKS, PROJECTS, getAccounts, profileUrl } from '@/lib/studio';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Settings · Studio', robots: { index: false, follow: false } };

// Raccourcis vers tous les sites (demande de Clem, 24 déc. 2026) : tout trouver depuis le Studio.
// Page de John : adresse générale seulement, jamais son lien personnel. Site de recherche : privé, il s'ouvre
// tout seul sur un appareil où le lien privé a déjà servi.
const SITES = [
  { name: 'Statlas', color: '#1F4FD1', note: 'Public site', url: 'https://www.statlasresearch.com' },
  { name: 'MyInvesta', color: '#1C7C4A', note: 'App and site', url: 'https://myinvesta.fr' },
  { name: 'Finalea · research site', color: '#B4530F', note: 'Private: opens on a device where your private link was used once', url: 'https://signaux-de-cloture.you-will-be-alright-mate.workers.dev' },
  { name: "Finalea · John's page", color: '#B4530F', note: 'Reversal setup, daily scan of the Australian market', url: 'https://reversal-setup.you-will-be-alright-mate.workers.dev' },
];

const field = 'h-11 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px]';
const lab = 'block text-[13px] text-textSecondary';

export default async function SettingsPage({ searchParams }: { searchParams: { e?: string } }) {
  const { accounts, error } = await getAccounts();
  const robot = Boolean(process.env.PUBLISH_ROBOT_KEY);
  return (
    <StudioShell active="Settings">
      <Eyebrow>Settings</Eyebrow>
      <h1 className="mt-1 font-serif text-[34px] font-bold leading-tight sm:text-[40px]">Settings</h1>

      <section id="sites" className="mt-8 scroll-mt-6">
        <h2 className="border-b-2 border-text pb-1.5 font-serif text-[22px] font-semibold">My sites</h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SITES.map((x) => (
            <li key={x.url}>
              <a href={x.url} target="_blank" rel="noopener" className="flex min-h-[72px] flex-col justify-center rounded-xl border border-border bg-panel px-4 py-3 hover:border-text" style={{ borderLeft: `5px solid ${x.color}` }}>
                <span className="text-[15.5px] font-semibold">{x.name} ↗</span>
                <span className="text-[13px] text-textMuted">{x.note}</span>
                <span className="break-all font-mono text-[12.5px] text-accent">{x.url.replace('https://', '')}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="accounts" className="mt-10 scroll-mt-6">
        <h2 className="border-b-2 border-text pb-1.5 font-serif text-[22px] font-semibold">Publishing accounts</h2>
        <p className="mt-2 text-[14px] text-textSecondary">Each post for X or Instagram belongs to one of these accounts. An account switched off stays in the history, but the robot no longer posts for it.</p>
        {error && <Notice>{error}</Notice>}
        {searchParams.e && <p role="alert" className="mt-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14px] text-red">{searchParams.e}</p>}
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-panel">
          {accounts.map((a) => (
            <li key={a.slug} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[15.5px] font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: a.color }} />{a.label}
                  {!a.active && <span className="rounded-full bg-panel2 px-2 py-0.5 text-[12px] font-medium text-textMuted">Off</span>}
                </div>
                <a href={profileUrl(a)} target="_blank" rel="noopener" className="inline-flex min-h-[32px] items-center text-[14px] text-accent hover:underline">
                  {ACCOUNT_NETWORKS[a.network]} · @{a.handle} ↗
                </a>
                <span className="ml-2 text-[13px] text-textMuted">{PROJECTS[a.project].label}</span>
              </div>
              <form action={setAccountActive}>
                <input type="hidden" name="slug" value={a.slug} />
                <input type="hidden" name="active" value={a.active ? '0' : '1'} />
                <button className="h-11 rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium hover:border-text">{a.active ? 'Switch off' : 'Switch on'}</button>
              </form>
            </li>
          ))}
          {accounts.length === 0 && !error && <li className="px-4 py-3 text-[14px] text-textMuted">No account yet.</li>}
        </ul>

        <form action={addAccount} className="mt-5 rounded-xl border border-border bg-panel p-5">
          <h3 className="text-[16px] font-semibold">Add an account</h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={lab}>Name shown in the Studio<input name="label" required maxLength={60} placeholder="e.g. Statlas Instagram" className={`mt-1 ${field}`} /></label>
            <label className={lab}>Handle, without @<input name="handle" required maxLength={60} placeholder="e.g. statlasresearch" className={`mt-1 ${field}`} /></label>
            <label className={lab}>Network
              <select name="network" defaultValue="x" className={`mt-1 ${field}`}>{Object.entries(ACCOUNT_NETWORKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <label className={lab}>Project
              <select name="project" defaultValue="statlas" className={`mt-1 ${field}`}>{(Object.keys(PROJECTS) as (keyof typeof PROJECTS)[]).map((k) => <option key={k} value={k}>{PROJECTS[k].label}</option>)}</select>
            </label>
            <label className={lab}>Colour in the feed<input type="color" name="color" defaultValue="#0A66D6" className="mt-1 block h-11 w-24 rounded-lg border border-borderStrong bg-panel p-1" /></label>
          </div>
          <button className="mt-4 h-11 rounded-lg bg-accent px-5 text-[14.5px] font-semibold text-white hover:opacity-90">Add the account</button>
        </form>
      </section>

      <section className="mt-10">
        <h2 className="border-b-2 border-text pb-1.5 font-serif text-[22px] font-semibold">Publishing robot</h2>
        <p className="mt-3 text-[14px] text-textSecondary">
          {robot
            ? 'The robot key is set in Vercel: the robot door is open. It only sees approved posts and can only mark them published.'
            : 'Not connected. The robot door stays closed until a key named PUBLISH_ROBOT_KEY is added in Vercel (Settings › Environment Variables).'}
        </p>
      </section>
    </StudioShell>
  );
}
