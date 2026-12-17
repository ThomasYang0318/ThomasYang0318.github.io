'use strict';
// LearnFlow web demo: an animated walkthrough and a playable gesture player.
// The host page owns the language and theme; everything here follows <html lang>.

const zh = () => document.documentElement.lang.startsWith('zh');
const t = (en, tw) => (zh() ? tw : en);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const fmt = s => { s = Math.max(0, Math.round(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

/* ====================================================================== */
/* Animation                                                               */
/* ====================================================================== */

const SCENE = `
<svg viewBox="0 0 800 420" role="img" aria-labelledby="lf-scene-title">
  <title id="lf-scene-title"></title>
  <rect width="800" height="420" fill="var(--stage)"/>
  <rect x="0" y="398" width="800" height="22" fill="var(--rule)" opacity=".7"/>
  <!-- desk -->
  <rect x="300" y="262" width="10" height="136" fill="#7a5233"/>
  <rect x="760" y="262" width="10" height="136" fill="#7a5233"/>
  <rect x="226" y="254" width="566" height="10" rx="4" fill="#8b5e3c"/>
  <g transform="translate(172.2 -3.5) scale(.78)">
  <!-- monitor -->
  <rect x="505" y="300" width="30" height="32" fill="#4b5563"/>
  <rect x="465" y="326" width="110" height="8" rx="4" fill="#4b5563"/>
  <rect x="292" y="48" width="476" height="258" rx="16" fill="#1f2937"/>
  <circle id="sc-camdot" cx="530" cy="57" r="4" fill="#6b7280"/>
  <!-- video pane -->
  <rect x="306" y="66" width="222" height="226" rx="8" fill="#12141a"/>
  <rect x="306" y="66" width="222" height="150" rx="8" fill="#2a160c"/>
  <text x="320" y="92" fill="#fdba74" font-family="Arial,sans-serif" font-size="9" font-weight="700" letter-spacing="1.5">LESSON 2</text>
  <rect x="320" y="102" width="150" height="11" rx="5" fill="#f8fafc"/>
  <rect x="320" y="120" width="120" height="7" rx="3.5" fill="#94a3b8"/>
  <rect x="320" y="133" width="135" height="7" rx="3.5" fill="#94a3b8"/>
  <rect x="320" y="152" width="70" height="14" rx="4" fill="#ffffff22"/>
  <g id="sc-icon" class="sc-fade" opacity="0">
    <circle cx="417" cy="150" r="22" fill="#000a"/>
    <path id="sc-icon-shape" d="M409 140h5v20h-5zM420 140h5v20h-5z" fill="#fff"/>
  </g>
  <g id="sc-toast" class="sc-fade" opacity="0">
    <rect x="337" y="74" width="160" height="20" rx="10" fill="#000c"/>
    <text id="sc-toast-text" x="417" y="88" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="10"></text>
  </g>
  <rect x="316" y="206" width="202" height="4" rx="2" fill="#ffffff30"/>
  <rect id="sc-progress" x="316" y="206" width="202" height="4" rx="2" fill="#ef4444" style="transform-box:fill-box;transform-origin:0 50%"/>
  <text id="sc-time" x="518" y="200" text-anchor="end" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="9">01:00</text>
  <g id="sc-vol" class="sc-fade" opacity="0">
    <rect x="330" y="226" width="174" height="34" rx="12" fill="#ffffffe6"/>
    <text x="342" y="248" font-size="13">🔊</text>
    <rect x="364" y="238" width="128" height="10" rx="5" fill="#0002"/>
    <rect id="sc-vol-fill" x="364" y="238" width="128" height="10" rx="5" fill="#111" style="transform-box:fill-box;transform-origin:0 50%;transition:transform .9s ease"/>
  </g>
  <g id="sc-tl" class="sc-fade" opacity="0">
    <rect x="330" y="226" width="174" height="34" rx="12" fill="#ffffffe6"/>
    <text x="341" y="248" font-size="13">⏱</text>
    <rect x="364" y="238" width="128" height="10" rx="5" fill="#0002"/>
    <rect id="sc-tl-fill" x="364" y="238" width="128" height="10" rx="5" fill="#ea580c" style="transform-box:fill-box;transform-origin:0 50%;transition:transform .9s ease"/>
  </g>
  <g id="sc-note" class="sc-fade" opacity="0">
    <rect x="334" y="226" width="166" height="34" rx="12" fill="#fef3c7"/>
    <text id="sc-note-text" x="417" y="247" text-anchor="middle" fill="#111" font-family="Arial,sans-serif" font-size="10" font-weight="700"></text>
  </g>
  <g id="sc-on" class="sc-fade" opacity="0">
    <rect x="314" y="270" width="96" height="16" rx="8" fill="#000a"/>
    <circle cx="325" cy="278" r="3" fill="#ef4444"/>
    <text id="sc-on-text" x="333" y="282" fill="#fff" font-family="Arial,sans-serif" font-size="8.5"></text>
  </g>
  <!-- editor pane -->
  <rect x="536" y="66" width="218" height="226" rx="8" fill="#0f172a"/>
  <g>
    <rect x="550" y="84" width="70" height="7" rx="3.5" fill="#38bdf8"/>
    <rect x="562" y="100" width="110" height="7" rx="3.5" fill="#a5b4fc"/>
    <rect x="562" y="116" width="84" height="7" rx="3.5" fill="#86efac"/>
    <rect x="550" y="132" width="56" height="7" rx="3.5" fill="#38bdf8"/>
    <rect x="562" y="148" width="128" height="7" rx="3.5" fill="#a5b4fc"/>
    <rect id="sc-typing" x="562" y="164" width="90" height="7" rx="3.5" fill="#86efac" style="transform-box:fill-box;transform-origin:0 50%"/>
    <rect id="sc-cursor" class="sc-blink" x="656" y="161" width="2.5" height="13" fill="#fdba74"/>
  </g>
  <g id="sc-focus" class="sc-fade" opacity="0">
    <rect x="574" y="262" width="142" height="20" rx="10" fill="#15803d"/>
    <text id="sc-focus-text" x="645" y="276" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="9.5" font-weight="700"></text>
  </g>
  </g>
  <!-- keyboard -->
  <rect x="238" y="248" width="98" height="6" rx="2" fill="#cbd5e1"/>
  <!-- vision beam from webcam to hand -->
  <line id="sc-beam" class="sc-fade" x1="586" y1="41" x2="222" y2="132" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="5 5" opacity="0"/>
  <defs>
    <linearGradient id="sc-hoodie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#ea580c"/></linearGradient>
    <linearGradient id="sc-pants" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a63"/><stop offset="1" stop-color="#27324a"/></linearGradient>
    <radialGradient id="sc-skin" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffe4cc"/><stop offset="1" stop-color="#f4c49a"/></radialGradient>
    <linearGradient id="sc-chair" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#6b7280"/></linearGradient>
  </defs>
  <!-- desk props -->
  <rect x="344" y="232" width="16" height="22" rx="4" fill="#f8fafc" stroke="#cbd5e1"/>
  <path d="M360 238q8 0 8 6t-8 6" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
  <path d="M347 226q3-6 0-10M354 226q3-6 0-10" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6"/>
  <!-- floor shadow and chair -->
  <ellipse cx="170" cy="397" rx="92" ry="5" fill="#000" opacity=".12"/>
  <path d="M92 222q-4-14 10-16h6q12 2 10 16l-6 88h-14z" fill="url(#sc-chair)"/>
  <rect x="96" y="308" width="112" height="14" rx="7" fill="#4b5563"/>
  <rect x="98" y="306" width="108" height="6" rx="3" fill="#6b7280"/>
  <rect x="148" y="322" width="9" height="56" rx="3" fill="#374151"/>
  <path d="M152 378l-42 8M152 378l42 8M152 378v10" stroke="#374151" stroke-width="6" stroke-linecap="round"/>
  <circle cx="110" cy="391" r="5" fill="#1f2937"/><circle cx="194" cy="391" r="5" fill="#1f2937"/><circle cx="152" cy="392" r="5" fill="#1f2937"/>
  <!-- far arm (behind the body) -->
  <g class="sc-hand-l">
    <path d="M170 216 L205 255 L258 247" stroke="#c2410c" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="252" y="242" width="7" height="10" rx="3" fill="#fed7aa"/>
    <ellipse cx="265" cy="246" rx="7" ry="5" fill="#f2c9a0"/>
  </g>
  <!-- legs and shoes -->
  <path d="M140 296q0-10 12-10h70q16 0 18 16v6q0 10-12 10h-76q-12 0-12-12z" fill="url(#sc-pants)"/>
  <path d="M226 306h18l-2 80h-15z" fill="url(#sc-pants)"/>
  <path d="M224 384h22q16 2 20 10v3h-44z" fill="#f8fafc"/>
  <path d="M222 395h44v4h-44z" fill="#94a3b8"/>
  <path d="M232 388h8" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
  <!-- hoodie -->
  <path d="M136 300q-6-50 6-82q8-20 26-20t24 14q10 30 6 88z" fill="url(#sc-hoodie)"/>
  <path d="M150 206q10-12 26-6" stroke="#c2410c" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M168 214v24M175 214v20" stroke="#fff7ed" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="168" cy="239" r="1.8" fill="#fff7ed"/><circle cx="175" cy="235" r="1.8" fill="#fff7ed"/>
  <path d="M150 272q18 6 44 0" stroke="#c2410c" stroke-width="2" fill="none" opacity=".7"/>
  <path d="M138 298h60" stroke="#c2410c" stroke-width="5" stroke-linecap="round"/>
  <!-- neck and head -->
  <rect x="164" y="190" width="11" height="16" rx="5" fill="#f2c9a0"/>
  <circle cx="172" cy="176" r="22" fill="url(#sc-skin)"/>
  <ellipse cx="160" cy="179" rx="4.5" ry="6" fill="#f2c9a0"/>
  <path d="M159 177q2-2 3 1" stroke="#d9a47a" stroke-width="1.2" fill="none"/>
  <path d="M193 178q4 3 0 6" fill="#f4c49a" stroke="#e0a97e" stroke-width="1"/>
  <path d="M150 178c-4-16 4-28 19-30 12-2 24 4 27 14 1 5-1 8-4 9-2-7-8-10-14-9-4 6-12 8-20 6-2 3-4 6-4 10z" fill="#1f2937"/>
  <path d="M168 150q8-6 16-2" stroke="#374151" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M181 169q4-2 8 0" stroke="#1f2937" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="186" cy="176" rx="2.2" ry="2.6" fill="#1f2937"/>
  <circle cx="186.8" cy="175.2" r=".8" fill="#fff"/>
  <ellipse cx="183" cy="184" rx="3.5" ry="2" fill="#fb7185" opacity=".35"/>
  <path id="sc-mouth" d="M183 191q4 3 8 0" stroke="#be4b2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <!-- near arm: typing, or raised to make a gesture -->
  <g id="sc-arm-type" class="sc-hand-r sc-fade">
    <path d="M163 222 L195 262 L246 252" stroke="#f97316" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="240" y="246" width="7" height="12" rx="3" fill="#fed7aa"/>
    <ellipse cx="253" cy="251" rx="7.5" ry="5.5" fill="url(#sc-skin)"/>
  </g>
  <g id="sc-arm-up" class="sc-t" opacity="0">
    <path d="M163 222 L200 200 L216 166" stroke="#f97316" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="211" y="160" width="12" height="7" rx="3" fill="#fed7aa" transform="rotate(-24 217 163)"/>
    <text id="sc-hand" x="222" y="152" text-anchor="middle" font-size="30">✋</text>
  </g>
  <g id="sc-bubble" class="sc-bubble sc-fade" opacity="0">
    <circle cx="112" cy="122" r="22" fill="var(--surface)" stroke="var(--rule)"/>
    <circle cx="136" cy="148" r="4.5" fill="var(--surface)" stroke="var(--rule)"/>
    <text id="sc-mood" x="112" y="130" text-anchor="middle" font-size="21">🙂</text>
  </g>
</svg>`;

const STEPS = [
  { emoji: '⌨️', title: ['Following a coding tutorial', '一邊看教學、一邊寫程式'], text: ['Video on the left, code on the right. Both hands are on the keyboard.', '左邊播 YouTube 教學，右邊寫程式，雙手都在鍵盤上。'], dur: 3200,
    run: s => { s.arm(false); s.play(true); s.typing(true); s.show('sc-focus', false); s.show('sc-bubble', false); s.mood('🙂'); } },
  { emoji: '✋', title: ['Hold up a palm to pause', '舉起手掌，影片暫停'], text: ['No mouse, no window switch. The cursor stays in the editor.', '不用摸滑鼠、不用切視窗，游標還留在編輯器裡。'], dur: 2800,
    run: s => { s.arm(true, '✋'); s.play(false); s.typing(false); s.flash('pause'); s.toast(t('Paused', '已暫停')); s.show('sc-focus', true); s.show('sc-bubble', true); s.mood('😌'); } },
  { emoji: '☝️', title: ['Point up to open the volume bar', '食指朝上，叫出音量列'], text: ['Each slider opens with its own hand pose.', '每個調整列都有自己的手勢。'], dur: 1800,
    run: s => { s.arm(true, '☝️'); s.show('sc-vol', true); s.vol(0.4); s.mood('🤔'); } },
  { emoji: '🤏', title: ['Pinch and drag', '捏住再拖移'], text: ['The bar follows the hand while the fingers stay pinched.', '手指捏住時，音量跟著手移動。'], dur: 2400,
    run: s => { s.arm(true, '🤏', 28); s.vol(0.85); } },
  { emoji: '🖐️', title: ['Release to finish', '放開才結束'], text: ['Nothing closes halfway through an adjustment.', '調到一半不會被收起，放開才算完成。'], dur: 1600,
    run: s => { s.arm(true, '🖐️'); s.show('sc-vol', false); s.toast(t('Volume 85%', '音量 85%')); s.mood('🙂'); } },
  { emoji: '✊', title: ['Make a fist for the timeline', '握拳，叫出時間軸'], text: ['Missed a sentence? Go back without hunting for the progress bar.', '剛剛那句沒聽清楚？不用去找進度條。'], dur: 1800,
    run: s => { s.arm(true, '✊'); s.show('sc-tl', true); s.mood('🤔'); } },
  { emoji: '🤏', title: ['Pinch and drag back', '捏住往回拖'], text: ['The video scrubs back with the hand.', '影片跟著手往回倒。'], dur: 2400,
    run: s => { s.arm(true, '🤏', -12); s.seek(-20); } },
  { emoji: '🖐️', title: ['Release where you want to land', '放開，停在想看的位置'], text: ['Precise, because nothing jumps until you let go.', '放開前都能微調，不會拖過頭。'], dur: 1600,
    run: s => { s.arm(true, '🖐️'); s.show('sc-tl', false); s.toast(t('Back 20 s', '倒回 20 秒')); s.mood('🙂'); } },
  { emoji: '👍', title: ['Thumbs up to save a note', '比讚，存下筆記'], text: ['A bookmark is saved at this exact moment of the video.', '在影片的這個時間點留下書籤。'], dur: 2200,
    run: s => { s.arm(true, '👍'); s.show('sc-note', true); s.mood('📝'); } },
  { emoji: '✋', title: ['Palm again to keep going', '再舉一次手掌，繼續播放'], text: ['Back to coding. The keyboard never lost focus.', '回到程式碼，鍵盤焦點從頭到尾都沒離開。'], dur: 2400,
    run: s => { s.arm(true, '✋'); s.show('sc-note', false); s.play(true); s.flash('play'); s.toast(t('Playing', '繼續播放')); s.mood('😄'); } }
];

function mountAnimation(root) {
  root.innerHTML = `
    <div class="lf-anim">
      ${SCENE}
      <div class="lf-caption" aria-live="polite">
        <div class="lf-caption-emoji" aria-hidden="true"></div>
        <div class="lf-caption-text"><b></b><span></span></div>
        <div class="lf-dots" role="group"></div>
        <button class="lf-pill lf-anim-ctrl" type="button"></button>
      </div>
    </div>`;
  const svg = root.querySelector('svg');
  const $ = id => svg.querySelector('#' + id);
  const anim = { time: 64, dur: 180, playing: false, vol: 0.4, step: 0, running: !reduceMotion(), timer: 0, raf: 0, visible: true };

  const stage = {
    arm(up, emoji = '✋', dx = 0) {
      $('sc-arm-up').setAttribute('opacity', up ? 1 : 0);
      $('sc-arm-up').style.transform = `translateX(${dx}px)`;
      $('sc-arm-type').setAttribute('opacity', up ? 0 : 1);
      $('sc-hand').textContent = emoji;
      $('sc-beam').setAttribute('x2', 222 + dx);
      $('sc-beam').setAttribute('opacity', up ? 0.85 : 0);
      $('sc-camdot').setAttribute('fill', up ? '#ef4444' : '#6b7280');
      stage.show('sc-on', up);
    },
    play(on) { anim.playing = on; },
    typing(on) { svg.classList.toggle('sc-type', on); },
    show(id, on) { $(id).setAttribute('opacity', on ? 1 : 0); },
    mood(e) { $('sc-mood').textContent = e; },
    vol(v) { anim.vol = v; $('sc-vol-fill').style.transform = `scaleX(${v})`; },
    seek(d) { anim.time = clamp(anim.time + d, 0, anim.dur); stage.tl(); },
    tl() { $('sc-tl-fill').style.transform = `scaleX(${anim.time / anim.dur})`; },
    flash(kind) {
      $('sc-icon-shape').setAttribute('d', kind === 'pause' ? 'M409 140h5v20h-5zM420 140h5v20h-5z' : 'M410 139v22l18-11z');
      const g = $('sc-icon'); g.setAttribute('opacity', 1);
      clearTimeout(g._t); g._t = setTimeout(() => g.setAttribute('opacity', 0), 900);
    },
    toast(text) {
      $('sc-toast-text').textContent = text;
      const g = $('sc-toast'); g.setAttribute('opacity', 1);
      clearTimeout(g._t); g._t = setTimeout(() => g.setAttribute('opacity', 0), 1500);
    }
  };

  function labels() {
    $('lf-scene-title').textContent = t('Animation: a student controls a YouTube tutorial with hand gestures while coding', '動畫：學生一邊寫程式，一邊用手勢控制 YouTube 教學影片');
    $('sc-on-text').textContent = t('Gesture control on', '手勢控制中');
    $('sc-focus-text').textContent = t('Editor keeps focus', '游標留在編輯器');
    $('sc-note-text').textContent = '📝 ' + t('Note saved', '已存筆記') + ' · ' + fmt(anim.time);
    root.querySelector('.lf-dots').setAttribute('aria-label', t('Animation steps', '動畫步驟'));
  }

  function caption() {
    const s = STEPS[anim.step];
    root.querySelector('.lf-caption-emoji').textContent = s.emoji;
    root.querySelector('.lf-caption-text b').textContent = `${anim.step + 1}. ${t(...s.title)}`;
    root.querySelector('.lf-caption-text span').textContent = t(...s.text);
    root.querySelectorAll('.lf-dots button').forEach((b, i) => b.setAttribute('aria-current', i === anim.step));
    const ctrl = root.querySelector('.lf-anim-ctrl');
    ctrl.textContent = anim.running ? '❚❚ ' + t('Pause', '暫停') : '▶ ' + t('Play', '播放');
    ctrl.setAttribute('aria-pressed', !anim.running);
  }

  function goTo(i, fromLoop = false) {
    anim.step = (i + STEPS.length) % STEPS.length;
    if (anim.step === 0 && fromLoop) { anim.time = 64; stage.vol(0.4); }
    STEPS[anim.step].run(stage);
    if (anim.step === 8) $('sc-note-text').textContent = '📝 ' + t('Note saved', '已存筆記') + ' · ' + fmt(anim.time);
    caption();
    schedule();
  }

  function jump(i) {
    // Rebuild the state of step i without transitions, so the scene is consistent.
    svg.querySelectorAll('.sc-t,.sc-fade').forEach(el => { el.style.transition = 'none'; });
    anim.time = 64; stage.vol(0.4);
    for (let k = 0; k < i; k++) STEPS[k].run(stage);
    svg.getBoundingClientRect();
    svg.querySelectorAll('.sc-t,.sc-fade').forEach(el => { el.style.transition = ''; });
    goTo(i);
  }

  function schedule() {
    clearTimeout(anim.timer);
    if (anim.running && anim.visible) anim.timer = setTimeout(() => goTo(anim.step + 1, true), STEPS[anim.step].dur);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (anim.playing && anim.running) anim.time = (anim.time + dt) % anim.dur;
    $('sc-progress').style.transform = `scaleX(${anim.time / anim.dur})`;
    $('sc-time').textContent = fmt(anim.time);
    $('sc-typing').style.transform = svg.classList.contains('sc-type') ? `scaleX(${0.35 + 0.65 * ((now / 2600) % 1)})` : '';
    anim.raf = requestAnimationFrame(frame);
  }

  const dots = root.querySelector('.lf-dots');
  STEPS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', () => jump(i));
    dots.append(b);
  });
  function dotLabels() { dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-label', `${i + 1}. ${t(...STEPS[i].title)}`)); }
  root.querySelector('.lf-anim-ctrl').addEventListener('click', () => { anim.running = !anim.running; caption(); schedule(); });

  new IntersectionObserver(([entry]) => { anim.visible = entry.isIntersecting; schedule(); }, { threshold: 0.2 }).observe(root);

  labels(); dotLabels();
  stage.tl();
  goTo(0);
  anim.raf = requestAnimationFrame(frame);
  return () => { labels(); dotLabels(); caption(); };
}

/* ====================================================================== */
/* Playground                                                              */
/* ====================================================================== */

const LESSONS = [
  { title: ['Hand coordinates in MediaPipe', 'MediaPipe 的手部座標'], chapters: [
    { at: 0, h: ['What we will build', '這堂課要做什麼'], p: ['Track a fingertip with the webcam and draw where it points.', '用鏡頭追蹤指尖，並在它指的位置畫圖。'], code: '' },
    { at: 20, h: ['Normalized coordinates', '正規化座標'], p: ['MediaPipe returns x and y between 0 and 1, relative to the image size.', 'MediaPipe 回傳的 x、y 介於 0 到 1，是相對於畫面大小的比例。'], code: 'x = 0.62, y = 0.38' },
    { at: 55, h: ['Converting to pixels', '換算成像素'], p: ['Multiply each value by the frame width or height.', '把數值乘上畫面的寬或高，就得到像素位置。'], code: 'px = x * width' },
    { at: 90, h: ['Practice', '實作練習'], p: ['Draw a circle at the index fingertip on every frame.', '在每一幀的食指指尖位置畫一個圓。'], code: 'ctx.arc(px, py, 8, 0, 2 * Math.PI)' }
  ] },
  { title: ['Drawing on a canvas', '在 Canvas 上繪圖'] },
  { title: ['Smoothing noisy landmarks', '讓跳動的關鍵點變平滑'] },
  { title: ['Detecting a pinch', '偵測捏合手勢'] },
  { title: ['Building a Chrome extension', '做一個 Chrome 擴充功能'] },
  { title: ['Shipping your first demo', '發佈你的第一個作品'] }
];
const GENERIC = [
  { at: 0, h: ['Introduction', '開場'], p: ['A quick look at what this lesson covers.', '快速看看這堂課要講什麼。'], code: '' },
  { at: 30, h: ['Key idea', '核心概念'], p: ['The concept you will use in the exercise.', '等一下練習會用到的概念。'], code: '' },
  { at: 75, h: ['Walkthrough', '示範'], p: ['Step-by-step code with explanations.', '一步一步帶著寫程式。'], code: '' },
  { at: 100, h: ['Try it', '動手試試'], p: ['Pause here and build it yourself.', '在這裡暫停，自己做做看。'], code: '' }
];

const GESTURES = [
  { id: 'palm', emoji: '✋', name: ['Play / pause', '播放／暫停'], how: ['Hold up an open palm', '舉起手掌停住'] },
  { id: 'volume', emoji: '☝️', name: ['Volume', '音量'], how: ['Point up, then pinch & drag', '食指朝上，再捏住拖移'] },
  { id: 'timeline', emoji: '✊', name: ['Timeline', '時間軸'], how: ['Fist, then pinch & drag', '握拳，再捏住拖移'] },
  { id: 'speed', emoji: '✌️', name: ['Speed', '倍速'], how: ['Victory, then pinch & drag', '比 YA，再捏住拖移'] },
  { id: 'bright', emoji: '🤟', name: ['Brightness', '亮度'], how: ['Rock sign, then pinch & drag', '搖滾手勢，再捏住拖移'] },
  { id: 'thumbUp', emoji: '👍', name: ['Write a note', '寫筆記'], how: ['Thumbs up', '比讚'] },
  { id: 'thumbDown', emoji: '👎', name: ['Pick next video', '換影片'], how: ['Thumbs down, then show 1–5 fingers', '倒讚，再比 1～5 根手指'] },
  { id: 'swipeL', emoji: '👈', name: ['Back 10 s', '倒回 10 秒'], how: ['Swipe left', '向左揮手'] },
  { id: 'swipeR', emoji: '👉', name: ['Forward 10 s', '快轉 10 秒'], how: ['Swipe right', '向右揮手'] }
];
const CAMERA_MAP = { Open_Palm: 'palm', Pointing_Up: 'volume', Closed_Fist: 'timeline', Victory: 'speed', ILoveYou: 'bright', Thumb_Up: 'thumbUp', Thumb_Down: 'thumbDown' };
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function mountPlayground(root) {
  const st = {
    lesson: 0, time: 78, dur: 120, playing: false, speed: 1, vol: 0.6, bright: 1,
    notes: [], slider: null, list: false, form: false, prompt: null, review: null,
    rewinds: [], hint: null, cam: null, camStatus: ''
  };

  root.innerHTML = `
    <div class="lf-play">
      <div>
        <div class="lf-player">
          <div class="lf-screen">
            <div class="lf-slide"></div>
            <div class="lf-layer"></div>
          </div>
          <div class="lf-bar">
            <button type="button" data-act="palm"></button>
            <div class="lf-progress" role="slider" tabindex="0"><s hidden></s><i></i></div>
            <span class="lf-time"></span>
            <span class="lf-stat"></span>
          </div>
        </div>
      </div>
      <div class="lf-pad">
        <div class="lf-hint" aria-live="polite"></div>
        <div>
          <h3 class="lf-pad-title"></h3>
          <div class="lf-grid"></div>
          <div class="lf-fingers" hidden></div>
        </div>
        <div class="lf-camrow"><button type="button" class="lf-pill lf-cambtn"></button><small class="lf-camnote"></small></div>
        <div class="lf-notewrap" hidden><h3 class="lf-notes-title"></h3><div class="lf-notes"></div></div>
      </div>
    </div>`;

  const q = s => root.querySelector(s);
  const screen = q('.lf-screen'), layer = q('.lf-layer'), slide = q('.lf-slide');

  const chapters = () => LESSONS[st.lesson].chapters || GENERIC;
  const chapterAt = time => { const c = chapters(); let k = 0; c.forEach((ch, i) => { if (time >= ch.at) k = i; }); return k; };

  /* ---------- feedback ---------- */
  function toast(text) {
    layer.querySelector('.lf-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'lf-toast'; el.textContent = text;
    layer.append(el);
    setTimeout(() => el.remove(), 2300);
  }
  function flash(icon) {
    layer.querySelector('.lf-center')?.remove();
    const el = document.createElement('div');
    el.className = 'lf-center'; el.innerHTML = `<span>${icon}</span>`;
    layer.append(el);
    setTimeout(() => el.remove(), 750);
  }
  function hint(html) { st.hint = html; q('.lf-hint').innerHTML = html; }
  function idleHint() {
    if (st.slider) return hint(t('<b>Now pinch:</b> press and drag on the bar, then release to finish. With the camera, pinch your thumb and index finger and move your hand.', '<b>現在捏住：</b>在調整列上按住拖移，放開就完成。開鏡頭時，捏住拇指和食指並左右移動手。'));
    if (st.list) return hint(t('<b>Pick a video:</b> tap 1–5 (or hold up that many fingers). A fist closes the list.', '<b>選一部影片：</b>點 1～5（或比出那麼多根手指）。握拳關閉清單。'));
    if (st.prompt) return hint(t('<b>LearnFlow noticed you rewound twice.</b> 👍 to replay the earlier explanation, 👎 to skip.', '<b>你剛剛連續倒轉兩次。</b>比 👍 補看前面的解說，👎 略過。'));
    if (st.review) return hint(t('<b>Reviewing…</b> When the clip ends, the video jumps back to where you were.', '<b>補看中…</b>片段結束後會自動回到原本的進度。'));
    hint(t('Tap a gesture to try it. <b>Tip:</b> rewind twice with 👈 during “Converting to pixels” to see a review suggestion.', '點一個手勢試試看。<b>小提示：</b>在「換算成像素」那段用 👈 連續倒轉兩次，會出現補看建議。'));
  }

  /* ---------- rendering ---------- */
  function renderSlide() {
    const c = chapters()[chapterAt(st.time)];
    slide.innerHTML = `
      <small>${esc(t(...LESSONS[st.lesson].title))}</small>
      <h3>${esc(t(...c.h))}</h3>
      <p>${esc(t(...c.p))}</p>
      ${c.code ? `<p><code>${esc(c.code)}</code></p>` : ''}
      ${st.review ? `<span class="lf-review-tag">${t('Review clip', '補看片段')}</span>` : ''}`;
    slide.dataset.ch = chapterAt(st.time) + ':' + st.lesson + ':' + !!st.review + ':' + document.documentElement.lang;
  }
  function renderBar() {
    q('.lf-bar [data-act=palm]').textContent = st.playing ? '❚❚' : '▶';
    q('.lf-bar [data-act=palm]').setAttribute('aria-label', st.playing ? t('Pause', '暫停') : t('Play', '播放'));
    const p = q('.lf-progress');
    p.querySelector('i').style.width = (st.time / st.dur * 100) + '%';
    p.querySelectorAll('u').forEach(u => u.remove());
    st.notes.forEach(n => { const u = document.createElement('u'); u.style.left = (n.at / st.dur * 100) + '%'; p.append(u); });
    const s = p.querySelector('s');
    s.hidden = !st.review;
    if (st.review) { s.style.left = (st.review.start / st.dur * 100) + '%'; s.style.width = ((st.review.end - st.review.start) / st.dur * 100) + '%'; }
    p.setAttribute('aria-label', t('Video progress', '影片進度'));
    p.setAttribute('aria-valuenow', Math.round(st.time)); p.setAttribute('aria-valuemin', 0); p.setAttribute('aria-valuemax', st.dur);
    p.setAttribute('aria-valuetext', fmt(st.time));
    q('.lf-time').textContent = `${fmt(st.time)} / ${fmt(st.dur)}`;
    q('.lf-stat').textContent = `🔊 ${Math.round(st.vol * 100)}% · ${st.speed}× · ☀ ${Math.round(st.bright * 100)}%`;
    screen.style.filter = `brightness(${st.bright})`;
  }
  function frameUpdate() {
    const key = chapterAt(st.time) + ':' + st.lesson + ':' + !!st.review + ':' + document.documentElement.lang;
    if (slide.dataset.ch !== key) renderSlide();
    renderBar();
    if (st.slider?.kind === 'timeline') updateSlider();
  }

  const SLIDER = {
    volume: { icon: '🔊', name: ['Volume', '音量'], get: () => st.vol, set: v => { st.vol = v; }, label: v => Math.round(v * 100) + '%' },
    timeline: { icon: '⏱', name: ['Timeline', '時間軸'], get: () => st.time / st.dur, set: v => { st.time = v * st.dur; }, label: v => fmt(v * st.dur) },
    speed: { icon: '⏩', name: ['Speed', '倍速'], get: () => SPEEDS.indexOf(st.speed) / (SPEEDS.length - 1), set: v => { st.speed = SPEEDS[Math.round(v * (SPEEDS.length - 1))]; }, label: () => st.speed + '×' },
    bright: { icon: '☀️', name: ['Brightness', '亮度'], get: () => (st.bright - 0.5), set: v => { st.bright = 0.5 + v; }, label: v => Math.round((0.5 + v) * 100) + '%' }
  };

  function renderLayer() {
    layer.querySelectorAll('.lf-overlay,.lf-list,.lf-prompt,.lf-noteform,.lf-badge').forEach(el => el.remove());
    // The camera preview stays in place: detaching a <video> would pause it.
    let camBox = layer.querySelector('.lf-cam');
    if (st.cam && !camBox) {
      camBox = document.createElement('div');
      camBox.className = 'lf-cam';
      camBox.append(st.cam.video, document.createElement('span'));
      layer.append(camBox);
      st.cam.video.play().catch(() => {});
    } else if (!st.cam && camBox) camBox.remove();
    if (st.cam) {
      camBox.querySelector('span').textContent = st.camStatus;
      const b = document.createElement('div');
      b.className = 'lf-badge'; b.innerHTML = `<i></i>${t('Gesture control on', '手勢控制中')}`;
      layer.append(b);
    }
    if (st.slider) {
      const d = SLIDER[st.slider.kind];
      const el = document.createElement('div');
      el.className = 'lf-overlay';
      el.innerHTML = `<header><span>${d.icon} ${esc(t(...d.name))} · <output></output></span><button type="button" aria-label="${t('Close', '關閉')}">×</button></header>
        <div class="lf-track" data-kind="${st.slider.kind}" role="slider" tabindex="0" aria-label="${esc(t(...d.name))}"><div class="lf-fill"></div><div class="lf-knob"></div></div>
        <p>${t('Pinch = press and hold · Release = finish', '捏住＝按住 · 放開＝完成')}</p>`;
      el.querySelector('header button').addEventListener('click', () => closeSlider());
      const track = el.querySelector('.lf-track');
      const fromEvent = e => { const r = track.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width); };
      track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId); st.slider.pinched = true; setSlider(fromEvent(e)); });
      track.addEventListener('pointermove', e => { if (st.slider?.pinched) setSlider(fromEvent(e)); });
      track.addEventListener('pointerup', () => { if (st.slider?.pinched) closeSlider(); });
      track.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setSlider(d.get() + 0.05); e.preventDefault(); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setSlider(d.get() - 0.05); e.preventDefault(); }
        if (e.key === 'Enter' || e.key === 'Escape') { closeSlider(); e.preventDefault(); }
      });
      layer.append(el);
      updateSlider();
      setTimeout(() => track.focus({ preventScroll: true }), 0);
    }
    if (st.list) {
      const el = document.createElement('div');
      el.className = 'lf-list';
      const items = LESSONS.map((l, i) => ({ l, i })).filter(x => x.i !== st.lesson).slice(0, 5);
      el.innerHTML = `<header><span>${t('Up next — show 1–5 fingers', '接下來的影片：比 1～5 根手指')}</span><button type="button" aria-label="${t('Close', '關閉')}">×</button></header>
        <ol>${items.map((x, n) => `<li><button type="button" data-pick="${x.i}"><b>${n + 1}</b>${esc(t(...x.l.title))}<em>${fmt(120)}</em></button></li>`).join('')}</ol>`;
      el.querySelector('header button').addEventListener('click', () => { st.list = false; render(); });
      el.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => pick(+b.dataset.pick)));
      layer.append(el);
    }
    if (st.prompt) {
      const el = document.createElement('div');
      el.className = 'lf-prompt';
      el.innerHTML = `<b>${esc(st.prompt.title)}</b>${esc(st.prompt.text)}
        <div><button type="button" class="primary" data-a="yes">👍 ${t('Replay', '補看')}</button><button type="button" data-a="no">👎 ${t('Skip', '略過')}</button></div>`;
      el.querySelector('[data-a=yes]').addEventListener('click', () => answer(true));
      el.querySelector('[data-a=no]').addEventListener('click', () => answer(false));
      layer.append(el);
    }
    if (st.form) {
      const el = document.createElement('form');
      el.className = 'lf-noteform';
      el.innerHTML = `<label for="lf-note-in">📝 ${t('Note at', '筆記時間')} ${fmt(st.form.at)}</label>
        <input id="lf-note-in" maxlength="80" autocomplete="off" placeholder="${t('Type a note, or leave empty for a bookmark', '輸入筆記，留空就存成書籤')}">
        <div><button type="button" data-a="cancel">${t('Cancel', '取消')}</button><button type="submit" class="primary">${t('Save', '儲存')}</button></div>`;
      el.addEventListener('submit', e => { e.preventDefault(); saveNote(el.querySelector('input').value); });
      el.querySelector('[data-a=cancel]').addEventListener('click', () => { st.form = false; render(); });
      el.querySelector('input').addEventListener('keydown', e => { if (e.key === 'Escape') { st.form = false; render(); } });
      layer.append(el);
      setTimeout(() => el.querySelector('input').focus({ preventScroll: true }), 0);
    }
  }
  function updateSlider() {
    const el = layer.querySelector('.lf-overlay'); if (!el || !st.slider) return;
    const d = SLIDER[st.slider.kind]; const v = clamp(d.get());
    el.querySelector('.lf-fill').style.width = (v * 100) + '%';
    el.querySelector('.lf-knob').style.left = (v * 100) + '%';
    el.querySelector('output').textContent = d.label(v);
    const tr = el.querySelector('.lf-track');
    tr.setAttribute('aria-valuenow', Math.round(v * 100)); tr.setAttribute('aria-valuetext', d.label(v));
  }

  function renderPad() {
    q('.lf-pad-title').textContent = t('Gestures — tap to perform', '手勢：點一下就能做');
    q('.lf-grid').innerHTML = GESTURES.map(g => `<button type="button" class="lf-g${st.slider?.kind === g.id ? ' is-on' : ''}" data-act="${g.id}"><span aria-hidden="true">${g.emoji}</span><div><b>${esc(t(...g.name))}</b><small>${esc(t(...g.how))}</small></div></button>`).join('');
    const f = q('.lf-fingers');
    f.hidden = !st.list;
    f.innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-finger="${n}" aria-label="${t('Show', '比出')} ${n} ${t('fingers', '根手指')}">${n}</button>`).join('');
    const cb = q('.lf-cambtn');
    cb.textContent = st.cam ? '■ ' + t('Turn camera off', '關閉鏡頭') : (st.camStatus === 'loading' ? t('Loading…', '載入中…') : '📷 ' + t('Try with my camera', '用我的鏡頭試試'));
    cb.setAttribute('aria-pressed', !!st.cam);
    cb.disabled = st.camStatus === 'loading';
    q('.lf-camnote').textContent = st.camError || t('Optional. Hands are recognized in your browser with MediaPipe; video never leaves your device.', '選用。MediaPipe 在你的瀏覽器裡辨識手勢，影像不會離開你的裝置。');
    q('.lf-notewrap').hidden = !st.notes.length;
    q('.lf-notes-title').textContent = t('Your notes', '你的筆記');
    q('.lf-notes').innerHTML = st.notes.map((n, i) => `<button type="button" data-note="${i}"><b>${fmt(n.at)}</b>${esc(n.text || t('Bookmark', '書籤'))}</button>`).join('');
  }

  function render() { renderSlide(); renderBar(); renderLayer(); renderPad(); idleHint(); }

  /* ---------- behaviour ---------- */
  function seekTo(time, byUser = true) {
    const from = st.time;
    st.time = clamp(time, 0, st.dur);
    if (st.review && byUser) { st.review = null; toast(t('Auto-return cancelled', '已取消自動返回')); }
    if (byUser && st.time < from - 1.2) noteRewind(st.time);
  }
  function noteRewind(at) {
    const now = performance.now();
    st.rewinds = st.rewinds.filter(r => now - r.when < 65000);
    const near = st.rewinds.find(r => Math.abs(r.at - at) < 16);
    st.rewinds.push({ at, when: now });
    if (near && !st.prompt && !st.review) {
      st.rewinds = [];
      const ch = chapterAt(at);
      if (st.lesson === 0 && ch >= 2) {
        st.prompt = { title: t('Need the earlier explanation?', '要補看前面的解說嗎？'), text: t('“Normalized coordinates” was explained at 00:20 (21 s). After it ends, you return to ', '「正規化座標」在 00:20 講過（21 秒）。看完會回到 ') + fmt(st.time) + t('.', '。'), start: 20, end: 41 };
      } else {
        st.prompt = { title: t('Hear it again?', '要再聽一次嗎？'), text: t('Replay the last 15 seconds, then continue from ', '重聽最近 15 秒，然後從 ') + fmt(st.time) + t('.', ' 繼續。'), start: Math.max(0, st.time - 15), end: st.time };
      }
      clearTimeout(st.promptTimer);
      st.promptTimer = setTimeout(() => { if (st.prompt) { st.prompt = null; render(); } }, 12000);
    }
  }
  function answer(yes) {
    const p = st.prompt; st.prompt = null; clearTimeout(st.promptTimer);
    if (yes && p) {
      st.review = { start: p.start, end: p.end, returnTo: st.time };
      st.time = p.start; st.playing = true;
      toast(t('Replaying ', '補看 ') + fmt(p.start) + '–' + fmt(p.end));
    } else toast(t('Skipped', '已略過'));
    render();
  }
  function openSlider(kind) {
    if (st.slider?.kind === kind) return closeSlider();
    st.list = false; st.form = false;
    st.slider = { kind, startTime: st.time };
    render();
  }
  function setSlider(v) {
    if (!st.slider) return;
    SLIDER[st.slider.kind].set(clamp(v));
    if (st.slider.kind === 'timeline' && st.review) { st.review = null; toast(t('Auto-return cancelled', '已取消自動返回')); }
    updateSlider(); renderBar();
  }
  function closeSlider() {
    if (!st.slider) return;
    const { kind, startTime } = st.slider;
    st.slider = null;
    const d = SLIDER[kind];
    if (kind === 'timeline' && st.time < startTime - 1.2) noteRewind(st.time);
    toast(`${d.icon} ${t(...d.name)} ${d.label(clamp(d.get()))}`);
    cooldown();
    render();
  }
  function saveNote(text) {
    st.notes.push({ at: st.form.at, text: text.trim() });
    st.notes.sort((a, b) => a.at - b.at);
    toast(text.trim() ? t('Note saved', '已存筆記') : t('Bookmark saved', '已存書籤'));
    st.form = false;
    render();
  }
  function pick(i) {
    st.lesson = i; st.time = 0; st.list = false; st.playing = true; st.review = null; st.prompt = null; st.rewinds = [];
    toast('▶ ' + t(...LESSONS[i].title));
    render();
  }
  function act(id) {
    if (id === 'palm') {
      if (st.list || st.slider) return;
      st.playing = !st.playing; flash(st.playing ? '▶' : '❚❚');
      toast(st.playing ? t('Playing', '繼續播放') : t('Paused — your cursor stays where it was', '已暫停，游標留在原處'));
    } else if (SLIDER[id]) openSlider(id);
    else if (id === 'thumbUp') {
      if (st.prompt) return answer(true);
      if (st.form) return saveNote('');
      st.slider = null; st.list = false; st.playing = false; st.form = { at: st.time };
    } else if (id === 'thumbDown') {
      if (st.prompt) return answer(false);
      st.slider = null; st.form = false; st.list = !st.list;
    } else if (id === 'swipeL' || id === 'swipeR') {
      if (st.list || st.slider) return;
      seekTo(st.time + (id === 'swipeL' ? -10 : 10));
      toast(id === 'swipeL' ? '⏪ ' + t('Back 10 s', '倒回 10 秒') : '⏩ ' + t('Forward 10 s', '快轉 10 秒'));
    } else if (id === 'fist' && st.list) { st.list = false; }
    render();
  }

  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (a && root.contains(a)) return act(a.dataset.act);
    const f = e.target.closest('[data-finger]');
    if (f && st.list) {
      const items = LESSONS.map((l, i) => i).filter(i => i !== st.lesson);
      const i = items[+f.dataset.finger - 1]; if (i !== undefined) pick(i);
      return;
    }
    const n = e.target.closest('[data-note]'); if (n) { seekTo(st.notes[+n.dataset.note].at); render(); }
    if (e.target.closest('.lf-cambtn')) toggleCamera();
  });
  const prog = q('.lf-progress');
  prog.addEventListener('click', e => { const r = prog.getBoundingClientRect(); seekTo(clamp((e.clientX - r.left) / r.width) * st.dur); render(); });
  prog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { seekTo(st.time - 5); render(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { seekTo(st.time + 5); render(); e.preventDefault(); }
  });

  /* ---------- clock ---------- */
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (st.playing && !st.form && !st.list) {
      st.time += dt * st.speed;
      if (st.review && st.time >= st.review.end) {
        st.time = st.review.returnTo; st.review = null;
        toast(t('Back to ', '回到 ') + fmt(st.time));
        renderLayer(); idleHint();
      }
      if (st.time >= st.dur) { st.time = st.dur; st.playing = false; renderBar(); }
    }
    frameUpdate();
    requestAnimationFrame(tick);
  }

  /* ---------- camera (optional) ---------- */
  let coolUntil = 0;
  function cooldown(ms = 1200) { coolUntil = performance.now() + ms; }

  async function toggleCamera() {
    if (st.cam) { stopCamera(); return; }
    st.camError = ''; st.camStatus = 'loading'; renderPad();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error(t('This browser cannot open a camera here.', '這個瀏覽器無法在此開啟鏡頭。'));
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
      const video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.srcObject = stream;
      await video.play();
      const vision = await import(new URL('./vendor/mediapipe/vision_bundle.mjs', import.meta.url).href);
      const files = await vision.FilesetResolver.forVisionTasks(new URL('./vendor/mediapipe/wasm', import.meta.url).href);
      let recognizer;
      try {
        recognizer = await vision.GestureRecognizer.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 });
      } catch {
        recognizer = await vision.GestureRecognizer.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 1 });
      }
      st.cam = { stream, video, recognizer, raf: 0, lastVideoTime: -1, hold: null, palmTrail: [], pinch: null, fingerHold: null };
      st.camStatus = t('No hand', '沒有偵測到手');
      render();
      st.cam.raf = requestAnimationFrame(camLoop);
    } catch (err) {
      stopCamera();
      st.camStatus = '';
      st.camError = err?.name === 'NotAllowedError' ? t('Camera permission was declined. The buttons still work.', '鏡頭權限被拒絕，按鈕仍可使用。') : (err?.message || t('Camera unavailable. The buttons still work.', '鏡頭無法使用，按鈕仍可使用。'));
      renderPad();
    }
  }
  function stopCamera() {
    if (st.cam) {
      cancelAnimationFrame(st.cam.raf);
      st.cam.stream.getTracks().forEach(tr => tr.stop());
      st.cam.recognizer?.close?.();
    }
    st.cam = null; st.camStatus = '';
    render();
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function fingerCount(lm) {
    let n = 0;
    [[8, 6], [12, 10], [16, 14], [20, 18]].forEach(([tip, pip]) => { if (lm[tip].y < lm[pip].y - 0.02) n++; });
    if (dist(lm[4], lm[9]) / dist(lm[0], lm[9]) > 0.85) n++;
    return n;
  }
  function setCamStatus(text) {
    if (st.camStatus === text) return;
    st.camStatus = text;
    const lab = layer.querySelector('.lf-cam span'); if (lab) lab.textContent = text;
  }
  function camLoop() {
    const cam = st.cam; if (!cam) return;
    cam.raf = requestAnimationFrame(camLoop);
    if (cam.video.readyState < 2 || cam.video.currentTime === cam.lastVideoTime) return;
    cam.lastVideoTime = cam.video.currentTime;
    const now = performance.now();
    let res;
    try { res = cam.recognizer.recognizeForVideo(cam.video, now); } catch { return; }
    const lm = res.landmarks?.[0];
    const top = res.gestures?.[0]?.[0];
    if (!lm) { cam.hold = null; cam.fingerHold = null; cam.palmTrail = []; setCamStatus(t('No hand', '沒有偵測到手')); return; }
    const label = top && top.score > 0.6 ? top.categoryName : 'None';
    const x = 1 - lm[8].x; // mirrored like a selfie view

    // 1) An open slider listens only for pinch, drag and release.
    if (st.slider) {
      const ratio = dist(lm[4], lm[8]) / dist(lm[0], lm[9]);
      if (!cam.pinch && ratio < 0.35) { cam.pinch = { x0: x, v0: clamp(SLIDER[st.slider.kind].get()), since: now }; st.slider.pinched = true; }
      else if (cam.pinch && ratio > 0.5) { cam.pinch = null; closeSlider(); return; }
      if (cam.pinch) setSlider(cam.pinch.v0 + (x - cam.pinch.x0) * 1.6);
      setCamStatus(cam.pinch ? t('Pinched — move to adjust', '捏住中，左右移動') : t('Pinch to adjust', '捏住來調整'));
      return;
    }
    cam.pinch = null;
    if (now < coolUntil) return;

    // 2) The video list listens for 1–5 fingers, or a fist to close it.
    if (st.list) {
      if (label === 'Closed_Fist') { if (holdFor('fist', 600)) { act('fist'); cooldown(); } return; }
      const n = fingerCount(lm);
      setCamStatus(t('Fingers: ', '手指：') + n);
      if (n >= 1 && n <= 5) {
        if (!cam.fingerHold || cam.fingerHold.n !== n) cam.fingerHold = { n, since: now };
        else if (now - cam.fingerHold.since > 800) {
          cam.fingerHold = null;
          const items = LESSONS.map((l, i) => i).filter(i => i !== st.lesson);
          if (items[n - 1] !== undefined) { pick(items[n - 1]); cooldown(); }
        }
      } else cam.fingerHold = null;
      return;
    }

    // 3) Swipes: an open palm moving sideways quickly.
    if (label === 'Open_Palm') {
      cam.palmTrail.push({ x: 1 - lm[9].x, when: now });
      cam.palmTrail = cam.palmTrail.filter(p => now - p.when < 450);
      const dx = cam.palmTrail.at(-1).x - cam.palmTrail[0].x;
      if (Math.abs(dx) > 0.22) { cam.palmTrail = []; cam.hold = null; act(dx < 0 ? 'swipeL' : 'swipeR'); cooldown(); return; }
      const moved = Math.abs(dx) > 0.05;
      if (moved) { cam.hold = null; return; }
    } else cam.palmTrail = [];

    // 4) Hold a pose briefly to trigger it once.
    const id = CAMERA_MAP[label];
    setCamStatus(id ? (GESTURES.find(g => g.id === id)?.emoji + ' ' + t(...GESTURES.find(g => g.id === id).name)) : t('Hand found', '偵測到手'));
    if (!id) { cam.hold = null; return; }
    if (holdFor(id, id === 'palm' ? 550 : 500)) { act(id); cooldown(); }
  }
  function holdFor(id, ms) {
    const cam = st.cam; const now = performance.now();
    if (!cam.hold || cam.hold.id !== id) { cam.hold = { id, since: now, fired: false }; return false; }
    if (!cam.hold.fired && now - cam.hold.since > ms) { cam.hold.fired = true; return true; }
    return false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && st.cam) stopCamera(); });

  render();
  requestAnimationFrame(tick);
  return () => render();
}

/* ====================================================================== */
/* Mount                                                                   */
/* ====================================================================== */

export async function attachLearnFlowDemo(after) {
  if (!after) return;
  const host = document.createElement('section');
  host.className = 'wrap';
  host.id = 'learnflow-demo';
  const shadow = host.attachShadow({ mode: 'open' });
  const res = await fetch(new URL('./demo.css', import.meta.url));
  if (!res.ok) throw Error('Could not load demo styles');
  const style = document.createElement('style');
  style.textContent = await res.text();
  const box = document.createElement('div');
  box.className = 'lf';
  box.innerHTML = `
    <div class="lf-block">
      <div class="lf-head"><div><p class="lf-eyebrow" data-k="a-eye"></p><h2 data-k="a-title"></h2><p data-k="a-lead"></p></div></div>
      <div class="lf-anim-root"></div>
    </div>
    <div class="lf-block">
      <div class="lf-head"><div><p class="lf-eyebrow" data-k="p-eye"></p><h2 data-k="p-title"></h2><p data-k="p-lead"></p></div></div>
      <div class="lf-play-root"></div>
    </div>`;
  shadow.append(style, box);
  const copy = {
    'a-eye': ['Watch', '看看動畫'],
    'a-title': ['A third hand while your hands are busy', '手忙時的第三隻手'],
    'a-lead': ['A student follows a coding tutorial and controls the video with gestures, without leaving the editor.', '一位學生跟著教學寫程式，不離開編輯器，用手勢控制影片。'],
    'p-eye': ['Try it', '動手試試'],
    'p-title': ['Play with the LearnFlow player', '試玩 LearnFlow 播放器'],
    'p-lead': ['Tap a gesture to perform it, or turn on your camera and use real hand gestures. This is a simulated lesson, not YouTube.', '點手勢按鈕就能操作，也可以打開鏡頭用真的手勢。這是模擬課程，不是 YouTube。']
  };
  const labels = () => box.querySelectorAll('[data-k]').forEach(el => { el.textContent = t(...copy[el.dataset.k]); });
  const html = document.documentElement;
  box.dataset.theme = html.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  labels();
  const redrawAnim = mountAnimation(box.querySelector('.lf-anim-root'));
  const redrawPlay = mountPlayground(box.querySelector('.lf-play-root'));
  after.after(host);
  let lang = html.lang;
  new MutationObserver(() => {
    box.dataset.theme = html.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (lang !== html.lang) { lang = html.lang; labels(); redrawAnim(); redrawPlay(); }
  }).observe(html, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
}
