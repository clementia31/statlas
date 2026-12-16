'use client';

import { useState } from 'react';
import SubmitButton from './SubmitButton';

type Props = {
  action: (form: FormData) => void;
  indicators: { slug: string; name: string; year: number | null }[];
  countries: { id: string; name: string }[];
  articles: { id: string; title: string }[];
};

const field = 'h-11 w-full rounded-lg border border-borderStrong bg-panel px-3 text-[16px]';
const lab = 'block text-[13px] text-textSecondary';

// Formulaire « New poll » du Studio. Les champs changent selon le type ; la bonne réponse d'un « Guess the stat »
// est calculée par le serveur depuis la base, à l'enregistrement.
export default function PollForm({ action, indicators, countries, articles }: Props) {
  const [type, setType] = useState<'guess' | 'debate'>('guess');
  const [indicator, setIndicator] = useState(indicators[0]?.slug ?? '');
  const [year, setYear] = useState<string>(String(indicators[0]?.year ?? ''));

  const countrySelect = (n: number, required: boolean) => (
    <label className={lab} key={n}>
      Country {n}{required ? '' : ' (optional)'}
      <select name="country" required={required} defaultValue="" className={`mt-1 ${field}`}>
        <option value="">{required ? 'Choose a country' : 'None'}</option>
        {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </label>
  );

  return (
    <form action={action} className="mt-4 rounded-xl border border-border bg-panel p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={lab}>
          Type
          <select name="poll_type" value={type} onChange={(e) => setType(e.target.value === 'debate' ? 'debate' : 'guess')} className={`mt-1 ${field}`}>
            <option value="guess">Guess the stat (answer from Statlas data)</option>
            <option value="debate">Debate (no right answer)</option>
          </select>
        </label>
        <label className={`${lab} sm:col-span-2`}>
          Question
          <input name="question" required minLength={5} maxLength={300} placeholder="Which country has the higher GDP per capita?" className={`mt-1 ${field}`} />
        </label>
      </div>

      {type === 'guess' ? (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={lab}>
            Indicator
            <select
              name="indicator"
              value={indicator}
              onChange={(e) => {
                setIndicator(e.target.value);
                const y = indicators.find((i) => i.slug === e.target.value)?.year;
                if (y) setYear(String(y));
              }}
              className={`mt-1 ${field}`}
            >
              {indicators.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
            </select>
          </label>
          <label className={lab}>
            Year of the data
            <input name="year" type="number" required min={1000} max={2100} value={year} onChange={(e) => setYear(e.target.value)} className={`mt-1 ${field}`} />
          </label>
          {countrySelect(1, true)}
          {countrySelect(2, true)}
          {countrySelect(3, false)}
          {countrySelect(4, false)}
          <label className={lab}>
            The right answer is the country with
            <select name="answer_rule" defaultValue="highest" className={`mt-1 ${field}`}>
              <option value="highest">the highest value</option>
              <option value="lowest">the lowest value</option>
            </select>
          </label>
          <p className="self-end pb-2 text-[13px] text-textMuted">The answer is read from the database when you save. It stays hidden from readers until they vote.</p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={lab}>
            Options, one per line (2 to 8)
            <textarea name="options" required rows={5} placeholder={'First option\nSecond option'} className="mt-1 w-full rounded-lg border border-borderStrong bg-panel px-3 py-2 text-[16px]" />
          </label>
          <p className="self-end pb-2 text-[13px] text-textMuted">A debate has no right answer. Link a Gazette article below to show what the numbers say after the vote.</p>
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={`${lab} sm:col-span-2`}>
          Linked Gazette article (optional)
          <select name="article_id" defaultValue="" className={`mt-1 ${field}`}>
            <option value="">None</option>
            {articles.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={lab}>Opens (Paris time)<input name="opens_date" type="date" required className={`mt-1 ${field}`} /></label>
          <label className={lab}>at<input name="opens_time" type="time" defaultValue="09:00" required className={`mt-1 ${field}`} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className={lab}>Closes (Paris time)<input name="closes_date" type="date" required className={`mt-1 ${field}`} /></label>
          <label className={lab}>at<input name="closes_time" type="time" defaultValue="09:00" required className={`mt-1 ${field}`} /></label>
        </div>
      </div>

      <label className="mt-4 flex items-center gap-2.5 text-[14px]">
        <input type="checkbox" name="in_banner" defaultChecked className="h-4 w-4" /> Show in the banner
      </label>
      <p className="mt-2 text-[13px] text-textMuted">Question, options and dates lock when the poll opens. Votes can never be edited or deleted. Schedule at least two hours ahead: the public banner refreshes about once an hour.</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <SubmitButton name="intent" value="schedule" pending="Scheduling…" className="h-11 rounded-lg bg-accent px-5 text-[14.5px] font-semibold text-white hover:opacity-90">Schedule the poll</SubmitButton>
        <SubmitButton name="intent" value="draft" pending="Saving…" className="h-11 rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium hover:border-text">Save as draft</SubmitButton>
      </div>
    </form>
  );
}
