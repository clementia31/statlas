begin;

insert into public.social_posts (slug, title, kind, media_url, poster_url, platforms, status, scheduled_at, caption, notes, project, format, account) values
  ('vid-olympics-summer-race', 'Who wins the Summer Olympics? — 1896–2024', 'video', '/social/2026-11/olympics-summer-race.mp4', '/social/2026-11/olympics-summer-race.jpg', '{x,instagram}', 'to_approve', '2026-12-20 18:00:00 Europe/Paris',
   'Since 1896, the United States 🇺🇸 has won 2,783 medals at the Summer Olympics, far ahead of Russia 🇷🇺 (1,622) and Germany 🇩🇪 (1,435). The United Kingdom 🇬🇧 (991) and France 🇫🇷 (829) follow. China 🇨🇳 won its first medals in 1984 and is already sixth, with 727. Count by Statlas Research: the USSR is counted with Russia 🇷🇺, East and West Germany with Germany 🇩🇪. Full ranking on Statlas.',
   'Link: https://www.statlasresearch.com/rankings/olympics-summer-medals — add ?utm_source=x or ?utm_source=instagram at the end. Successor-state convention (USSR with Russia, both Germanys with Germany): expect comments on this choice. Credit stays "Statlas Research".', 'statlas', 'chart', 'statlas')
on conflict (slug) do nothing;

insert into public.social_posts (slug, title, kind, media_url, poster_url, platforms, status, scheduled_at, caption, notes, project, format, account) values
  ('vid-wealth-200y', '200 years of wealth — 1820–2022', 'video', '/gazette/figures/wealth-200y.mp4', '/gazette/figures/wealth-200y.jpg', '{x,instagram}', 'to_approve', '2026-12-21 18:00:00 Europe/Paris',
   'In 1820, the United Kingdom 🇬🇧 was the richest of these five countries, with $3,306 per person. China 🇨🇳 stood at $882. Two centuries later, the United States 🇺🇸 leads with $58,487, ahead of France 🇫🇷 ($39,066), the United Kingdom 🇬🇧 ($38,407) and Japan 🇯🇵 ($38,269). China 🇨🇳 reached $19,238 in 2022, 24 times its 1950 level. GDP per capita in 2011 international dollars. Source: Maddison Project Database 2023 (Bolt & van Zanden, 2024) and the original studies named in the video.',
   'Link: https://www.statlasresearch.com/rankings/gdp-per-capita-maddison — add ?utm_source=x or ?utm_source=instagram at the end. Maddison condition: the original studies must stay cited (they are in the video source line): Sutch (2006); Broadberry et al. (2015); Bassino et al. (2018); Fukao et al. (2015); Broadberry, Guan & Li (2018); Xu et al. (2016); Wu (2014); Maddison (2010); The Conference Board, Total Economy Database. Do not crop the bottom of the video. Same five countries as the figure of the week "200 years of wealth".', 'statlas', 'chart', 'statlas')
on conflict (slug) do nothing;

commit;

select slug, status, account, media_url, to_char(scheduled_at at time zone 'Europe/Paris', 'DD/MM HH24:MI') as quand
from public.social_posts where slug in ('vid-olympics-summer-race', 'vid-wealth-200y');