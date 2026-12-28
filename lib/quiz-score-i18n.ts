import type { QuizLang } from './quiz-i18n';

// Textes des points, du strike, de la carte du joueur et du classement par thème (migration 069), dans les treize langues du jeu.
// Aucune de ces traductions n'a été relue par un locuteur natif.
export type QuizScoreUi = {
  points: (n: string, max: string) => string; correctOf: (n: number, of: number) => string;
  levels: [string, string, string]; strike: (n: number) => string; strikeHint: string; noPoints: string;
  title: string; total: string; bestStrike: string; share: (p: string) => string; better: (p: string) => string;
  needAnswers: (n: number) => string; needPlayers: string; best: string; weak: string; themesEmpty: string; loading: string;
  rule: [string, string]; rankingOf: (theme: string) => string; pointsWon: string; themeNote: (min: number) => string; themeEmpty: (min: number) => string; themesLabel: string;
};

export const QUIZ_SCORE_UI: Record<QuizLang, QuizScoreUi> = {
  en: {
    points: (n, max) => `of ${max} points`, correctOf: (n, of) => `${n} of ${of} correct`,
    levels: ['Easy', 'Medium', 'Hard'], strike: (n) => `Streak ×${n} · +1 bonus point`, strikeHint: 'Two perfect games in a row earn a bonus point, and so does each perfect game after that.', noPoints: 'Practice games against a bot give no points.',
    title: 'Your score', total: 'Points', bestStrike: 'Best streak', share: (p) => `${p}% of possible points`, better: (p) => `Better than ${p}% of players`,
    needAnswers: (n) => `${n} more answers and you will be compared with other players.`, needPlayers: 'The comparison with other players comes when 100 players have a level.',
    best: 'Your best themes', weak: 'Themes to work on', themesEmpty: 'Your themes appear after 10 answers in a theme.', loading: 'Loading your score…',
    rule: ['Points.', 'An easy question is worth 1 point, a medium one 2 and a hard one 3. Two perfect games in a row earn a bonus point. Points and streaks are yours; a country is ranked by the share of possible points its players win, without the bonus.'], rankingOf: (t) => `Which country knows best: ${t}`, pointsWon: 'Points won', themeNote: (min) => `A country is ranked in a theme from ${min} answers. The table describes the players of each nationality, not a country or its people.`, themeEmpty: (min) => `No country has ${min} answers in this theme yet.`, themesLabel: 'Ranking by theme',
  },
  fr: {
    points: (n, max) => `sur ${max} points`, correctOf: (n, of) => `${n} bonnes réponses sur ${of}`,
    levels: ['Facile', 'Moyenne', 'Difficile'], strike: (n) => `Strike ×${n} · +1 point de bonus`, strikeHint: 'Deux parties parfaites de suite donnent un point de bonus, puis chaque partie parfaite suivante aussi.', noPoints: 'Les parties d’entraînement contre un bot ne donnent pas de points.',
    title: 'Votre score', total: 'Points', bestStrike: 'Meilleur strike', share: (p) => `${p} % des points possibles`, better: (p) => `Mieux que ${p} % des joueurs`,
    needAnswers: (n) => `Encore ${n} réponses et vous serez comparé aux autres joueurs.`, needPlayers: 'La comparaison avec les autres joueurs arrivera quand 100 joueurs auront un niveau.',
    best: 'Vos meilleurs thèmes', weak: 'Thèmes à travailler', themesEmpty: 'Vos thèmes apparaissent après 10 réponses dans un thème.', loading: 'Chargement de votre score…',
    rule: ['Les points.', 'Une question facile vaut 1 point, une moyenne 2 et une difficile 3. Deux parties parfaites de suite donnent un point de bonus. Les points et les strikes sont à vous ; un pays est classé selon la part des points possibles gagnés par ses joueurs, sans le bonus.'], rankingOf: (t) => `Quel pays s’y connaît le mieux : ${t}`, pointsWon: 'Points gagnés', themeNote: (min) => `Un pays est classé dans un thème à partir de ${min} réponses. Le tableau décrit les joueurs de chaque nationalité, pas un pays ni ses habitants.`, themeEmpty: (min) => `Aucun pays n’a encore ${min} réponses dans ce thème.`, themesLabel: 'Classement par thème',
  },
  es: {
    points: (n, max) => `de ${max} puntos`, correctOf: (n, of) => `${n} de ${of} correctas`,
    levels: ['Fácil', 'Media', 'Difícil'], strike: (n) => `Strike ×${n} · +1 punto extra`, strikeHint: 'Dos partidas perfectas seguidas dan un punto extra, y cada partida perfecta siguiente también.', noPoints: 'Las partidas de práctica contra un bot no dan puntos.',
    title: 'Tu puntuación', total: 'Puntos', bestStrike: 'Mejor strike', share: (p) => `${p} % de los puntos posibles`, better: (p) => `Mejor que el ${p} % de los jugadores`,
    needAnswers: (n) => `${n} respuestas más y te compararemos con los demás jugadores.`, needPlayers: 'La comparación con los demás jugadores llegará cuando 100 jugadores tengan un nivel.',
    best: 'Tus mejores temas', weak: 'Temas por mejorar', themesEmpty: 'Tus temas aparecen tras 10 respuestas en un tema.', loading: 'Cargando tu puntuación…',
    rule: ['Los puntos.', 'Una pregunta fácil vale 1 punto, una media 2 y una difícil 3. Dos partidas perfectas seguidas dan un punto extra. Los puntos y los strikes son tuyos; un país se clasifica según la parte de los puntos posibles que ganan sus jugadores, sin el punto extra.'], rankingOf: (t) => `Qué país sabe más: ${t}`, pointsWon: 'Puntos ganados', themeNote: (min) => `Un país entra en la clasificación de un tema a partir de ${min} respuestas. La tabla describe a los jugadores de cada nacionalidad, no a un país ni a su gente.`, themeEmpty: (min) => `Ningún país tiene todavía ${min} respuestas en este tema.`, themesLabel: 'Clasificación por tema',
  },
  pt: {
    points: (n, max) => `de ${max} pontos`, correctOf: (n, of) => `${n} de ${of} certas`,
    levels: ['Fácil', 'Média', 'Difícil'], strike: (n) => `Strike ×${n} · +1 ponto de bônus`, strikeHint: 'Duas partidas perfeitas seguidas dão um ponto de bônus, e cada partida perfeita seguinte também.', noPoints: 'As partidas de treino contra um bot não dão pontos.',
    title: 'Sua pontuação', total: 'Pontos', bestStrike: 'Melhor strike', share: (p) => `${p}% dos pontos possíveis`, better: (p) => `Melhor que ${p}% dos jogadores`,
    needAnswers: (n) => `Mais ${n} respostas e você será comparado com os outros jogadores.`, needPlayers: 'A comparação com os outros jogadores chegará quando 100 jogadores tiverem um nível.',
    best: 'Seus melhores temas', weak: 'Temas para melhorar', themesEmpty: 'Seus temas aparecem após 10 respostas em um tema.', loading: 'Carregando sua pontuação…',
    rule: ['Os pontos.', 'Uma pergunta fácil vale 1 ponto, uma média 2 e uma difícil 3. Duas partidas perfeitas seguidas dão um ponto de bônus. Os pontos e os strikes são seus; um país é classificado pela parte dos pontos possíveis que os seus jogadores ganham, sem o bônus.'], rankingOf: (t) => `Qual país sabe mais: ${t}`, pointsWon: 'Pontos ganhos', themeNote: (min) => `Um país entra no ranking de um tema a partir de ${min} respostas. A tabela descreve os jogadores de cada nacionalidade, não um país nem o seu povo.`, themeEmpty: (min) => `Nenhum país tem ainda ${min} respostas neste tema.`, themesLabel: 'Ranking por tema',
  },
  it: {
    points: (n, max) => `su ${max} punti`, correctOf: (n, of) => `${n} risposte corrette su ${of}`,
    levels: ['Facile', 'Media', 'Difficile'], strike: (n) => `Strike ×${n} · +1 punto bonus`, strikeHint: 'Due partite perfette di fila danno un punto bonus, e così ogni partita perfetta successiva.', noPoints: 'Le partite di allenamento contro un bot non danno punti.',
    title: 'Il tuo punteggio', total: 'Punti', bestStrike: 'Miglior strike', share: (p) => `${p}% dei punti possibili`, better: (p) => `Meglio del ${p}% dei giocatori`,
    needAnswers: (n) => `Ancora ${n} risposte e sarai confrontato con gli altri giocatori.`, needPlayers: 'Il confronto con gli altri giocatori arriverà quando 100 giocatori avranno un livello.',
    best: 'I tuoi temi migliori', weak: 'Temi da migliorare', themesEmpty: 'I tuoi temi compaiono dopo 10 risposte in un tema.', loading: 'Caricamento del punteggio…',
    rule: ['I punti.', 'Una domanda facile vale 1 punto, una media 2 e una difficile 3. Due partite perfette di fila danno un punto bonus. I punti e gli strike sono tuoi; un paese è classificato in base alla quota dei punti possibili ottenuti dai suoi giocatori, senza il bonus.'], rankingOf: (t) => `Quale paese ne sa di più: ${t}`, pointsWon: 'Punti ottenuti', themeNote: (min) => `Un paese entra nella classifica di un tema a partire da ${min} risposte. La tabella descrive i giocatori di ogni nazionalità, non un paese né i suoi abitanti.`, themeEmpty: (min) => `Nessun paese ha ancora ${min} risposte in questo tema.`, themesLabel: 'Classifica per tema',
  },
  ru: {
    points: (n, max) => `из ${max} очков`, correctOf: (n, of) => `Верных ответов: ${n} из ${of}`,
    levels: ['Лёгкий', 'Средний', 'Сложный'], strike: (n) => `Страйк ×${n} · +1 бонусное очко`, strikeHint: 'Две идеальные игры подряд дают бонусное очко, как и каждая следующая идеальная игра.', noPoints: 'Тренировочные игры с ботом очков не дают.',
    title: 'Ваш счёт', total: 'Очки', bestStrike: 'Лучший страйк', share: (p) => `${p}% возможных очков`, better: (p) => `Лучше, чем ${p}% игроков`,
    needAnswers: (n) => `Ещё ответов: ${n} — и мы сравним вас с другими игроками.`, needPlayers: 'Сравнение с другими игроками появится, когда уровень получат 100 игроков.',
    best: 'Ваши лучшие темы', weak: 'Темы, над которыми стоит поработать', themesEmpty: 'Темы появляются после 10 ответов в теме.', loading: 'Загружаем ваш счёт…',
    rule: ['Очки.', 'Лёгкий вопрос даёт 1 очко, средний — 2, сложный — 3. Две идеальные игры подряд дают бонусное очко. Очки и страйки принадлежат вам; страна оценивается по доле возможных очков, набранных её игроками, без бонуса.'], rankingOf: (t) => `Какая страна знает лучше всех: ${t}`, pointsWon: 'Набрано очков', themeNote: (min) => `Страна попадает в рейтинг темы после ${min} ответов. Таблица описывает игроков каждого гражданства, а не страну или её жителей.`, themeEmpty: (min) => `Пока ни у одной страны нет ${min} ответов в этой теме.`, themesLabel: 'Рейтинг по темам',
  },
  zh: {
    points: (n, max) => `/ 满分 ${max} 分`, correctOf: (n, of) => `${of} 题答对 ${n} 题`,
    levels: ['简单', '中等', '困难'], strike: (n) => `连胜 ×${n} · +1 奖励分`, strikeHint: '连续两局全对可获得 1 分奖励，之后每一局全对也有奖励。', noPoints: '与机器人的练习局不计分。',
    title: '你的得分', total: '积分', bestStrike: '最佳连胜', share: (p) => `得分率 ${p}%`, better: (p) => `超过 ${p}% 的玩家`,
    needAnswers: (n) => `再回答 ${n} 题，就可以与其他玩家比较。`, needPlayers: '当有 100 位玩家拥有等级后，将显示与其他玩家的比较。',
    best: '你最擅长的主题', weak: '有待提高的主题', themesEmpty: '在某个主题回答 10 题后会显示该主题。', loading: '正在加载你的得分…',
    rule: ['积分。', '简单题 1 分，中等题 2 分，困难题 3 分。连续两局全对可获得 1 分奖励。积分和连胜属于你个人；国家排名按该国玩家的得分率计算，不含奖励分。'], rankingOf: (t) => `哪个国家最了解：${t}`, pointsWon: '得分率', themeNote: (min) => `一个国家在某主题累计 ${min} 次作答后进入该主题排名。此表描述的是各国籍的玩家，而不是一个国家或其人民。`, themeEmpty: (min) => `该主题暂时没有国家达到 ${min} 次作答。`, themesLabel: '按主题排名',
  },
  ja: {
    points: (n, max) => `/ ${max}ポイント中`, correctOf: (n, of) => `${of}問中${n}問正解`,
    levels: ['やさしい', 'ふつう', 'むずかしい'], strike: (n) => `ストライク ×${n} · ボーナス +1ポイント`, strikeHint: '2ゲーム連続で全問正解するとボーナス1ポイント。その後も全問正解のたびに加算されます。', noPoints: 'ボットとの練習ゲームではポイントは入りません。',
    title: 'あなたのスコア', total: 'ポイント', bestStrike: '最高ストライク', share: (p) => `獲得可能ポイントの${p}%`, better: (p) => `プレイヤーの${p}%より上`,
    needAnswers: (n) => `あと${n}問答えると、ほかのプレイヤーと比較されます。`, needPlayers: 'ほかのプレイヤーとの比較は、100人にレベルが付いた時点で表示されます。',
    best: '得意なテーマ', weak: '伸ばしたいテーマ', themesEmpty: 'テーマごとに10問答えると表示されます。', loading: 'スコアを読み込み中…',
    rule: ['ポイント。', 'やさしい問題は1ポイント、ふつうの問題は2ポイント、むずかしい問題は3ポイントです。2ゲーム連続で全問正解するとボーナス1ポイント。ポイントとストライクはあなた個人のものです。国別ランキングは、その国のプレイヤーが獲得可能ポイントのうち何％を取ったかで決まり、ボーナスは含みません。'], rankingOf: (t) => `どの国がいちばん詳しい？ ${t}`, pointsWon: '得点率', themeNote: (min) => `テーマ別ランキングには、そのテーマで${min}回答に達した国が掲載されます。この表は各国籍のプレイヤーについてのもので、国や国民を表すものではありません。`, themeEmpty: (min) => `このテーマで${min}回答に達した国はまだありません。`, themesLabel: 'テーマ別ランキング',
  },
  tr: {
    points: (n, max) => `/ ${max} puan`, correctOf: (n, of) => `${of} sorudan ${n} doğru`,
    levels: ['Kolay', 'Orta', 'Zor'], strike: (n) => `Strike ×${n} · +1 bonus puan`, strikeHint: 'Üst üste iki kusursuz oyun bir bonus puan kazandırır; sonraki her kusursuz oyun da öyle.', noPoints: 'Bota karşı antrenman oyunları puan kazandırmaz.',
    title: 'Puanın', total: 'Puan', bestStrike: 'En iyi strike', share: (p) => `Kazanılabilecek puanların %${p}’i`, better: (p) => `Oyuncuların %${p}’inden daha iyi`,
    needAnswers: (n) => `${n} cevap daha ver, diğer oyuncularla karşılaştırılacaksın.`, needPlayers: 'Diğer oyuncularla karşılaştırma, 100 oyuncunun seviyesi olduğunda gelecek.',
    best: 'En iyi temaların', weak: 'Geliştirilecek temalar', themesEmpty: 'Temaların, bir temada 10 cevaptan sonra görünür.', loading: 'Puanın yükleniyor…',
    rule: ['Puanlar.', 'Kolay soru 1, orta soru 2, zor soru 3 puandır. Üst üste iki kusursuz oyun bir bonus puan kazandırır. Puanlar ve strike’lar sana aittir; bir ülke, oyuncularının kazanılabilecek puanlardan kazandığı paya göre sıralanır, bonus hariç.'], rankingOf: (t) => `Hangi ülke en iyi biliyor: ${t}`, pointsWon: 'Kazanılan puan', themeNote: (min) => `Bir ülke, bir temada ${min} cevaptan itibaren sıralamaya girer. Tablo bir ülkeyi ya da halkını değil, her uyruktan oyuncuları anlatır.`, themeEmpty: (min) => `Bu temada henüz hiçbir ülkenin ${min} cevabı yok.`, themesLabel: 'Temaya göre sıralama',
  },
  de: {
    points: (n, max) => `von ${max} Punkten`, correctOf: (n, of) => `${n} von ${of} richtig`,
    levels: ['Leicht', 'Mittel', 'Schwer'], strike: (n) => `Strike ×${n} · +1 Bonuspunkt`, strikeHint: 'Zwei perfekte Spiele in Folge bringen einen Bonuspunkt, jedes weitere perfekte Spiel ebenfalls.', noPoints: 'Übungsspiele gegen einen Bot bringen keine Punkte.',
    title: 'Dein Punktestand', total: 'Punkte', bestStrike: 'Bester Strike', share: (p) => `${p} % der möglichen Punkte`, better: (p) => `Besser als ${p} % der Spieler`,
    needAnswers: (n) => `Noch ${n} Antworten, dann wirst du mit anderen Spielern verglichen.`, needPlayers: 'Der Vergleich mit anderen Spielern kommt, sobald 100 Spieler ein Niveau haben.',
    best: 'Deine besten Themen', weak: 'Themen zum Üben', themesEmpty: 'Deine Themen erscheinen nach 10 Antworten in einem Thema.', loading: 'Dein Punktestand wird geladen …',
    rule: ['Punkte.', 'Eine leichte Frage bringt 1 Punkt, eine mittlere 2 und eine schwere 3. Zwei perfekte Spiele in Folge bringen einen Bonuspunkt. Punkte und Strikes gehören dir; ein Land wird nach dem Anteil der möglichen Punkte gewertet, den seine Spieler holen, ohne den Bonus.'], rankingOf: (t) => `Welches Land kennt sich am besten aus: ${t}`, pointsWon: 'Erreichte Punkte', themeNote: (min) => `Ein Land wird in einem Thema ab ${min} Antworten gewertet. Die Tabelle beschreibt die Spieler jeder Staatsangehörigkeit, nicht ein Land oder seine Bevölkerung.`, themeEmpty: (min) => `Noch kein Land hat ${min} Antworten in diesem Thema.`, themesLabel: 'Rangliste nach Thema',
  },
  id: {
    points: (n, max) => `dari ${max} poin`, correctOf: (n, of) => `${n} dari ${of} benar`,
    levels: ['Mudah', 'Sedang', 'Sulit'], strike: (n) => `Strike ×${n} · +1 poin bonus`, strikeHint: 'Dua permainan sempurna berturut-turut memberi satu poin bonus, begitu juga setiap permainan sempurna berikutnya.', noPoints: 'Permainan latihan melawan bot tidak memberi poin.',
    title: 'Skor kamu', total: 'Poin', bestStrike: 'Strike terbaik', share: (p) => `${p}% dari poin yang mungkin`, better: (p) => `Lebih baik dari ${p}% pemain`,
    needAnswers: (n) => `${n} jawaban lagi dan kamu akan dibandingkan dengan pemain lain.`, needPlayers: 'Perbandingan dengan pemain lain muncul setelah 100 pemain memiliki level.',
    best: 'Tema terbaikmu', weak: 'Tema yang perlu dilatih', themesEmpty: 'Tema kamu muncul setelah 10 jawaban dalam satu tema.', loading: 'Memuat skor kamu…',
    rule: ['Poin.', 'Pertanyaan mudah bernilai 1 poin, sedang 2, dan sulit 3. Dua permainan sempurna berturut-turut memberi satu poin bonus. Poin dan strike adalah milikmu; sebuah negara diberi peringkat menurut bagian poin yang mungkin diraih para pemainnya, tanpa bonus.'], rankingOf: (t) => `Negara mana yang paling tahu: ${t}`, pointsWon: 'Poin diraih', themeNote: (min) => `Sebuah negara masuk peringkat suatu tema mulai dari ${min} jawaban. Tabel ini menggambarkan para pemain dari tiap kewarganegaraan, bukan suatu negara atau rakyatnya.`, themeEmpty: (min) => `Belum ada negara dengan ${min} jawaban di tema ini.`, themesLabel: 'Peringkat per tema',
  },
  el: {
    points: (n, max) => `από ${max} πόντους`, correctOf: (n, of) => `${n} σωστές από ${of}`,
    levels: ['Εύκολη', 'Μέτρια', 'Δύσκολη'], strike: (n) => `Σερί ×${n} · +1 πόντος μπόνους`, strikeHint: 'Δύο τέλεια παιχνίδια στη σειρά δίνουν έναν πόντο μπόνους, και το ίδιο κάθε επόμενο τέλειο παιχνίδι.', noPoints: 'Τα παιχνίδια προπόνησης με bot δεν δίνουν πόντους.',
    title: 'Το σκορ σου', total: 'Πόντοι', bestStrike: 'Καλύτερο σερί', share: (p) => `${p}% των δυνατών πόντων`, better: (p) => `Καλύτερα από το ${p}% των παικτών`,
    needAnswers: (n) => `Απαντήσεις που λείπουν για να συγκριθείς με τους άλλους παίκτες: ${n}.`, needPlayers: 'Η σύγκριση με τους άλλους παίκτες θα έρθει όταν 100 παίκτες έχουν επίπεδο.',
    best: 'Τα δυνατά σου θέματα', weak: 'Θέματα για βελτίωση', themesEmpty: 'Τα θέματά σου εμφανίζονται μετά από 10 απαντήσεις σε ένα θέμα.', loading: 'Το σκορ σου φορτώνει…',
    rule: ['Πόντοι.', 'Μια εύκολη ερώτηση αξίζει 1 πόντο, μια μέτρια 2 και μια δύσκολη 3. Δύο τέλεια παιχνίδια στη σειρά δίνουν έναν πόντο μπόνους. Οι πόντοι και τα σερί είναι δικά σου· μια χώρα κατατάσσεται με το ποσοστό των δυνατών πόντων που κερδίζουν οι παίκτες της, χωρίς το μπόνους.'], rankingOf: (t) => `Ποια χώρα ξέρει περισσότερα: ${t}`, pointsWon: 'Πόντοι', themeNote: (min) => `Μια χώρα μπαίνει στην κατάταξη ενός θέματος από ${min} απαντήσεις. Ο πίνακας περιγράφει τους παίκτες κάθε εθνικότητας, όχι μια χώρα ή τον λαό της.`, themeEmpty: (min) => `Καμία χώρα δεν έχει ακόμα ${min} απαντήσεις σε αυτό το θέμα.`, themesLabel: 'Κατάταξη ανά θέμα',
  },
  pl: {
    points: (n, max) => `na ${max} pkt`, correctOf: (n, of) => `Poprawne: ${n} z ${of}`,
    levels: ['Łatwe', 'Średnie', 'Trudne'], strike: (n) => `Seria ×${n} · +1 punkt premii`, strikeHint: 'Dwie bezbłędne gry z rzędu dają punkt premii, tak samo jak każda kolejna bezbłędna gra.', noPoints: 'Gry treningowe z botem nie dają punktów.',
    title: 'Twój wynik', total: 'Punkty', bestStrike: 'Najlepsza seria', share: (p) => `${p}% możliwych punktów`, better: (p) => `Lepiej niż ${p}% graczy`,
    needAnswers: (n) => `Do porównania z innymi graczami brakuje odpowiedzi: ${n}.`, needPlayers: 'Porównanie z innymi graczami pojawi się, gdy 100 graczy będzie miało swój poziom.',
    best: 'Twoje najlepsze tematy', weak: 'Tematy do poprawy', themesEmpty: 'Twoje tematy pojawią się po 10 odpowiedziach w danym temacie.', loading: 'Wczytywanie wyniku…',
    rule: ['Punkty.', 'Łatwe pytanie jest warte 1 punkt, średnie 2, a trudne 3. Dwie bezbłędne gry z rzędu dają punkt premii. Punkty i serie należą do ciebie; o miejscu kraju decyduje odsetek możliwych punktów zdobytych przez jego graczy, bez premii.'], rankingOf: (t) => `Który kraj wie najwięcej: ${t}`, pointsWon: 'Punkty', themeNote: (min) => `Kraj wchodzi do rankingu tematu od ${min} odpowiedzi. Tabela opisuje graczy każdej narodowości, a nie kraj ani jego mieszkańców.`, themeEmpty: (min) => `Żaden kraj nie ma jeszcze ${min} odpowiedzi w tym temacie.`, themesLabel: 'Ranking według tematu',
  },
};
