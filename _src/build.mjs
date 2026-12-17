// IG EduLab 사이트 빌드: `node _src/build.mjs`
// 입력: _src/games.mjs (게임 목록), _src/news/*.md (공지·업데이트 글)
// 출력: index.html, <게임id>/index.html, news/…, support/, community/, 404.html (저장소 최상위, GitHub Pages가 그대로 공개)
// 손대지 않는 파일: taptapworld/privacy.html, app-ads.txt, CNAME, .nojekyll, img/, assets/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAMES, DISCORD, EMAIL, COMPANY } from './games.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://apps.acaeduno1.com';
const VERIFY = '<meta name="google-site-verification" content="NRQevsxluHGKxVE5LfP8cxIxYq7P6xfD8-8AU8cH6fA" />';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const L = (o, l) => (o && typeof o === 'object' && !Array.isArray(o) ? o[l] : o);
// 두 언어 조각: <span data-l="ko">…</span><span data-l="en">…</span>
const bi = (o, tag = 'span', attrs = '') => ['ko', 'en'].map(l => `<${tag} data-l="${l}"${attrs}>${o[l]}</${tag}>`).join('');
const biT = (ko, en, tag = 'span', attrs = '') => bi({ ko, en }, tag, attrs);

const STATUS = {
  live: { ko: '출시', en: 'Available' },
  soon: { ko: '출시 준비 중', en: 'Coming soon' },
  dev: { ko: '개발 중', en: 'In development' },
};
const TYPE = { notice: { ko: '공지', en: 'Notice' }, update: { ko: '업데이트', en: 'Update' } };

/* ---------- 아주 작은 마크다운 (문단, - 목록, **굵게**, [링크](주소)) ---------- */
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
}
function md(text) {
  const out = []; let list = null; let para = [];
  const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<ul>${list.map(i => `<li>${inline(i)}</li>`).join('')}</ul>`); list = null; } };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { flushP(); flushL(); continue; }
    const m = line.match(/^[-*]\s+(.*)$/);
    if (m) { flushP(); (list ||= []).push(m[1]); } else { flushL(); para.push(line); }
  }
  flushP(); flushL();
  return out.join('\n');
}

/* ---------- 소식 읽기 ---------- */
function readNews() {
  const dir = path.join(ROOT, '_src', 'news');
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
    const fm = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!fm) throw new Error(`머리말 없음: ${f}`);
    const meta = {};
    for (const l of fm[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
    const body = {};
    for (const part of fm[2].split(/^:::/m).filter(Boolean)) {
      const nl = part.indexOf('\n'); body[part.slice(0, nl).trim()] = part.slice(nl + 1).trim();
    }
    for (const k of ['date', 'type', 'title_ko', 'title_en']) if (!meta[k]) throw new Error(`${f}: ${k} 없음`);
    if (!TYPE[meta.type]) throw new Error(`${f}: type은 notice 또는 update`);
    if (meta.game && !GAMES.some(g => g.id === meta.game)) throw new Error(`${f}: 없는 게임 ${meta.game}`);
    if (!body.ko || !body.en) throw new Error(`${f}: :::ko 와 :::en 본문 둘 다 필요`);
    return { slug: f.replace(/\.md$/, ''), date: meta.date, type: meta.type, game: meta.game || '', title: { ko: meta.title_ko, en: meta.title_en }, body };
  }).sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}

/* ---------- 공통 틀 ---------- */
function page({ title, desc, body, og = '/img/qed/banner-og.jpg', verify = false, active = '' }) {
  const nav = [
    ['games', '/#games', '게임', 'Games'],
    ['news', '/news/', '소식', 'News'],
    ['support', '/support/', '문의', 'Support'],
    ['community', '/community/', '커뮤니티', 'Community'],
  ].map(([k, href, ko, en]) => `<a href="${href}"${active === k ? ' class="on"' : ''}>${biT(ko, en)}</a>`).join('');
  const fullTitle = title ? `${title} · IG EduLab` : 'IG EduLab';
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${verify ? VERIFY + '\n' : ''}<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${og}">
<link rel="icon" href="/img/favicon.png">
<link rel="stylesheet" href="/assets/site.css">
<script>(function(){var l;try{l=localStorage.getItem('lang')}catch(e){}document.documentElement.lang=l||((navigator.language||'').indexOf('ko')===0?'ko':'en')})()</script>
</head>
<body>
<header class="top">
  <div class="wrap bar">
    <a class="logo" href="/">IG <span>EduLab</span></a>
    <nav class="nav">${nav}</nav>
    <div class="lang"><button data-set="ko">한국어</button><button data-set="en">EN</button></div>
  </div>
</header>
<main>
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div><div class="logo small">IG <span>EduLab</span></div>
        <p class="muted">${esc(COMPANY.address)}</p>
        <p><a href="mailto:${EMAIL}">${EMAIL}</a></p></div>
      <div class="foot-links">
        ${GAMES.filter(g => g.privacy).map(g => `<a href="${g.privacy}">${biT(`${g.name.ko} 개인정보처리방침`, `${g.name.en} Privacy Policy`)}</a>`).join('')}
      </div>
    </div>
    <p class="muted copy">© ${new Date().getFullYear()} ${COMPANY.name}</p>
  </div>
</footer>
<script src="/assets/site.js"></script>
</body>
</html>
`;
}

const badge = g => `<span class="badge ${g.status}">${bi(STATUS[g.status])}</span>`;
const gameById = id => GAMES.find(g => g.id === id);
const dateFmt = d => d.replace(/-/g, '.');

function newsItem(n) {
  const g = n.game ? gameById(n.game) : null;
  return `<a class="news-item" href="/news/${n.slug}/" data-type="${n.type}" data-game="${n.game}">
  <span class="tag ${n.type}">${bi(TYPE[n.type])}</span>
  ${g ? `<span class="tag game">${bi(g.name)}</span>` : ''}
  <span class="news-title">${bi({ ko: esc(n.title.ko), en: esc(n.title.en) })}</span>
  <time>${dateFmt(n.date)}</time>
</a>`;
}

function gameCard(g) {
  const banner = typeof g.banner === 'string' ? `<img src="${g.banner}" alt="" loading="lazy">`
    : ['ko', 'en'].map(l => `<img data-l="${l}" src="${g.banner[l]}" alt="" loading="lazy">`).join('');
  return `<a class="game-card" href="/${g.id}/">
  <div class="game-banner">${banner}</div>
  <div class="game-meta">
    <img class="icon" src="${g.icon}" alt="">
    <div><h3>${bi(g.name)}</h3><p class="muted">${bi(g.genre)}</p></div>
    ${badge(g)}
  </div>
  <p class="game-short">${bi(g.short)}</p>
</a>`;
}

/* ---------- 페이지들 ---------- */
function home(news) {
  const hero = GAMES[0];
  const body = `
<section class="hero">
  <img class="hero-bg" src="${hero.banner}" alt="">
  <div class="hero-shade"></div>
  <div class="wrap hero-in">
    ${badge(hero)}
    <h1>${bi(hero.name)}</h1>
    <p>${bi(hero.short)}</p>
    <a class="btn" href="/${hero.id}/">${biT('자세히 보기', 'Learn more')}</a>
  </div>
</section>
<section class="wrap intro">
  <h2>${biT('일상을 조금 더 즐겁게 만드는 앱과 게임', 'Apps and games that make everyday a little brighter')}</h2>
  <p class="muted">${biT('IG EduLab은 서울에서 모바일 앱과 게임을 만드는 1인 스튜디오입니다.', 'IG EduLab is an independent studio in Seoul making mobile apps and games.')}</p>
</section>
<section class="wrap" id="games">
  <h2 class="sec">${biT('게임', 'Games')}</h2>
  <div class="game-grid">${GAMES.map(gameCard).join('')}</div>
</section>
<section class="wrap">
  <div class="sec-row"><h2 class="sec">${biT('최근 소식', 'Latest news')}</h2><a href="/news/">${biT('전체 보기 →', 'All news →')}</a></div>
  <div class="news-list">${news.slice(0, 3).map(newsItem).join('')}</div>
</section>
<section class="wrap two">
  <a class="panel" href="/support/"><h3>${biT('문의', 'Support')}</h3><p class="muted">${biT('자주 묻는 질문과 문의 방법', 'FAQ and how to reach us')}</p></a>
  <a class="panel" href="/community/"><h3>${biT('커뮤니티', 'Community')}</h3><p class="muted">${biT('디스코드에서 함께 이야기해요', 'Join us on Discord')}</p></a>
</section>`;
  return page({ title: '', desc: 'IG EduLab — 모바일 앱과 게임을 만드는 스튜디오. Mobile apps and games from Seoul.', body, verify: true, active: '' });
}

function gamePage(g, news) {
  const mine = news.filter(n => n.game === g.id);
  const longHtml = l => g.long[l].map(p => `<p>${esc(p)}</p>`).join('');
  const art = g.keyArt
    ? `<div class="key-art"><img src="${g.keyArt}" alt=""></div>`
    : '';
  const banner = typeof g.banner === 'string' ? `<img class="wide" src="${g.banner}" alt="">`
    : ['ko', 'en'].map(l => `<img class="wide" data-l="${l}" src="${g.banner[l]}" alt="">`).join('');
  const shots = g.shots && g.shots.ko && g.shots.ko.length
    ? `<section class="wrap"><h2 class="sec">${biT('스크린샷', 'Screenshots')}</h2>${['ko', 'en'].map(l => `<div class="shots" data-l="${l}">${g.shots[l].map(s => `<img src="${s}" alt="" loading="lazy">`).join('')}</div>`).join('')}</section>`
    : '';
  const storeBtn = g.store
    ? `<a class="btn" href="${g.store}">Google Play</a>`
    : `<span class="btn ghost">${g.status === 'dev' ? biT('개발 중 · 출시 일정은 소식에서 알려 드려요', 'In development · release news will be posted') : biT('곧 Google Play에서 만나요', 'Coming soon to Google Play')}</span>`;
  const body = `
<section class="wrap game-head${g.keyArt ? ' with-art' : ''}">
  ${art}
  <div class="game-info">
    <div class="title-row"><img class="icon big" src="${g.icon}" alt=""><div>${badge(g)}<h1>${bi(g.name)}</h1><p class="muted">${bi(g.genre)} · ${bi(g.platform)}</p></div></div>
    <p class="lead">${bi(g.short)}</p>
    <div data-l="ko" class="long">${longHtml('ko')}</div><div data-l="en" class="long">${longHtml('en')}</div>
    <div class="actions">${storeBtn}${g.privacy ? `<a class="link" href="${g.privacy}">${biT('개인정보처리방침', 'Privacy Policy')}</a>` : ''}</div>
  </div>
</section>
<section class="wrap">${banner}</section>
${shots}
<section class="wrap">
  <h2 class="sec">${biT('소식 · 업데이트', 'News & updates')}</h2>
  ${mine.length ? `<div class="news-list">${mine.map(newsItem).join('')}</div>` : `<p class="muted">${biT('아직 소식이 없어요.', 'No news yet.')}</p>`}
</section>`;
  return page({ title: g.name.en, desc: `${g.name.ko} — ${g.short.ko} ${g.short.en}`, body, og: typeof g.banner === 'string' && g.id === 'qed' ? '/img/qed/banner-og.jpg' : '/img/feature-en.png', active: 'games' });
}

function newsIndex(news) {
  const games = GAMES.filter(g => news.some(n => n.game === g.id));
  const chips = [
    `<button class="chip on" data-f="all">${biT('전체', 'All')}</button>`,
    `<button class="chip" data-f="type:notice">${bi(TYPE.notice)}</button>`,
    `<button class="chip" data-f="type:update">${bi(TYPE.update)}</button>`,
    ...games.map(g => `<button class="chip" data-f="game:${g.id}">${bi(g.name)}</button>`),
  ].join('');
  const body = `
<section class="wrap page-head"><h1>${biT('소식', 'News')}</h1><p class="muted">${biT('공지와 게임 업데이트 내용', 'Announcements and game updates')}</p></section>
<section class="wrap"><div class="chips">${chips}</div><div class="news-list" id="newsList">${news.map(newsItem).join('')}</div>
<p class="muted empty" hidden>${biT('해당하는 소식이 없어요.', 'Nothing here yet.')}</p></section>`;
  return page({ title: 'News', desc: 'IG EduLab 공지와 업데이트 · Announcements and updates', body, active: 'news' });
}

function newsPage(n) {
  const g = n.game ? gameById(n.game) : null;
  const body = `
<article class="wrap article">
  <a class="link back" href="/news/">${biT('← 소식 목록', '← All news')}</a>
  <div class="tags"><span class="tag ${n.type}">${bi(TYPE[n.type])}</span>${g ? `<a class="tag game" href="/${g.id}/">${bi(g.name)}</a>` : ''}<time>${dateFmt(n.date)}</time></div>
  <h1>${bi({ ko: esc(n.title.ko), en: esc(n.title.en) })}</h1>
  <div class="prose" data-l="ko">${md(n.body.ko)}</div>
  <div class="prose" data-l="en">${md(n.body.en)}</div>
</article>`;
  return page({ title: n.title.en, desc: `${n.title.ko} · ${n.title.en}`, body, active: 'news' });
}

function support() {
  const faq = [
    ['게임 진행 기록은 어디에 저장되나요?', 'Where is my game progress saved?',
      '진행 기록과 코인은 기기 안에만 저장됩니다. 앱을 삭제하거나 기기를 바꾸면 기록이 사라지니 주의해 주세요.',
      'Your progress and coins are saved only on your device. Uninstalling the app or switching devices will erase them.'],
    ['산 상품이 보이지 않아요.', 'I can’t see something I bought.',
      '게임의 상점에서 「구매 복원」을 눌러 주세요. 같은 Google 계정으로 산 광고 제거 등 상품을 다시 불러옵니다. 그래도 안 되면 아래 이메일로 주문 번호(GPA로 시작)를 보내 주세요.',
      'Tap “Restore purchases” in the game’s shop to reload items such as ad removal bought with the same Google account. If that doesn’t help, email us your order number (starting with GPA).'],
    ['광고 제거를 사면 모든 광고가 없어지나요?', 'Does “Remove ads” remove every ad?',
      '판 사이에 나오는 광고가 사라집니다. 보상을 받으려고 직접 고르는 광고(광고 보고 코인 받기 등)는 원할 때만 볼 수 있도록 남아 있습니다.',
      'It removes the ads shown between games. Optional ads you choose to watch for a reward (such as bonus coins) stay available if you want them.'],
    ['환불은 어떻게 하나요?', 'How do I get a refund?',
      'Google Play에서 산 상품의 환불은 Google Play의 환불 절차를 따릅니다. play.google.com 의 주문 내역에서 신청하거나, 도움이 필요하면 이메일로 알려 주세요.',
      'Purchases made on Google Play follow Google Play’s refund policy. You can request one from your order history on play.google.com, or email us if you need help.'],
  ];
  const body = `
<section class="wrap page-head"><h1>${biT('문의', 'Support')}</h1><p class="muted">${biT('궁금한 점이나 불편한 점을 알려 주세요.', 'Questions or problems? Let us know.')}</p></section>
<section class="wrap two">
  <div class="panel"><h3>${biT('이메일 문의', 'Email us')}</h3>
    <p><a class="btn" href="mailto:${EMAIL}">${EMAIL}</a></p>
    <p class="muted">${biT('보통 2~3일 안에 답장드려요.', 'We usually reply within 2–3 days.')}</p></div>
  <div class="panel"><h3>${biT('버그 제보할 때', 'Reporting a bug')}</h3>
    <ul data-l="ko"><li>게임 이름과 버전 (설정 화면에 있어요)</li><li>기기 모델 (예: 갤럭시 S24)</li><li>어떤 상황에서 생겼는지</li><li>가능하면 스크린샷</li></ul>
    <ul data-l="en"><li>Game name and version (in the settings screen)</li><li>Device model (e.g. Galaxy S24)</li><li>What you were doing when it happened</li><li>A screenshot if you can</li></ul></div>
</section>
<section class="wrap">
  <h2 class="sec">${biT('자주 묻는 질문', 'FAQ')}</h2>
  <div class="faq">${faq.map(([qk, qe, ak, ae]) => `<details><summary>${biT(qk, qe)}</summary>${biT(ak, ae, 'p')}</details>`).join('')}</div>
</section>`;
  return page({ title: 'Support', desc: 'IG EduLab 문의 · Support', body, active: 'support' });
}

function community() {
  const btn = DISCORD
    ? `<a class="btn discord" href="${DISCORD}" rel="noopener">${biT('디스코드 참여하기', 'Join our Discord')}</a>`
    : `<span class="btn ghost">${biT('디스코드 서버 준비 중이에요', 'Our Discord server is on the way')}</span>`;
  const body = `
<section class="wrap page-head"><h1>${biT('커뮤니티', 'Community')}</h1><p class="muted">${biT('게임 이야기, 공략, 의견을 함께 나눠요.', 'Share stories, tips and ideas with other players.')}</p></section>
<section class="wrap">
  <div class="panel community">
    <h3>Discord</h3>
    <ul data-l="ko"><li>새 소식과 업데이트 알림</li><li>게임별 이야기 채널</li><li>의견·버그 제보 채널</li><li>한국어 · English 채널</li></ul>
    <ul data-l="en"><li>News and update alerts</li><li>A channel for each game</li><li>Feedback and bug report channels</li><li>Korean and English channels</li></ul>
    <p>${btn}</p>
    <p class="muted small">${biT('서로 존중하는 대화를 부탁드려요. 개인정보(전화번호, 주소 등)는 올리지 말아 주세요.', 'Please be kind to each other, and never post personal information such as phone numbers or addresses.')}</p>
  </div>
</section>`;
  return page({ title: 'Community', desc: 'IG EduLab 커뮤니티 · Community', body, active: 'community' });
}

function notFound() {
  const body = `<section class="wrap page-head center"><h1>404</h1><p class="muted">${biT('페이지를 찾을 수 없어요.', 'Page not found.')}</p><p><a class="btn" href="/">${biT('처음으로', 'Go home')}</a></p></section>`;
  return page({ title: '404', desc: 'Page not found', body });
}

/* ---------- 쓰기 ---------- */
function write(rel, html) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
  console.log('  ' + rel);
}
const news = readNews();
// 지운 글의 페이지 정리
const newsDir = path.join(ROOT, 'news');
if (fs.existsSync(newsDir)) for (const d of fs.readdirSync(newsDir)) {
  if (fs.statSync(path.join(newsDir, d)).isDirectory() && !news.some(n => n.slug === d)) fs.rmSync(path.join(newsDir, d), { recursive: true });
}
console.log('빌드:');
write('index.html', home(news));
for (const g of GAMES) write(`${g.id}/index.html`, gamePage(g, news));
write('news/index.html', newsIndex(news));
for (const n of news) write(`news/${n.slug}/index.html`, newsPage(n));
write('support/index.html', support());
write('community/index.html', community());
write('404.html', notFound());
console.log(`게임 ${GAMES.length}개, 소식 ${news.length}개`);
