import type { QuizLang } from './quiz-i18n';

// Écran de départ déjà rempli et fenêtre « Défier un ami » (28 déc. 2026, migration 104). Treize langues, non relues par des locuteurs natifs.
// {s} : bonnes réponses ; {n} : nombre de questions ; {l} : lien.
export type SheetUi = Record<'won' | 'other' | 'text' | 'share' | 'newName' | 'wrong' | 'wrongNote' | 'save' | 'failed' | 'close', string>;

export const QUIZ_SHEET_UI: Record<QuizLang, SheetUi> = {
  en: { won: '{s} out of {n}. Could a friend do better?', other: 'Could a friend beat you?', text: 'They get the same five questions. You will see who wins.', share: 'I got {s} out of {n} on Know the World. Can you do better? Same questions: {l}', newName: 'Suggest another username', wrong: 'Wrong country? Change it', wrongNote: 'You can correct it until your third game. Your answers will move with you.', save: 'Save', failed: 'It could not be changed. Try again.', close: 'Close' },
  fr: { won: '{s} sur {n}. Un ami ferait mieux ?', other: 'Un ami ferait-il mieux que vous ?', text: 'Il reçoit les mêmes cinq questions. Vous verrez qui gagne.', share: 'J’ai fait {s} sur {n} à Know the World. Tu fais mieux ? Mêmes questions : {l}', newName: 'Proposer un autre pseudo', wrong: 'Mauvais pays ? Le changer', wrongNote: 'Vous pouvez le corriger jusqu’à votre troisième partie. Vos réponses vous suivront.', save: 'Enregistrer', failed: 'Le changement n’a pas marché. Réessayez.', close: 'Fermer' },
  es: { won: '{s} de {n}. ¿Un amigo lo haría mejor?', other: '¿Un amigo podría ganarte?', text: 'Recibe las mismas cinco preguntas. Verás quién gana.', share: 'Acerté {s} de {n} en Know the World. ¿Puedes superarme? Las mismas preguntas: {l}', newName: 'Sugerir otro nombre de usuario', wrong: '¿País equivocado? Cambiarlo', wrongNote: 'Puedes corregirlo hasta tu tercera partida. Tus respuestas irán contigo.', save: 'Guardar', failed: 'No se pudo cambiar. Inténtalo de nuevo.', close: 'Cerrar' },
  pt: { won: '{s} de {n}. Um amigo faria melhor?', other: 'Um amigo conseguiria vencer você?', text: 'Ele recebe as mesmas cinco perguntas. Você verá quem ganha.', share: 'Acertei {s} de {n} no Know the World. Você faz melhor? As mesmas perguntas: {l}', newName: 'Sugerir outro nome de usuário', wrong: 'País errado? Trocar', wrongNote: 'Você pode corrigir até a sua terceira partida. Suas respostas vão junto.', save: 'Salvar', failed: 'Não foi possível trocar. Tente de novo.', close: 'Fechar' },
  it: { won: '{s} su {n}. Un amico farebbe meglio?', other: 'Un amico potrebbe batterti?', text: 'Riceve le stesse cinque domande. Vedrai chi vince.', share: 'Ho fatto {s} su {n} a Know the World. Sai fare di meglio? Stesse domande: {l}', newName: 'Suggerisci un altro nome utente', wrong: 'Paese sbagliato? Cambialo', wrongNote: 'Puoi correggerlo fino alla tua terza partita. Le tue risposte ti seguiranno.', save: 'Salva', failed: 'La modifica non è riuscita. Riprova.', close: 'Chiudi' },
  ru: { won: '{s} из {n}. Друг ответит лучше?', other: 'Сможет ли друг вас обыграть?', text: 'Он получит те же пять вопросов. Вы увидите, кто победил.', share: 'У меня {s} из {n} в Know the World. Сможешь лучше? Те же вопросы: {l}', newName: 'Предложить другой ник', wrong: 'Не та страна? Изменить', wrongNote: 'Страну можно исправить до третьей игры включительно. Ваши ответы перейдут вместе с вами.', save: 'Сохранить', failed: 'Не удалось изменить. Попробуйте ещё раз.', close: 'Закрыть' },
  zh: { won: '{n} 题答对 {s} 题。朋友能做得更好吗？', other: '朋友能赢你吗？', text: '朋友会收到同样的五道题，你会看到谁赢。', share: '我在 Know the World 答对了 {s}/{n} 题。你能更好吗？题目相同：{l}', newName: '换一个昵称', wrong: '国家不对？更改', wrongNote: '第三局之前（含第三局）都可以更正，你的答题记录会一起转移。', save: '保存', failed: '更改失败，请重试。', close: '关闭' },
  ja: { won: '{n}問中{s}問正解。友だちはもっとできる？', other: '友だちはあなたに勝てる？', text: '友だちにも同じ5問が届きます。どちらが勝つか分かります。', share: 'Know the Worldで{n}問中{s}問正解しました。これより上を目指せる？ 同じ問題です：{l}', newName: '別のユーザー名を提案', wrong: '国が違いますか？変更する', wrongNote: '3回目のゲームまで変更できます。これまでの回答も一緒に移ります。', save: '保存', failed: '変更できませんでした。もう一度お試しください。', close: '閉じる' },
  tr: { won: '{n} soruda {s} doğru. Bir arkadaşın daha iyisini yapar mı?', other: 'Bir arkadaşın seni yenebilir mi?', text: 'Aynı beş soruyu alır. Kimin kazandığını görürsün.', share: 'Know the World’de {n} soruda {s} doğru yaptım. Daha iyisini yapabilir misin? Aynı sorular: {l}', newName: 'Başka bir kullanıcı adı öner', wrong: 'Ülke yanlış mı? Değiştir', wrongNote: 'Üçüncü oyununa kadar düzeltebilirsin. Cevapların seninle taşınır.', save: 'Kaydet', failed: 'Değiştirilemedi. Tekrar dene.', close: 'Kapat' },
  de: { won: '{s} von {n}. Schafft ein Freund mehr?', other: 'Könnte ein Freund dich schlagen?', text: 'Er bekommt dieselben fünf Fragen. Du siehst, wer gewinnt.', share: 'Ich habe {s} von {n} bei Know the World. Schaffst du mehr? Dieselben Fragen: {l}', newName: 'Anderen Benutzernamen vorschlagen', wrong: 'Falsches Land? Ändern', wrongNote: 'Du kannst es bis zu deinem dritten Spiel korrigieren. Deine Antworten ziehen mit um.', save: 'Speichern', failed: 'Das konnte nicht geändert werden. Versuche es noch einmal.', close: 'Schließen' },
  id: { won: '{s} dari {n}. Bisakah temanmu lebih baik?', other: 'Bisakah temanmu mengalahkanmu?', text: 'Dia mendapat lima pertanyaan yang sama. Kamu akan lihat siapa yang menang.', share: 'Aku benar {s} dari {n} di Know the World. Bisa lebih baik? Pertanyaannya sama: {l}', newName: 'Sarankan nama pengguna lain', wrong: 'Negara salah? Ubah', wrongNote: 'Kamu bisa memperbaikinya sampai permainan ketiga. Jawabanmu ikut pindah.', save: 'Simpan', failed: 'Tidak bisa diubah. Coba lagi.', close: 'Tutup' },
  el: { won: '{s} στις {n}. Θα τα πήγαινε καλύτερα ένας φίλος;', other: 'Θα μπορούσε ένας φίλος να σε νικήσει;', text: 'Παίρνει τις ίδιες πέντε ερωτήσεις. Θα δεις ποιος κερδίζει.', share: 'Βρήκα {s} στις {n} στο Know the World. Μπορείς καλύτερα; Ίδιες ερωτήσεις: {l}', newName: 'Πρότεινε άλλο όνομα χρήστη', wrong: 'Λάθος χώρα; Άλλαξέ την', wrongNote: 'Μπορείς να τη διορθώσεις μέχρι το τρίτο σου παιχνίδι. Οι απαντήσεις σου θα σε ακολουθήσουν.', save: 'Αποθήκευση', failed: 'Η αλλαγή δεν έγινε. Δοκίμασε ξανά.', close: 'Κλείσιμο' },
  pl: { won: '{s} na {n}. Czy ktoś ze znajomych potrafi lepiej?', other: 'Czy ktoś ze znajomych cię pokona?', text: 'Dostanie te same pięć pytań. Zobaczysz, kto wygra.', share: 'Mój wynik w Know the World: {s} na {n}. Potrafisz lepiej? Te same pytania: {l}', newName: 'Zaproponuj inny nick', wrong: 'Zły kraj? Zmień go', wrongNote: 'Możesz go poprawić do trzeciej gry. Twoje odpowiedzi przejdą razem z tobą.', save: 'Zapisz', failed: 'Nie udało się zmienić. Spróbuj ponownie.', close: 'Zamknij' },
};

// Pseudo proposé : un animal et un nombre, jamais un nom de personne.
const ANIMALS = ['Condor', 'Jaguar', 'Puma', 'Colibri', 'Falcon', 'Orca', 'Lynx', 'Tucan', 'Panda', 'Koala', 'Gecko', 'Bison', 'Okapi', 'Iguana', 'Otter', 'Raven', 'Heron', 'Ibex', 'Marlin', 'Kiwi', 'Dingo', 'Lemur', 'Tapir', 'Narwhal'];
export const suggestName = () => `${ANIMALS[Math.floor(Math.random() * ANIMALS.length)]}_${100 + Math.floor(Math.random() * 9900)}`;

// « Jouer pour l'Argentine » : la tournure dépend de la langue et du pays ; quand la grammaire n'est pas sûre, « Commencer · Pays ».
const FR_LES = 'us nl ph ae bs mv fj km sc mh sb', FR_NONE = 'cu mt cy il ht sg mc mg tw hk mo bh om ki nr pw st tl tv vu dj mu ad sm pr ag kn lc vc tt', FR_LE = 'mx mz kh zw bz sr gb ye tg';
const EN_THE = 'us gb nl ph ae bs mv do cf km mh sb';
const FIXED: Partial<Record<QuizLang, Record<string, string>>> = {
  pt: { br: 'Jogar pelo Brasil', pt: 'Jogar por Portugal', ar: 'Jogar pela Argentina', ao: 'Jogar por Angola', mz: 'Jogar por Moçambique' },
  it: { it: 'Gioca per l’Italia', ch: 'Gioca per la Svizzera' },
  de: { de: 'Für Deutschland spielen', at: 'Für Österreich spielen', ch: 'Für die Schweiz spielen' },
  ru: { ru: 'Играть за Россию', by: 'Играть за Беларусь', kz: 'Играть за Казахстан', ua: 'Играть за Украину' },
  el: {
    gr: 'Παίξε για την Ελλάδα', cy: 'Παίξε για την Κύπρο', tr: 'Παίξε για την Τουρκία', al: 'Παίξε για την Αλβανία', bg: 'Παίξε για τη Βουλγαρία', mk: 'Παίξε για τη Βόρεια Μακεδονία',
    rs: 'Παίξε για τη Σερβία', ro: 'Παίξε για τη Ρουμανία', de: 'Παίξε για τη Γερμανία', it: 'Παίξε για την Ιταλία', fr: 'Παίξε για τη Γαλλία', es: 'Παίξε για την Ισπανία',
    gb: 'Παίξε για το Ηνωμένο Βασίλειο', us: 'Παίξε για τις Ηνωμένες Πολιτείες', au: 'Παίξε για την Αυστραλία', ca: 'Παίξε για τον Καναδά', pl: 'Παίξε για την Πολωνία',
  },
  pl: {
    pl: 'Graj dla Polski', de: 'Graj dla Niemiec', gb: 'Graj dla Wielkiej Brytanii', ie: 'Graj dla Irlandii', us: 'Graj dla Stanów Zjednoczonych', ua: 'Graj dla Ukrainy', by: 'Graj dla Białorusi',
    lt: 'Graj dla Litwy', cz: 'Graj dla Czech', sk: 'Graj dla Słowacji', no: 'Graj dla Norwegii', se: 'Graj dla Szwecji', nl: 'Graj dla Holandii', fr: 'Graj dla Francji', it: 'Graj dla Włoch',
    es: 'Graj dla Hiszpanii', at: 'Graj dla Austrii', ca: 'Graj dla Kanady', gr: 'Graj dla Grecji', tr: 'Graj dla Turcji',
  },
};
export function playForLabel(lang: QuizLang, iso: string | null | undefined, name: string, start: string): string {
  const c = (iso ?? '').toLowerCase(), has = (l: string) => l.split(' ').includes(c);
  const plain = `${start} · ${name}`;
  if (!c || /[,(]/.test(name)) return plain;
  if (lang === 'en') return `Play for ${has(EN_THE) ? 'the ' : ''}${name}`;
  if (lang === 'fr') {
    if (/^(Saint|Sainte|Îles?|R\.A\.S)/.test(name)) return plain;
    if (has(FR_NONE)) return `Jouer pour ${name}`;
    if (has(FR_LES) || /^Territoires/.test(name)) return `Jouer pour les ${name}`;
    if (/^[AEIOUÉÈÊÎÔ]/.test(name)) return `Jouer pour l’${name}`;
    return `Jouer pour ${!has(FR_LE) && /e$|^Sierra/.test(name.split(/[\s-]/)[0]) ? 'la' : 'le'} ${name}`;
  }
  if (lang === 'es') return c === 'nl' || c === 'ae' ? plain : `Jugar por ${c === 'gb' ? 'el ' : ''}${name}`;
  if (lang === 'zh') return `代表${name}出战`;
  if (lang === 'ja') return `${name}代表でプレイ`;
  if (lang === 'tr') return `${name} için oyna`;
  if (lang === 'id') return `Main untuk ${name}`;
  return FIXED[lang]?.[c] ?? plain;
}
