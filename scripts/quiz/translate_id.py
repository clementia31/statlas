"""Traduction indonésienne des deux premiers lots de questions rédigées (21 déc. 2026).
Sortie : data/seeds/quiz/id-001.json, à fusionner par quiz_add_translations."""
import json, sys

L1_HISTORY = [
 "Pada tahun berapa Wright bersaudara melakukan penerbangan bermesin pertama?", "Pada tahun berapa koloni-koloni Australia bersatu membentuk Persemakmuran Australia?", "Pada tahun berapa Titanic tenggelam?",
 "Pada tahun berapa Perang Dunia I dimulai?", "Pada tahun berapa Revolusi Oktober terjadi di Rusia?", "Pada tahun berapa serangan ke Pearl Harbor terjadi?", "Pada tahun berapa Perang Dunia II berakhir?",
 "Pada tahun berapa India merdeka?", "Pada tahun berapa Republik Rakyat Tiongkok diproklamasikan?", "Pada tahun berapa Perang Korea dimulai?", "Pada tahun berapa Ghana merdeka?",
 "Pada tahun berapa Sputnik, satelit buatan pertama, diluncurkan?", "Pada tahun berapa Revolusi Kuba berakhir dengan Fidel Castro mengambil alih kekuasaan?", "Pada tahun berapa manusia pertama kali berjalan di Bulan?",
 "Pada tahun berapa Revolusi Iran terjadi?", "Pada tahun berapa bencana nuklir Chernobyl terjadi?", "Pada tahun berapa Tembok Berlin runtuh?", "Pada tahun berapa Uni Soviet dibubarkan?",
 "Pada tahun berapa Nelson Mandela terpilih menjadi Presiden Afrika Selatan?",
]
L1_CONTINENT = ["Pegunungan Alpen", "Pegunungan Himalaya", "Pegunungan Andes", "Pegunungan Rocky", "Pegunungan Appalachia", "Pegunungan Atlas", "Pegunungan Pirenia", "Gurun Sahara", "Gurun Gobi", "Gurun Kalahari",
                "Patagonia", "Pegunungan Karpatia", "Pulau Kalimantan (Borneo)", "Pegunungan Drakensberg", "Mont Blanc", "Gunung Everest", "Danau Victoria", "Danau Titicaca", "Danau Tanganyika", "Danau Jenewa"]
L1_COUNTRY = ["Gunung Fuji", "Gunung Kilimanjaro", "Sisilia", "Gunung Aconcagua", "Gunung Denali", "Gunung Kosciuszko", "Gurun Atacama", "Pulau Sumatra", "Dataran Tinggi Dekkan", "Danau Baikal"]
NAMES = {
 'Africa': 'Afrika', 'Asia': 'Asia', 'Europe': 'Eropa', 'North America': 'Amerika Utara', 'South America': 'Amerika Selatan', 'Oceania': 'Oseania',
 'Japan': 'Jepang', 'China': 'Tiongkok', 'South Korea': 'Korea Selatan', 'Philippines': 'Filipina', 'Tanzania': 'Tanzania', 'Kenya': 'Kenya', 'Uganda': 'Uganda', 'Ethiopia': 'Etiopia',
 'Italy': 'Italia', 'Greece': 'Yunani', 'Spain': 'Spanyol', 'Malta': 'Malta', 'Argentina': 'Argentina', 'Chile': 'Cile', 'Peru': 'Peru', 'Bolivia': 'Bolivia',
 'United States': 'Amerika Serikat', 'Canada': 'Kanada', 'Russia': 'Rusia', 'Norway': 'Norwegia', 'Australia': 'Australia', 'New Zealand': 'Selandia Baru', 'Poland': 'Polandia',
 'South Africa': 'Afrika Selatan', 'Mexico': 'Meksiko', 'Indonesia': 'Indonesia', 'Malaysia': 'Malaysia', 'Thailand': 'Thailand', 'India': 'India', 'Pakistan': 'Pakistan', 'Iran': 'Iran',
 'Mongolia': 'Mongolia', 'Kazakhstan': 'Kazakhstan',
}
L2 = [
 "Pada tahun berapa Sankt Peterburg didirikan oleh Pyotr yang Agung?", "Pada tahun berapa Undang-Undang Persatuan menggabungkan parlemen Skotlandia dan Inggris?", "Pada tahun berapa gempa besar Lisbon terjadi?",
 "Pada tahun berapa Pertempuran Plassey terjadi di India?", "Pada tahun berapa peristiwa Boston Tea Party terjadi?", "Pada tahun berapa Deklarasi Kemerdekaan Amerika Serikat disahkan?",
 "Pada tahun berapa Montgolfier bersaudara menciptakan balon udara panas?", "Pada tahun berapa Britania mendirikan permukiman Eropa permanen pertama di Australia, di Sydney?", "Pada tahun berapa Revolusi Prancis dimulai?",
 "Pada tahun berapa George Washington terpilih menjadi Presiden pertama Amerika Serikat?", "Pada tahun berapa Raja Louis XVI dari Prancis dieksekusi?", "Pada tahun berapa Edward Jenner memberikan vaksinasi cacar pertama?",
 "Pada tahun berapa Napoleon melakukan kudeta dan menjadi Konsul Pertama Prancis?", "Pada tahun berapa James Cook mengklaim pantai timur Australia untuk Britania?", "Pada tahun berapa Haiti merdeka dari Prancis?",
 "Pada tahun berapa Napoleon menobatkan dirinya sebagai Kaisar Prancis?", "Pada tahun berapa Brasil menyatakan kemerdekaannya dari Portugal?", "Pada tahun berapa perang kemerdekaan Meksiko berakhir dengan kemerdekaan dari Spanyol?",
 "Pada tahun berapa Perang Kemerdekaan Yunani melawan Kesultanan Utsmaniyah dimulai?", "Pada tahun berapa Perang Candu Pertama dimulai?", "Pada tahun berapa Pemberontakan India melawan kekuasaan Kongsi Dagang Hindia Timur Britania pecah?",
 "Pada tahun berapa Charles Darwin menerbitkan On the Origin of Species?", "Pada tahun berapa perhambaan dihapuskan di Rusia?", "Pada tahun berapa Perang Saudara Amerika dimulai?",
 "Pada tahun berapa perbudakan resmi dihapuskan di seluruh Amerika Serikat?", "Pada tahun berapa Dmitri Mendeleev menyusun tabel periodik?", "Pada tahun berapa panggilan telepon pertama dilakukan?",
 "Pada tahun berapa Konferensi Berlin tentang perbatasan kolonial di Afrika dibuka?", "Pada tahun berapa Undang-Undang Emas menghapus perbudakan di Brasil?", "Pada tahun berapa Olimpiade dihidupkan kembali di Athena?",
]
seeds = sys.argv[1]
lot1 = json.load(open(f'{seeds}/lot-001.json')); lot2 = json.load(open(f'{seeds}/lot-002.json'))
assert len(lot1) == 49 and len(lot2) == 30 and len(L1_HISTORY) == 19 and len(L1_CONTINENT) == 20 and len(L1_COUNTRY) == 10 and len(L2) == 30
out = []
for q, t in zip(lot1[:19], L1_HISTORY): out.append(dict(question=q['question'], lang='id', prompt=t))
for q, t in zip(lot1[19:39], L1_CONTINENT): out.append(dict(question=q['question'], lang='id', prompt=f'Di benua mana {t} berada?', options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot1[39:], L1_COUNTRY): out.append(dict(question=q['question'], lang='id', prompt=f'Di negara mana {t} berada?', options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot2, L2): out.append(dict(question=q['question'], lang='id', prompt=t))
json.dump(out, open(f'{seeds}/id-001.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'translations |', out[19]['prompt'], out[19]['options'], '|', out[39]['prompt'], out[39]['options'], '|', out[52]['prompt'])
