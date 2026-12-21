"""Traduction allemande des deux premiers lots de questions rédigées (21 déc. 2026).
Sortie : data/seeds/quiz/de-001.json, à fusionner par quiz_add_translations."""
import json, sys

L1_HISTORY = [
 "In welchem Jahr gelang den Brüdern Wright der erste Motorflug?", "In welchem Jahr schlossen sich die australischen Kolonien zum Commonwealth of Australia zusammen?", "In welchem Jahr sank die Titanic?",
 "In welchem Jahr begann der Erste Weltkrieg?", "In welchem Jahr fand in Russland die Oktoberrevolution statt?", "In welchem Jahr fand der Angriff auf Pearl Harbor statt?", "In welchem Jahr endete der Zweite Weltkrieg?",
 "In welchem Jahr wurde Indien unabhängig?", "In welchem Jahr wurde die Volksrepublik China ausgerufen?", "In welchem Jahr begann der Koreakrieg?", "In welchem Jahr wurde Ghana unabhängig?",
 "In welchem Jahr wurde Sputnik, der erste künstliche Satellit, gestartet?", "In welchem Jahr endete die Kubanische Revolution mit der Machtübernahme Fidel Castros?", "In welchem Jahr betrat der Mensch zum ersten Mal den Mond?",
 "In welchem Jahr fand die Iranische Revolution statt?", "In welchem Jahr ereignete sich die Nuklearkatastrophe von Tschernobyl?", "In welchem Jahr fiel die Berliner Mauer?", "In welchem Jahr wurde die Sowjetunion aufgelöst?",
 "In welchem Jahr wurde Nelson Mandela zum Präsidenten Südafrikas gewählt?",
]
# (nom du lieu, pluriel ?) : « Auf welchem Kontinent liegt / liegen … ? »
L1_CONTINENT = [("die Alpen", 1), ("der Himalaya", 0), ("die Anden", 1), ("die Rocky Mountains", 1), ("die Appalachen", 1), ("das Atlasgebirge", 0), ("die Pyrenäen", 1), ("die Sahara", 0),
                ("die Wüste Gobi", 0), ("die Kalahari", 0), ("Patagonien", 0), ("die Karpaten", 1), ("die Insel Borneo", 0), ("die Drakensberge", 1), ("der Mont Blanc", 0), ("der Mount Everest", 0),
                ("der Victoriasee", 0), ("der Titicacasee", 0), ("der Tanganjikasee", 0), ("der Genfersee", 0)]
L1_COUNTRY = ["der Fuji", "der Kilimandscharo", "Sizilien", "der Aconcagua", "der Denali", "der Mount Kosciuszko", "die Atacama-Wüste", "die Insel Sumatra", "das Dekkan-Plateau", "der Baikalsee"]
NAMES = {
 'Africa': 'Afrika', 'Asia': 'Asien', 'Europe': 'Europa', 'North America': 'Nordamerika', 'South America': 'Südamerika', 'Oceania': 'Ozeanien',
 'Japan': 'Japan', 'China': 'China', 'South Korea': 'Südkorea', 'Philippines': 'Philippinen', 'Tanzania': 'Tansania', 'Kenya': 'Kenia', 'Uganda': 'Uganda', 'Ethiopia': 'Äthiopien',
 'Italy': 'Italien', 'Greece': 'Griechenland', 'Spain': 'Spanien', 'Malta': 'Malta', 'Argentina': 'Argentinien', 'Chile': 'Chile', 'Peru': 'Peru', 'Bolivia': 'Bolivien',
 'United States': 'Vereinigte Staaten', 'Canada': 'Kanada', 'Russia': 'Russland', 'Norway': 'Norwegen', 'Australia': 'Australien', 'New Zealand': 'Neuseeland', 'Poland': 'Polen',
 'South Africa': 'Südafrika', 'Mexico': 'Mexiko', 'Indonesia': 'Indonesien', 'Malaysia': 'Malaysia', 'Thailand': 'Thailand', 'India': 'Indien', 'Pakistan': 'Pakistan', 'Iran': 'Iran',
 'Mongolia': 'Mongolei', 'Kazakhstan': 'Kasachstan',
}
L2 = [
 "In welchem Jahr gründete Peter der Große Sankt Petersburg?", "In welchem Jahr vereinigte der Act of Union das schottische und das englische Parlament?", "In welchem Jahr ereignete sich das große Erdbeben von Lissabon?",
 "In welchem Jahr fand in Indien die Schlacht bei Plassey statt?", "In welchem Jahr fand die Boston Tea Party statt?", "In welchem Jahr wurde die Unabhängigkeitserklärung der Vereinigten Staaten verabschiedet?",
 "In welchem Jahr erfanden die Brüder Montgolfier den Heißluftballon?", "In welchem Jahr gründete Großbritannien in Sydney die erste dauerhafte europäische Siedlung in Australien?", "In welchem Jahr begann die Französische Revolution?",
 "In welchem Jahr wurde George Washington zum ersten Präsidenten der Vereinigten Staaten gewählt?", "In welchem Jahr wurde König Ludwig XVI. von Frankreich hingerichtet?", "In welchem Jahr führte Edward Jenner die erste Pockenimpfung durch?",
 "In welchem Jahr putschte Napoleon und wurde Erster Konsul Frankreichs?", "In welchem Jahr nahm James Cook die Ostküste Australiens für Großbritannien in Besitz?", "In welchem Jahr erlangte Haiti die Unabhängigkeit von Frankreich?",
 "In welchem Jahr krönte sich Napoleon zum Kaiser der Franzosen?", "In welchem Jahr erklärte Brasilien seine Unabhängigkeit von Portugal?", "In welchem Jahr endete der Mexikanische Unabhängigkeitskrieg mit der Unabhängigkeit von Spanien?",
 "In welchem Jahr begann der Griechische Unabhängigkeitskrieg gegen das Osmanische Reich?", "In welchem Jahr begann der Erste Opiumkrieg?", "In welchem Jahr brach der Indische Aufstand gegen die Herrschaft der Ostindien-Kompanie aus?",
 "In welchem Jahr veröffentlichte Charles Darwin „Über die Entstehung der Arten“?", "In welchem Jahr wurde in Russland die Leibeigenschaft abgeschafft?", "In welchem Jahr begann der Amerikanische Bürgerkrieg?",
 "In welchem Jahr wurde die Sklaverei in den gesamten Vereinigten Staaten offiziell abgeschafft?", "In welchem Jahr stellte Dmitri Mendelejew das Periodensystem auf?", "In welchem Jahr wurde das erste Telefongespräch geführt?",
 "In welchem Jahr wurde die Berliner Konferenz über die kolonialen Grenzen in Afrika eröffnet?", "In welchem Jahr schaffte das Goldene Gesetz die Sklaverei in Brasilien ab?", "In welchem Jahr wurden die Olympischen Spiele in Athen wiederbelebt?",
]
seeds = sys.argv[1]
lot1 = json.load(open(f'{seeds}/lot-001.json')); lot2 = json.load(open(f'{seeds}/lot-002.json'))
assert len(lot1) == 49 and len(lot2) == 30 and len(L1_HISTORY) == 19 and len(L1_CONTINENT) == 20 and len(L1_COUNTRY) == 10 and len(L2) == 30
out = []
for q, t in zip(lot1[:19], L1_HISTORY): out.append(dict(question=q['question'], lang='de', prompt=t))
for q, (t, plural) in zip(lot1[19:39], L1_CONTINENT): out.append(dict(question=q['question'], lang='de', prompt=f"Auf welchem Kontinent {'liegen' if plural else 'liegt'} {t}?", options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot1[39:], L1_COUNTRY): out.append(dict(question=q['question'], lang='de', prompt=f'In welchem Land liegt {t}?', options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot2, L2): out.append(dict(question=q['question'], lang='de', prompt=t))
json.dump(out, open(f'{seeds}/de-001.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'translations |', out[19]['prompt'], out[19]['options'], '|', out[20]['prompt'], '|', out[39]['prompt'], out[39]['options'], '|', out[52]['prompt'])
