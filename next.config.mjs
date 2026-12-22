/** @type {import('next').NextConfig} */
const gazetteHosts = ['statlasgazette.com', 'www.statlasgazette.com'];

const nextConfig = {
  // En-têtes de protection, sur toutes les pages (audit du 22 déc. 2026) : le site ne s'affiche pas dans la page
  // d'un autre site (clic piégé), le navigateur ne devine pas le type d'un fichier, l'adresse complète d'une page
  // n'est pas transmise aux autres sites, et aucune page ne demande caméra, micro ni position.
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ],
    }];
  },
  async redirects() {
    // statlasgazette.com → la Gazette sur le site principal (redirection permanente, chemin conservé)
    const gazette = gazetteHosts.flatMap((host) => [
      { source: '/', has: [{ type: 'host', value: host }], destination: 'https://www.statlasresearch.com/gazette', permanent: true },
      { source: '/:path+', has: [{ type: 'host', value: host }], destination: 'https://www.statlasresearch.com/gazette/:path+', permanent: true },
    ]);
    // L'ancien espace /admin est fusionné dans le Studio (les anciens liens, clé comprise, continuent de fonctionner)
    const admin = [
      { source: '/admin', destination: '/studio/articles', permanent: false },
      { source: '/admin/contenus', destination: '/studio', permanent: false },
      { source: '/admin/export-articles', destination: '/studio/export-articles', permanent: false },
      { source: '/admin/brouillon/:lang/:slug', destination: '/studio/articles/:lang/:slug', permanent: false },
    ];
    // Adresses passées en anglais (nov. 2026) : les anciennes adresses françaises redirigent définitivement, paramètres conservés
    const english = [
      ['pays', 'countries'],
      ['indicateurs', 'indicators'],
      ['carte', 'map'],
      ['comparaisons', 'compare'],
      ['bibliographie', 'bibliography'],
    ].flatMap(([from, to]) => [
      { source: `/${from}`, destination: `/${to}`, permanent: true },
      { source: `/${from}/:path*`, destination: `/${to}/:path*`, permanent: true },
    ]);
    // Sur un domaine studio.* (ex. studio.finalea.fr), l'accueil mène directement au Studio
    const studio = [{ source: '/', has: [{ type: 'host', value: 'studio\\..*' }], destination: '/studio', permanent: false }];
    // L'ancienne page « Analysis » est fusionnée dans The Gazette : vraie redirection définitive (la page de renvoi répondait « 200 » sans adresse de référence)
    const merged = [{ source: '/analysis', destination: '/gazette', permanent: true }];
    return [...gazette, ...admin, ...english, ...merged, ...studio];
  },
  // Les pages publiques sont préparées à l'avance (statiques, renouvelées chaque heure). Quand l'adresse porte un paramètre
  // (?year=, ?indicator=…), la demande est servie par la page jumelle sous /q, calculée à la demande. L'adresse visible ne change pas.
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', has: [{ type: 'query', key: 'indicator' }], destination: '/q/overview' },
        { source: '/', has: [{ type: 'query', key: 'year' }], destination: '/q/overview' },
        { source: '/indicators', has: [{ type: 'query', key: 'indicator' }], destination: '/q/indicators' },
        { source: '/indicators', has: [{ type: 'query', key: 'year' }], destination: '/q/indicators' },
        { source: '/indicators', has: [{ type: 'query', key: 'tab' }], destination: '/q/indicators' },
        { source: '/map', has: [{ type: 'query', key: 'indicator' }], destination: '/q/map' },
        { source: '/compare', has: [{ type: 'query', key: 'indicator' }], destination: '/q/compare' },
        { source: '/compare', has: [{ type: 'query', key: 'countries' }], destination: '/q/compare' },
        { source: '/benchmark', has: [{ type: 'query', key: 'countries' }], destination: '/q/benchmark' },
        { source: '/benchmark', has: [{ type: 'query', key: 'mode' }], destination: '/q/benchmark' },
        { source: '/benchmark', has: [{ type: 'query', key: 'preset' }], destination: '/q/benchmark' },
        { source: '/benchmark', has: [{ type: 'query', key: 'view' }], destination: '/q/benchmark' },
        { source: '/bibliography', has: [{ type: 'query', key: 'q' }], destination: '/q/bibliography' },
        { source: '/gazette/archive', has: [{ type: 'query', key: 'year' }], destination: '/q/gazette-archive' },
        { source: '/gazette/archive', has: [{ type: 'query', key: 'domain' }], destination: '/q/gazette-archive' },
        { source: '/gazette/archive', has: [{ type: 'query', key: 'type' }], destination: '/q/gazette-archive' },
        { source: '/rankings/:slug', has: [{ type: 'query', key: 'year' }], destination: '/q/rankings/:slug' },
        { source: '/countries/:slug', has: [{ type: 'query', key: 'trend' }], destination: '/q/countries/:slug' },
      ],
    };
  },
};
export default nextConfig;
