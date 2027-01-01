import StudioShell, { Eyebrow } from '@/components/studio/Shell';
import { DOSSIERS } from '@/lib/dossiers';
import { DOSSIER_FILES } from '@/lib/dossier-files';

export const metadata = { title: 'Dossiers · Studio', robots: { index: false, follow: false } };

const TONE: Record<string, string> = {
  'On hold': 'bg-[#FFF4D6] text-[#7A5200]',
  'In progress': 'bg-[#E4ECFF] text-[#1F4FD1]',
  Sent: 'bg-[#E6F4EA] text-[#1C7C4A]',
  Done: 'bg-panel2 text-textSecondary',
};
const size = (n: number) => (n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} B`);
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function DossiersPage() {
  return (
    <StudioShell active="Dossiers">
      <Eyebrow>Dossiers</Eyebrow>
      <h1 className="mt-1 font-serif text-[34px] font-bold leading-tight sm:text-[40px]">Work kept for later</h1>
      <p className="mt-2 max-w-[720px] text-[15.5px] text-textSecondary">Files prepared and put on hold, each with the link to its document, so that it can be picked up again where it stopped.</p>

      <div className="mt-7 grid gap-5">
        {DOSSIERS.map((d) => (
          <article key={d.slug} id={d.slug} className="rounded-xl border border-border bg-panel p-5 sm:p-6" data-testid="dossier">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className={`rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${TONE[d.status]}`}>{d.status}</span>
              <span className="text-[13px] text-textMuted">{d.project} · updated {day(d.updated)}</span>
            </div>
            <h2 className="mt-2.5 font-serif text-[24px] font-semibold leading-snug">{d.title}</h2>
            <p className="mt-2 max-w-[820px] text-[15px] leading-relaxed text-textSecondary">{d.summary}</p>

            {d.next.length > 0 ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-lg bg-panel2 p-4">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-textMuted">Waiting for</div>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed">{d.waitingFor}</p>
                </div>
                <div className="rounded-lg bg-panel2 p-4">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-textMuted">Next steps</div>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[14.5px] leading-relaxed">
                    {d.next.map((n) => <li key={n}>{n}</li>)}
                  </ol>
                </div>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {d.files.map((f) => (
                <a key={f.file} href={`/studio/dossiers/download?file=${encodeURIComponent(f.file)}`} download={f.file}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-4 text-[14.5px] font-semibold text-white hover:opacity-90" data-testid="dossier-file">
                  {f.label}
                  <span className="text-[12.5px] font-normal opacity-85">{DOSSIER_FILES[f.file] ? size(DOSSIER_FILES[f.file].bytes) : ''}</span>
                </a>
              ))}
              {d.live ? (
                <a href={d.live.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-border px-4 text-[14.5px] font-semibold hover:bg-panel2" data-testid="dossier-live">
                  {d.live.label} ↗
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </StudioShell>
  );
}
