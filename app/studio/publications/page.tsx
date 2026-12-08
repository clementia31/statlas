import Link from 'next/link';
import StudioShell, { Notice } from '@/components/studio/Shell';
import PublicationComposer from '@/components/studio/PublicationComposer';
import { BUBBLE, bubbleClass } from '@/components/studio/bubbles';
import { approvePosts, clearDuplicate, confirmNotOut, confirmWentOut, postponePost, undoApproval } from '../actions';
import { Account, FORMATS, NETWORKS, PROJECTS, Post, TZ, dayKey, getAccounts, getPosts, isProject, timeOf, todayKey, addDays } from '@/lib/studio';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Publications · Studio', robots: { index: false, follow: false } };

// Fil des publications (maquette validée le 8 déc. 2026) : à valider, date passée à vérifier, à venir, publiées.
// Claude prépare (« to_approve ») -> Clem valide ici (« approved ») -> le robot publie et ajoute le lien (app/api/robot).
const LABEL = '#1C1C1E';
const MUTED = '#6C6C70';
const SOCIAL = (p: Post) => p.platforms.some((x) => x === 'x' || x === 'instagram');

function when(p: Post): string {
  if (!p.scheduled_at) return 'No date';
  const d = dayKey(p.scheduled_at);
  const t = todayKey();
  const day =
    d === t ? 'Today' : d === addDays(t, 1) ? 'Tomorrow' : d === addDays(t, -1) ? 'Yesterday'
      : new Date(p.scheduled_at).toLocaleDateString('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', ...(d.slice(0, 4) !== t.slice(0, 4) ? { year: 'numeric' } : {}) });
  return `${day} · ${timeOf(p.scheduled_at)}`;
}
const dateOnly = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' });

const Check = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M5 12l5 5 9-10" /></svg>
);

function Bubble({ action, ids, tone, children, grow = true, label }: { action: (f: FormData) => Promise<void>; ids: string[]; tone: 'blue' | 'grey'; children: React.ReactNode; grow?: boolean; label?: string }) {
  return (
    <form action={action} className={grow ? 'flex min-w-0 flex-1' : 'flex'}>
      {ids.map((id) => <input key={id} type="hidden" name="id" value={id} />)}
      <button type="submit" aria-label={label} className={`${bubbleClass} ${grow ? 'w-full' : ''}`} style={BUBBLE[tone]}>{children}</button>
    </form>
  );
}

function Chip({ color, bg, children }: { color: string; bg: string; children: React.ReactNode }) {
  return <span className="inline-flex h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full text-[14.5px] font-semibold" style={{ color, background: bg }}>{children}</span>;
}

function SmallLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})} className="inline-flex h-11 items-center justify-center text-[14.5px] text-[#0A66D6] hover:text-[#0A4FA8]">
      {children}
    </a>
  );
}

function SmallButton({ action, id, children }: { action: (f: FormData) => Promise<void>; id: string; children: React.ReactNode }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="inline-flex h-11 items-center justify-center text-[14.5px] text-[#0A66D6] hover:text-[#0A4FA8]">{children}</button>
    </form>
  );
}

function Actions({ p, overdue }: { p: Post; overdue: boolean }) {
  const open = `/studio/publications/${p.id}`;
  let row: React.ReactNode;
  let extra: React.ReactNode;
  if (p.status === 'to_approve') {
    row = (
      <>
        <Bubble action={approvePosts} ids={[p.id]} tone="blue" label={`Publish: ${p.title}`}><Check />Publish</Bubble>
        <Bubble action={postponePost} ids={[p.id]} tone="grey" label={`Not yet: ${p.title}`}>Not yet</Bubble>
      </>
    );
    extra = <SmallLink href={open}>Edit</SmallLink>;
  } else if (p.status === 'approved') {
    row = <Chip color="#0A66D6" bg="#E6F0FC"><Check />Approved</Chip>;
    extra = <SmallButton action={undoApproval} id={p.id}>Undo</SmallButton>;
  } else if (p.status === 'scheduled' && overdue) {
    row = (
      <>
        <Bubble action={confirmWentOut} ids={[p.id]} tone="blue" label={`It went out: ${p.title}`}><Check />Went out</Bubble>
        <Bubble action={confirmNotOut} ids={[p.id]} tone="grey" label={`Not posted: ${p.title}`}>Not posted</Bubble>
      </>
    );
    extra = <SmallLink href={open}>Open</SmallLink>;
  } else if (p.status === 'scheduled') {
    row = <Chip color="#3C3C43" bg="#EDEDF0">Planned</Chip>;
    extra = <SmallLink href={open}>Open</SmallLink>;
  } else if (p.duplicate_note) {
    row = <Chip color="#8A4B00" bg="#FFF1DC">Posted twice</Chip>;
    extra = <SmallButton action={clearDuplicate} id={p.id}>Mark as fixed</SmallButton>;
  } else {
    row = <Chip color="#1F7A3A" bg="#E5F4EA"><Check />Published</Chip>;
    extra = p.links?.x ? <SmallLink href={p.links.x} external>View on X</SmallLink> : p.links?.instagram ? <SmallLink href={p.links.instagram} external>View on Instagram</SmallLink> : <SmallLink href={open}>Open</SmallLink>;
  }
  return (
    <>
      <div className="mt-3 flex gap-2.5">{row}</div>
      <div className="flex justify-center">{extra}</div>
    </>
  );
}

function Thumb({ p }: { p: Post }) {
  const box = 'block aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#E9E9EE]';
  return (
    <Link href={`/studio/publications/${p.id}`} className={box} aria-label={`Open ${p.title}`}>
      {p.kind === 'video' && p.poster_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.poster_url} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : p.kind === 'video' && p.media_url ? (
        <video src={`${p.media_url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
      ) : p.media_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.media_url} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[13px]" style={{ color: MUTED }}>No visual yet</span>
      )}
    </Link>
  );
}

function meta(p: Post, overdue: boolean, acc?: Account): string {
  const n = (p.caption ?? '').length;
  const parts = p.status === 'published' ? [] : [n ? `${n} characters` : 'No text yet'];
  if (p.status === 'to_approve' && (!p.scheduled_at || overdue)) parts.push('date passed or missing: goes out as soon as it is approved');
  if (p.status === 'approved') parts.push(acc?.active === false ? 'account switched off in Settings' : 'the robot publishes it at the planned time');
  if (p.status === 'scheduled' && overdue) parts.push('the date has passed and nothing says it went out');
  if (p.status === 'published' && p.published_by === 'robot') parts.push('posted by the robot');
  return parts.join(' · ');
}

function Card({ p, accounts, now }: { p: Post; accounts: Map<string, Account>; now: number }) {
  const acc = p.account ? accounts.get(p.account) : undefined;
  const who = acc ? { label: acc.label, color: acc.color } : { label: PROJECTS[p.project].label, color: PROJECTS[p.project].color };
  const overdue = !!p.scheduled_at && new Date(p.scheduled_at).getTime() < now;
  const time = p.status === 'published' ? (p.duplicate_note ? 'Published' : p.published_at ? dateOnly(p.published_at) : 'Published') : when(p);
  const text = p.status === 'published' && p.duplicate_note ? p.duplicate_note : p.caption;
  return (
    <li className="rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:flex sm:items-start sm:gap-6 sm:rounded-[22px] sm:p-[22px]">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:hidden">
        <Who {...who} />
        <span className="text-[13px]" style={{ color: MUTED }}>{p.kind === 'video' ? 'Video' : 'Image'} · {time}</span>
      </div>
      <h3 className="mt-1.5 text-[17px] font-semibold leading-snug sm:hidden" style={{ color: LABEL }}>{p.title}</h3>
      <div className="mt-3 sm:mt-0 sm:w-[240px] sm:flex-none">
        <Thumb p={p} />
        <Actions p={p} overdue={overdue} />
      </div>
      <div className="min-w-0 sm:flex-1">
        <div className="hidden flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:flex">
          <Who {...who} />
          <span className="text-[13px]" style={{ color: MUTED }}>{p.kind === 'video' ? 'Video' : 'Image'} · {time}</span>
        </div>
        <h3 className="mt-1.5 hidden text-[21px] font-semibold leading-snug sm:block" style={{ color: LABEL }}>{p.title}</h3>
        {text ? <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-[#3C3C43] sm:mt-2 sm:text-[16px]">{text}</p> : null}
        {meta(p, overdue, acc) && <div className="mt-2 text-[13px]" style={{ color: MUTED }}>{meta(p, overdue, acc)}</div>}
      </div>
    </li>
  );
}

function Who({ label, color }: { label: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color }}>
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />{label}
    </span>
  );
}

function Section({ title, posts, accounts, now, children }: { title: string; posts: Post[]; accounts: Map<string, Account>; now: number; children?: React.ReactNode }) {
  if (posts.length === 0) return null;
  return (
    <section className="mt-6">
      <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.02em]" style={{ color: MUTED }}>{title}</h2>
      <ul className="mt-2 grid gap-3.5">{posts.map((p) => <Card key={p.id} p={p} accounts={accounts} now={now} />)}</ul>
      {children}
    </section>
  );
}

export default async function PublicationsPage({ searchParams }: { searchParams: { a?: string; all?: string; title?: string; project?: string } }) {
  const [{ posts, error }, { accounts, error: accError }] = await Promise.all([getPosts(), getAccounts()]);
  const byAcc = new Map(accounts.map((a) => [a.slug, a]));
  const active = accounts.filter((a) => a.active);
  const filter = searchParams.a && byAcc.has(searchParams.a) ? searchParams.a : null;
  const now = Date.now();
  const shown = posts.filter((p) => (filter ? p.account === filter : true));
  const ts = (p: Post) => (p.scheduled_at ? new Date(p.scheduled_at).getTime() : Infinity);
  const overdue = (p: Post) => !!p.scheduled_at && ts(p) < now;

  const toApprove = shown.filter((p) => p.status === 'to_approve').sort((a, b) => ts(a) - ts(b));
  const toCheck = shown.filter((p) => p.status === 'scheduled' && overdue(p) && SOCIAL(p) && p.project !== 'gazette').sort((a, b) => ts(a) - ts(b));
  const coming = shown.filter((p) => p.status === 'approved' || (p.status === 'scheduled' && !overdue(p))).sort((a, b) => ts(a) - ts(b));
  const publishedAll = shown
    .filter((p) => p.status === 'published')
    .sort((a, b) => new Date(b.published_at ?? b.scheduled_at ?? 0).getTime() - new Date(a.published_at ?? a.scheduled_at ?? 0).getTime());
  // Les doublons à régler passent en tête des publiées.
  publishedAll.sort((a, b) => Number(!!b.duplicate_note) - Number(!!a.duplicate_note));
  const published = searchParams.all === '1' ? publishedAll : publishedAll.slice(0, 12);
  const ideas = shown.filter((p) => p.status === 'draft');
  const ids = toApprove.map((p) => p.id);
  const q = (extra: Record<string, string | null>) => {
    const u = new URLSearchParams();
    if (filter) u.set('a', filter);
    for (const [k, v] of Object.entries(extra)) v === null ? u.delete(k) : u.set(k, v);
    const s = u.toString();
    return `/studio/publications${s ? `?${s}` : ''}`;
  };
  const tabs: [string, string | null][] = [['All', null], ...active.map((a): [string, string] => [a.label, a.slug])];

  return (
    <StudioShell active="Publications" tone="apple">
      <div className="mx-auto max-w-[1040px] pb-24 sm:pb-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[34px] font-bold leading-tight tracking-[-0.02em] sm:text-[40px]" style={{ color: LABEL }}>Publications</h1>
            <p className="mt-1 text-[14px] sm:text-[15px]" style={{ color: MUTED }}>
              {toApprove.length ? `${toApprove.length} to approve` : 'Nothing to approve'}
              {toCheck.length ? ` · ${toCheck.length} to check` : ''} · {process.env.PUBLISH_ROBOT_KEY ? 'robot door open' : 'publishing robot not connected yet'}
            </p>
          </div>
          {ids.length > 0 && (
            <div className="hidden sm:block">
              <Bubble action={approvePosts} ids={ids} tone="blue" grow={false}><Check />Publish all ({ids.length})</Bubble>
            </div>
          )}
        </div>

        {(error || accError) && <Notice>{error ?? accError}</Notice>}

        {tabs.length > 1 && (
          <nav aria-label="Account" className="mt-5 flex w-full max-w-[420px] gap-0.5 rounded-[10px] bg-[#E3E3E8] p-0.5">
            {tabs.map(([label, slug]) => {
              const on = filter === slug;
              return (
                <Link
                  key={label}
                  href={slug ? `/studio/publications?a=${slug}` : '/studio/publications'}
                  aria-current={on ? 'page' : undefined}
                  className={`flex min-h-[36px] flex-1 items-center justify-center rounded-lg px-3 text-[14px] ${on ? 'bg-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'font-medium'}`}
                  style={{ color: LABEL }}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        )}

        <Section title={`To approve · ${toApprove.length}`} posts={toApprove} accounts={byAcc} now={now} />
        <Section title={`Did it go out? · ${toCheck.length}`} posts={toCheck} accounts={byAcc} now={now} />
        <Section title="Coming up" posts={coming} accounts={byAcc} now={now} />
        <Section title="Published" posts={published} accounts={byAcc} now={now}>
          {publishedAll.length > published.length && (
            <div className="mt-2 flex justify-center"><SmallLink href={q({ all: '1' })}>Show all {publishedAll.length} published</SmallLink></div>
          )}
        </Section>
        {toApprove.length + toCheck.length + coming.length + published.length === 0 && !error && (
          <p className="mt-8 text-[15px]" style={{ color: MUTED }}>Nothing here for this account yet.</p>
        )}

        {ideas.length > 0 && (
          <details className="mt-8 rounded-[20px] bg-white p-4 sm:p-5">
            <summary className="flex min-h-[44px] cursor-pointer items-center text-[15px] font-semibold" style={{ color: LABEL }}>Ideas, not scheduled · {ideas.length}</summary>
            <ul className="mt-1 divide-y divide-[#E5E5EA]">
              {ideas.map((p) => (
                <li key={p.id}>
                  <Link href={`/studio/publications/${p.id}`} className="flex min-h-[48px] items-center justify-between gap-3 py-2 text-[15px] hover:text-[#0A66D6]">
                    <span>{p.title}</span>
                    <span className="shrink-0 text-[13px]" style={{ color: MUTED }}>{(FORMATS[p.format ?? 'chart'] ?? FORMATS.chart).label} · {p.account ? byAcc.get(p.account)?.label ?? p.account : PROJECTS[p.project].label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}

        <section id="new" className="mt-8 scroll-mt-6 rounded-[20px] bg-white p-5">
          <h2 className="text-[20px] font-semibold" style={{ color: LABEL }}>New publication</h2>
          <p className="mt-1 text-[13.5px]" style={{ color: MUTED }}>A dated post for X or Instagram goes to “To approve”. Add the image or video now or later.</p>
          <PublicationComposer
            projects={(Object.keys(PROJECTS) as (keyof typeof PROJECTS)[]).map((k) => ({ value: k, label: PROJECTS[k].label }))}
            formats={Object.entries(FORMATS).map(([value, v]) => ({ value, label: v.label }))}
            networks={Object.entries(NETWORKS).map(([value, label]) => ({ value, label }))}
            initialTitle={searchParams.title ?? ''}
            initialProject={isProject(searchParams.project) ? searchParams.project : 'statlas'}
          />
        </section>
      </div>

      {ids.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-[#E5E5EA] bg-[rgba(249,249,251,0.96)] px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 backdrop-blur sm:hidden">
          <span className="flex-1 text-[14px] text-[#3C3C43]">{ids.length} to approve</span>
          <Bubble action={approvePosts} ids={ids} tone="blue" grow={false}><Check />Publish all ({ids.length})</Bubble>
        </div>
      )}
    </StudioShell>
  );
}
