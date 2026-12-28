// Textes de la page du jeu hors de la carte de jeu : en-tête, classement des pays, règles.
import type { QuizLang } from './quiz-i18n';

export type QuizPageUi = {
  kicker: string; description: string;
  rankingTitle: string; rankingLead: (games: string, n: number, min: number) => string; rankingEmpty: (min: number) => string;
  country: string; correct: string; games: string;
  howTitle: string; howHint: string; how: [string, string][]; keepTitle: string; keepBefore: string; keepLink: string; keepAfter: string;
};

export const QUIZ_PAGE_UI: Record<QuizLang, QuizPageUi> = {
  en: {
    kicker: 'Quiz', description: "Which country knows the world best? Play, and help yours climb.",
    rankingTitle: 'Which country knows the world best?',
    rankingLead: (g, n, min) => `Share of possible points won by players of each nationality. ${g} ${n === 1 ? 'game' : 'games'} played so far. A country is ranked from ${min} games. Updated every hour.`,
    rankingEmpty: (min) => `No country is ranked yet. The first one to reach ${min} games opens the table.`,
    country: 'Country', correct: 'Correct', games: 'Games',
    howTitle: 'How the quiz works', howHint: "Points, duels, ranking, fair play",
    how: [
      ['Five questions, 15 seconds each.', 'Each game goes from easy to hard: two easy questions, two medium, one hard, rated by how often players get them right. Your first 100 games are easier: three easy questions, two medium, no hard one. A game mixes flags, capitals, dates, places, movies, mental arithmetic and statistics. A question left unanswered counts as wrong, and so do the remaining questions of a game you leave.'],
      ['Answers come from the data.', 'Each statistics answer is computed from the indicator’s latest observed year, never from a projection, and is shown with its value and source after you answer. Countries whose values are too close are never put in the same question.'],
      ['A game, not a survey.', 'The ranking describes the readers who played, not a country or its people. It is shown with the number of games behind each score.'],
    ],
    keepTitle: 'What we keep.', keepBefore: 'Playing needs a free reader account, the same as for ', keepLink: 'polls', keepAfter: '. Your answers are counted under your nationality. Individual games are never shown.',
  },
  fr: {
    kicker: 'Quiz', description: "Quel pays connaît le mieux le monde ? Jouez, et faites monter le vôtre.",
    rankingTitle: 'Quel pays connaît le mieux le monde ?',
    rankingLead: (g, n, min) => `Part des points possibles gagnés, selon la nationalité des joueurs. ${g} ${n === 1 ? 'partie jouée' : 'parties jouées'} à ce jour. Un pays entre au classement à partir de ${min} parties. Mis à jour toutes les heures.`,
    rankingEmpty: (min) => `Aucun pays n’est encore classé. Le premier à atteindre ${min} parties ouvre le tableau.`,
    country: 'Pays', correct: 'Bonnes réponses', games: 'Parties',
    howTitle: 'Comment fonctionne le quiz', howHint: "Points, duels, classement, règles du jeu",
    how: [
      ['Cinq questions, 15 secondes chacune.', 'Chaque partie va du plus facile au plus difficile : deux questions faciles, deux moyennes, une difficile, classées selon la réussite des joueurs. Vos 100 premières parties sont plus faciles : trois questions faciles, deux moyennes, aucune difficile. Une partie mélange drapeaux, capitales, dates, lieux, cinéma, calcul mental et statistiques. Une question sans réponse compte comme fausse, de même que les questions restantes d’une partie abandonnée.'],
      ['Les réponses viennent des données.', 'Chaque réponse de statistique est calculée à partir de la dernière année observée de l’indicateur, jamais d’une projection, et s’affiche avec sa valeur et sa source après votre réponse. Des pays aux valeurs trop proches ne figurent jamais dans la même question.'],
      ['Un jeu, pas un sondage.', 'Le classement décrit les lecteurs qui ont joué, pas un pays ni ses habitants. Il est toujours accompagné du nombre de parties.'],
    ],
    keepTitle: 'Ce que nous conservons.', keepBefore: 'Pour jouer, il faut un compte lecteur gratuit, le même que pour les ', keepLink: 'sondages', keepAfter: '. Vos réponses sont comptées sous votre nationalité. Les parties individuelles ne sont jamais montrées.',
  },
  es: {
    kicker: 'Quiz', description: "¿Qué país conoce mejor el mundo? Juega y ayuda al tuyo a subir.",
    rankingTitle: '¿Qué país conoce mejor el mundo?',
    rankingLead: (g, n, min) => `Porcentaje de los puntos posibles ganados, según la nacionalidad de los jugadores. ${g} ${n === 1 ? 'partida jugada' : 'partidas jugadas'} hasta ahora. Un país entra en la clasificación a partir de ${min} partidas. Se actualiza cada hora.`,
    rankingEmpty: (min) => `Ningún país está clasificado todavía. El primero en llegar a ${min} partidas abre la tabla.`,
    country: 'País', correct: 'Aciertos', games: 'Partidas',
    howTitle: 'Cómo funciona el quiz', howHint: "Puntos, duelos, clasificación, juego limpio",
    how: [
      ['Cinco preguntas, 15 segundos cada una.', 'Cada partida va de fácil a difícil: dos preguntas fáciles, dos medias y una difícil, clasificadas según los aciertos de los jugadores. Tus primeras 100 partidas son más fáciles: tres preguntas fáciles, dos medias y ninguna difícil. Una partida mezcla banderas, capitales, fechas, lugares, cine, cálculo mental y estadísticas. Una pregunta sin responder cuenta como fallo, igual que las preguntas restantes de una partida abandonada.'],
      ['Las respuestas salen de los datos.', 'Cada respuesta de estadística se calcula con el último año observado del indicador, nunca con una proyección, y se muestra con su valor y su fuente después de responder. Los países con valores demasiado cercanos nunca aparecen en la misma pregunta.'],
      ['Un juego, no una encuesta.', 'La clasificación describe a los lectores que jugaron, no a un país ni a su gente. Siempre se muestra con el número de partidas.'],
    ],
    keepTitle: 'Qué guardamos.', keepBefore: 'Para jugar hace falta una cuenta de lector gratuita, la misma que para las ', keepLink: 'encuestas', keepAfter: '. Tus respuestas se cuentan bajo tu nacionalidad. Las partidas individuales nunca se muestran.',
  },
  pt: {
    kicker: 'Quiz', description: "Qual país conhece melhor o mundo? Jogue e ajude o seu a subir.",
    rankingTitle: 'Qual país conhece melhor o mundo?',
    rankingLead: (g, n, min) => `Percentual dos pontos possíveis ganhos, por nacionalidade dos jogadores. ${g} ${n === 1 ? 'partida jogada' : 'partidas jogadas'} até agora. Um país entra no ranking a partir de ${min} partidas. Atualizado a cada hora.`,
    rankingEmpty: (min) => `Nenhum país está no ranking ainda. O primeiro a chegar a ${min} partidas abre a tabela.`,
    country: 'País', correct: 'Acertos', games: 'Partidas',
    howTitle: 'Como o quiz funciona', howHint: "Pontos, duelos, ranking, jogo limpo",
    how: [
      ['Cinco perguntas, 15 segundos cada.', 'Cada partida vai do fácil ao difícil: duas perguntas fáceis, duas médias e uma difícil, classificadas pelo índice de acerto dos jogadores. As suas primeiras 100 partidas são mais fáceis: três perguntas fáceis, duas médias e nenhuma difícil. Uma partida mistura bandeiras, capitais, datas, lugares, cinema, cálculo mental e estatísticas. Uma pergunta sem resposta conta como erro, assim como as perguntas restantes de uma partida abandonada.'],
      ['As respostas vêm dos dados.', 'Cada resposta de estatística é calculada com o último ano observado do indicador, nunca com uma projeção, e aparece com seu valor e sua fonte depois que você responde. Países com valores muito próximos nunca aparecem na mesma pergunta.'],
      ['Um jogo, não uma pesquisa.', 'O ranking descreve os leitores que jogaram, não um país nem seu povo. Ele sempre aparece com o número de partidas.'],
    ],
    keepTitle: 'O que guardamos.', keepBefore: 'Para jogar é preciso uma conta de leitor gratuita, a mesma das ', keepLink: 'enquetes', keepAfter: '. Suas respostas são contadas sob a sua nacionalidade. As partidas individuais nunca são mostradas.',
  },
  it: {
    kicker: 'Quiz', description: "Quale paese conosce meglio il mondo? Gioca e aiuta il tuo a salire.",
    rankingTitle: 'Quale paese conosce meglio il mondo?',
    rankingLead: (g, n, min) => `Percentuale dei punti possibili ottenuti, per nazionalità dei giocatori. ${g} ${n === 1 ? 'partita giocata' : 'partite giocate'} finora. Un paese entra in classifica a partire da ${min} partite. Aggiornata ogni ora.`,
    rankingEmpty: (min) => `Nessun paese è ancora in classifica. Il primo a raggiungere ${min} partite apre la tabella.`,
    country: 'Paese', correct: 'Risposte corrette', games: 'Partite',
    howTitle: 'Come funziona il quiz', howHint: "Punti, duelli, classifica, gioco corretto",
    how: [
      ['Cinque domande, 15 secondi ciascuna.', 'Ogni partita va dal facile al difficile: due domande facili, due medie e una difficile, classificate in base alle risposte corrette dei giocatori. Le tue prime 100 partite sono più facili: tre domande facili, due medie e nessuna difficile. Una partita mescola bandiere, capitali, date, luoghi, cinema, calcolo mentale e statistiche. Una domanda senza risposta conta come sbagliata, così come le domande rimanenti di una partita abbandonata.'],
      ['Le risposte vengono dai dati.', 'Ogni risposta statistica è calcolata sull’ultimo anno osservato dell’indicatore, mai su una proiezione, ed è mostrata con valore e fonte dopo la tua risposta. Paesi con valori troppo vicini non compaiono mai nella stessa domanda.'],
      ['Un gioco, non un sondaggio.', 'La classifica descrive i lettori che hanno giocato, non un paese né i suoi abitanti. È sempre accompagnata dal numero di partite.'],
    ],
    keepTitle: 'Che cosa conserviamo.', keepBefore: 'Per giocare serve un account lettore gratuito, lo stesso dei ', keepLink: 'sondaggi', keepAfter: '. Le tue risposte sono conteggiate sotto la tua nazionalità. Le singole partite non vengono mai mostrate.',
  },
  ru: {
    kicker: 'Викторина', description: "Какая страна лучше всех знает мир? Играйте и помогите своей подняться.",
    rankingTitle: 'Какая страна лучше всех знает мир?',
    rankingLead: (g, _n, min) => `Доля набранных очков от возможных, по гражданству игроков. Сыграно игр: ${g}. Страна попадает в рейтинг после ${min} игр. Обновляется каждый час.`,
    rankingEmpty: (min) => `В рейтинге пока нет ни одной страны. Таблицу откроет первая страна, набравшая ${min} игр.`,
    country: 'Страна', correct: 'Верно', games: 'Игры',
    howTitle: 'Как устроена викторина', howHint: "Очки, дуэли, рейтинг, честная игра",
    how: [
      ['Пять вопросов, по 15 секунд на каждый.', 'Каждая игра идёт от простого к сложному: два лёгких вопроса, два средних и один трудный; сложность определяется тем, как часто игроки отвечают верно. Первые 100 игр проще: три лёгких вопроса, два средних и ни одного трудного. В одной игре встречаются флаги, столицы, даты, места, кино, устный счёт и статистика. Вопрос без ответа считается ошибкой, как и оставшиеся вопросы брошенной игры.'],
      ['Ответы берутся из данных.', 'Каждый ответ по статистике рассчитан по последнему году наблюдений показателя, никогда по прогнозу, и показывается со значением и источником после вашего ответа. Страны со слишком близкими значениями не попадают в один вопрос.'],
      ['Это игра, а не опрос.', 'Рейтинг описывает читателей, которые играли, а не страну и не её жителей. Он всегда показывается вместе с числом игр.'],
    ],
    keepTitle: 'Что мы храним.', keepBefore: 'Для игры нужен бесплатный аккаунт читателя, тот же, что и для ', keepLink: 'опросов', keepAfter: '. Ваши ответы учитываются по вашему гражданству. Отдельные игры никогда не показываются.',
  },
  zh: {
    kicker: '问答', description: "哪个国家最了解世界？来答题，帮助你的国家提升排名。",
    rankingTitle: '哪个国家最了解世界？',
    rankingLead: (g, _n, min) => `按玩家国籍统计的得分率（实得分数占可得分数的比例）。目前已进行 ${g} 局。一个国家满 ${min} 局后进入排名。每小时更新。`,
    rankingEmpty: (min) => `目前还没有国家进入排名。第一个达到 ${min} 局的国家将开启榜单。`,
    country: '国家', correct: '答对率', games: '局数',
    howTitle: '问答规则', howHint: "积分、对决、排名、公平竞赛",
    how: [
      ['五道题，每题 15 秒。', '每局由易到难：两道简单题、两道中等题、一道难题，难度根据玩家的答对率评定。前 100 局更简单：三道简单题、两道中等题，没有难题。一局中会混合国旗、首都、年份、地点、电影、心算和统计题。未作答的题目计为答错，中途退出的一局中剩余的题目也计为答错。'],
      ['答案来自数据。', '每道统计题的答案均根据该指标最近一年的观测值计算，绝不使用预测值，并在您作答后显示数值和来源。数值过于接近的国家不会出现在同一道题中。'],
      ['这是游戏，不是调查。', '排名反映的是参与游戏的读者，而不是某个国家或其人民。排名始终与局数一同显示。'],
    ],
    keepTitle: '我们保存的内容。', keepBefore: '参与游戏需要免费的读者账号，与', keepLink: '投票', keepAfter: '使用的账号相同。您的答案计入您的国籍。单局记录绝不公开。',
  },
  ja: {
    kicker: 'クイズ', description: "世界をいちばん知っている国は？プレイして、あなたの国の順位を上げましょう。",
    rankingTitle: '世界を最もよく知っている国は？',
    rankingLead: (g, _n, min) => `プレイヤーの国籍別の得点率（獲得可能なポイントに対する割合）です。これまでに ${g} ゲームがプレイされました。${min} ゲームに達した国がランキングに入ります。1時間ごとに更新。`,
    rankingEmpty: (min) => `まだランキングに入った国はありません。最初に ${min} ゲームに達した国がランキングを開きます。`,
    country: '国', correct: '正答率', games: 'ゲーム数',
    howTitle: 'クイズのしくみ', howHint: "ポイント、対戦、ランキング、フェアプレー",
    how: [
      ['5問、1問につき15秒。', '各ゲームは易しい問題から難しい問題へ進みます。易しい問題が2問、普通が2問、難しい問題が1問で、難易度はプレイヤーの正答率によって決まります。最初の100ゲームはやさしめで、易しい問題が3問、普通が2問、難しい問題はありません。1ゲームには国旗、首都、年代、場所、映画、暗算、統計の問題が混ざります。無回答の問題は不正解となり、途中でやめたゲームの残りの問題も不正解になります。'],
      ['答えはデータに基づきます。', '統計問題の答えは、その指標の最新の観測年から算出され、予測値は使いません。回答後に数値と出典が表示されます。数値が近すぎる国が同じ問題に並ぶことはありません。'],
      ['調査ではなく、ゲームです。', 'ランキングはプレイした読者を表すもので、国やその国民を表すものではありません。常にゲーム数とあわせて表示されます。'],
    ],
    keepTitle: '保存する情報。', keepBefore: 'プレイには無料の読者アカウントが必要です。', keepLink: '投票', keepAfter: 'と同じアカウントです。回答はあなたの国籍で集計されます。個々のゲームが公開されることはありません。',
  },
  tr: {
    kicker: 'Yarışma', description: "Dünyayı en iyi hangi ülke tanıyor? Oyna ve ülkenin yükselmesine yardım et.",
    rankingTitle: 'Dünyayı en iyi hangi ülke tanıyor?',
    rankingLead: (g, _n, min) => `Oyuncuların uyruğuna göre, kazanılabilecek puanlardan kazanılanların oranı. Şimdiye kadar oynanan oyun: ${g}. Bir ülke ${min} oyundan sonra sıralamaya girer. Her saat güncellenir.`,
    rankingEmpty: (min) => `Henüz sıralamaya giren ülke yok. ${min} oyuna ulaşan ilk ülke tabloyu açar.`,
    country: 'Ülke', correct: 'Doğru', games: 'Oyun',
    howTitle: 'Yarışma nasıl işler', howHint: "Puanlar, düellolar, sıralama, adil oyun",
    how: [
      ['Beş soru, her biri 15 saniye.', 'Her oyun kolaydan zora gider: iki kolay, iki orta, bir zor soru. Zorluk, oyuncuların soruyu ne sıklıkla doğru bildiğine göre belirlenir. İlk 100 oyunun daha kolaydır: üç kolay, iki orta soru, zor soru yok. Bir oyunda bayraklar, başkentler, tarihler, yerler, filmler, zihinden hesap ve istatistikler karışık gelir. Cevapsız bırakılan soru yanlış sayılır; yarıda bırakılan oyunun kalan soruları da öyle.'],
      ['Cevaplar verilerden gelir.', 'Her istatistik cevabı, göstergenin gözlemlenen son yılından hesaplanır, asla bir tahminden değil; sen cevap verdikten sonra değeri ve kaynağıyla birlikte gösterilir. Değerleri birbirine çok yakın olan ülkeler aynı soruda yer almaz.'],
      ['Bu bir oyun, anket değil.', 'Sıralama bir ülkeyi ya da halkını değil, oynayan okurları anlatır. Her zaman oyun sayısıyla birlikte gösterilir.'],
    ],
    keepTitle: 'Neleri saklıyoruz.', keepBefore: 'Oynamak için ücretsiz bir okur hesabı gerekir; ', keepLink: 'anketlerde', keepAfter: ' kullanılanla aynı hesap. Cevapların uyruğuna göre sayılır. Tek tek oyunlar asla gösterilmez.',
  },
  de: {
    kicker: 'Quiz', description: "Welches Land kennt die Welt am besten? Spiel mit und bring deins nach oben.",
    rankingTitle: 'Welches Land kennt die Welt am besten?',
    rankingLead: (g, n, min) => `Anteil der erreichten an den möglichen Punkten, nach Staatsangehörigkeit der Spieler. Bisher ${g} ${n === 1 ? 'Spiel' : 'Spiele'} gespielt. Ein Land wird ab ${min} Spielen gewertet. Stündlich aktualisiert.`,
    rankingEmpty: (min) => `Noch ist kein Land gewertet. Das erste Land mit ${min} Spielen eröffnet die Tabelle.`,
    country: 'Land', correct: 'Richtig', games: 'Spiele',
    howTitle: 'So funktioniert das Quiz', howHint: "Punkte, Duelle, Rangliste, Fair Play",
    how: [
      ['Fünf Fragen, je 15 Sekunden.', 'Jedes Spiel geht von leicht nach schwer: zwei leichte Fragen, zwei mittlere, eine schwere. Die Einstufung richtet sich danach, wie oft die Spieler richtig antworten. Deine ersten 100 Spiele sind leichter: drei leichte Fragen, zwei mittlere, keine schwere. Ein Spiel mischt Flaggen, Hauptstädte, Jahreszahlen, Orte, Filme, Kopfrechnen und Statistiken. Eine unbeantwortete Frage zählt als falsch, ebenso die restlichen Fragen eines abgebrochenen Spiels.'],
      ['Die Antworten stammen aus den Daten.', 'Jede Statistik-Antwort wird aus dem letzten beobachteten Jahr des Indikators berechnet, nie aus einer Prognose, und nach deiner Antwort mit Wert und Quelle angezeigt. Länder mit zu ähnlichen Werten stehen nie in derselben Frage.'],
      ['Ein Spiel, keine Umfrage.', 'Die Rangliste beschreibt die Leser, die gespielt haben, nicht ein Land oder seine Bevölkerung. Sie wird immer mit der Zahl der Spiele angezeigt.'],
    ],
    keepTitle: 'Was wir speichern.', keepBefore: 'Zum Spielen brauchst du ein kostenloses Leserkonto, dasselbe wie für die ', keepLink: 'Abstimmungen', keepAfter: '. Deine Antworten werden unter deiner Staatsangehörigkeit gezählt. Einzelne Spiele werden nie gezeigt.',
  },
  id: {
    kicker: 'Kuis', description: "Negara mana yang paling mengenal dunia? Main dan bantu negaramu naik.",
    rankingTitle: 'Negara mana yang paling mengenal dunia?',
    rankingLead: (g, _n, min) => `Persentase poin yang diraih dari poin yang mungkin, menurut kewarganegaraan pemain. Sejauh ini ${g} permainan telah dimainkan. Sebuah negara masuk peringkat setelah ${min} permainan. Diperbarui setiap jam.`,
    rankingEmpty: (min) => `Belum ada negara yang masuk peringkat. Negara pertama yang mencapai ${min} permainan akan membuka tabel.`,
    country: 'Negara', correct: 'Benar', games: 'Permainan',
    howTitle: 'Cara kerja kuis', howHint: "Poin, duel, peringkat, permainan jujur",
    how: [
      ['Lima pertanyaan, masing-masing 15 detik.', 'Setiap permainan berjalan dari mudah ke sulit: dua pertanyaan mudah, dua sedang, satu sulit, dinilai dari seberapa sering pemain menjawab benar. 100 permainan pertamamu lebih mudah: tiga pertanyaan mudah, dua sedang, tanpa yang sulit. Satu permainan mencampur bendera, ibu kota, tahun, tempat, film, hitung cepat, dan statistik. Pertanyaan yang tidak dijawab dihitung salah, begitu juga sisa pertanyaan dari permainan yang ditinggalkan.'],
      ['Jawaban berasal dari data.', 'Setiap jawaban statistik dihitung dari tahun pengamatan terakhir indikator, tidak pernah dari proyeksi, dan ditampilkan bersama nilai dan sumbernya setelah kamu menjawab. Negara dengan nilai yang terlalu berdekatan tidak pernah muncul dalam pertanyaan yang sama.'],
      ['Ini permainan, bukan survei.', 'Peringkat menggambarkan pembaca yang bermain, bukan sebuah negara atau rakyatnya. Peringkat selalu ditampilkan bersama jumlah permainan.'],
    ],
    keepTitle: 'Apa yang kami simpan.', keepBefore: 'Untuk bermain dibutuhkan akun pembaca gratis, sama seperti untuk ', keepLink: 'jajak pendapat', keepAfter: '. Jawabanmu dihitung menurut kewarganegaraanmu. Permainan perorangan tidak pernah ditampilkan.',
  },
  el: {
    kicker: 'Κουίζ', description: "Ποια χώρα γνωρίζει καλύτερα τον κόσμο; Παίξε και ανέβασε τη δική σου.",
    rankingTitle: 'Ποια χώρα γνωρίζει καλύτερα τον κόσμο;',
    rankingLead: (g, n, min) => `Ποσοστό των δυνατών πόντων που κέρδισαν οι παίκτες κάθε εθνικότητας. ${n === 1 ? `${g} παιχνίδι` : `${g} παιχνίδια`} μέχρι τώρα. Μια χώρα μπαίνει στην κατάταξη από ${min} παιχνίδια. Ενημερώνεται κάθε ώρα.`,
    rankingEmpty: (min) => `Καμία χώρα δεν έχει μπει ακόμα στην κατάταξη. Η πρώτη που θα φτάσει τα ${min} παιχνίδια ανοίγει τον πίνακα.`,
    country: 'Χώρα', correct: 'Σωστές', games: 'Παιχνίδια',
    howTitle: 'Πώς λειτουργεί το κουίζ', howHint: "Πόντοι, μονομαχίες, κατάταξη, τίμιο παιχνίδι",
    how: [
      ['Πέντε ερωτήσεις, 15 δευτερόλεπτα η καθεμία.', 'Κάθε παιχνίδι πηγαίνει από τα εύκολα στα δύσκολα: δύο εύκολες ερωτήσεις, δύο μέτριες, μία δύσκολη, ανάλογα με το πόσο συχνά τις βρίσκουν οι παίκτες. Τα πρώτα 100 παιχνίδια σου είναι πιο εύκολα: τρεις εύκολες ερωτήσεις, δύο μέτριες, καμία δύσκολη. Ένα παιχνίδι συνδυάζει σημαίες, πρωτεύουσες, χρονολογίες, τόπους, ταινίες, πράξεις με τον νου και στατιστικά. Μια ερώτηση χωρίς απάντηση μετράει ως λάθος, όπως και όσες απομένουν σε ένα παιχνίδι που αφήνεις στη μέση.'],
      ['Οι απαντήσεις προέρχονται από τα δεδομένα.', 'Κάθε στατιστική απάντηση υπολογίζεται από το πιο πρόσφατο έτος με πραγματικά δεδομένα, ποτέ από πρόβλεψη, και εμφανίζεται με την τιμή και την πηγή της αφού απαντήσεις. Χώρες με πολύ κοντινές τιμές δεν μπαίνουν ποτέ στην ίδια ερώτηση.'],
      ['Παιχνίδι, όχι δημοσκόπηση.', 'Η κατάταξη περιγράφει τους αναγνώστες που έπαιξαν, όχι μια χώρα ή τον λαό της. Εμφανίζεται πάντα μαζί με τον αριθμό των παιχνιδιών.'],
    ],
    keepTitle: 'Τι κρατάμε.', keepBefore: 'Για να παίξεις χρειάζεσαι έναν δωρεάν λογαριασμό αναγνώστη, τον ίδιο που χρησιμοποιείται για τις ', keepLink: 'ψηφοφορίες', keepAfter: '. Οι απαντήσεις σου μετράνε στην εθνικότητά σου. Τα μεμονωμένα παιχνίδια δεν εμφανίζονται ποτέ.',
  },
  pl: {
    kicker: 'Quiz', description: "Który kraj najlepiej zna świat? Zagraj i pomóż swojemu awansować.",
    rankingTitle: 'Który kraj najlepiej zna świat?',
    rankingLead: (g, _n, min) => `Odsetek możliwych punktów zdobytych przez graczy każdej narodowości. Liczba rozegranych gier: ${g}. Kraj wchodzi do rankingu od ${min} gier. Aktualizacja co godzinę.`,
    rankingEmpty: (min) => `Żaden kraj nie jest jeszcze w rankingu. Pierwszy, który osiągnie ${min} gier, otworzy tabelę.`,
    country: 'Kraj', correct: 'Poprawne', games: 'Gry',
    howTitle: 'Jak działa quiz', howHint: "Punkty, pojedynki, ranking, uczciwa gra",
    how: [
      ['Pięć pytań, po 15 sekund na każde.', 'Każda gra biegnie od łatwych do trudnych pytań: dwa łatwe, dwa średnie, jedno trudne, zależnie od tego, jak często gracze odpowiadają na nie dobrze. Twoje pierwsze 100 gier jest łatwiejsze: trzy łatwe pytania, dwa średnie i żadnego trudnego. Gra łączy flagi, stolice, daty, miejsca, filmy, liczenie w pamięci i statystyki. Pytanie bez odpowiedzi liczy się jako błędne, tak samo jak pozostałe pytania w przerwanej grze.'],
      ['Odpowiedzi pochodzą z danych.', 'Każdą odpowiedź statystyczną obliczamy na podstawie ostatniego roku z rzeczywistymi danymi, nigdy z prognozy, a po twojej odpowiedzi pokazujemy jej wartość i źródło. Kraje o zbyt podobnych wartościach nigdy nie trafiają do tego samego pytania.'],
      ['Gra, a nie sondaż.', 'Ranking opisuje czytelników, którzy grali, a nie kraj ani jego mieszkańców. Zawsze pokazujemy obok liczbę gier.'],
    ],
    keepTitle: 'Co zapisujemy.', keepBefore: 'Do gry potrzebne jest darmowe konto czytelnika, to samo co do ', keepLink: 'ankiet', keepAfter: '. Twoje odpowiedzi liczą się dla twojej narodowości. Pojedynczych gier nigdy nie pokazujemy.',
  },
};
