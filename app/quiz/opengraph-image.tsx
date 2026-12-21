import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { QUIZ_NAME } from '@/lib/quiz';

// Image d'aperçu du jeu : c'est elle que X et Facebook affichent quand un joueur partage son score.
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = `${QUIZ_NAME} — the Statlas quiz`;

export default function Image() {
  return ogImage({ kicker: 'Quiz', title: 'Which country knows the world best?', subtitle: 'Five questions, 15 seconds each. Every answer counts for your country.', footer: QUIZ_NAME });
}
