import { NextRequest, NextResponse } from 'next/server';
import { DOSSIERS } from '@/lib/dossiers';
import { DOSSIER_FILES } from '@/lib/dossier-files';

export const dynamic = 'force-dynamic';

// Téléchargement d'un document de dossier (Studio seulement, protégé par le middleware). Seuls les fichiers déclarés
// dans lib/dossiers.ts sont servis : le nom demandé n'est jamais lu comme un chemin.
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get('file') ?? '';
  const known = DOSSIERS.some((d) => d.files.some((f) => f.file === name));
  const found = known ? DOSSIER_FILES[name] : undefined;
  if (!found) return NextResponse.json({ error: 'unknown file' }, { status: 404, headers: { 'x-robots-tag': 'noindex' } });
  return new NextResponse(Buffer.from(found.b64, 'base64'), {
    headers: {
      'content-type': found.mime,
      'content-disposition': `attachment; filename="${name}"`,
      'x-robots-tag': 'noindex',
      'cache-control': 'no-store',
    },
  });
}
