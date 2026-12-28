// Pays bientôt classés et images à partager (22 déc. 2026, maquettes validées par Clem). Treize langues, non relues par des locuteurs natifs.
// Hors de l'anglais, le nom du pays est posé à part (« Portugal : n° 3 ») : aucun article ni accord à deviner.
import { the, type QuizLang } from './quiz-i18n';

const The = (c: string) => { const x = the(c); return x[0].toUpperCase() + x.slice(1); };

export type RaceUi = {
  next: string; yours: string; toGo: (n: string, k: number, games: boolean) => string;
  shareRanking: string; shareImage: string; share: string; save: string; close: string; hint: string; making: string; failed: string;
  won: (country: string) => string; same: string;
  rank: (c: string, n: number, theme: string | null) => string;
  need: (c: string, n: string, k: number, games: boolean) => string;
  enter: (min: string, games: boolean, theme: string | null) => string;
  points: string; answersCol: string; answers: (n: string, country: string) => string; play: string;
};

export const QUIZ_RACE_UI: Record<QuizLang, RaceUi> = {
  en: {
    next: 'Next to enter', yours: 'your country', toGo: (n, k, g) => `${n} ${g ? (k === 1 ? 'game' : 'games') : k === 1 ? 'answer' : 'answers'} to go`,
    shareRanking: 'Share this ranking', shareImage: 'Share as an image', share: 'Share', save: 'Download', close: 'Close', hint: 'You can also press and hold the image to save it.', making: 'Making the image…', failed: 'The image could not be made. Please try again.',
    won: (c) => `I just beat ${the(c)}`, same: 'Same five questions. Who’s next?',
    rank: (c, n, t) => (t ? `${The(c)}: #${n} · ${t}` : `${The(c)}: #${n} in the world`),
    need: (c, n, k, g) => `${The(c)}: ${n} more ${g ? (k === 1 ? 'game' : 'games') : k === 1 ? 'answer' : 'answers'} needed`,
    enter: (m, g, t) => `At ${m} ${g ? 'games' : 'answers'}, we enter the country ranking${t ? ` (${t})` : ''}. Come and play a game.`,
    points: 'Share of possible points won by players of each nationality.', answersCol: 'Answers', answers: (n, c) => `Answers (${c}): ${n}.`, play: 'Play for your country',
  },
  fr: {
    next: 'Bientôt classés', yours: 'votre pays', toGo: (n, k, g) => `encore ${n} ${g ? (k === 1 ? 'partie' : 'parties') : k === 1 ? 'réponse' : 'réponses'}`,
    shareRanking: 'Partager ce classement', shareImage: 'Partager en image', share: 'Partager', save: 'Télécharger', close: 'Fermer', hint: 'Vous pouvez aussi garder le doigt sur l’image pour l’enregistrer.', making: 'Image en préparation…', failed: 'L’image n’a pas pu être créée. Réessayez.',
    won: () => 'J’ai gagné mon duel', same: 'Les mêmes cinq questions. À qui le tour ?',
    rank: (c, n, t) => (t ? `${c} : n° ${n} · ${t}` : `${c} : n° ${n} mondial`),
    need: (c, n, k, g) => `${c} : encore ${n} ${g ? (k === 1 ? 'partie' : 'parties') : k === 1 ? 'réponse' : 'réponses'}`,
    enter: (m, g, t) => `À ${m} ${g ? 'parties' : 'réponses'}, notre pays entre au classement${t ? ` (${t})` : ''}. Venez jouer une partie.`,
    points: 'Part des points possibles gagnés par les joueurs de chaque nationalité.', answersCol: 'Réponses', answers: (n, c) => `Réponses (${c}) : ${n}.`, play: 'Jouez pour votre pays',
  },
  es: {
    next: 'Próximos en entrar', yours: 'tu país', toGo: (n, k, g) => `${k === 1 ? 'falta' : 'faltan'} ${n} ${g ? (k === 1 ? 'partida' : 'partidas') : k === 1 ? 'respuesta' : 'respuestas'}`,
    shareRanking: 'Compartir esta clasificación', shareImage: 'Compartir como imagen', share: 'Compartir', save: 'Descargar', close: 'Cerrar', hint: 'También puedes mantener pulsada la imagen para guardarla.', making: 'Preparando la imagen…', failed: 'No se pudo crear la imagen. Inténtalo de nuevo.',
    won: () => 'Gané mi duelo', same: 'Las mismas cinco preguntas. ¿Quién sigue?',
    rank: (c, n, t) => (t ? `${c}: n.º ${n} · ${t}` : `${c}: n.º ${n} del mundo`),
    need: (c, n, k, g) => `${c}: ${k === 1 ? 'falta' : 'faltan'} ${n} ${g ? (k === 1 ? 'partida' : 'partidas') : k === 1 ? 'respuesta' : 'respuestas'}`,
    enter: (m, g, t) => `Con ${m} ${g ? 'partidas' : 'respuestas'}, nuestro país entra en la clasificación${t ? ` (${t})` : ''}. Ven a jugar una partida.`,
    points: 'Parte de los puntos posibles ganados por los jugadores de cada nacionalidad.', answersCol: 'Respuestas', answers: (n, c) => `Respuestas (${c}): ${n}.`, play: 'Juega por tu país',
  },
  pt: {
    next: 'Próximos a entrar', yours: 'seu país', toGo: (n, k, g) => `${k === 1 ? 'falta' : 'faltam'} ${n} ${g ? (k === 1 ? 'partida' : 'partidas') : k === 1 ? 'resposta' : 'respostas'}`,
    shareRanking: 'Compartilhar este ranking', shareImage: 'Compartilhar como imagem', share: 'Compartilhar', save: 'Baixar', close: 'Fechar', hint: 'Você também pode tocar e segurar a imagem para salvá-la.', making: 'Preparando a imagem…', failed: 'Não foi possível criar a imagem. Tente de novo.',
    won: () => 'Venci meu duelo', same: 'As mesmas cinco perguntas. Quem é o próximo?',
    rank: (c, n, t) => (t ? `${c}: nº ${n} · ${t}` : `${c}: nº ${n} do mundo`),
    need: (c, n, k, g) => `${c}: ${k === 1 ? 'falta' : 'faltam'} ${n} ${g ? (k === 1 ? 'partida' : 'partidas') : k === 1 ? 'resposta' : 'respostas'}`,
    enter: (m, g, t) => `Com ${m} ${g ? 'partidas' : 'respostas'}, nosso país entra no ranking${t ? ` (${t})` : ''}. Venha jogar uma partida.`,
    points: 'Parte dos pontos possíveis ganhos pelos jogadores de cada nacionalidade.', answersCol: 'Respostas', answers: (n, c) => `Respostas (${c}): ${n}.`, play: 'Jogue pelo seu país',
  },
  it: {
    next: 'Prossimi a entrare', yours: 'il tuo paese', toGo: (n, k, g) => `${k === 1 ? 'manca' : 'mancano'} ${n} ${g ? (k === 1 ? 'partita' : 'partite') : k === 1 ? 'risposta' : 'risposte'}`,
    shareRanking: 'Condividi questa classifica', shareImage: 'Condividi come immagine', share: 'Condividi', save: 'Scarica', close: 'Chiudi', hint: 'Puoi anche tenere premuta l’immagine per salvarla.', making: 'Preparazione dell’immagine…', failed: 'Impossibile creare l’immagine. Riprova.',
    won: () => 'Ho vinto il mio duello', same: 'Le stesse cinque domande. A chi tocca?',
    rank: (c, n, t) => (t ? `${c}: n. ${n} · ${t}` : `${c}: n. ${n} al mondo`),
    need: (c, n, k, g) => `${c}: ${k === 1 ? 'manca' : 'mancano'} ${n} ${g ? (k === 1 ? 'partita' : 'partite') : k === 1 ? 'risposta' : 'risposte'}`,
    enter: (m, g, t) => `Con ${m} ${g ? 'partite' : 'risposte'}, il nostro paese entra in classifica${t ? ` (${t})` : ''}. Vieni a fare una partita.`,
    points: 'Quota dei punti possibili vinti dai giocatori di ogni nazionalità.', answersCol: 'Risposte', answers: (n, c) => `Risposte (${c}): ${n}.`, play: 'Gioca per il tuo paese',
  },
  ru: {
    next: 'Скоро в рейтинге', yours: 'ваша страна', toGo: (n, _k, g) => `осталось ${g ? 'игр' : 'ответов'}: ${n}`,
    shareRanking: 'Поделиться рейтингом', shareImage: 'Поделиться картинкой', share: 'Поделиться', save: 'Скачать', close: 'Закрыть', hint: 'Можно также нажать на картинку и удерживать, чтобы сохранить её.', making: 'Готовим картинку…', failed: 'Не удалось создать картинку. Попробуйте ещё раз.',
    won: () => 'Победа в дуэли', same: 'Те же пять вопросов. Кто следующий?',
    rank: (c, n, t) => (t ? `${c}: № ${n} · ${t}` : `${c}: № ${n} в мире`),
    need: (c, n, _k, g) => `${c}: осталось ${g ? 'игр' : 'ответов'} — ${n}`,
    enter: (m, g, t) => `${g ? 'Нужно игр' : 'Нужно ответов'}: ${m}, и наша страна войдёт в рейтинг${t ? ` (${t})` : ''}. Сыграйте одну игру.`,
    points: 'Доля возможных очков, набранных игроками каждого гражданства.', answersCol: 'Ответы', answers: (n, c) => `Ответов (${c}): ${n}.`, play: 'Играйте за свою страну',
  },
  zh: {
    next: '即将上榜', yours: '你的国家', toGo: (n, _k, g) => `还差 ${n} ${g ? '局' : '次作答'}`,
    shareRanking: '分享此排名', shareImage: '分享图片', share: '分享', save: '下载', close: '关闭', hint: '也可以长按图片保存。', making: '正在生成图片…', failed: '无法生成图片，请重试。',
    won: () => '我赢了这场对决', same: '同样的五道题。下一个是谁？',
    rank: (c, n, t) => (t ? `${c} · 第 ${n} 名 · ${t}` : `${c} · 世界第 ${n} 名`),
    need: (c, n, _k, g) => `${c} · 还差 ${n} ${g ? '局' : '次作答'}`,
    enter: (m, g, t) => `满 ${m} ${g ? '局' : '次作答'}，我们的国家就能进入排名${t ? `（${t}）` : ''}。来玩一局吧。`,
    points: '各国籍玩家的得分率。', answersCol: '作答次数', answers: (n, c) => `作答次数（${c}）：${n}。`, play: '为你的国家而战',
  },
  ja: {
    next: 'まもなくランクイン', yours: 'あなたの国', toGo: (n, _k, g) => `あと${n}${g ? 'ゲーム' : '回答'}`,
    shareRanking: 'このランキングを共有', shareImage: '画像で共有', share: '共有', save: 'ダウンロード', close: '閉じる', hint: '画像を長押しして保存することもできます。', making: '画像を作成しています…', failed: '画像を作成できませんでした。もう一度お試しください。',
    won: () => '対戦に勝ちました', same: '同じ5問で勝負。次は誰？',
    rank: (c, n, t) => (t ? `${c} · ${n}位 · ${t}` : `${c} · 世界${n}位`),
    need: (c, n, _k, g) => `${c} · あと${n}${g ? 'ゲーム' : '回答'}`,
    enter: (m, g, t) => `${m}${g ? 'ゲーム' : '回答'}に達すると、私たちの国がランキングに入ります${t ? `（${t}）` : ''}。1ゲーム遊んでみてください。`,
    points: '各国籍のプレイヤーの得点率です。', answersCol: '回答数', answers: (n, c) => `回答数（${c}）：${n}`, play: 'あなたの国のためにプレイ',
  },
  tr: {
    next: 'Sıralamaya girmek üzere', yours: 'senin ülken', toGo: (n, _k, g) => `${n} ${g ? 'oyun' : 'cevap'} kaldı`,
    shareRanking: 'Bu sıralamayı paylaş', shareImage: 'Görsel olarak paylaş', share: 'Paylaş', save: 'İndir', close: 'Kapat', hint: 'Kaydetmek için görsele basılı da tutabilirsin.', making: 'Görsel hazırlanıyor…', failed: 'Görsel oluşturulamadı. Tekrar dene.',
    won: () => 'Düellomu kazandım', same: 'Aynı beş soru. Sırada kim var?',
    rank: (c, n, t) => (t ? `${c}: ${n}. sırada · ${t}` : `${c}: dünyada ${n}. sırada`),
    need: (c, n, _k, g) => `${c}: ${n} ${g ? 'oyun' : 'cevap'} kaldı`,
    enter: (m, g, t) => `${m} ${g ? 'oyuna' : 'cevaba'} ulaşınca ülkemiz sıralamaya giriyor${t ? ` (${t})` : ''}. Gel, bir oyun oyna.`,
    points: 'Her uyruktan oyuncuların kazandığı puanların olası puanlara oranı.', answersCol: 'Cevaplar', answers: (n, c) => `Cevap sayısı (${c}): ${n}.`, play: 'Ülken için oyna',
  },
  de: {
    next: 'Bald in der Rangliste', yours: 'dein Land', toGo: (n, k, g) => `noch ${n} ${g ? (k === 1 ? 'Spiel' : 'Spiele') : k === 1 ? 'Antwort' : 'Antworten'}`,
    shareRanking: 'Diese Rangliste teilen', shareImage: 'Als Bild teilen', share: 'Teilen', save: 'Herunterladen', close: 'Schließen', hint: 'Du kannst das Bild auch gedrückt halten, um es zu speichern.', making: 'Bild wird erstellt…', failed: 'Das Bild konnte nicht erstellt werden. Versuche es noch einmal.',
    won: () => 'Ich habe mein Duell gewonnen', same: 'Dieselben fünf Fragen. Wer ist der Nächste?',
    rank: (c, n, t) => (t ? `${c}: Platz ${n} · ${t}` : `${c}: Platz ${n} weltweit`),
    need: (c, n, k, g) => `${c}: noch ${n} ${g ? (k === 1 ? 'Spiel' : 'Spiele') : k === 1 ? 'Antwort' : 'Antworten'}`,
    enter: (m, g, t) => `Mit ${m} ${g ? 'Spielen' : 'Antworten'} kommt unser Land in die Rangliste${t ? ` (${t})` : ''}. Spiel eine Runde mit.`,
    points: 'Anteil der möglichen Punkte, die Spieler jeder Staatsangehörigkeit geholt haben.', answersCol: 'Antworten', answers: (n, c) => `Antworten (${c}): ${n}.`, play: 'Spiel für dein Land',
  },
  id: {
    next: 'Segera masuk peringkat', yours: 'negaramu', toGo: (n, _k, g) => `kurang ${n} ${g ? 'permainan' : 'jawaban'}`,
    shareRanking: 'Bagikan peringkat ini', shareImage: 'Bagikan sebagai gambar', share: 'Bagikan', save: 'Unduh', close: 'Tutup', hint: 'Kamu juga bisa menekan lama gambar untuk menyimpannya.', making: 'Menyiapkan gambar…', failed: 'Gambar tidak dapat dibuat. Coba lagi.',
    won: () => 'Aku memenangkan duelku', same: 'Lima pertanyaan yang sama. Siapa berikutnya?',
    rank: (c, n, t) => (t ? `${c}: peringkat ${n} · ${t}` : `${c}: peringkat ${n} dunia`),
    need: (c, n, _k, g) => `${c}: kurang ${n} ${g ? 'permainan' : 'jawaban'}`,
    enter: (m, g, t) => `Dengan ${m} ${g ? 'permainan' : 'jawaban'}, negara kita masuk peringkat${t ? ` (${t})` : ''}. Ayo main satu kali.`,
    points: 'Bagian poin yang diraih pemain dari tiap kewarganegaraan.', answersCol: 'Jawaban', answers: (n, c) => `Jawaban (${c}): ${n}.`, play: 'Bermainlah untuk negaramu',
  },
  el: {
    next: 'Πλησιάζουν στην κατάταξη', yours: 'η χώρα σου', toGo: (n, k, g) => `ακόμα ${n} ${g ? (k === 1 ? 'παιχνίδι' : 'παιχνίδια') : k === 1 ? 'απάντηση' : 'απαντήσεις'}`,
    shareRanking: 'Μοιράσου αυτή την κατάταξη', shareImage: 'Κοινοποίηση ως εικόνα', share: 'Κοινοποίηση', save: 'Λήψη', close: 'Κλείσιμο', hint: 'Μπορείς επίσης να κρατήσεις πατημένη την εικόνα για να την αποθηκεύσεις.', making: 'Η εικόνα ετοιμάζεται…', failed: 'Η εικόνα δεν δημιουργήθηκε. Δοκίμασε ξανά.',
    won: () => 'Κέρδισα τη μονομαχία μου', same: 'Οι ίδιες πέντε ερωτήσεις. Ποιος έχει σειρά;',
    rank: (c, n, t) => (t ? `${c}: θέση ${n} · ${t}` : `${c}: θέση ${n} στον κόσμο`),
    need: (c, n, k, g) => `${c}: ακόμα ${n} ${g ? (k === 1 ? 'παιχνίδι' : 'παιχνίδια') : k === 1 ? 'απάντηση' : 'απαντήσεις'}`,
    enter: (m, g, t) => `Με ${m} ${g ? 'παιχνίδια' : 'απαντήσεις'}, η χώρα μας μπαίνει στην κατάταξη${t ? ` (${t})` : ''}. Έλα να παίξεις ένα παιχνίδι.`,
    points: 'Ποσοστό των δυνατών πόντων που κέρδισαν οι παίκτες κάθε εθνικότητας.', answersCol: 'Απαντήσεις', answers: (n, c) => `Απαντήσεις (${c}): ${n}.`, play: 'Παίξε για τη χώρα σου',
  },
  pl: {
    next: 'Blisko wejścia', yours: 'twój kraj', toGo: (n, _k, g) => `brakuje ${g ? 'gier' : 'odpowiedzi'}: ${n}`,
    shareRanking: 'Udostępnij ten ranking', shareImage: 'Udostępnij jako obraz', share: 'Udostępnij', save: 'Pobierz', close: 'Zamknij', hint: 'Możesz też przytrzymać obraz, aby go zapisać.', making: 'Tworzenie obrazu…', failed: 'Nie udało się utworzyć obrazu. Spróbuj ponownie.',
    won: () => 'Wygrywam pojedynek', same: 'Te same pięć pytań. Kto następny?',
    rank: (c, n, t) => (t ? `${c}: miejsce ${n} · ${t}` : `${c}: miejsce ${n} na świecie`),
    need: (c, n, _k, g) => `${c}: brakuje ${g ? 'gier' : 'odpowiedzi'}: ${n}`,
    enter: (m, g, t) => `Przy ${m} ${g ? 'grach' : 'odpowiedziach'} nasz kraj wejdzie do rankingu${t ? ` (${t})` : ''}. Zagraj z nami.`,
    points: 'Odsetek możliwych punktów zdobytych przez graczy każdej narodowości.', answersCol: 'Odpowiedzi', answers: (n, c) => `Odpowiedzi (${c}): ${n}.`, play: 'Zagraj dla swojego kraju',
  },
};
