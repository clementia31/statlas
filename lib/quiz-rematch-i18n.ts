import type { QuizLang } from './quiz-i18n';

// Textes de la revanche (migration 075), dans les onze langues du jeu. Aucune de ces traductions n'a été relue par un locuteur natif.
export type QuizRematchUi = {
  online: (n: string) => string; later: (n: string) => string; ask: (n: string) => string; askNote: (n: string) => string;
  sent: (n: string) => string; incoming: (n: string, country: string) => string; accept: string; decline: string;
  incomingNote: (n: string) => string; declined: (n: string) => string;
  won: (n: string, you: number, them: number) => string; lost: (n: string, you: number, them: number) => string; tie: (n: string, you: number, them: number) => string;
  ok: string; failed: string;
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
  },
  fr: {
    online: (n) => `${n} joue en ce moment`, later: (n) => `${n} recevra ta revanche à sa prochaine visite`,
    ask: (n) => `Revanche contre ${n}`, askNote: (n) => `Tu joues cinq nouvelles questions tout de suite. ${n} reçoit les mêmes.`,
    sent: (n) => `Ta revanche attend ${n}.`, incoming: (n, c) => `${n} (${c}) demande sa revanche`,
    accept: 'Jouer la revanche', decline: 'Refuser', incomingNote: (n) => `Les mêmes cinq questions que ${n}.`,
    declined: (n) => `${n} a refusé la revanche. Ta partie passe à un autre joueur.`,
    won: (n, a, b) => `Revanche gagnée ${a}–${b} contre ${n}`, lost: (n, a, b) => `Revanche perdue ${a}–${b} contre ${n}`, tie: (n, a, b) => `Revanche : égalité ${a}–${b} avec ${n}`,
    ok: 'OK', failed: 'La revanche n’a pas pu être lancée. Réessaie.',
  },
  es: {
    online: (n) => `${n} está jugando ahora mismo`, later: (n) => `${n} recibirá tu revancha en su próxima visita`,
    ask: (n) => `Revancha contra ${n}`, askNote: (n) => `Juegas cinco preguntas nuevas ahora. ${n} recibe las mismas.`,
    sent: (n) => `Tu revancha espera a ${n}.`, incoming: (n, c) => `${n} (${c}) pide la revancha`,
    accept: 'Jugar la revancha', decline: 'Rechazar', incomingNote: (n) => `Las mismas cinco preguntas que ${n}.`,
    declined: (n) => `${n} ha rechazado la revancha. Tu partida pasa a otro jugador.`,
    won: (n, a, b) => `Revancha ganada ${a}–${b} contra ${n}`, lost: (n, a, b) => `Revancha perdida ${a}–${b} contra ${n}`, tie: (n, a, b) => `Revancha: empate ${a}–${b} con ${n}`,
    ok: 'OK', failed: 'No se pudo iniciar la revancha. Inténtalo de nuevo.',
  },
  pt: {
    online: (n) => `${n} está jogando agora`, later: (n) => `${n} receberá sua revanche na próxima visita`,
    ask: (n) => `Revanche contra ${n}`, askNote: (n) => `Você joga cinco perguntas novas agora. ${n} recebe as mesmas.`,
    sent: (n) => `Sua revanche espera por ${n}.`, incoming: (n, c) => `${n} (${c}) pede revanche`,
    accept: 'Jogar a revanche', decline: 'Recusar', incomingNote: (n) => `As mesmas cinco perguntas de ${n}.`,
    declined: (n) => `${n} recusou a revanche. Sua partida vai para outro jogador.`,
    won: (n, a, b) => `Revanche vencida por ${a}–${b} contra ${n}`, lost: (n, a, b) => `Revanche perdida por ${a}–${b} contra ${n}`, tie: (n, a, b) => `Revanche: empate ${a}–${b} com ${n}`,
    ok: 'OK', failed: 'Não foi possível iniciar a revanche. Tente de novo.',
  },
  it: {
    online: (n) => `${n} sta giocando adesso`, later: (n) => `${n} riceverà la tua rivincita alla prossima visita`,
    ask: (n) => `Rivincita contro ${n}`, askNote: (n) => `Giochi subito cinque nuove domande. ${n} riceve le stesse.`,
    sent: (n) => `La tua rivincita aspetta ${n}.`, incoming: (n, c) => `${n} (${c}) chiede la rivincita`,
    accept: 'Gioca la rivincita', decline: 'Rifiuta', incomingNote: (n) => `Le stesse cinque domande di ${n}.`,
    declined: (n) => `${n} ha rifiutato la rivincita. La tua partita passa a un altro giocatore.`,
    won: (n, a, b) => `Rivincita vinta ${a}–${b} contro ${n}`, lost: (n, a, b) => `Rivincita persa ${a}–${b} contro ${n}`, tie: (n, a, b) => `Rivincita: pareggio ${a}–${b} con ${n}`,
    ok: 'OK', failed: 'Non è stato possibile avviare la rivincita. Riprova.',
  },
  ru: {
    online: (n) => `${n} играет прямо сейчас`, later: (n) => `${n} получит ваш реванш при следующем визите`,
    ask: (n) => `Реванш: ${n}`, askNote: (n) => `Вы сразу отвечаете на пять новых вопросов. ${n} получит те же.`,
    sent: (n) => `Ваш реванш ждёт игрока ${n}.`, incoming: (n, c) => `${n} (${c}) просит реванш`,
    accept: 'Сыграть реванш', decline: 'Отказаться', incomingNote: (n) => `Те же пять вопросов, что у игрока ${n}.`,
    declined: (n) => `${n} отказался от реванша. Ваша партия достанется другому игроку.`,
    won: (n, a, b) => `Реванш выигран ${a}–${b}, соперник: ${n}`, lost: (n, a, b) => `Реванш проигран ${a}–${b}, соперник: ${n}`, tie: (n, a, b) => `Реванш: ничья ${a}–${b}, соперник: ${n}`,
    ok: 'OK', failed: 'Не удалось начать реванш. Попробуйте ещё раз.',
  },
  zh: {
    online: (n) => `${n} 正在游戏中`, later: (n) => `${n} 下次访问时会收到你的复仇赛`,
    ask: (n) => `向 ${n} 发起复仇赛`, askNote: (n) => `你现在回答五道新题，${n} 会收到相同的题目。`,
    sent: (n) => `你的复仇赛正在等待 ${n}。`, incoming: (n, c) => `${n}（${c}）向你发起复仇赛`,
    accept: '接受复仇赛', decline: '拒绝', incomingNote: (n) => `与 ${n} 相同的五道题。`,
    declined: (n) => `${n} 拒绝了复仇赛。你的对局将交给另一位玩家。`,
    won: (n, a, b) => `复仇赛 ${a}–${b} 战胜 ${n}`, lost: (n, a, b) => `复仇赛 ${a}–${b} 负于 ${n}`, tie: (n, a, b) => `复仇赛 ${a}–${b} 战平 ${n}`,
    ok: '好的', failed: '无法开始复仇赛，请重试。',
  },
  ja: {
    online: (n) => `${n} さんは今プレイ中です`, later: (n) => `${n} さんは次回の訪問時にリベンジ戦を受け取ります`,
    ask: (n) => `${n} さんにリベンジ`, askNote: (n) => `今すぐ新しい5問に答えます。${n} さんにも同じ問題が届きます。`,
    sent: (n) => `リベンジ戦は ${n} さんを待っています。`, incoming: (n, c) => `${n} さん（${c}）からリベンジの申し込み`,
    accept: 'リベンジ戦をプレイ', decline: '断る', incomingNote: (n) => `${n} さんと同じ5問です。`,
    declined: (n) => `${n} さんはリベンジを断りました。あなたの対戦は別のプレイヤーに回ります。`,
    won: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんに勝利`, lost: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんに敗北`, tie: (n, a, b) => `リベンジ戦 ${a}–${b} で ${n} さんと引き分け`,
    ok: 'OK', failed: 'リベンジ戦を開始できませんでした。もう一度お試しください。',
  },
  tr: {
    online: (n) => `${n} şu anda oynuyor`, later: (n) => `${n} rövanşını bir sonraki ziyaretinde alacak`,
    ask: (n) => `${n} ile rövanş`, askNote: (n) => `Şimdi beş yeni soru oynuyorsun. ${n} aynı soruları alacak.`,
    sent: (n) => `Rövanşın ${n} için bekliyor.`, incoming: (n, c) => `${n} (${c}) rövanş istiyor`,
    accept: 'Rövanşı oyna', decline: 'Reddet', incomingNote: (n) => `${n} ile aynı beş soru.`,
    declined: (n) => `${n} rövanşı reddetti. Oyunun başka bir oyuncuya geçiyor.`,
    won: (n, a, b) => `Rövanş ${a}–${b} kazanıldı, rakip: ${n}`, lost: (n, a, b) => `Rövanş ${a}–${b} kaybedildi, rakip: ${n}`, tie: (n, a, b) => `Rövanş ${a}–${b} berabere, rakip: ${n}`,
    ok: 'Tamam', failed: 'Rövanş başlatılamadı. Tekrar dene.',
  },
  de: {
    online: (n) => `${n} spielt gerade`, later: (n) => `${n} erhält deine Revanche beim nächsten Besuch`,
    ask: (n) => `Revanche gegen ${n}`, askNote: (n) => `Du spielst jetzt fünf neue Fragen. ${n} bekommt dieselben.`,
    sent: (n) => `Deine Revanche wartet auf ${n}.`, incoming: (n, c) => `${n} (${c}) fordert eine Revanche`,
    accept: 'Revanche spielen', decline: 'Ablehnen', incomingNote: (n) => `Dieselben fünf Fragen wie ${n}.`,
    declined: (n) => `${n} hat die Revanche abgelehnt. Dein Spiel geht an einen anderen Spieler.`,
    won: (n, a, b) => `Revanche ${a}–${b} gegen ${n} gewonnen`, lost: (n, a, b) => `Revanche ${a}–${b} gegen ${n} verloren`, tie: (n, a, b) => `Revanche ${a}–${b} unentschieden gegen ${n}`,
    ok: 'OK', failed: 'Die Revanche konnte nicht gestartet werden. Versuch es noch einmal.',
  },
  id: {
    online: (n) => `${n} sedang bermain sekarang`, later: (n) => `${n} akan menerima tantangan ulangmu pada kunjungan berikutnya`,
    ask: (n) => `Tanding ulang melawan ${n}`, askNote: (n) => `Kamu memainkan lima pertanyaan baru sekarang. ${n} mendapat pertanyaan yang sama.`,
    sent: (n) => `Tanding ulangmu menunggu ${n}.`, incoming: (n, c) => `${n} (${c}) meminta tanding ulang`,
    accept: 'Mainkan tanding ulang', decline: 'Tolak', incomingNote: (n) => `Lima pertanyaan yang sama dengan ${n}.`,
    declined: (n) => `${n} menolak tanding ulang. Permainanmu diberikan kepada pemain lain.`,
    won: (n, a, b) => `Tanding ulang menang ${a}–${b} melawan ${n}`, lost: (n, a, b) => `Tanding ulang kalah ${a}–${b} melawan ${n}`, tie: (n, a, b) => `Tanding ulang seri ${a}–${b} dengan ${n}`,
    ok: 'OK', failed: 'Tanding ulang tidak dapat dimulai. Coba lagi.',
  },
};
