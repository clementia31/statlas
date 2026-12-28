import type { QuizLang } from './quiz-i18n';

// Catégorie « Country shapes » (migration 078) : la question est la même pour tous les pays, le tracé arrive avec elle.
// Aucune de ces traductions n'a été relue par un locuteur natif.
export const QUIZ_SHAPE_UI: Record<QuizLang, { question: string; short: string }> = {
  en: { question: "Which country has this outline?", short: "Country outline" },
  fr: { question: "Quel pays a cette silhouette ?", short: "Silhouette d’un pays" },
  es: { question: "¿Qué país tiene esta silueta?", short: "Silueta de un país" },
  pt: { question: "Que país tem este contorno?", short: "Contorno de um país" },
  it: { question: "Quale paese ha questa sagoma?", short: "Sagoma di un paese" },
  ru: { question: "Какой стране принадлежат эти очертания?", short: "Очертания страны" },
  zh: { question: "这是哪个国家的轮廓？", short: "国家轮廓" },
  ja: { question: "この形はどの国ですか？", short: "国の形" },
  tr: { question: "Bu silüet hangi ülkeye ait?", short: "Ülke silüeti" },
  de: { question: "Welches Land hat diesen Umriss?", short: "Umriss eines Landes" },
  id: { question: "Negara mana yang memiliki bentuk ini?", short: "Bentuk negara" },
  el: { question: "Ποια χώρα έχει αυτό το περίγραμμα;", short: "Περίγραμμα χώρας" },
  pl: { question: "Który kraj ma taki kontur?", short: "Kontur kraju" },
};
