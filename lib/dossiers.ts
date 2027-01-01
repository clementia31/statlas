// Dossiers gardés dans le Studio (1er janv. 2027, demande de Clem) : un travail préparé puis mis en attente, avec ses documents
// à télécharger pour le reprendre plus tard. Ajouter un dossier = une entrée ici, ses fichiers dans data/dossiers/, puis
// `python3 scripts/studio_dossiers.py` (qui les range dans lib/dossier-files.ts).
export type Dossier = {
  slug: string;
  title: string;
  project: 'Statlas' | 'Gazette' | 'MyInvesta' | 'Finalea';
  status: 'On hold' | 'In progress' | 'Sent' | 'Done';
  updated: string;            // AAAA-MM-JJ
  summary: string;
  waitingFor: string;         // ce qui bloque, en une phrase
  next: string[];             // les prochaines étapes, dans l'ordre
  live?: { label: string; url: string };   // le document vivant (Claude), quand il existe
  files: { name: string; label: string; file: string }[];
};

export const DOSSIERS: Dossier[] = [
  {
    slug: 'meta-instant-games',
    title: 'Know the World as a Facebook game (Meta Instant Games)',
    project: 'Statlas',
    status: 'On hold',
    updated: '2027-01-01',
    summary:
      'Application to Meta’s Approved Partner Program, required before a game can be played inside Facebook. The file holds the steps at Meta, what the owner must do himself, the English texts ready to paste, our figures, our weak points and the technical work if Meta accepts.',
    waitingFor: 'A legal business entity. Meta only accepts a Facebook Business account whose business is verified; there is none on 1 January 2027.',
    next: [
      'See an accountant: which country and which legal form.',
      'Create the entity, then the Facebook Business account and its verification.',
      'Create the developer account and the “Games” app, attached to the business.',
      'Update the figures in the English texts, then send the application (answer in one to four weeks; a refusal blocks for 180 days).',
    ],
    live: { label: 'Open the Claude document', url: 'https://claude.ai/artifact/VRkX3rFJeHGmpbQqsshk1S' },
    files: [
      { name: 'Word document', label: 'Download (.docx)', file: 'meta-instant-games.docx' },
      { name: 'Plain text', label: 'Download (.md)', file: 'meta-instant-games.md' },
    ],
  },
];
