import type { Metadata } from 'next';

// Aperçu d'une page partagée sur X, Facebook, LinkedIn ou une messagerie : sans cela, toutes les pages montraient le titre
// général du site (« Statlas — Sourced world statistics ») au lieu du leur, et aucune ne donnait son adresse (og:url).
// Le titre, la description et l'adresse de l'aperçu sont repris de ceux de la page : une seule chose à écrire par page.
// Une page qui veut un aperçu particulier (le quiz, un article de la Gazette) écrit son propre `openGraph` et n'utilise pas ceci.
const SITE_TITLE = 'Statlas — Sourced world statistics';
const SITE_DESCRIPTION = 'Free, sourced statistics on every country, harmonised from the IMF, UNDP, OECD and UN.';

export function withShare(meta: { title?: string; description?: string; alternates: { canonical: string } }): Metadata {
  return {
    ...meta,
    openGraph: {
      title: meta.title ? meta.title.replace(/ \| Statlas$/, '') : SITE_TITLE,
      description: meta.description ?? SITE_DESCRIPTION,
      url: meta.alternates.canonical,
      type: 'website',
      siteName: 'Statlas',
      // Écrire `openGraph` dans une page fait perdre l'image générale du site : on la redonne ici. Une page qui a sa propre
      // image (fichier opengraph-image.tsx dans son dossier : fiche pays, classement, article) garde la sienne, le fichier passe avant.
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Statlas — Sourced world statistics' }],
    },
  };
}
