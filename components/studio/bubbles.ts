import type { CSSProperties } from 'react';

// Boutons « bulle » en relief, façon Apple (maquette validée le 8 déc. 2026) : dégradé brillant, reflet en haut, ombre portée.
export const BUBBLE: Record<'blue' | 'grey', CSSProperties> = {
  blue: {
    color: '#0A66D6',
    border: '1px solid #B9D3F3',
    background: 'linear-gradient(180deg, #F7FBFF 0%, #EAF3FD 46%, #DDEBFB 54%, #D3E5FA 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -3px 6px rgba(10,102,214,0.08), 0 5px 12px rgba(10,102,214,0.16), 0 1px 2px rgba(0,0,0,0.12)',
    textShadow: '0 1px 0 rgba(255,255,255,0.8)',
  },
  grey: {
    color: '#1C1C1E',
    border: '1px solid #C7C7CC',
    background: 'linear-gradient(180deg, #FFFFFF 0%, #F7F7F9 46%, #E8E8ED 54%, #DCDCE2 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -3px 6px rgba(0,0,0,0.06), 0 5px 12px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.15)',
    textShadow: '0 1px 0 rgba(255,255,255,0.8)',
  },
};
export const bubbleClass =
  'inline-flex h-[46px] min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold active:translate-y-px active:brightness-95';
