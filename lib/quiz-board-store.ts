import { useSyncExternalStore } from 'react';
import type { QuizBoard } from './quiz';

// La place du joueur arrive avec son bilan (get_my_quiz_score), lu par la carte du jeu.
// Le classement des joueurs, plus bas dans la page, la reprend ici : aucune lecture de plus.
let board: QuizBoard | null = null;
const subs = new Set<() => void>();

export function setQuizBoard(b: QuizBoard | null | undefined) {
  board = b ?? null;
  subs.forEach((f) => f());
}

export function useQuizBoard(): QuizBoard | null {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => board, () => null);
}
