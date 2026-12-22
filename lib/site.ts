// Coordonnées publiques du site (aucun nom de personne : le projet reste anonyme)
export const CONTACT_EMAIL = 'contact@statlasresearch.com';
export const X_URL = 'https://x.com/statlasresearch';

// Test anti-robot à l'inscription et à la connexion (Cloudflare Turnstile). C'est la clé publique du site (« site key »),
// visible de tous par nature ; la clé secrète, elle, ne vit que dans Supabase › Authentication. Vide = aucun test affiché.
// Ordre à respecter : cette clé en ligne d'abord, puis seulement activer le test dans Supabase, sinon plus personne ne peut s'inscrire.
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAG8DOINExuiXLQJV';
