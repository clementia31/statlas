'use client';

import { useEffect, useState } from 'react';
import { QUIZ_LANGS, guessLang, type QuizLang } from './quiz-i18n';

// Langue du jeu : choisie par le joueur (gardée dans le navigateur), sinon celle du navigateur.
// La page est préparée en anglais (c'est ce que lit Google), puis bascule une fois chargée.
// Le jeu et les textes de la page partagent ce choix par un petit signal.
const KEY = 'statlas-quiz-lang';
const EVT = 'statlas-quiz-lang';

function initial(): QuizLang {
  try {
    const saved = localStorage.getItem(KEY);
    if (QUIZ_LANGS.some((l) => l.id === saved)) return saved as QuizLang;
  } catch {}
  return guessLang(navigator.languages ?? [navigator.language]);
}

export function useQuizLang(): [QuizLang, (l: QuizLang) => void] {
  const [lang, setLang] = useState<QuizLang>('en');
  useEffect(() => {
    setLang(initial());
    const on = (e: Event) => {
      const v = (e as CustomEvent).detail;
      if (QUIZ_LANGS.some((l) => l.id === v)) setLang(v as QuizLang);
    };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  const choose = (l: QuizLang) => {
    setLang(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    window.dispatchEvent(new CustomEvent(EVT, { detail: l }));
  };
  return [lang, choose];
}
