// A solo taste of Card Match: its three cover cards and a scripted partner.
// Everything stays in this page. Nothing typed here is sent or stored.
import { cards } from './cards.js?v=20270102-live';

const full = 'https://card-match.habitat-five.workers.dev/';
const zh = () => document.documentElement.lang.startsWith('zh');
const t = (chinese, english) => zh() ? chinese : english;
const w = pair => t(...pair);
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// What the scripted partner picks and says on each card: close to your answer, far from it, and after you write.
const partner = [
  { vote: 2,
    near: ['我也偏向繼續坐，到站再走回來逛也行。', 'I would probably stay on too. I can always walk back from my stop.'],
    far: ['我會先查下一班車幾點，哈哈。你都直接跳下車嗎？', 'I would check the next bus first, haha. Do you just jump off?'],
    reply: ['懂。那如果下一班車要等一小時呢？', 'Got it. What if the next bus is an hour away?'] },
  { vote: 4,
    near: ['對啊，看完再交換最喜歡的一件就好。', 'Same here. We can swap favourites at the exit.'],
    far: ['我覺得算耶，看完再交換最喜歡的一件。你會想一路一起看嗎？', 'I think it counts. We can swap favourites after. Would you rather walk it together?'],
    reply: ['有道理。那看到一件很喜歡的作品，你會回頭找對方嗎？', 'Fair enough. If you found something you loved, would you go back and get them?'] },
  { vote: 2,
    near: ['我也是，嘴上說沒事，心裡記很久。', 'Me too. I say it is fine and remember it for weeks.'],
    far: ['我應該會忍住，然後心裡記很久。你真的會直接說？', 'I would hold it in and remember it for weeks. You would really say it?'],
    reply: ['好，下次點兩份。哪樣東西你寧願多買一份，也不想分著吃？', 'OK, two orders next time. What would you rather buy two of than share?'] }
];

const real = () => `<a class="real" href="${full}" target="_blank" rel="noopener">${t('和真人玩完整版 ↗', 'Play the full version with real people ↗')}</a>`;

const art = (card, square) => `<svg class="art" aria-hidden="true" viewBox="${square ? '144 0 192 192' : card.tall ? '0 -36 480 248' : '0 0 480 192'}" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round" stroke-linecap="round">${card.art}</svg>`;

export async function attachCardDemo(before) {
  const response = await fetch(new URL('./demo.css?v=20270102-live', import.meta.url));
  if (!response.ok) throw Error('Could not load demo styles');
  const host = document.createElement('div');
  host.id = 'play';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  const back = new URL('./back.svg', import.meta.url).href;
  style.textContent = (await response.text()).replace('BACK', back);
  const box = document.createElement('section');
  box.className = 'demo';
  shadow.append(style, box);

  const fresh = () => ({ at: -1, votes: [], wrote: [], deal: false });
  let s = fresh();
  let timer;

  const face = (card, foot) => `<div class="card" style="--accent:${card.colour}"><div class="paper"><div class="tag">${w(card.tag)}</div>${art(card)}<div class="axis">${w(card.axis)}</div><div class="q"><h3>${zh() ? card.q[0].replace(/。(?=.)/, '。<br>') : card.q[1]}</h3><p lang="${zh() ? 'en' : 'zh-Hant'}">${zh() ? card.q[1] : card.q[0]}</p></div>${foot}</div></div>`;

  function playing() {
    const card = cards[s.at], mine = s.votes[s.at], them = partner[s.at];
    const foot = mine
      ? `<div class="votes"><div>${t('你', 'You')}<i>${mine}</i></div><div>Leo<i>${them.vote}</i></div></div>`
      : `<div class="ends"><span>${w(card.left)}</span><span>${w(card.right)}</span></div><div class="scale" role="group" tabindex="-1" aria-label="${t('1 是', '1 is ')}${w(card.left)}${t('，5 是', ', 5 is ')}${w(card.right)}">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-vote="${v}">${v}</button>`).join('')}</div>`;
    const wrote = s.wrote[s.at] || [];
    const lines = mine ? [`<p class="line">${w(Math.abs(mine - them.vote) < 2 ? them.near : them.far)}</p>`,
      ...wrote.map((m, k) => `<p class="line me">${esc(m.text)}</p>${k === 0 && m.answered ? `<p class="line">${w(them.reply)}</p>` : ''}`)].join('') : '';
    const side = mine
      ? `<div class="side"><div class="talk"><div class="who"><div><b>Leo</b><small>${t('示範夥伴，自動回覆', 'Demo partner, automated replies')}</small></div><button type="button" class="next" data-next>${s.at < 2 ? t('下一張', 'Next card') : t('看結果', 'See results')}</button></div><div class="lines" aria-live="polite">${lines}</div><form><input maxlength="120" autocomplete="off" aria-label="${t('說說你的想法', 'Say what you think')}" placeholder="${t('說說你的想法…', 'Say what you think…')}"><button>${t('送出', 'Send')}</button></form></div><p class="note">${t('你打的字只留在這一頁，不會傳出去。', 'What you type stays on this page and is not sent anywhere.')}</p></div>`
      : `<div class="side intro"><h2>${t('你會怎麼選？', 'What would you do?')}</h2><p class="lead">${t('點卡片下方的數字，越靠近哪一邊，就選越接近的數字。選好之後才會看到 Leo 的答案。', 'Tap a number on the card. The closer it is to one side, the more you agree with that side. Leo’s answer shows after you choose.')}</p></div>`;
    return `<div class="play"><div class="slot"><div class="${s.deal ? 'deal' : ''}">${face(card, foot)}</div></div>${side}</div>`;
  }

  function ending() {
    const close = s.votes.filter((v, k) => Math.abs(v - partner[k].vote) < 2).length;
    return `<div class="end"><h2>${close === 3 ? t('三張的想法都很接近', 'You were close on all three') : close ? t(`三張裡有 ${close} 張想法接近`, `You were close on ${close} of 3 cards`) : t('三張都不一樣，正好可以聊', 'Different on all three, so plenty to talk about')}</h2><div class="minis">${cards.map((c, k) => `<div class="mini" style="--accent:${c.colour}"><div>${art(c, true)}<b>${w(c.tag)}</b><span>${t('你', 'You')} ${s.votes[k]}</span><span>Leo ${partner[k].vote}</span></div></div>`).join('')}</div><p>${t('完整版有 300 張卡，和真人一次聊五張，也可以每天答題收集圖鑑。兩個人都願意，才會加好友繼續聊。', 'The full version has 300 cards. You talk through five with a real person, or answer daily to fill your card book. You become friends only if both of you say yes.')}</p><button type="button" class="main start" data-start>${t('再玩一次', 'Play again')}</button>${real()}</div>`;
  }

  function render() {
    const draft = box.querySelector('input')?.value || '';
    box.dataset.theme = document.documentElement.dataset.theme || 'light';
    box.lang = zh() ? 'zh-Hant' : 'en';
    box.setAttribute('aria-label', t('卡牌配對試玩', 'Card Match demo'));
    box.innerHTML = `<div class="top"><b>${t('試玩', 'Try it')}</b><span>${s.at < 0 ? t('3 張卡，約一分鐘', '3 cards, about a minute') : s.at < 3 ? `${s.at + 1} / 3` : ''}</span></div>` + (
      s.at < 0 ? `<div class="play"><div class="slot"><button type="button" class="back" data-start aria-label="${t('抽第一張', 'Draw the first card')}"><img src="${back}" alt=""></button></div><div class="side intro"><h2>${t('抽一張卡，看看你們想得一不一樣', 'Draw a card and see if you think alike')}</h2><p class="lead">${t('這裡用自動回覆的示範夥伴 Leo，陪你玩三張。不用登入。', 'Leo, a demo partner with automated replies, plays three cards with you. No sign-in needed.')}</p><button type="button" class="main start" data-start>${t('抽第一張', 'Draw the first card')}</button>${real()}</div></div>`
        : s.at < 3 ? playing() : ending());
    const input = box.querySelector('input');
    if (input) input.value = draft;
    const lines = box.querySelector('.lines');
    if (lines) lines.scrollTop = lines.scrollHeight;
    s.deal = false;
  }
  // On a phone the next thing to look at may be off screen.
  const show = query => {
    const r = box.querySelector(query)?.getBoundingClientRect();
    if (r && (r.top < 80 || r.bottom > innerHeight)) scrollBy({ top: r.height > innerHeight - 110 ? r.top - 90 : r.top < 80 ? r.top - 90 : r.bottom - innerHeight + 20, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const draw = at => { clearTimeout(timer); s.at = at; s.deal = true; const i = box.querySelector('input'); if (i) i.value = ''; render(); show(at < 3 ? '.slot' : '.end'); };

  box.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    if ('start' in b.dataset) { s = fresh(); draw(0); box.querySelector('.scale').focus({ preventScroll: true }); }
    else if (b.dataset.vote && !s.votes[s.at]) { s.votes[s.at] = Number(b.dataset.vote); render(); show('.talk'); box.querySelector('[data-next]').focus({ preventScroll: true }); }
    else if ('next' in b.dataset) { draw(s.at + 1); box.querySelector('.scale,[data-start]').focus({ preventScroll: true }); }
  });
  box.addEventListener('submit', event => {
    event.preventDefault();
    const input = box.querySelector('input'), text = input.value.trim(), at = s.at, run = s;
    if (!text) return;
    (s.wrote[at] ||= []).push({ text });
    input.value = '';
    render();
    box.querySelector('input').focus({ preventScroll: true });
    if (s.wrote[at].length === 1) timer = setTimeout(() => {
      if (run !== s || s.at !== at) return;
      const focused = shadow.activeElement?.tagName === 'INPUT';
      s.wrote[at][0].answered = true;
      render();
      if (focused) box.querySelector('input').focus({ preventScroll: true });
    }, 900);
  });

  render();
  before.before(host);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
  if (location.hash === '#play') host.scrollIntoView();
}
