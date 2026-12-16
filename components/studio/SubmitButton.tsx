'use client';

import { useFormStatus } from 'react-dom';

// Bouton d'envoi d'un formulaire du Studio : pendant que le serveur travaille, il se grise et affiche « Working… »,
// pour qu'un traitement de quelques secondes ne ressemble pas à un bouton mort.
export default function SubmitButton({ children, pending = 'Working…', className, name, value }: { children: React.ReactNode; pending?: string; className?: string; name?: string; value?: string }) {
  const status = useFormStatus();
  const mine = status.pending && (!name || status.data?.get(name) === value);
  return (
    <button type="submit" name={name} value={value} disabled={status.pending} aria-busy={mine} className={`${className ?? ''} disabled:cursor-wait disabled:opacity-60`}>
      {mine ? pending : children}
    </button>
  );
}
