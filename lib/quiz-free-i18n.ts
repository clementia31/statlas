// Jouer sans e-mail (25 déc. 2026, maquettes validées par Clem). Onze langues, non relues par des locuteurs natifs.
// {n} : nombre ; {a}, {b}, {c} : parties faites, parties nécessaires, parties manquantes ; {u} : pseudo.
import type { QuizLang } from './quiz-i18n';

export type FreeUi = Record<
  | 'lead' | 'username' | 'nationality' | 'note' | 'privacy' | 'taken' | 'joinFailed' | 'provisional' | 'onWay' | 'rankAfter' | 'progress' | 'showAll'
  | 'keepTitle' | 'keepText' | 'addEmail' | 'notNow' | 'challenge' | 'saveNote' | 'save' | 'saved' | 'checkMail' | 'limit'
  | 'other' | 'otherWarn' | 'otherYes' | 'otherNo' | 'ruleBefore' | 'ruleAfter', string>;

export const fillFree = (s: string, v: Record<string, string>) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

export const QUIZ_FREE_UI: Record<QuizLang, FreeUi> = {
  en: {
    lead: 'No email, no password. Five questions, 15 seconds each.', username: 'Username', nationality: 'Nationality (you play for this country)',
    note: 'Your username and country can appear in the public rankings.', privacy: 'Privacy', taken: 'This username is already taken. Choose another one.', joinFailed: 'The game could not start. Try again in a moment.',
    provisional: 'Provisional', onWay: 'On their way', rankAfter: 'A country gets its rank after {n} games.', progress: '{a} of {b} games. {c} more to get a rank.', showAll: 'Show all countries ({n})',
    keepTitle: 'Keep your score', keepText: 'Add an email to find it on any device.', addEmail: 'Add my email', notNow: 'Not now', challenge: 'Challenge family or friends',
    saveNote: 'Your email is only used to sign you in.', save: 'Save my score', saved: 'Saved. Sign in with this email on any device.', checkMail: 'We sent a link to {u}. Open it on this device to finish.',
    limit: 'You have already played 20 games in 24 hours. You can keep playing, but add an email for your games to count for your country.',
    other: 'Not {u}? Change player', otherWarn: 'Without an email, the score of {u} will be lost on this device.', otherYes: 'Change player', otherNo: 'Stay',
    ruleBefore: 'A username and a nationality are enough to play. An email is only needed to find your score on another device and to answer ', ruleAfter: '. Your answers are counted under your nationality. Individual games are never shown.',
  },
  fr: {
    lead: 'Sans e-mail ni mot de passe. Cinq questions, 15 secondes chacune.', username: 'Pseudo', nationality: 'Nationalité (vous jouez pour ce pays)',
    note: 'Votre pseudo et votre pays peuvent apparaître dans les classements publics.', privacy: 'Confidentialité', taken: 'Ce pseudo est déjà pris. Choisissez-en un autre.', joinFailed: 'La partie n’a pas pu démarrer. Réessayez dans un instant.',
    provisional: 'Provisoire', onWay: 'Ils arrivent', rankAfter: 'Un pays est classé à partir de {n} parties.', progress: '{a} parties sur {b}. Encore {c} pour être classé.', showAll: 'Voir tous les pays ({n})',
    keepTitle: 'Gardez votre score', keepText: 'Ajoutez un e-mail pour le retrouver sur tous vos appareils.', addEmail: 'Ajouter mon e-mail', notNow: 'Plus tard', challenge: 'Défier la famille ou des amis',
    saveNote: 'Votre e-mail sert uniquement à vous connecter.', save: 'Garder mon score', saved: 'C’est enregistré. Connectez-vous avec cet e-mail sur n’importe quel appareil.', checkMail: 'Nous avons envoyé un lien à {u}. Ouvrez-le sur cet appareil pour terminer.',
    limit: 'Vous avez déjà joué 20 parties en 24 heures. Vous pouvez continuer, mais ajoutez un e-mail pour que vos parties comptent pour votre pays.',
    other: 'Vous n’êtes pas {u} ? Changer de joueur', otherWarn: 'Sans e-mail, le score de {u} sera perdu sur cet appareil.', otherYes: 'Changer de joueur', otherNo: 'Rester',
    ruleBefore: 'Un pseudo et une nationalité suffisent pour jouer. L’e-mail ne sert qu’à retrouver votre score sur un autre appareil et à répondre aux ', ruleAfter: '. Vos réponses sont comptées sous votre nationalité. Les parties individuelles ne sont jamais montrées.',
  },
  es: {
    lead: 'Sin correo ni contraseña. Cinco preguntas, 15 segundos cada una.', username: 'Nombre de usuario', nationality: 'Nacionalidad (juegas por este país)',
    note: 'Tu nombre de usuario y tu país pueden aparecer en las clasificaciones públicas.', privacy: 'Privacidad', taken: 'Ese nombre de usuario ya está en uso. Elige otro.', joinFailed: 'La partida no ha podido empezar. Inténtalo de nuevo en un momento.',
    provisional: 'Provisional', onWay: 'En camino', rankAfter: 'Un país entra en la clasificación a partir de {n} partidas.', progress: '{a} de {b} partidas. Faltan {c} para entrar en la clasificación.', showAll: 'Ver todos los países ({n})',
    keepTitle: 'Guarda tu puntuación', keepText: 'Añade un correo para encontrarla en cualquier dispositivo.', addEmail: 'Añadir mi correo', notNow: 'Ahora no', challenge: 'Desafiar a la familia o amigos',
    saveNote: 'Tu correo solo se usa para iniciar sesión.', save: 'Guardar mi puntuación', saved: 'Guardado. Inicia sesión con este correo en cualquier dispositivo.', checkMail: 'Hemos enviado un enlace a {u}. Ábrelo en este dispositivo para terminar.',
    limit: 'Ya has jugado 20 partidas en 24 horas. Puedes seguir jugando, pero añade un correo para que tus partidas cuenten para tu país.',
    other: '¿No eres {u}? Cambiar de jugador', otherWarn: 'Sin un correo, la puntuación de {u} se perderá en este dispositivo.', otherYes: 'Cambiar de jugador', otherNo: 'Seguir',
    ruleBefore: 'Para jugar basta con un nombre de usuario y una nacionalidad. El correo solo hace falta para encontrar tu puntuación en otro dispositivo y para responder a las ', ruleAfter: '. Tus respuestas se cuentan bajo tu nacionalidad. Las partidas individuales nunca se muestran.',
  },
  pt: {
    lead: 'Sem e-mail nem senha. Cinco perguntas, 15 segundos cada.', username: 'Nome de usuário', nationality: 'Nacionalidade (você joga por este país)',
    note: 'Seu nome de usuário e seu país podem aparecer nos rankings públicos.', privacy: 'Privacidade', taken: 'Esse nome de usuário já está em uso. Escolha outro.', joinFailed: 'A partida não pôde começar. Tente de novo em instantes.',
    provisional: 'Provisório', onWay: 'A caminho', rankAfter: 'Um país entra no ranking a partir de {n} partidas.', progress: '{a} de {b} partidas. Faltam {c} para entrar no ranking.', showAll: 'Ver todos os países ({n})',
    keepTitle: 'Guarde sua pontuação', keepText: 'Adicione um e-mail para encontrá-la em qualquer aparelho.', addEmail: 'Adicionar meu e-mail', notNow: 'Agora não', challenge: 'Desafiar a família ou amigos',
    saveNote: 'Seu e-mail serve apenas para você entrar na conta.', save: 'Guardar minha pontuação', saved: 'Salvo. Entre com este e-mail em qualquer aparelho.', checkMail: 'Enviamos um link para {u}. Abra-o neste aparelho para terminar.',
    limit: 'Você já jogou 20 partidas em 24 horas. Pode continuar jogando, mas adicione um e-mail para que suas partidas contem para o seu país.',
    other: 'Não é {u}? Trocar de jogador', otherWarn: 'Sem um e-mail, a pontuação de {u} será perdida neste aparelho.', otherYes: 'Trocar de jogador', otherNo: 'Ficar',
    ruleBefore: 'Um nome de usuário e uma nacionalidade bastam para jogar. O e-mail só é necessário para encontrar sua pontuação em outro aparelho e para responder às ', ruleAfter: '. Suas respostas são contadas sob a sua nacionalidade. As partidas individuais nunca são mostradas.',
  },
  it: {
    lead: 'Senza e-mail né password. Cinque domande, 15 secondi ciascuna.', username: 'Nome utente', nationality: 'Nazionalità (giochi per questo paese)',
    note: 'Il tuo nome utente e il tuo paese possono comparire nelle classifiche pubbliche.', privacy: 'Privacy', taken: 'Questo nome utente è già in uso. Scegline un altro.', joinFailed: 'La partita non è partita. Riprova tra un momento.',
    provisional: 'Provvisorio', onWay: 'In arrivo', rankAfter: 'Un paese entra in classifica dopo {n} partite.', progress: '{a} partite su {b}. Ne mancano {c} per entrare in classifica.', showAll: 'Mostra tutti i paesi ({n})',
    keepTitle: 'Conserva il tuo punteggio', keepText: 'Aggiungi un’e-mail per ritrovarlo su qualsiasi dispositivo.', addEmail: 'Aggiungi la mia e-mail', notNow: 'Non ora', challenge: 'Sfida la famiglia o gli amici',
    saveNote: 'La tua e-mail serve solo per accedere.', save: 'Conserva il punteggio', saved: 'Salvato. Accedi con questa e-mail su qualsiasi dispositivo.', checkMail: 'Abbiamo inviato un link a {u}. Aprilo su questo dispositivo per finire.',
    limit: 'Hai già giocato 20 partite in 24 ore. Puoi continuare, ma aggiungi un’e-mail perché le tue partite contino per il tuo paese.',
    other: 'Non sei {u}? Cambia giocatore', otherWarn: 'Senza un’e-mail, il punteggio di {u} andrà perso su questo dispositivo.', otherYes: 'Cambia giocatore', otherNo: 'Resta',
    ruleBefore: 'Per giocare bastano un nome utente e una nazionalità. L’e-mail serve solo per ritrovare il punteggio su un altro dispositivo e per rispondere ai ', ruleAfter: '. Le tue risposte sono conteggiate sotto la tua nazionalità. Le singole partite non vengono mai mostrate.',
  },
  ru: {
    lead: 'Без почты и пароля. Пять вопросов, по 15 секунд на каждый.', username: 'Имя игрока', nationality: 'Гражданство (вы играете за эту страну)',
    note: 'Ваше имя игрока и страна могут появиться в открытых рейтингах.', privacy: 'Конфиденциальность', taken: 'Это имя уже занято. Выберите другое.', joinFailed: 'Не удалось начать игру. Попробуйте ещё раз чуть позже.',
    provisional: 'Предварительно', onWay: 'На подходе', rankAfter: 'Страна попадает в рейтинг после {n} игр.', progress: 'Игр: {a} из {b}. До рейтинга осталось: {c}.', showAll: 'Показать все страны ({n})',
    keepTitle: 'Сохраните свой счёт', keepText: 'Добавьте почту, чтобы найти его на любом устройстве.', addEmail: 'Добавить почту', notNow: 'Не сейчас', challenge: 'Бросить вызов близким или друзьям',
    saveNote: 'Почта нужна только для входа.', save: 'Сохранить счёт', saved: 'Сохранено. Входите с этой почтой на любом устройстве.', checkMail: 'Мы отправили ссылку на {u}. Откройте её на этом устройстве, чтобы закончить.',
    limit: 'Вы уже сыграли 20 игр за 24 часа. Можно играть дальше, но чтобы игры шли в счёт вашей страны, добавьте почту.',
    other: 'Вы не {u}? Сменить игрока', otherWarn: 'Без почты счёт игрока {u} будет потерян на этом устройстве.', otherYes: 'Сменить игрока', otherNo: 'Остаться',
    ruleBefore: 'Чтобы играть, достаточно имени и гражданства. Почта нужна только для того, чтобы найти свой счёт на другом устройстве, и для участия в разделе «', ruleAfter: '». Ваши ответы учитываются по вашему гражданству. Отдельные игры никогда не показываются.',
  },
  zh: {
    lead: '无需邮箱和密码。五道题，每题 15 秒。', username: '用户名', nationality: '国籍（你为这个国家而战）',
    note: '你的用户名和国家可能会出现在公开排名中。', privacy: '隐私', taken: '该用户名已被使用，请换一个。', joinFailed: '无法开始游戏，请稍后再试。',
    provisional: '暂定', onWay: '即将上榜', rankAfter: '一个国家满 {n} 局后进入排名。', progress: '已完成 {a}/{b} 局，还差 {c} 局即可进入排名。', showAll: '显示所有国家（{n}）',
    keepTitle: '保存你的得分', keepText: '添加邮箱，即可在任何设备上找回。', addEmail: '添加邮箱', notNow: '以后再说', challenge: '向家人或朋友发起挑战',
    saveNote: '你的邮箱仅用于登录。', save: '保存我的得分', saved: '已保存。你可以在任何设备上用此邮箱登录。', checkMail: '我们已向 {u} 发送链接。请在此设备上打开以完成。',
    limit: '你在 24 小时内已玩了 20 局。你可以继续玩，但需要添加邮箱，成绩才会计入你的国家。',
    other: '不是 {u}？更换玩家', otherWarn: '未添加邮箱时，{u} 的得分将在此设备上丢失。', otherYes: '更换玩家', otherNo: '留下',
    ruleBefore: '只需用户名和国籍即可游戏。仅在其他设备上找回得分以及参与', ruleAfter: '时才需要邮箱。你的答案计入你的国籍。单局记录绝不公开。',
  },
  ja: {
    lead: 'メールもパスワードも不要です。5問、各15秒。', username: 'ユーザー名', nationality: '国籍（この国の代表としてプレイします）',
    note: 'ユーザー名と国は、公開ランキングに表示されることがあります。', privacy: 'プライバシー', taken: 'このユーザー名はすでに使われています。別の名前を選んでください。', joinFailed: 'ゲームを開始できませんでした。少し待ってからもう一度お試しください。',
    provisional: '暫定', onWay: 'まもなくランクイン', rankAfter: '国は{n}ゲームで順位がつきます。', progress: '{b}ゲーム中{a}ゲーム。順位がつくまであと{c}ゲーム。', showAll: 'すべての国を表示（{n}）',
    keepTitle: 'スコアを保存', keepText: 'メールアドレスを追加すると、どの端末でも引き継げます。', addEmail: 'メールを追加', notNow: 'あとで', challenge: '家族や友だちに挑戦する',
    saveNote: 'メールアドレスはログインにのみ使います。', save: 'スコアを保存する', saved: '保存しました。どの端末でもこのメールアドレスでログインできます。', checkMail: '{u} にリンクを送りました。この端末で開いて完了してください。',
    limit: '24時間で20ゲームをプレイしました。続けて遊べますが、国の成績に加算するにはメールアドレスを追加してください。',
    other: '{u} さんではありませんか？プレイヤーを変更', otherWarn: 'メールアドレスがないと、{u} さんのスコアはこの端末から失われます。', otherYes: 'プレイヤーを変更', otherNo: 'このまま続ける',
    ruleBefore: 'プレイに必要なのはユーザー名と国籍だけです。メールアドレスは、別の端末でスコアを引き継ぐときと', ruleAfter: 'に参加するときにのみ必要です。回答はあなたの国籍で集計されます。個々のゲームが公開されることはありません。',
  },
  tr: {
    lead: 'E-posta ve şifre yok. Beş soru, her biri 15 saniye.', username: 'Kullanıcı adı', nationality: 'Uyruk (bu ülke için oynuyorsun)',
    note: 'Kullanıcı adın ve ülken herkese açık sıralamalarda görünebilir.', privacy: 'Gizlilik', taken: 'Bu kullanıcı adı alınmış. Başka bir tane seç.', joinFailed: 'Oyun başlatılamadı. Biraz sonra tekrar dene.',
    provisional: 'Geçici', onWay: 'Yolda olanlar', rankAfter: 'Bir ülke {n} oyundan sonra sıralamaya girer.', progress: '{a}/{b} oyun. Sıralamaya girmek için {c} oyun daha.', showAll: 'Tüm ülkeleri göster ({n})',
    keepTitle: 'Skorunu sakla', keepText: 'Her cihazda bulmak için bir e-posta ekle.', addEmail: 'E-postamı ekle', notNow: 'Şimdi değil', challenge: 'Aileni veya arkadaşlarını düelloya çağır',
    saveNote: 'E-postan yalnızca giriş yapman için kullanılır.', save: 'Skorumu sakla', saved: 'Kaydedildi. Her cihazda bu e-postayla giriş yapabilirsin.', checkMail: '{u} adresine bir bağlantı gönderdik. Tamamlamak için bu cihazda aç.',
    limit: '24 saatte 20 oyun oynadın. Oynamaya devam edebilirsin, ama oyunlarının ülken için sayılması için bir e-posta ekle.',
    other: '{u} değil misin? Oyuncu değiştir', otherWarn: 'E-posta olmadan {u} adlı oyuncunun skoru bu cihazda kaybolur.', otherYes: 'Oyuncu değiştir', otherNo: 'Kal',
    ruleBefore: 'Oynamak için bir kullanıcı adı ve uyruk yeterli. E-posta yalnızca skorunu başka bir cihazda bulmak ve ', ruleAfter: ' oy vermek için gerekir. Cevapların uyruğuna göre sayılır. Tek tek oyunlar asla gösterilmez.',
  },
  de: {
    lead: 'Ohne E-Mail und Passwort. Fünf Fragen, je 15 Sekunden.', username: 'Benutzername', nationality: 'Staatsangehörigkeit (du spielst für dieses Land)',
    note: 'Dein Benutzername und dein Land können in den öffentlichen Ranglisten erscheinen.', privacy: 'Datenschutz', taken: 'Dieser Benutzername ist schon vergeben. Wähle einen anderen.', joinFailed: 'Das Spiel konnte nicht starten. Versuche es gleich noch einmal.',
    provisional: 'Vorläufig', onWay: 'Auf dem Weg', rankAfter: 'Ein Land wird ab {n} Spielen gewertet.', progress: '{a} von {b} Spielen. Noch {c} bis zur Rangliste.', showAll: 'Alle Länder zeigen ({n})',
    keepTitle: 'Behalte deinen Punktestand', keepText: 'Mit einer E-Mail findest du ihn auf jedem Gerät wieder.', addEmail: 'E-Mail hinzufügen', notNow: 'Nicht jetzt', challenge: 'Familie oder Freunde herausfordern',
    saveNote: 'Deine E-Mail dient nur zum Anmelden.', save: 'Punktestand behalten', saved: 'Gespeichert. Melde dich mit dieser E-Mail auf jedem Gerät an.', checkMail: 'Wir haben einen Link an {u} geschickt. Öffne ihn auf diesem Gerät, um abzuschließen.',
    limit: 'Du hast in 24 Stunden schon 20 Spiele gespielt. Du kannst weiterspielen, aber damit deine Spiele für dein Land zählen, füge eine E-Mail hinzu.',
    other: 'Nicht {u}? Spieler wechseln', otherWarn: 'Ohne E-Mail geht der Punktestand von {u} auf diesem Gerät verloren.', otherYes: 'Spieler wechseln', otherNo: 'Bleiben',
    ruleBefore: 'Zum Spielen genügen ein Benutzername und eine Staatsangehörigkeit. Eine E-Mail brauchst du nur, um deinen Punktestand auf einem anderen Gerät wiederzufinden, und für die ', ruleAfter: '. Deine Antworten werden unter deiner Staatsangehörigkeit gezählt. Einzelne Spiele werden nie gezeigt.',
  },
  id: {
    lead: 'Tanpa email, tanpa kata sandi. Lima pertanyaan, masing-masing 15 detik.', username: 'Nama pengguna', nationality: 'Kewarganegaraan (kamu bermain untuk negara ini)',
    note: 'Nama pengguna dan negaramu dapat muncul di peringkat publik.', privacy: 'Privasi', taken: 'Nama pengguna ini sudah dipakai. Pilih yang lain.', joinFailed: 'Permainan tidak dapat dimulai. Coba lagi sebentar lagi.',
    provisional: 'Sementara', onWay: 'Segera masuk peringkat', rankAfter: 'Sebuah negara masuk peringkat setelah {n} permainan.', progress: '{a} dari {b} permainan. {c} lagi untuk masuk peringkat.', showAll: 'Tampilkan semua negara ({n})',
    keepTitle: 'Simpan skormu', keepText: 'Tambahkan email untuk menemukannya di perangkat mana pun.', addEmail: 'Tambahkan emailku', notNow: 'Nanti saja', challenge: 'Tantang keluarga atau teman',
    saveNote: 'Emailmu hanya dipakai untuk masuk.', save: 'Simpan skorku', saved: 'Tersimpan. Masuk dengan email ini di perangkat mana pun.', checkMail: 'Kami mengirim tautan ke {u}. Buka di perangkat ini untuk menyelesaikan.',
    limit: 'Kamu sudah bermain 20 permainan dalam 24 jam. Kamu bisa terus bermain, tetapi tambahkan email agar permainanmu dihitung untuk negaramu.',
    other: 'Bukan {u}? Ganti pemain', otherWarn: 'Tanpa email, skor {u} akan hilang di perangkat ini.', otherYes: 'Ganti pemain', otherNo: 'Tetap di sini',
    ruleBefore: 'Nama pengguna dan kewarganegaraan sudah cukup untuk bermain. Email hanya dibutuhkan untuk menemukan skormu di perangkat lain dan untuk menjawab ', ruleAfter: '. Jawabanmu dihitung menurut kewarganegaraanmu. Permainan perorangan tidak pernah ditampilkan.',
  },
};
