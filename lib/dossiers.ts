// Dossiers gardés dans le Studio (1er janv. 2027, demande de Clem) : un travail préparé puis mis en attente, à reprendre plus tard.
// LE DÉPÔT EST PUBLIC : n'écrire ici ni contenu, ni raison du blocage, ni prochaines étapes d'un dossier, et ne ranger aucun
// document dans data/dossiers/ (demande de Clem, même jour). Une entrée = un titre neutre et le lien vers le document Claude,
// qui n'est lisible que par lui. Les champs `waitingFor`, `next` et `files` ne serviront que si le dépôt devient privé.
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
    title: 'Know the World as a Facebook game',
    project: 'Statlas',
    status: 'On hold',
    updated: '2027-01-01',
    summary: 'File prepared on 1 January 2027 and put on hold. Its content is kept out of this site’s code, in the Claude document below.',
    waitingFor: 'See the document.',
    next: [],
    live: { label: 'Open the Claude document', url: 'https://claude.ai/artifact/VRkX3rFJeHGmpbQqsshk1S' },
    files: [],
  },
];
