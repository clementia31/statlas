"""Traduction turque des deux premiers lots de questions rédigées (21 déc. 2026).
Sortie : data/seeds/quiz/tr-001.json, à fusionner par quiz_add_translations."""
import json, sys

L1_HISTORY = [
 "Wright kardeşler motorlu ilk uçuşu hangi yıl gerçekleştirdi?", "Avustralya kolonileri hangi yıl birleşerek Avustralya Milletler Topluluğu'nu kurdu?", "Titanik hangi yıl battı?",
 "Birinci Dünya Savaşı hangi yıl başladı?", "Rusya'da Ekim Devrimi hangi yıl gerçekleşti?", "Pearl Harbor saldırısı hangi yıl gerçekleşti?", "İkinci Dünya Savaşı hangi yıl sona erdi?",
 "Hindistan hangi yıl bağımsız oldu?", "Çin Halk Cumhuriyeti hangi yıl ilan edildi?", "Kore Savaşı hangi yıl başladı?", "Gana hangi yıl bağımsız oldu?",
 "İlk yapay uydu olan Sputnik hangi yıl fırlatıldı?", "Küba Devrimi hangi yıl Fidel Castro'nun iktidara gelmesiyle sona erdi?", "İnsan Ay'a ilk kez hangi yıl ayak bastı?",
 "İran Devrimi hangi yıl gerçekleşti?", "Çernobil nükleer felaketi hangi yıl meydana geldi?", "Berlin Duvarı hangi yıl yıkıldı?", "Sovyetler Birliği hangi yıl dağıldı?",
 "Nelson Mandela hangi yıl Güney Afrika devlet başkanı seçildi?",
]
L1_CONTINENT = ["Alpler", "Himalayalar", "And Dağları", "Kayalık Dağlar", "Appalaş Dağları", "Atlas Dağları", "Pireneler", "Sahra Çölü", "Gobi Çölü", "Kalahari Çölü", "Patagonya",
                "Karpat Dağları", "Borneo Adası", "Drakensberg Dağları", "Mont Blanc", "Everest Dağı", "Victoria Gölü", "Titikaka Gölü", "Tanganika Gölü", "Cenevre Gölü"]
L1_COUNTRY = ["Fuji Dağı", "Kilimanjaro Dağı", "Sicilya", "Aconcagua Dağı", "Denali Dağı", "Kosciuszko Dağı", "Atacama Çölü", "Sumatra Adası", "Dekkan Platosu", "Baykal Gölü"]
NAMES = {
 'Africa': 'Afrika', 'Asia': 'Asya', 'Europe': 'Avrupa', 'North America': 'Kuzey Amerika', 'South America': 'Güney Amerika', 'Oceania': 'Okyanusya',
 'Japan': 'Japonya', 'China': 'Çin', 'South Korea': 'Güney Kore', 'Philippines': 'Filipinler', 'Tanzania': 'Tanzanya', 'Kenya': 'Kenya', 'Uganda': 'Uganda', 'Ethiopia': 'Etiyopya',
 'Italy': 'İtalya', 'Greece': 'Yunanistan', 'Spain': 'İspanya', 'Malta': 'Malta', 'Argentina': 'Arjantin', 'Chile': 'Şili', 'Peru': 'Peru', 'Bolivia': 'Bolivya',
 'United States': 'Amerika Birleşik Devletleri', 'Canada': 'Kanada', 'Russia': 'Rusya', 'Norway': 'Norveç', 'Australia': 'Avustralya', 'New Zealand': 'Yeni Zelanda', 'Poland': 'Polonya',
 'South Africa': 'Güney Afrika', 'Mexico': 'Meksika', 'Indonesia': 'Endonezya', 'Malaysia': 'Malezya', 'Thailand': 'Tayland', 'India': 'Hindistan', 'Pakistan': 'Pakistan', 'Iran': 'İran',
 'Mongolia': 'Moğolistan', 'Kazakhstan': 'Kazakistan',
}
L2 = [
 "Büyük Petro, Sankt-Peterburg'u hangi yıl kurdu?", "Birlik Yasası, İskoçya ve İngiltere parlamentolarını hangi yıl birleştirdi?", "Büyük Lizbon depremi hangi yıl meydana geldi?",
 "Hindistan'daki Plassey Muharebesi hangi yıl yapıldı?", "Boston Çay Partisi hangi yıl gerçekleşti?", "Amerika Birleşik Devletleri Bağımsızlık Bildirgesi hangi yıl kabul edildi?",
 "Montgolfier kardeşler sıcak hava balonunu hangi yıl icat etti?", "Britanya, Avustralya'daki ilk kalıcı Avrupalı yerleşimini Sidney'de hangi yıl kurdu?", "Fransız Devrimi hangi yıl başladı?",
 "George Washington hangi yıl Amerika Birleşik Devletleri'nin ilk başkanı seçildi?", "Fransa Kralı XVI. Louis hangi yıl idam edildi?", "Edward Jenner ilk çiçek aşısını hangi yıl uyguladı?",
 "Napolyon hangi yıl darbe yaparak Fransa'nın Birinci Konsülü oldu?", "James Cook, Avustralya'nın doğu kıyısını hangi yıl Britanya adına sahiplendi?", "Haiti, Fransa'dan bağımsızlığını hangi yıl kazandı?",
 "Napolyon hangi yıl kendini Fransızların imparatoru olarak taçlandırdı?", "Brezilya, Portekiz'den bağımsızlığını hangi yıl ilan etti?", "Meksika Bağımsızlık Savaşı hangi yıl İspanya'dan bağımsızlıkla sonuçlandı?",
 "Osmanlı İmparatorluğu'na karşı Yunan Bağımsızlık Savaşı hangi yıl başladı?", "Birinci Afyon Savaşı hangi yıl başladı?", "Doğu Hindistan Şirketi yönetimine karşı Hint Ayaklanması hangi yıl patlak verdi?",
 "Charles Darwin, Türlerin Kökeni'ni hangi yıl yayımladı?", "Rusya'da serflik hangi yıl kaldırıldı?", "Amerikan İç Savaşı hangi yıl başladı?",
 "Kölelik, Amerika Birleşik Devletleri'nin tamamında resmen hangi yıl kaldırıldı?", "Dmitri Mendeleyev periyodik tabloyu hangi yıl oluşturdu?", "İlk telefon görüşmesi hangi yıl yapıldı?",
 "Afrika'daki sömürge sınırlarına ilişkin Berlin Konferansı hangi yıl açıldı?", "Altın Yasa, Brezilya'da köleliği hangi yıl kaldırdı?", "Olimpiyat Oyunları Atina'da hangi yıl yeniden başlatıldı?",
]
seeds = sys.argv[1]
lot1 = json.load(open(f'{seeds}/lot-001.json')); lot2 = json.load(open(f'{seeds}/lot-002.json'))
assert len(lot1) == 49 and len(lot2) == 30 and len(L1_HISTORY) == 19 and len(L1_CONTINENT) == 20 and len(L1_COUNTRY) == 10 and len(L2) == 30
out = []
for q, t in zip(lot1[:19], L1_HISTORY): out.append(dict(question=q['question'], lang='tr', prompt=t))
for q, t in zip(lot1[19:39], L1_CONTINENT): out.append(dict(question=q['question'], lang='tr', prompt=f'{t} hangi kıtadadır?', options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot1[39:], L1_COUNTRY): out.append(dict(question=q['question'], lang='tr', prompt=f'{t} hangi ülkededir?', options=[NAMES[o] for o in q['options']]))
for q, t in zip(lot2, L2): out.append(dict(question=q['question'], lang='tr', prompt=t))
json.dump(out, open(f'{seeds}/tr-001.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'translations |', out[19]['question'], '->', out[19]['prompt'], out[19]['options'], '|', out[39]['question'], '->', out[39]['prompt'], out[39]['options'], '|', out[52]['question'], '->', out[52]['prompt'])
