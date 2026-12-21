import type { QuizLang } from './quiz-i18n';

// Textes de la revanche (migration 075), dans les onze langues du jeu. Aucune de ces traductions n'a été relue par un locuteur natif.
export type QuizRematchUi = {
  online: (n: string) => string; later: (n: string) => string; ask: (n: string) => string; askNote: (n: string) => string;
  sent: (n: string) => string; incoming: (n: string, country: string) => string; accept: string; decline: string;
  incomingNote: (n: string) => string; declined: (n: string) => string;
  won: (n: string, you: number, them: number) => string; lost: (n: string, you: number, them: number) => string; tie: (n: string, you: number, them: number) => string;
  ok: string; failed: string;
  // Règle des duels et de la revanche, affichée dans « How the quiz works ».
  rule: [string, string];
};

export const QUIZ_REMATCH_UI: Record<QuizLang, QuizRematchUi> = {
  en: {
    online: (n) => `${n} is playing right now`, later: (n) => `${n} will get your rematch at the next visit`,
    ask: (n) => `Rematch against ${n}`, askNote: (n) => `You play five new questions now. ${n} gets the same ones.`,
    sent: (n) => `Your rematch is waiting for ${n}.`, incoming: (n, c) => `${n} (${c}) wants a rematch`,
    accept: 'Play the rematch', decline: 'Decline', incomingNote: (n) => `Same five questions as ${n}.`,
    declined: (n) => `${n} declined the rematch. Your game goes to another player.`,
    won: (n, a, b) => `Rematch won ${a}–${b} against ${n}`, lost: (n, a, b) => `Rematch lost ${a}–${b} against ${n}`, tie: (n, a, b) => `Rematch tied ${a}–${b} with ${n}`,
    ok: 'OK', failed: 'The rematch could not be started. Try again.',
    rule: ["Duels are never live.", "Once you have finished a game, the next player from another country gets the same five questions and sees your answers one by one. A rematch works the same way: you play five new questions, your opponent accepts or declines. A bot or a replay of an earlier game is always labelled as such, and a game against a bot never counts for a country."],
  },
  fr: {
    online: (n) => `${n} joue en ce moment`, later: (n) => `${n} recevra ta revanche à sa prochaine visite`,
    ask: (n) => `Revanche contre ${n}`, askNote: (n) => `Tu joues cinq nouvelles questions tout de suite. ${n} reçoit les mêmes.`,
    sent: (n) => `Ta revanche attend ${n}.`, incoming: (n, c) => `${n} (${c}) demande sa revanche`,
    accept: 'Jouer la revanche', decline: 'Refuser', incomingNote: (n) => `Les mêmes cinq questions que ${n}.`,
    declined: (n) => `${n} a refusé la revanche. Ta partie passe à un autre joueur.`,
    won: (n, a, b) => `Revanche gagnée ${a}–${b} contre ${n}`, lost: (n, a, b) => `Revanche perdue ${a}–${b} contre ${n}`, tie: (n, a, b) => `Revanche : égalité ${a}–${b} avec ${n}`,
    ok: 'OK', failed: 'La revanche n’a pas pu être lancée. Réessaie.',
    rule: ["Les duels ne sont jamais en direct.", "Quand vous avez fini une partie, le prochain joueur d’un autre pays reçoit les mêmes cinq questions et découvre vos réponses une à une. La revanche fonctionne de la même façon : vous jouez cinq nouvelles questions, votre adversaire accepte ou refuse. Un bot ou la rediffusion d’une partie déjà jouée sont toujours annoncés comme tels, et une partie contre un bot ne compte jamais pour un pays."],
  },
  es: {
    online: (n) => `${n} está jugando ahora mismo`, later: (n) => `${n} recibirá tu revancha en su próxima visita`,
    ask: (n) => `Revancha contra ${n}`, askNote: (n) => `Juegas cinco preguntas nuevas ahora. ${n} recibe las mismas.`,
    sent: (n) => `Tu revancha espera a ${n}.`, incoming: (n, c) => `${n} (${c}) pide la revancha`,
    accept: 'Jugar la revancha', decline: 'Rechazar', incomingNote: (n) => `Las mismas cinco preguntas que ${n}.`,
    declined: (n) => `${n} ha rechazado la revancha. Tu partida pasa a otro jugador.`,
    won: (n, a, b) => `Revancha ganada ${a}–${b} contra ${n}`, lost: (n, a, b) => `Revancha perdida ${a}–${b} contra ${n}`, tie: (n, a, b) => `Revancha: empate ${a}–${b} con ${n}`,
    ok: 'OK', failed: 'No se pudo iniciar la revancha. Inténtalo de nuevo.',
    rule: ["Los duelos nunca son en directo.", "Cuando terminas una partida, el siguiente jugador de otro país recibe las mismas cinco preguntas y descubre tus respuestas una a una. La revancha funciona igual: juegas cinco preguntas nuevas y tu rival acepta o rechaza. Un bot o la repetición de una partida ya jugada se anuncian siempre como tales, y una partida contra un bot nunca cuenta para un país."],
  },
  pt: {
    online: (n) => `${n} está jogando agora`, later: (n) => `${n} receberá sua revanche na próxima visita`,
    ask: (n) => `Revanche contra ${n}`, askNote: (n) => `Você joga cinco perguntas novas agora. ${n} recebe as mesmas.`,
    sent: (n) => `Sua revanche espera por ${n}.`, incoming: (n, c) => `${n} (${c}) pede revanche`,
    accept: 'Jogar a revanche', decline: 'Recusar', incomingNote: (n) => `As mesmas cinco perguntas de ${n}.`,
    declined: (n) => `${n} recusou a revanche. Sua partida vai para outro jogador.`,
    won: (n, a, b) => `Revanche vencida por ${a}–${b} contra ${n}`, lost: (n, a, b) => `Revanche perdida por ${a}–${b} contra ${n}`, tie: (n, a, b) => `Revanche: empate ${a}–${b} com ${n}`,
    ok: 'OK', failed: 'Não foi possível iniciar a revanche. Tente de novo.',
    rule: ["Os duelos nunca são ao vivo.", "Quando você termina uma partida, o próximo jogador de outro país recebe as mesmas cinco perguntas e vê suas respostas uma a uma. A revanche funciona do mesmo jeito: você joga cinco perguntas novas e seu adversário aceita ou recusa. Um bot ou a reprise de uma partida já jogada são sempre indicados como tais, e uma partida contra um bot nunca conta para um país."],
  },
  it: {
    online: (n) => `${n} sta giocando adesso`, later: (n) => `${n} riceverà la tua rivincita alla prossima visita`,
    ask: (n) => `Rivincita contro ${n}`, askNote: (n) => `Giochi subito cinque nuove domande. ${n} riceve le stesse.`,
    sent: (n) => `La tua rivincita aspetta ${n}.`, incoming: (n, c) => `${n} (${c}) chiede la rivincita`,
    accept: 'Gioca la rivincita', decline: 'Rifiuta', incomingNote: (n) => `Le stesse cinque domande di ${n}.`,
    declined: (n) => `${n} ha rifiutato la rivincita. La tua partita passa a un altro giocatore.`,
    won: (n, a, b) => `Rivincita vinta ${a}–${b} contro ${n}`, lost: (n, a, b) => `Rivincita persa ${a}–${b} contro ${n}`, tie: (n, a, b) => `Rivincita: pareggio ${a}–${b} con ${n}`,
    ok: 'OK', failed: 'Non è stato possibile avviare la rivincita. Riprova.',
    rule: ["I duelli non sono mai in diretta.", "Quando hai finito una partita, il prossimo giocatore di un altro paese riceve le stesse cinque domande e scopre le tue risposte una alla volta. La rivincita funziona allo stesso modo: giochi cinque nuove domande e il tuo avversario accetta o rifiuta. Un bot o la replica di una partita già giocata sono sempre indicati come tali, e una partita contro un bot non conta mai per un paese."],
  },
  ru: {
    online: (n) => `${n} играет прямо сейчас`, later: (n) => `${n} получит ваш реванш при следующем визите`,
    ask: (n) => `Реванш: ${n}`, askNote: (n) => `Вы сразу отвечаете на пять новых вопросов. ${n} получит те же.`,
    sent: (n) => `Ваш реванш ждёт игрока ${n}.`, incoming: (n, c) => `${n} (${c}) просит реванш`,
    accept: 'Сыграть реванш', decline: 'Отказаться', incomingNote: (n) => `Те же пять вопросов, что у игрока ${n}.`,
    declined: (n) => `${n} отказался от реванша. Ваша партия достанется другому игроку.`,
    won: (n, a, b) => `Реванш выигран ${a}–${b}, соперник: ${n}`, lost: (n, a, b) => `Реванш проигран ${a}–${b}, соперник: ${n}`, tie: (n, a, b) => `Реванш: ничья ${a}–${b}, соперник: ${n}`,
    ok: 'OK', failed: 'Не удалось начать реванш. Попробуйте ещё раз.',
    rule: ["Дуэли никогда не идут в прямом эфире.", "Когда вы закончили партию, следующий игрок из другой страны получает те же пять вопросов и видит ваши ответы один за другим. Реванш устроен так же: вы отвечаете на пять новых вопросов, а соперник принимает его или отказывается. Бот или повтор уже сыгранной партии всегда обозначены, а партия против бота никогда не идёт в зачёт страны."],
  },
  zh: {
    online: (n) => `${n} 正在游戏中`, later: (n) => `${n} 下次访问时会收到你的复仇赛`,
    ask: (n) => `向 ${n} 发起复仇赛`, askNote: (n) => `你现在回答五道新题，${n} 会收到相同的题目。`,
    sent: (n) => `你的复仇赛正在等待 ${n}。`, incoming: (n, c) => `${n}（${c}）向你发起复仇赛`,
    accept: '接受复仇赛', decline: '拒绝', incomingNote: (n) => `与 ${n} 相同的五道题。`,
    declined: (n) => `${n} 拒绝了复仇赛。你的对局将交给另一位玩家。`,
    won: (n, a, b) => `复仇赛 ${a}–${b} 战胜 ${n}`, lost: (n, a, b) => `复仇赛 ${a}–${b} 负于 ${n}`, tie: (n, a, b) => `复仇赛 ${a}–${b} 战平 ${n}`,
    ok: '好的', failed: '无法开始复仇赛，请重试。',
    rule: ["对战从不实时进行。", "你完成一局后，下一位来自其他国家的玩家会收到相同的五道题，并逐题看到你的答案。复仇赛也是如此：你先回答五道新题，对手可以接受或拒绝。机器人或已完成对局的重播都会明确标示，与机器人的对局不计入任何国家。"],
  },
  ja: {
    online: (n) => `${n} さんは今プレイ中です`, later: (n) => `${n} さんは次回の訪問時にリベンジ戦を受け取ります`,
    ask: (n) => `${n} さんにリベンジ`, askNote: (n) => `今すぐ新しい5問に答えます。${n} さんにも同じ問題が届きます。`,
    sent: (n) => `リベンジ戦は ${n} さんを待っています。`, incoming: (n, c) => `${n} さん（${c}）からリベンジの申し込み`,
    accept: 'リベンジ戦をプレイ', decline: '断る', incomingNote: (n) => `${n} さんと同じ5問です。`,
    declined: (n) => `${n} さんはリベンジを断りました。あなたの対戦は別のプレイヤーに回ります。`,
    won: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんに勝利`, lost: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんに敗北`, tie: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんと引き分け`,
    ok: 'OK', failed: 'リベンジ戦を開始できませんでした。もう一度お試しください。',
    rule: ["対戦はリアルタイムではありません。", "ゲームを終えると、別の国の次のプレイヤーに同じ5問が出題され、あなたの回答が1問ずつ表示されます。リベンジ戦も同じ仕組みです。あなたが新しい5問に答え、相手が受けるか断るかを選びます。ボットや過去の対戦のリプレイは必ずその旨が表示され、ボットとの対戦は国の成績に含まれません。"],
  },
  tr: {
    online: (n) => `${n} şu anda oynuyor`, later: (n) => `${n} rövanşını bir sonraki ziyaretinde alacak`,
    ask: (n) => `${n} ile rövanş`, askNote: (n) => `Şimdi beş yeni soru oynuyorsun. ${n} aynı soruları alacak.`,
    sent: (n) => `Rövanşın ${n} için bekliyor.`, incoming: (n, c) => `${n} (${c}) rövanş istiyor`,
    accept: 'Rövanşı oyna', decline: 'Reddet', incomingNote: (n) => `${n} ile aynı beş soru.`,
    declined: (n) => `${n} rövanşı reddetti. Oyunun başka bir oyuncuya geçiyor.`,
    won: (n, a, b) => `Rövanş ${a}–${b} kazanıldı, rakip: ${n}`, lost: (n, a, b) => `Rövanş ${a}–${b} kaybedildi, rakip: ${n}`, tie: (n, a, b) => `Rövanş ${a}–${b} berabere, rakip: ${n}`,
    ok: 'Tamam', failed: 'Rövanş başlatılamadı. Tekrar dene.',
    rule: ["Düellolar asla canlı değildir.", "Bir oyunu bitirdiğinde, başka bir ülkeden sıradaki oyuncu aynı beş soruyu alır ve cevaplarını tek tek görür. Rövanş da aynı şekilde işler: sen beş yeni soru oynarsın, rakibin kabul eder ya da reddeder. Bir bot veya daha önce oynanmış bir oyunun tekrarı her zaman açıkça belirtilir ve bota karşı oynanan oyun hiçbir ülke için sayılmaz."],
  },
  de: {
    online: (n) => `${n} spielt gerade`, later: (n) => `${n} erhält deine Revanche beim nächsten Besuch`,
    ask: (n) => `Revanche gegen ${n}`, askNote: (n) => `Du spielst jetzt fünf neue Fragen. ${n} bekommt dieselben.`,
    sent: (n) => `Deine Revanche wartet auf ${n}.`, incoming: (n, c) => `${n} (${c}) fordert eine Revanche`,
    accept: 'Revanche spielen', decline: 'Ablehnen', incomingNote: (n) => `Dieselben fünf Fragen wie ${n}.`,
    declined: (n) => `${n} hat die Revanche abgelehnt. Dein Spiel geht an einen anderen Spieler.`,
    won: (n, a, b) => `Revanche ${a}–${b} gegen ${n} gewonnen`, lost: (n, a, b) => `Revanche ${a}–${b} gegen ${n} verloren`, tie: (n, a, b) => `Revanche ${a}–${b} unentschieden gegen ${n}`,
    ok: 'OK', failed: 'Die Revanche konnte nicht gestartet werden. Versuch es noch einmal.',
    rule: ["Duelle finden nie live statt.", "Wenn du ein Spiel beendet hast, bekommt der nächste Spieler aus einem anderen Land dieselben fünf Fragen und sieht deine Antworten eine nach der anderen. Die Revanche funktioniert genauso: Du spielst fünf neue Fragen, dein Gegner nimmt an oder lehnt ab. Ein Bot oder die Wiederholung eines früheren Spiels ist immer als solche gekennzeichnet, und ein Spiel gegen einen Bot zählt nie für ein Land."],
  },
  id: {
    online: (n) => `${n} sedang bermain sekarang`, later: (n) => `${n} akan menerima tantangan ulangmu pada kunjungan berikutnya`,
    ask: (n) => `Tanding ulang melawan ${n}`, askNote: (n) => `Kamu memainkan lima pertanyaan baru sekarang. ${n} mendapat pertanyaan yang sama.`,
    sent: (n) => `Tanding ulangmu menunggu ${n}.`, incoming: (n, c) => `${n} (${c}) meminta tanding ulang`,
    accept: 'Mainkan tanding ulang', decline: 'Tolak', incomingNote: (n) => `Lima pertanyaan yang sama dengan ${n}.`,
    declined: (n) => `${n} menolak tanding ulang. Permainanmu diberikan kepada pemain lain.`,
    won: (n, a, b) => `Tanding ulang menang ${a}–${b} melawan ${n}`, lost: (n, a, b) => `Tanding ulang kalah ${a}–${b} melawan ${n}`, tie: (n, a, b) => `Tanding ulang seri ${a}–${b} dengan ${n}`,
    ok: 'OK', failed: 'Tanding ulang tidak dapat dimulai. Coba lagi.',
    rule: ["Duel tidak pernah berlangsung langsung.", "Setelah kamu menyelesaikan satu permainan, pemain berikutnya dari negara lain mendapat lima pertanyaan yang sama dan melihat jawabanmu satu per satu. Tanding ulang bekerja dengan cara yang sama: kamu memainkan lima pertanyaan baru, lawanmu menerima atau menolak. Bot atau tayangan ulang permainan sebelumnya selalu diberi tanda, dan permainan melawan bot tidak pernah dihitung untuk negara mana pun."],
  },
};
