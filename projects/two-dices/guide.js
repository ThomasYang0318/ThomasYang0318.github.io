import {bits, isFace, weights, relation, halfPeriod, segments} from './circuit.js';

import {photoText} from './copy.js';
const names={7:'johnson-circuit-overview',22:'johnson-breadboard',24:'555-circuit-simulation',29:'dip-switch',33:'final-comparison-circuit'};
export const photos=photoText.map(([, , , ,page])=>`../assets/images/projects/embedded/two-dices/${names[page]||'slide-'+page}.png`);
export function slideFor(topic,part,manual){
  return {compare:part==='comparator'?31:33, clock:22, encode:14, valid:17, store:19, display:21, input:manual?29:24}[topic];
}
export const topics = ['compare','clock','encode','input','valid','store','display'];
const rollIcon = '<svg viewBox="0 0 24 24"><path d="M2 12h5V5h6v14h5v-7h4"/></svg>';
const switchIcon = '<svg viewBox="0 0 24 24"><path d="M5 3v8m0 5v5M12 3v2m0 6v10M19 3v8m0 5v5"/><rect x="3" y="11" width="4" height="5" rx="1"/><rect x="10" y="5" width="4" height="6" rx="1"/><rect x="17" y="11" width="4" height="5" rx="1"/></svg>';
const action = (id,label,icon='') => `<button class="action" data-do="${id}">${icon}${label}</button>`;
const groups = v => `<div class="bit-row">${[...bits(v)].map(b=>`<span class="${b==='1'?'one':''}">${b}</span>`).join('')}</div>`;
const box = (classes,content) => `<div class="diagram ${classes}">${content}</div>`;
const bin = n=>`<code>${bits(n)}</code>`;
const symbol = (a,b) => relation(a,b)==='<'?'&lt;':(relation(a,b)||'–');
const map8 = fn => Array.from({length:8},(_,i)=>fn(i)).join('');
const selector = (items,current) => `<div class="picker">${items.map(([k,text])=>`<button data-do="${k}" aria-pressed="${current===k}">${text}</button>`).join('')}</div>`;

function comparison(state,zh,rolling) {
  const {a,b,manual}=state;
  const difference=[...bits(a)].findIndex((v,i)=>v!==bits(b)[i]);
  const sign=symbol(a,b);
  function row(side,n,z,e) {
    const digit=[...bits(n)].map((v,i)=>i===difference&&!rolling?`<ins>${v}</ins>`:v).join('');
    return `<button class="readLine" data-do="${side}">
      <b>${side}</b><span>${zh?z:e}</span><code data-bits="${side.toLowerCase()}">${digit}</code>
      <strong data-side="${side.toLowerCase()}">${n}</strong>
      <svg viewBox="0 0 20 20"><path d="m8 5 5 5-5 5"/></svg></button>`;
  }
  const pos=a>b?0:a===b?1:2;
  const lights=['&gt;','=','&lt;'].map((v,i)=>`<span data-lamp="${i}" class="${i===pos?'lit':''}"><i></i>A ${v} B</span>`).join('');
  const graphic=box('readings',row('A',a,'左上','Upper left')+row('B',b,'右側','Right')+`<div class="indicators">${lights}</div>`);
  if(rolling) return [zh?'正在擲骰…':'Rolling…', graphic, manual ?
    (zh?'DIP 開關固定了左上角的 A。放開按鍵，右側的 B 就會停在這次取到的點數。':'The switches hold A steady. Release the button to keep the reading on the right.') :
    (zh?'A 由三組 555 模擬，B 由 Johnson 計數器產生。放開按鍵，兩邊同時定格。':'Three simulated timers drive A and the Johnson counter drives B. Release to hold both readings.')];
  const lamp=(zh?['左','中','右']:['left','middle','right'])[pos];
  const which=(zh?['最高位','中間位','最低位']:['leftmost','middle','rightmost'])[difference];
  const result=zh ? (a===b ? `兩邊都是 ${a} 點，平手。` : `${a} ${sign} ${b}，${a>b?'A':'B'} 勝出。`) :
    a===b ? `Both show ${a}. It’s a tie.` : `${a} ${sign} ${b}. ${a>b?'A':'B'} wins.`;
  const reason=zh ? (a===b?'兩組訊號的三個位元都相同，正中間的燈亮起。':
    `7485 從左往右比到${which}時，A 是 ${bits(a)[difference]}，B 是 ${bits(b)[difference]}。這一位決定了大小，${lamp}邊的燈亮起。`):
    (a===b?'All three bits match, so the middle LED lights up.':`The 7485 compares the bits from left to right. The ${which} bit differs first, so the ${lamp} LED lights up.`);
  return [zh?'7485 大小比較器':'7485 comparator',graphic,`<strong>${result}</strong> ${reason}`,
    action('edit',zh?'調整 DIP 開關':'Set DIP switches',switchIcon)+(a===b?'':action('tie',zh?'試試平手':'Try a tie'))];
}
function wave(tick) {
  const traces=halfPeriod.map((period,i)=>{
    const y=27+42*i;
    const path=Array.from({length:29},(_,k)=>{
      const value=Math.floor((tick+k-28)/period)&1;
      return `${k?'V':'M37 '}${y-value*21}H${45+8*k}`;
    }).join('');
    const bit=(Math.floor(tick/period)&1);

    return `<g>
      <text x="11" y="${y-4}" fill="var(--ink)" font-size="16">${weights[i]}</text>
      <path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="267" cy="${y-bit*21}" r="4" fill="currentColor"/>
      <text x="290" y="${y-4}" fill="var(--ink)" font-weight="600" font-size="17">${bit}</text>
    </g>`;
  }).join('');
  return box('waves',`<svg viewBox="0 0 310 123" aria-hidden="true"><path d="M267 0V120" stroke="var(--stroke)" stroke-width="2" stroke-dasharray="4 4"/>${traces}</svg>`);
}
function switches(value,zh) {
  return box('switchBank',weights.map(w=>`<button data-do="bit${w}" aria-pressed="${!!(w&value)}" aria-label="${zh?'切換權重':'Toggle weight'} ${w}">
    <strong>${w}</strong><i></i>${w&value?1:0}</button>`).join('')
    +`<div class="bankOut">${bin(value)}<strong class="${isFace(value)?'':'warning'}">${value}</strong></div>`);
}
function manualInput({a,b},zh) {
  if(!isFace(a)) return [zh?'這個組合沒有點數':'Outside the dice range',switches(a,zh),
    zh?`${bin(a)} 代表 ${a}。骰子只有 1 到 6 點，示範會先熄滅左上顯示器和三盞燈。撥動任一開關就能繼續比較。`:
      `${bin(a)} means ${a}. This demo blanks A and the LEDs outside 1–6. Flip any switch to resume.`,
    action('tie',zh?'將 A 設成與 B 相同':'Match A to B')];
  const sum=weights.filter(w=>a&w).join(' + ');
  return [zh?'DIP 開關設定 A':'DIP switches for A',switches(a,zh),
    zh?`試著撥動上方三個開關，觀察左上角的數字。開啟的權重相加是 <strong>${sum}${sum.length>1?' = '+a:''} 點</strong>。再擲一次，只會改變右側的 B。`:
    `Flip the three switches above and watch the upper-left display. The active weights add up to <strong>${sum}${sum.length>1?' = '+a:''}</strong>. Rolling again changes only B.`,
    action('result',zh?'查看比較結果':'See comparison')+(a===b?'':action('tie',zh?'設成平手':'Make a tie'))];
}
function decoder(n) {
  const active=segments[n];
  const paths=['M24 12H62','M68 18V56','M68 68V106','M24 112H62','M18 68V106','M18 18V56','M24 62H62'];
  return box('driver',`<div class="decoder">${groups(n)}<div class="signals">${[...'abcdefg'].map(c=>active.includes(c)?`<strong>${c}</strong>`:`<span>${c}</span>`).join(' ')}</div></div>
    <svg viewBox="0 0 86 124" aria-hidden="true">${paths.map((p,i)=>`<path d="${p}" fill="none" stroke="${active.includes('abcdefg'[i])?'#e33e3a':'var(--line)'}" stroke-width="8" stroke-linecap="round"/>`).join('')}</svg>`);
}

export function panel(state,topic,part,zh,rolling) {
  const {a,b,q,tick,manual}=state;
  const right=!['aDisplay','aDriver','A'].includes(part);
  const side=right?'B':'A', value=right?b:a;
  if ((topic==='input' && manual) || (topic==='compare' && !isFace(a))) return manualInput(state,zh);
  if (topic==='compare') return comparison(state,zh,rolling);
  if (topic==='clock') {
    const pulses=Array.from({length:10},(_,i)=>`<span class="${i===q?'active':''}">Q${i}</span>`).join('');
    return [zh?'555 和 Johnson 計數器':'555 and Johnson counter', box('pulse-row',pulses),
      zh?`555 每送出一個脈衝，74HC4017 就把高電位往下一個輸出腳移動，從 Q0 走到 Q9 再循環。${isFace(q)?`目前是 Q${q}，B 顯示 ${b} 點。`:`示意中 Q${q} 沒有新點數，B 保留 ${b} 點。`}`:
      `Each 555 pulse moves the 74HC4017’s active output from Q0 through Q9 and back. ${isFace(q)?`Q${q} is high, so B shows ${b}.`:`In this model Q${q} holds the previous value, ${b}.`}`,
      action('pulse',zh?'送一個脈衝':'Send one pulse',rollIcon)];
  }
  if (topic==='encode') {
    const code=q<8?groups(q):'—';
    return [zh?'把訊號編成三位元':'Encoding three bits',
      box('bits-lab',`<div class="signal-row"><b>Q${q}</b>　${code}</div>`),
      zh?`CD4532 把八路輸入編成三個位元。${q>7?'Q8、Q9 在這裡沒有對應的編碼，顯示器保留原值。':`Q${q} 對應 ${bin(q)}。${isFace(q)?`讀成十進位就是 ${q} 點。`:'這組編碼會被後面的邏輯閘擋下。'}`}`:
      `The CD4532 encodes eight inputs into three bits. ${q>7?'Q8 and Q9 have no code here, so the display holds its value.':`Q${q} gives ${bin(q)}. ${isFace(q)?`That’s ${q} in decimal.`:'The following gates reject this code.'}`}`,
      action('pulse',zh?'送一個脈衝':'Send one pulse',rollIcon)];
  }
  if (topic==='input') {
    return [zh?'三組 555 模擬':'Three simulated timers',wave(tick),
      zh?`第 24 頁用三組 555 產生快慢不同的方波。沿虛線讀取三個位元，得到 ${bin(a)}，也就是 ${a} 點。藍色開關保留原設定，此時由三組訊號控制 A。`:
      `On slide 24, three 555 timers switch at different speeds. At the dashed line they read ${bin(a)}, or ${a}. This simulation drives A while the physical DIP positions stay fixed.`,
      action('sample',zh?'取下一組點數':'Sample again',rollIcon)+action('edit',zh?'改用 DIP':'Use DIP',switchIcon)];
  }
  if (topic==='valid') {
    const grid=map8(i=>`<button class="${isFace(i)?'':'illegal'}" data-do="code${i}" aria-pressed="${i===a}"><small>${bits(i)}</small>${isFace(i)?i:'×'}</button>`);
    return [zh?'排除 0 和 7':'Excluding 0 and 7',box('logicLab',grid),
      zh?'三個位元有八種組合。原型用 7427、7402 和 7411 邏輯閘排除 000 與 111。點選上方任一組合，用 A 的 DIP 開關測試。':
      'Three bits give eight combinations. The design uses 7427, 7402 and 7411 gates to reject 000 and 111. Pick a code to try it on A’s DIP switches.'];
  }
  if (topic==='store') {
    return [zh?'4013 如何記住點數？':'How the 4013 holds a roll',box('bits-lab',
      `<div class="signal-row"><span class="operand">B</span>${groups(b)}<span class="output">${b}</span></div>`),
      zh?`每個 D 型正反器記住一個位元。按鍵控制取樣，三個正反器一起保留 ${bin(b)}，右側就會持續顯示 ${b} 點，直到下一次取樣。`:
      `Each D flip-flop stores one bit. The button controls sampling. Three flip-flops hold ${bin(b)} together, keeping ${b} on the right until the next sample.`,
      action('capture',zh?'重新取樣 B':'Capture B again',rollIcon)];
  }
  const shown=isFace(value);
  return [zh?'4511 七段解碼器':'4511 display decoder', shown?decoder(value):box('bits-lab',groups(value)),
    !shown?(zh?'A 的輸入超出 1 到 6，示範先關閉顯示器。調整 DIP 開關就會重新顯示。':'A is out of range. Change the DIP code to turn the display back on.') :
      zh?`骰子 ${side} 的 ${bin(value)} 補上最高位的 0，送入 4511。它點亮 ${segments[value].split('').join('、')} 這 ${segments[value].length} 段，拼出數字 ${value}。`:
      `For ${side}, prefix ${bin(value)} with a zero for the 4511’s BCD input. It lights ${segments[value].split('').join(', ')} to form ${value}.`,
    selector([['A',zh?'看 A':'A'],['B',zh?'看 B':'B']],side)+action('stepDigit',right||!manual?(zh?`換一個點數`:'Next value'):(zh?'調整 DIP':'Edit DIP'))];
}

