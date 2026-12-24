
'use strict';
// The host page owns the language and theme switches. Correctly escape editable text
// even when a browser translation or a language switch rebuilds the demonstration.
function t(english, chinese) {
  return document.documentElement.lang.startsWith('zh') ? chinese : english;
}
function escapeText(text) {
  return String(text).replace(/[&<>"']/g, chr => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[chr]);
}
const shapes = {
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  map: '<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 2-6 7-6s7 2 7 6m0-15a3.5 3.5 0 0 1 0 6.6M18 14c3 1 4 3 4 6"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/>',
  bookmark: '<path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z"/>',
  pen: '<path d="M3 21l5-1 13-13-4-4L4 16zM14 6l4 4M3 21h17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  heart: '<path d="M12 21 3.5 12A5.6 5.6 0 0 1 12 4.7 5.6 5.6 0 0 1 20.5 12Z"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  checkSeal:'<path d="M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM8.5 12l2.5 2.5 5-5"/>',
  license: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h5"/>',
  wallet:'<path d="M20 9V7H5a2 2 0 1 1 0-4h12v4M3 5v13a2 2 0 0 0 2 2h15v-4"/><rect x="14" y="10" width="8" height="6" rx="1"/>',
  send:'<path d="m3 4 19 8-19 8 3-8Zm3 8h15"/>',
  bubble:'<path d="M21 12c0 5-4 9-9 9a10 10 0 0 1-5-1.4L2 21l1.5-5A10 10 0 0 1 3 12a9 9 0 1 1 18 0Z"/><path d="M8 10h8m-8 4h5"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.7"/><path d="M11 18.5h2"/>',
  server:'<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M7 6.5h.2m0 11h.2"/>',
  model:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  chart:'<path d="M3 3v17h18M7 15l4-5 4 2 6-8"/>',
  offline:'<path d="M2 2l20 20M2 8c1-1 2-2 3-2m5-2q7-1 12 4M5 12q2-2 4-2m5-1q3 0 5 3M8 16q4-3 8 0m-4 4h.1"/>',
  wifi:'<path d="M2 8q10-8 20 0M5 12q7-6 14 0M8 16q4-3 8 0m-4 4h.1"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  play:'<path d="M6 4v16l13-8z"/>',
  video:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
  layout:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="m8 21 4-4 4 4"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>'
};
function icon(name, size = 18, fill = false) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
}
function button(action, label, opts = {}) {
  const { cls='', glyph='', selected, disabled=false, title='', fill=false } = opts;
  return `<button type="button" class="se-btn ${cls}" data-do="${action}"
    ${selected !== undefined ? `aria-pressed="${selected}"` : ''}
    ${disabled ? 'disabled' : ''} ${title ? `aria-label="${title}" title="${title}"` : ''}>${glyph ? icon(glyph, 18, fill) : ''}${label}</button>`;
}
function replacePanel(root, markup) {
  const active = root.contains(root.getRootNode().activeElement) && root.getRootNode().activeElement;
  const key = active && (active.dataset.do || active.name);
  root.innerHTML = markup;
  if (key) {
    const target = [...root.querySelectorAll('[data-do], [name]')].find(el => (el.dataset.do || el.name) === key);
    target?.focus({preventScroll:true});
  }
}
function composer(value, placeholder, disabled=false) {
  return `<form class="se-compose">
    <input aria-label="${placeholder}" placeholder="${placeholder}" name="message" autocomplete="off" maxlength="140" value="${escapeText(value)}" ${disabled ? 'disabled' : ''} required>
    <button type="submit" aria-label="${t('Send message','送出訊息')}" class="se-send" ${disabled ? 'disabled' : ''}>${icon('send',21)}</button>
  </form>`;
}
function moveToLatest(root) {
  const feed = root.querySelector('.se-feed');
  feed.scrollTop = feed.scrollHeight;
}

Object.assign(shapes,{
  minus:'<path d="M5 12h14"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  account:'<circle cx="12" cy="12" r="9.8"/><circle cx="12" cy="9" r="3" fill="currentColor"/><path d="M6 19a6 5 0 0 1 12 0 9 9 0 0 1-12 0" fill="currentColor"/>',
  community:'<circle cx="12" cy="7" r="3.2"/><circle cx="4.5" cy="9" r="2.4"/><circle cx="19.5" cy="9" r="2.4"/><path d="M6 20a6 6 0 0 1 12 0Zm-5-2a4 4 0 0 1 6-4l-2 4Zm22 0a4 4 0 0 0-6-4l2 4Z"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  shuffle:'<path d="M3 6c9 0 9 12 17 12m-3-3 3 3-3 3M3 18c8 0 9-12 17-12m-3-3 3 3-3 3"/>',
  fork:'<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-3 0-5 5-5 10h5"/>',
  locate:'<path d="M21 3 3 10l8 3 3 8Z" fill="currentColor"/>',
  photo:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 17 5-5 5 5 4-4 5 5"/><circle cx="15" cy="9.5" r="1.5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  store:'<path d="M4 10v11h16V10M2 9l2-6h16l2 6q0 5-5 2-3 3-5 0-3 3-5 0-5 3-5-2Z"/>',
  smile:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9h.1m5.9 0h.1M8 14q4 6 8 0"/>',
  read:'<path d="M12 6C8 3 4 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 2Zm0 0v14"/>',
  expand:'<path d="M15 4h5v5m0-5-7 7m-4 9H4v-5m0 5 7-7"/>'
});
const smallButton=(key,glyph,title,cls='')=>button(key,'',{glyph,title,cls});
const cta=(action,label,secondary=false)=>button(action,label+icon('arrow',16),{cls:secondary?'se-light':'se-primary'});
function phone(content, style=''){
  return `<div class="phone"><div class="screen ${style}">
    <div class="phone-status" aria-hidden="true"><b>9:41</b><i></i><svg viewBox="0 0 64 14" width="56" height="14" fill="currentColor"><path d="M1 13V9h3v4Zm5 0V7h3v6Zm5 0V4h3v9Zm5 0V1h3v12Z"/><path d="M22 5q8-8 16 0l-2 2q-6-6-12 0Zm3 3q5-5 10 0l-2 2q-3-3-6 0Zm3 3q2-2 4 0l-2 2Z"/><rect x="41" y="2" width="20" height="10" fill="none" stroke="currentColor" rx="3"/><rect x="42.5" y="3.5" width="17" height="7" rx="1.5"/><path d="M62 5h1v4h-1z"/></svg></div>
    ${content}<div class="home-indicator" aria-hidden="true"></div></div></div>`;
}
function stage(root, {app,sections=[],active=0,title,description,actions='',details='',note='',before='',klass='',slide=''}) {
  const p=projects.find(o=>o.key===root.dataset.key);
  const src=(url,ic,label)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${icon(ic,17)}${label}</a>`;
  const pages=slide?' <span class="ref-page">p.'+slide+'</span>':'';
  const jump=sections.length?`<nav aria-label="${t('Explore features','功能導覽')}" class="se-sections">${sections.map(([key,label],i)=>button(key,label,{selected:i===active})).join('')}</nav>`:'';
  replacePanel(root,`<div class="showcase ${klass}">
    <div class="stage">
      <div class="stage-tools">${button('reset',t('Reset','重設'),{glyph:'reset',cls:'se-reset',title:t('Reset this demo','重設這個展示')})}</div>
      ${app}
    </div>
    <aside class="guide" aria-label="${t('Interactive guide','互動解說')}">
      <header><div class="eyebrow">${t(...p.type)}</div><h1>${t(...p.title)}</h1><p class="lead">${t(...p.lead)}</p></header>
      ${jump}${before}
      <div class="guide-copy" role="status" aria-live="polite" aria-atomic="true">
        <h2>${title}</h2><p>${description}</p>
      </div>
      ${actions?`<div class="se-actions">${actions}</div>`:''}
      ${details}
    </aside>
    <footer class="se-notes">
      <div class="sources">${src('https://www.youtube.com/watch?v='+p.video,'video',t('Demo video','展示影片'))}
        ${p.extra?src('https://www.youtube.com/watch?v='+p.extra,'play',t('Purchase test','購買測試')):''}
        ${p.slides?src(p.slides,'layout',t('Slides','原始簡報')+pages):''}
      </div>
      <p class="se-caption">${note}</p>
    </footer>
  </div>`);
}


// Vector interpretation of the Sanxia campus and the adjacent streets in the project deck.
// Street geometry and locations are illustrative. All labels stay text when zooming.
function sanxiaMap() {
  let seed=22;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const roads=(paths,w,color)=>`<path d="${paths}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const label=(x,y,angle,text,size=9,col='#635e54',bold=450)=>`<text transform="translate(${x} ${y}) rotate(${angle})" text-anchor="middle" font-size="${size}" fill="${col}" stroke="#fff" stroke-linejoin="round" paint-order="stroke" stroke-width="2.5" font-weight="${bold}">${text}</text>`;
  let city='',cross='';
  for(let i=-6;i<10;i++)for(let j=-5;j<8;j++){
    const x=62*i,y=j*64;
    let tone=random()>.65?'#faebd0':'#f1eeeb';
    city+=`<rect x="${x+3}" y="${y+3}" width="56" height="58" rx="2" fill="${tone}"/>`;
    for(let k=0;k<12;k++){
      let w=6+random()*10,h=8+random()*10;
      city+=`<rect x="${(x+4+k%3*18).toFixed(1)}" y="${(y+4+(k/3|0)*14).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${tone==='#faebd0'?'#f4e1c0':'#e6e2df'}"/>`;
    }
    cross+=`M${x} ${y}h62M${x} ${y}v64`;
  }
  let hills='';
  for(let i=0;i<160;i++){
    const x=(random()*570-90)|0,y=(random()*420-10)|0;
    hills+=`<rect x="${x}" y="${y}" width="${Math.ceil(random()*20+6)}" height="${Math.ceil(random()*10+6)}" fill="${['#ebedd1','#cedf9f','#e7e5ce','#c1e298'][i%4]}" transform="rotate(-27 ${x} ${y})"/>`;
  }
  const high='M-150 600Q-45 510 25 458T210 347Q341 272 550 263';
  const side='M-90 378L93 296 261 219 389 177 530 142M-95 299L75 218 164 191 273 229 350 182 560 80M69 46L149 196 224 239M16 454L-2 364 113 287 238 396M-95 167Q30 200 128 82T435 -27';
  const arterial='M137 -80 219 149 258 225 293 308 352 444 475 679M-53 682 59 633 146 626 305 533 448 463M-30 782 70 700 154 650 212 606 438 486M-10 646Q186 627 425 718M187 804 229 732 303 653 383 611 519 535';
  const green='M-200 627 85 422 122 438 185 536 168 571 58 637 -68 657Z M-36 664 83 649 146 659 129 720 12 754 -84 752Z M159 654 219 614 279 591 354 589 386 657 330 686 254 688Z';
  const college='M-44 537 56 475 130 570M-91 635 195 462M-24 638 175 511M27 637 61 574 100 499 115 474M12 636 139 566 208 527M6 562 103 614M-4 732 27 688 105 656';
  const poi=(x,y,s,cl,n,side=1)=>`<g transform="translate(${x} ${y})"><circle r="7.8" fill="${cl}" stroke="#fff" stroke-width="1.6"/><text fill="#fff" y="3.4" text-anchor="middle" font-weight="700" font-size="10">${s}</text><text x="${side*10}" text-anchor="${side>0?'start':'end'}" y="3.5" font-size="10" stroke="white" stroke-width="2.5" paint-order="stroke" fill="${cl}" font-weight="560">${n}</text></g>`;
  return `<svg class="sanxia" viewBox="0 0 384 800" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="mj-hills"><path d="${high}V-180H-150Z"/></clipPath></defs>
    <rect x="-140" y="-100" width="710" height="1000" fill="#efede8"/>
    <g transform="translate(32 463) rotate(-32)">${city}${roads(cross,4.3,'white')}</g>
    <g clip-path="url(#mj-hills)"><rect x="-160" y="-180" width="730" height="830" fill="#d0e8ae"/>
     <path d="M-91 0h595l-23 87-91 62-44-16-70 20-68-22-28 25-53-25-73 22-70 51-71-42" fill="#bddf94"/>
     <path fill="#f4f1db" d="M-40 362 42 266 101 212 182 218 216 256 263 233 357 165 455 153 434 306 327 308 280 251 208 317 195 340 116 373 56 430 -21 534Z"/>
     ${hills}${roads('M-80 140Q35 96 46 107T129 79Q165 60 185 31T258 -20',9,'#8cceec')}
     ${roads('M-18 181C62 135 54 174 95 119L149 67M-32 138 73 102 126 95',4,'#8cceec')}
     ${roads(side,8,'#e0e0c7')}${roads(side,6,'#fff')}
    </g>
    <path fill="#c9eaa7" d="${green}"/>
    <path fill="#9ed6f1" d="M-25 598q-5-19 17-21t22 7q-3 16 -4 32l-32 5Z"/>
    <path fill="#dedecb" d="M17 527l24-17 13 16-24 17zM34 548l41-25 9 15-39 25zM127 487l27-13 12 18-25 15zM84 583l19-11 15 23-16 11z M232 634l61-36 16 25-55 31z"/>
    <path d="M249 616l38-23 48 8-8 37-48 8zM47 439l33-22 23 26-32 17z" fill="#b6df99"/>
    <rect x="8" y="665" width="89" height="39" rx="20" fill="#a7d98e" stroke="#e8efd9" stroke-width="5" transform="rotate(-12 55 668)"/>
    ${roads(college,4.2,'white')+roads(arterial,10,'#dad8d2')+roads(arterial,7.6,'#fff')}
    ${roads(high,20,'#bcdb98')+roads(high,13,'#aaa9b0')+roads(high,11,'#cbcbd0')+roads(high,2,'white')}
    ${label(98,258,0,'西園里',14,'#6a735e',600)+label(248,439,0,'龍學里',14,'#747475',600)}
    ${label(64,432,-33,'福爾摩沙高速公路',9,'#3a3f48')+label(310,350,67,'大義路',10)+label(214,137,70,'柑園街二段')+label(203,211,22,'柑園街二段276巷')}
    ${label(110,305,46,'柑園街二段303巷')+label(178,491,58,'大學路',10)+label(359,392,-31,'學勤路')+label(358,610,-28,'國際一街')+label(94,689,13,'復興路')+label(127,636,-5,'聯外道路')+label(323,669,25,'大學路')+label(296,487,-30,'學成路',10)}
    <path fill="white" d="M115 393l8-7 9 3 2 8-9 10-10-4z" stroke="#638564"/><text x="124" y="400" font-size="11" text-anchor="middle" fill="#55725e">3</text>
    ${poi(159,529,'▰','#856b5a','國立臺北大學－三峽校區')+poi(283,723,'▰','#876c5c','新北市三峽區北大國民小學',-1)+poi(202,413,'♨','#cd712d','蕉ㄚ吐司',-1)+poi(94,475,'●','#ca702c','早午餐',-1)+poi(169,697,'▰','#876c5c','學生活動中心')+poi(250,550,'♨','#cb742d','星巴克')+poi(317,429,'●','#55a75e','北大',1)+poi(25,627,'✣','#4b9958','學勤公園')+poi(342,365,'▣','#bc8823','全聯')+poi(192,765,'●','#cd712d','早安早餐店')}
    </svg>`;
}
const photoSheets = ['swipe-card-flow','community-posts','profile-flow','post-creation-flow']
  .map(name => new URL('../../assets/images/projects/software/mijing/story/' + name + '.jpg', import.meta.url).href);
const crops=[[840,438,238,150],[695,374,285,180],[334,390,262,207],[600,399,279,277]];
function photo(index,cls=''){
  if(typeof index==='string')return `<img class="story-photo ${cls}" src="${escapeText(index)}" alt="${t('Your photo','你的照片')}">`;
  const names=[t('Sashimi bowl','生魚片丼飯'),t('A class on campus','校園課堂'),t('Cats by a window','窗邊的貓咪'),t('Taipei 101 at night','台北 101 夜景')];
  return `<svg class="story-photo ${cls}" viewBox="${crops[index].join(' ')}" preserveAspectRatio="${index===3?'xMidYMin':'xMidYMid'} slice" role="img" aria-label="${names[index]}"><image width="1920" height="1080" href="${photoSheets[index]}"/></svg>`;
}


function mountMap(root){
  const scenery=sanxiaMap();
  const places=()=>[t('Ramen shop','烏鴉子雞白湯拉麵'),t('Cat café','貓咪咖啡店'),t('GDG on Campus NTPU','GDG on Campus NTPU 據點'),t('Sashimi rice bowl','醬油町生魚片海鮮丼'),t('Black Cat Noodles','黑霸牛肉麵專賣店'),t('Campus stadium','臺北大學體育場'),t('Whale Park','鯨鯊海洋公園')];
  const positions=[[53,73],[75,49],[27,68],[84,62],[56,56],[19,81],[36,44]];
  const tags=()=>[t('Food','餐廳'),t('Café','咖啡廳'),t('Campus','校園'),t('Outdoors','戶外'),t('Quiet','安靜'),t('With friends','朋友聚會'),t('Photos','拍照'),t('Study','適合讀書'),t('Date','約會'),t('Relaxed','放鬆')];
  const friends=['xujk','pt','yuyuji'];
  const avatars=['😎','🌟','😊'];
  const stories=()=>[
    {pid:0,img:null,by:'Thomas',tags:[0,5],title:t('Dinner after class','下課後的晚餐'),text:t('Followed the lights across the street. I want to come back with the whole group.','下課後和同學沿著大學路散步，下次還想再約大家來。')},
    {pid:1,img:2,by:'Thomas',tags:[1,4,9],title:t('A quiet afternoon','可愛卯咪們'),text:t('The cats sat by the window all afternoon. I almost forgot the time.','好多可愛貓咪，牠們在窗邊坐了一下午，好想住在裡面。')},
    {pid:2,img:1,by:'yuyuji',tags:[2,7,6],title:t('A slow class today','今天的課有點無聊'),text:t('We knew the basics already. A couple of people in the back fell asleep.','今天教的程式有點太基礎了，後面的同學都在睡覺了。')},
    {pid:3,img:0,by:'pt',tags:[0,4,5],title:t('Sashimi in Sanxia','超好吃的三峽生魚片'),text:t('The seared salmon is my favorite. I didn’t expect to find such a good rice bowl here.','炙燒鮭魚超級好吃，難得在三峽吃到這麼好吃的生魚片。')},
    {pid:4,img:null,by:'xujk',tags:[0,5],title:t('An extra seat','剛好還有一張桌子'),text:t('Everyone ordered a different side dish. Three bowls later we were still talking.','大家各點一盤小菜，吃完麵還坐著聊了好久。')},
    {pid:2,img:1,by:'xujk',tags:[2,5],title:t('A campus meetup','第一次參加社群聚會'),text:t('I finally met friends who were also building an app. We sat in the front row.','第一次來聽技術分享，剛好遇見也在做 App 的同學。')},
    {pid:5,img:null,by:'pt',tags:[3,9],title:t('A lap before sunset','操場上的傍晚'),text:t('One slow lap after a long day of classes.','考完試跟朋友來操場，走了一圈，終於有放假的感覺。')},
    {pid:6,img:null,by:'yuyuji',tags:[3,6],title:t('A new route home','從公園繞回家'),text:t('Took a different way home and found a small park.','今天試著從另一條路走回家，意外發現可以坐著休息的小公園。')}
  ].concat(custom);
  let layer,page,stack,pid,story,ownTab,friend,custom,likes,saved,cards,previous,form,search,error,flash,zoom,offset,gesture,round;
  const blank=()=>({img:3,pid:-1,tags:[0,9],title:'',text:'',writing:true});
  function reset(){
    layer=0;page='map';stack=[];pid=0;story=0;ownTab=0;friend=-1;custom=[];likes=new Set();saved=new Set();cards=[];previous=null;round=0;
    form=blank();search='';flash='';error='';zoom=1;offset=[0,0];gesture=null;
  }
  const list=(ids,fn)=>ids.map(fn).join('');
  const shown=()=>stories().map((s,i)=>({...s,id:i})).filter(s=>layer===0?s.by==='Thomas':layer===1?s.by!=='Thomas'&&(friend===-1||s.by===friends[friend]):s.by!=='Thomas');
  const go=(next)=>{stack.push({page,pid,story,ownTab});page=next;};
  function home(n=layer){page='map';layer=n;stack=[];friend=-1;search='';flash='';error='';}
  function back(){
    const was=stack.pop();if(!was)return home();
    page=was.page;pid=was.pid;story=was.story;ownTab=was.ownTab;
  }
  const controls=()=>[t('Personal','個人'),t('Friends','朋友'),t('Community','社群')];
  const titleBar=(tit,right='',left='back')=>`<div class="mj-head">${smallButton(left,'back',t('Back','返回'))}<strong>${tit}</strong>${right||'<i></i>'}</div>`;
  function mapPanel(){
    let markers=[...new Set(shown().map(s=>s.pid))];
    const mark=id=>{
      const place=places()[id], [x,y]=positions[id], pic=layer===1?avatars[friends.indexOf(shown().find(s=>s.pid===id).by)]:icon([0,1,3,4].includes(id)?'fork':'pin',17);
      return `<button type="button" class="mj-marker ${layer===1?'friend':''} ${id===pid&&flash?'marked':''}" style="left:${x}%;top:${y}%" data-do="place-${id}" aria-label="${place}"><i>${pic}</i><span style="--shift:${x>75?'-72%':x<24?'-30%':'-50%'}">${place}</span></button>`;
    };
    return `<div class="mj-map"><div class="map-scenery" style="transform:translate(${offset[0]}px,${offset[1]}px) scale(${zoom});--zoom:${1/zoom}">${scenery}
    <i class="mj-gps"><span>me</span></i>${markers.map(mark).join('')}</div></div>
    <div class="mj-top">
      ${smallButton(['add','friends','swipe'][layer],['plus','people','shuffle'][layer],[t('New journal','新增日誌'),t('Friend list','好友清單'),t('Random posts','隨機貼文')][layer])}
      ${button('search',icon('search',15)+t('Search places…','搜尋地點…'),{cls:'mj-search'})}
      ${smallButton('profile','account',t('Profile','個人頁面'))}</div>
    ${flash||friend>=0?`<div class="mj-flash">${flash||t('Viewing ','正在瀏覽 ')+friends[friend]}${button(friend>=0?'layer-1':'hide',icon('close',15),{title:t('Dismiss','關閉')})}</div>`:''}
    <div class="mj-bottom">
      <div class="mj-gadgets">${smallButton('zoom',zoom===1?'plus':'minus',zoom===1?t('Zoom in','放大地圖'):t('Zoom out','縮小地圖'))}${smallButton('locate','locate',t('Recenter map','回到目前位置'))}</div>
      <div class="mj-tabs">${controls().map((name,i)=>button('layer-'+i,icon(['account','people','community'][i],22,i===2)+name,{selected:i===layer})).join('')}</div>
    </div>`;
  }
  function tagList(row){return `<div class="mj-tags">${row.tags.map(tag=>`<span>${tags()[tag]}</span>`).join('')}</div>`}
  function entry(i){
    let s=stories()[i];
    return button('story-'+i,`${s.img!=null?photo(s.img):`<div class="mj-mini">${icon('read',24)}</div>`}<div><strong>${escapeText(s.title)}</strong><small>${s.by} · ${places()[s.pid]}</small>${tagList(s)}</div>${icon('next',14)}`,{cls:'mj-entry'});
  }
  const empty=msg=>`<p class="mj-empty">${msg}</p>`;
  function deck(i,isDeck){
    const s=stories()[i],on=likes.has(i),kept=saved.has(i);
    return `<article class="mj-story" ${isDeck?'tabindex="0"':''}><h3>${escapeText(s.title)}</h3><small>${s.by} · ${places()[s.pid]}</small>
      ${s.img==null?'':photo(s.img,'full')}
      ${tagList(s)}
      <p>${escapeText(s.text)}</p></article>
      <div class="mj-foot">
       ${isDeck?smallButton('pass','close',t('Skip this post','略過貼文')):button('locatePost',t('Map','看地圖'),{glyph:'map'})}
       ${button('bookmark-'+i,t(kept?'Saved':'Save',kept?'已收藏':'收藏'),{glyph:'bookmark',fill:kept,selected:kept})}
       ${button(isDeck?'like':'heart-'+i,t(on?'Liked':'Like',on?'已喜歡':'喜歡'),{glyph:'heart',fill:on,selected:on,cls:'love'})}
      </div>`;
  }
  const locationRows=ids=>ids.map(id=>button(page==='locations'?'setplace-'+id:'place-'+id,icon('pin',17)+`<span>${places()[id]}</span>`+icon('next',15),{cls:'mj-location'})).join('');
  const matches=()=>[...new Set(shown().map(s=>s.pid))].filter(i=>(places()[i]+' '+shown().filter(s=>s.pid===i).map(s=>s.title).join(' ')).toLowerCase().includes(search.trim().toLowerCase()));
  const results=()=>locationRows(matches())||empty(t('No matching posts in this layer.','這個圖層沒有符合的日誌。'));
  const overview=()=>`<div class="mj-user">${icon('account',46)}<b>Thomas</b><small>${controls()[1]} 3　·　${t('Posts','貼文')} ${2+custom.length}</small></div>`;
  function appContent(){
    if(page==='map')return mapPanel();
    if(page==='add')return titleBar(t('New journal','新增日誌'))+`<div class="mj-scroll">
      <h4>${t('Photo','照片')}</h4>
      <div class="mj-chosen">${photo(form.img,'full')}
        <label>${icon('photo',16)} ${t('Choose file','選擇照片')}<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label>
      </div>
      <div class="mj-photos">${[3,0,1,2].map(i=>button('img-'+i,photo(i),{selected:form.img===i})).join('')}</div>
      <h4>${t('Place','地點')}</h4>
      ${button('locations',icon('pin',17)+`<span>${form.pid<0?t('Choose a place','選擇地點'):places()[form.pid]}</span>`+icon('next',14),{cls:'mj-location'})}
      ${error?empty(error):''}</div><div class="mj-foot">${cta(form.pid<0?'locations':'tags',form.pid<0?t('Choose a place','選擇地點'):t('Choose tags','選擇標籤'))}</div>`;
    if(page==='locations')return titleBar(t('Choose a place','選擇地點'))+`<div class="mj-scroll"><h4>${t('Nearby places','附近的地點')}</h4>${locationRows([0,1,2,3,4,5,6])}</div>`;
    if(page==='tags')return titleBar(t('New journal','新增日誌'))+`<div class="mj-scroll"><h3>${t('Tags','標籤')}</h3>
      ${[t('Place type','類型'),t('Atmosphere','性質／氣氛')].map((name,k)=>`<section class="mj-tagbox"><h4>${name}</h4><div>${tags().map((name,i)=>(i<4?0:1)!==k?'':button('tag-'+i,icon(form.tags.includes(i)?'check':'plus',12)+name,{selected:form.tags.includes(i)})).join('')}</div></section>`).join('')}
      <div class="mj-switch"><span>${t('Include a note','貼文內容')}</span>${button('writing','',{selected:form.writing,title:t('Include a note','加入貼文內容')})}</div>
      </div><div class="mj-foot">${cta('write',t('Continue','下一步'))}</div>`;
    if(page==='write')return titleBar(t('New journal','新增日誌'))+`<div class="mj-scroll"><div class="mj-summary">${photo(form.img)}<div>${places()[form.pid]}${tagList(form)}</div></div>
      <label class="mj-field">${t('Title','標題')}<input name="title" maxlength="34" placeholder="${t('A day in Sanxia','在三峽的一天')}" value="${escapeText(form.title)}"></label>
      ${form.writing?`<label class="mj-field">${t('Note','內容')}<textarea maxlength="250" rows="4" name="text" placeholder="${t('What do you remember?','寫下今天的心情…')}">${escapeText(form.text)}</textarea></label>`:''}
      <p class="mj-info">${t('Preview only. No uploads.','只在這次預覽中顯示。')}</p></div><div class="mj-foot">${cta('publish',t('Post to map','發佈到地圖'))}</div>`;
    if(page==='profile'){
      const mine=stories().flatMap((s,i)=>s.by==='Thomas'?[i]:[]).reverse();
      const ids=[mine,[...likes].reverse(),[...saved].reverse()][ownTab];
      return titleBar(t('Profile','個人頁面'))+`<div class="mj-scroll">${overview()}<div class="mj-segment">${[t('Posts','我的'),t('Likes','愛心'),t('Saved','收藏')].map((name,i)=>button('own-'+i,name,{selected:i===ownTab})).join('')}</div>${ids.map(entry).join('')||empty(t('Try liking or saving a community post.','可以到社群貼文按愛心或收藏。'))}</div>`;
    }
    if(page==='friends')return titleBar(t('Friends','好友'))+`<div class="mj-scroll"><h4>${t('My friends','我的好友')}</h4>${friends.map((n,i)=>button('user-'+i,`<i>${avatars[i]}</i><strong>${n}</strong>${icon('next',15)}`,{cls:'mj-location'})).join('')}</div>`;
    if(page==='user')return titleBar(t('Friend','好友'))+`<div class="mj-scroll"><div class="mj-user"><span>${avatars[friend]}</span><b>${friends[friend]}</b></div>${shown().map(s=>entry(s.id)).join('')}</div><div class="mj-foot">${cta('userMap',t('View their map','查看個人地圖'))}</div>`;
    if(page==='search')return titleBar(t('Search','搜尋'))+`<div class="mj-scroll"><label class="mj-field">${controls()[layer]}<input name="search" type="search" maxlength="50" value="${escapeText(search)}" placeholder="${t('Place or post','輸入地點或日誌標題')}"></label><div id="mj-results">${results()}</div></div>`;
    if(page==='place'){
      return titleBar(t('Place details','地點資訊'))+`<div class="mj-scroll"><h3>${places()[pid]}</h3>${shown().filter(s=>s.pid===pid).reverse().map(s=>entry(s.id)).join('')}</div>`;
    }
    if(page==='story')return titleBar(t('Journal','日誌'))+`<div class="mj-scroll">${deck(story,false)}</div>`;
    if(page==='deck')return titleBar(t('Random posts','隨機貼文'))+`<div class="mj-scroll">${cards.length?deck(cards[0],true):empty(t('You’ve read this set.','這一輪的貼文都看完了。'))+cta('swipe',t('Another round','再看一輪'))}</div>`;
  }


  function guide(){
    const first=shown().find(s=>s.pid===pid);
    const local=layer===0;
    const G=(title,description,actions,slide,active)=>({title,description,actions,slide,active});
    const A=(k,en,zh)=>cta(k,t(en,zh)),B=(k,en,zh)=>cta(k,t(en,zh),true);
    if(page==='add'||page==='locations'){
      if(page==='locations')return G(t('Choose where it happened','這張照片拍在哪裡？'),t('A location groups your visits together. Pick one of the sample places to put this entry on the map.','選一個附近的地點。多次造訪同一個地方時，日誌會收在同一個標記下。'),A('setplace-5','Choose the stadium','選擇臺北大學體育場'),'17',1);
      return G(t('Start with a photo','從一張照片開始'),t('Choose a photo from the slides or one from your device. Add a place to connect the photo to the map.','先試用簡報中的照片，或從裝置選一張照片。選好地點後，就能為這次造訪加上標籤。'),form.pid<0?A('locations','Choose a place','選擇地點'):A('tags','Add tags','加上標籤'),'16–17',1);
    }
    if(page==='tags'&&form.tags.includes(1)&&form.tags.includes(7))return G(t('A café for studying','原來這裡也適合讀書'),t('Two tags describe the same place from different angles. Continue to add a note about your visit.','「咖啡廳」說明地點類型，「適合讀書」則記錄你的感受。下次翻閱時，兩個標籤會一起呈現在日誌裡。'),A('write','Write a note','寫下心情'),'17',1);
    if(page==='tags')return G(t('Describe the atmosphere','這裡適合做什麼？'),t('Place type tells readers where you went. Atmosphere captures whether it felt right for studying, meeting friends or simply resting.','「類型」記錄去了哪裡，「性質／氣氛」記錄當下的感受。試著同時選「咖啡廳」和「適合讀書」。'),A('write','Write the entry','寫日誌'),'17',1);
    if(page==='write')return G(t('Keep a memory on the map','把這一天留在地圖上'),t('Add a title or use the suggested title. Post the entry and open the highlighted pin to find it again.','輸入一個標題，或沿用預設標題。發佈後，點地圖上標出的地點，就能重新讀到這篇日誌。'),A('publish','Post to map','發佈到地圖'),'17',1);
    if(page==='profile')return G(t('Return to your journal','從個人頁面回顧旅程'),t('Your posts, likes and bookmarks have separate tabs. Open an entry and jump back to its place.','「我的」收錄你發佈的日誌，「愛心」和「收藏」分別保留你按讚及想重訪的貼文。打開任一篇就能回到地圖。'),A('layer-0','Personal map','回到個人地圖')+B('swipe','Explore stories','隨機看貼文'),'18–19',0);
    if(page==='friends'||page==='user')return G(t('Explore through a friend','沿著好友的足跡探索'),t('Select a friend to see their posts. Open their personal map to isolate the places they have visited.','點進好友頁面就能讀到對方的貼文。切到他的個人地圖後，地圖只保留這位好友造訪過的地點。'),page==='friends'?A('user-0','View xujk','看看 xujk 的貼文'):A('userMap','View their map','查看好友地圖'),'21–23',2);
    if(page==='deck'&&cards.length&&saved.has(cards[0]))return G(t('Saved to your profile','這篇貼文已經收藏'),t('Open Saved in your profile to revisit this story, or keep swiping through the community.','在個人頁面的「收藏」裡可以找到這一篇。你也可以繼續左右滑動，探索下一個地點。'),A('profileSaved','Saved posts','查看我的收藏')+(previous?B('undo','Undo swipe','復原滑動'):''),'27–28',3);
    if(page==='deck')return G(previous?t(previous.liked?'Added to Likes':'Post skipped',previous.liked?'已加入愛心清單':'已略過上一則貼文'):t('Discover a story first','還沒有目的地？先看故事'),t('Swipe left to pass or right to like a post. Likes appear in Profile. Bookmarks keep a separate list for later.','向左滑過不感興趣的貼文，向右滑就會加入「愛心」。想把地點留到下次旅行，可以按「收藏」。'),(previous?B('undo','Undo swipe','復原滑動'):'')+A('profileLiked','View likes','查看愛心清單'),'27–28',3);
    if(page==='search')return G(t('Find a place or a story','用地點或標題找回日誌'),t('Search looks through the active layer only. Switch layers to view a different set of posts.','搜尋結果會跟著圖層改變。個人地圖只查自己的日誌，社群地圖則會找其他人的貼文。'),A('back','Back to map','回到地圖'),'15',layer===1?2:layer===2?3:0);
    if(page==='place')return G(places()[pid],t('Every entry at this pin appears together. Open a post to read the note, see the photo and explore its tags.','同一地點的日誌會列在一起。打開貼文，就能看到照片、心情和當時留下的標籤。'),first?A('story-'+shown().filter(s=>s.pid===pid).at(-1).id,'Read the post','打開日誌'):'',local?'15':layer===1?'22–23':'26–27',local?0:layer+1);
    if(page==='story')return G(saved.has(story)?t('Post saved','已收進個人收藏'):t('From the story back to the place','從日誌回到地點'),t('The photo and tags preserve the context of this visit. Open the map to see where it happened, or save the story to Profile.','從一張照片和幾個標籤，看看作者為什麼記得這裡。按「看地圖」會回到這篇貼文的位置，收藏後也能從個人頁面找回來。'),A('locatePost','Locate on map','在地圖上查看')+B('profileSaved','Saved posts','我的收藏'),local?'19':'27',local?0:layer+1);
    if(layer===0&&flash===t('Posted to the map','已發佈到地圖'))return G(t('Find the highlighted place','日誌已經出現在地圖上'),t('Open the marked place to read the entry. It is also in your profile under Posts.','點一下有藍色外圈的地點，就能重讀這篇日誌。它也會出現在右上角個人頁面的「我的」清單。'),A('place-'+pid,'Open this place','查看這個地點')+B('profile','Open profile','前往個人頁面'),'17–19',0);
    if(layer===0)return G(t('A pin for every visit','點開地圖上的回憶'),t('The blue dot marks your position. Tap a red marker to read a journal, or use the top-left plus sign to create an entry.','藍點是你的位置。點紅色餐具讀一篇日誌，或按左上角的「＋」記下新的回憶。'),A('place-1','Read a journal','讀一篇日誌')+B('add','New entry','新增日誌'),'14–15',0);
    if(layer===1)return G(friend<0?t('See who has been here','朋友去過哪些地方？'):t('Just one friend’s route','只看 '+friends[friend]+' 的足跡'),t('Avatars replace place markers. Tap one to open a friend’s journal, or use the top-left list to view just one friend’s route.','人像代表好友去過的地方。點地圖上的頭像看貼文，或從左上角的好友清單，挑一位朋友看他的足跡。'),A('friends','Friend list','打開好友清單')+(friend>=0?B('layer-1','All friends','所有好友'):''),'20–23',2);
    return G(t('A place or a surprise?','從地點或隨機貼文開始'),t('Choose a pin to browse stories from that place. For a surprise, try the shuffle icon at the top left.','想知道大家在這裡做什麼，可以點地點看貼文。如果還沒有目的地，試試左上角的交錯箭頭，隨機翻閱其他人的日誌。'),A('swipe','Shuffle posts','隨機看貼文')+B('place-2','Campus posts','校園貼文'),'24–27',3);
  }
  function draw(){
    let dark=['add','locations','tags','write','profile','friends','user'].includes(page);
    stage(root,{app:phone(appContent(),'mj '+(dark?'mj-dark':'')),sections:[['layer-0',t('Personal','個人地圖')],['add',t('Post','新增日誌')],['layer-1',t('Friends','好友足跡')],['layer-2',t('Community','社群探索')]], ...guide(),note:t('Illustrative map of Sanxia. Photos from the project slides. Entries stay in this session.','三峽地圖為示意，範例照片取自專案簡報。日誌只保留在這次預覽。')});
    if(page==='search')root.querySelector('[name=search]')?.focus({preventScroll:true});
  }
  function center(){offset=[0,0];zoom=1;}
  function transform(){
    const map=root.querySelector('.map-scenery');if(!map)return;
    offset=offset.map((n,i)=>{let m=(zoom-1)/2*(i?map.clientHeight:map.clientWidth);return Math.min(m,Math.max(-m,n))});
    map.style.transform=`translate(${offset[0]}px,${offset[1]}px) scale(${zoom})`;
    map.style.setProperty('--zoom',1/zoom);
  }
  function swipe(yes){
    if(!cards.length)return;
    let id=cards.shift();previous={id,liked:yes,old:likes.has(id)};
    if(yes)likes.add(id);
  }
  function act(key){
    const [k,v]=key.split('-'),i=Number(v);
    if(k==='reset')reset();
    if(k==='back'){if(page==='user')friend=-1;back();}
    if(k==='hide')flash='';
    if(k==='layer'){home(i);center()}
    if(k==='zoom'){zoom=zoom===1?1.48:1;offset=[0,0];}
    if(k==='locate')center();
    if(k==='place'){go('place');pid=i;}
    if(k==='story'){go('story');story=i;}
    if(k==='add'){if(page!=='add'){home(0);go('add');form=blank()}}
    if(k==='locations'||k==='tags'||k==='write')go(k);
    if(k==='setplace'){form.pid=i;back();go('tags');}
    if(k==='img'){form.img=i;error='';}
    if(k==='tag'){form.tags=form.tags.includes(i)?form.tags.filter(n=>n!==i):form.tags.concat(i);}
    if(k==='writing')form.writing=!form.writing;
    if(k==='publish'){
      if(page!=='write'||form.pid<0)return;
      custom.push({...form,title:form.title.trim()||t('A day in Sanxia','在三峽的一天'),text:form.writing?form.text.trim():'',by:'Thomas'});
      pid=form.pid;home(0);center();flash=t('Posted to the map','已發佈到地圖');form=blank();
    }
    if(k.startsWith('profile')){go('profile');ownTab=k==='profileLiked'?1:k==='profileSaved'?2:0;}
    if(k==='own')ownTab=i;
    if(k==='search'){search='';go('search');}
    if(k==='friends'){home(1);go('friends');}
    if(k==='user'){go('user');friend=i;}
    if(k==='userMap'){page='map';stack=[];center();}
    if(k==='swipe'){
      home(2);go('deck');previous=null;
      cards=[3,2,5,6,7,4];
      const start=round++>0?0:1;for(let n=cards.length-1;n>start;n--){const j=start+Math.floor(Math.random()*(n+1-start));[cards[n],cards[j]]=[cards[j],cards[n]];}
    }
    if(k==='locatePost'){const s=stories()[story];home(s.by==='Thomas'?0:layer===1?1:2);pid=s.pid;center();flash=places()[pid];}
    if(k==='bookmark'||k==='heart'){const set=k==='bookmark'?saved:likes;set.has(i)?set.delete(i):set.add(i);}
    if(k==='pass'||k==='like')swipe(k==='like');
    if(k==='undo'&&previous){cards.unshift(previous.id);if(!previous.old)likes.delete(previous.id);previous=null;}
    draw();
  }
  root.addEventListener('click',e=>{const key=e.target.closest('[data-do]')?.dataset.do;if(key)act(key);});
  root.addEventListener('input',e=>{
    const n=e.target.name;
    if(n==='title'||n==='text')form[n]=e.target.value;
    if(n==='search'){search=e.target.value;root.querySelector('#mj-results').innerHTML=results();}
  });
  root.addEventListener('change',e=>{
    if(e.target.name!=='photo')return;
    const f=e.target.files?.[0];if(!f)return;
    if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>12*1024*1024){error=t('Choose a PNG, JPG or WebP up to 12 MB.','請選擇 12 MB 內的 PNG、JPG 或 WebP。');draw();return;}
    const old=form,reader=new FileReader();
    reader.onload=()=>{if(form!==old)return;const im=new Image();im.onload=()=>{if(form===old){form.img=reader.result;error='';draw()}};im.onerror=()=>{error=t('Could not read photo.','無法讀取這張照片。');draw()};im.src=reader.result;};
    reader.readAsDataURL(f);
  });
  root.addEventListener('keydown',e=>{
    if(page==='deck'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowRight'?'like':'pass');root.querySelector('.mj-story')?.focus({preventScroll:true});}
    else if(page!=='map'&&e.key==='Escape')act('back');
  });
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
    const card=e.target.closest('.mj-story[tabindex]'),map=e.target.closest('.mj-map');
    if(!card&&!(map&&zoom!==1))return;
    gesture={card,map,x:e.clientX,y:e.clientY,id:e.pointerId,origin:[...offset]};
    (card||map).setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove',e=>{
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(g.map){offset=[g.origin[0]+dx,g.origin[1]+dy];transform();return;}
    g.card.style.transform=`translateX(${dx}px) rotate(${dx*.07}deg)`;
    g.card.style.borderColor=dx>0?'#32b873':'#dd615e';
  });
  function finish(e){
    const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;
    if(g.map)return;
    const dx=e.clientX-g.x;
    g.card.style.transform='';g.card.style.borderColor='';
    if(e.type==='pointerup'&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.clientY-g.y))act(dx>0?'like':'pass');
  }
  root.addEventListener('pointerup',finish);root.addEventListener('pointercancel',finish);
  reset();draw();return draw;
}


// In-memory license lifecycle. No provider, private key, or real currency is involved.
function mountMarket(root){
  const eth=10n**18n;
  let wallet,balances,apps,versions,licenses,latest,tab,fold,form,status,reason,verified,listId,probe;
  const nav=['Marketplace','Free Market','My Purchases','My Creations','Add App'];
  const addr=['0x8626…1199','0x7099…79C8'];
  const who=w=>t('Wallet ','錢包 ')+(w?'B':'A');
  const amount=p=>(p/eth).toString()+'.'+(p%eth).toString().padStart(18,'0').replace(/0+$/,'').padEnd(3,'0');
  const fmt=p=>amount(p)+' ETH';
  const short=id=>id.slice(0,9)+'…'+id.slice(-5);
  const hash=id=>{let n=id*97+12;return '0x'+Array.from({length:8},()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n.toString(16).padStart(8,'0')}).join('')};
  function reset(){
    wallet=0;balances=[10n*eth,10n*eth];latest=null;listId=null;tab=4;fold=matchMedia('(max-width:1010px)').matches;
    apps=[{name:'Tiny Photoshop',id:hash(1),desc:'Image editor',owner:-1}];
    versions=[{app:0,name:'home',price:eth/100n},{app:0,name:'pro',price:eth/20n}];
    licenses=[];status='';reason='';probe=1;verified=null;
    form={name:'Studio Notes',desc:t('A desktop notebook','桌面筆記工具'),id:'',version:'pro',price:'20000000000000000',sale:''};
  }
  const title=v=>escapeText(apps[versions[v].app].name),edition=v=>escapeText(versions[v].name);
  const own=(v,w=wallet)=>licenses.find(l=>l.ver===v&&l.owner===w);
  const E=escapeText;
  const b=(a,s,c='',dis=false)=>button(a,s,{cls:'nb-btn '+c,disabled:dis});
  const I=(n,l,opt='')=>`<label class="nb-input"><span>${l}</span><input autocomplete="off" name="${n}" value="${E(form[n])}" aria-label="${l}" maxlength="${n==='id'?66:n==='name'?28:24}" ${opt}></label>`;
  function shell(){
    const open=!fold;
    return `<div class="nebula ${open?'unfold':''}">
      <div class="nb-chrome"><div><i></i><i></i><i></i></div>nebula</div>
      <div class="nb-body">
        ${open?`<button class="nb-scrim" data-do="menu" aria-label="${t('Close menu','關閉選單')}"></button>
        <div class="nb-nav"><div class="nb-logo"><svg viewBox="0 0 38 38" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9a15 15 0 1 1-2 18C-2 16 18 6 25 11M31 29C20 37 6 28 13 19L17 15l4 8 7-10M5 4v5m-2-2h5"/></svg>NEBULA<br>MARKET</div>
          ${nav.map((n,i)=>button('tab-'+i,n,{selected:tab===i})).join('')}
          <div class="nb-account"><span>${wallet?'B':'A'}</span><div>${addr[wallet]}<br><small>${fmt(balances[wallet])}</small></div></div>
        </div>`:''}
        <div class="nb-content">
          <header>${smallButton('menu','menu',t('Toggle menu','開關選單'))}<strong>${tab===5?'TestPurchase':nav[tab]}</strong>${b('switch',icon('wallet',16)+who(wallet)+icon('next',13),'nb-wallet')}</header>
          <div class="nb-main">
            ${reason?`<p class="nb-warning" role="alert">${reason}</p>`:''}
            ${content()}
          </div>
        </div>
      </div></div>`;
  }
  function content(){
    if(tab===4){
      return `<div class="nb-columns"><div class="nb-card">
        <h3>${t('Add App','新增 App')}</h3>
        ${I('name',t('App name','App 名稱'))}<label class="nb-input"><span>${t('Description','App 描述')}</span><textarea aria-label="${t('App description','App 描述')}" maxlength="140" name="desc" rows="2">${E(form.desc)}</textarea></label>
        ${b('register',t('Add App','新增 App'))}
        ${latest!==null?`<div class="nb-receipt"><b>${icon('check',14)} ${t('Registered','已註冊')} · ${E(apps[latest].name)}</b><code>${apps[latest].id}</code></div>`:''}
        </div><div class="nb-card">
        <h3>${t('Version and price','版本和價格')}</h3>
        ${I('id','App ID',`placeholder="${t('Register an app first','註冊後自動帶入')}"`)}${I('version',t('Version','版本號'))}${I('price',t('Price (Wei)','價格（Wei）'),'inputmode="numeric"')}
        ${b('publish',t('Publish version','提交版本和價格'),'',!form.id.trim())}
        </div></div>`;
    }
    if(tab===3){
      return apps.flatMap((a,i)=>a.owner!==wallet?[]:`<div class="nb-card"><h3>${E(a.name)}</h3><p>${E(a.desc)}</p><code>App ID · ${a.id}</code>
        ${versions.filter(v=>v.app===i).map(v=>`<p>${E(v.name)}　${fmt(v.price)}</p>`).join('')}
        <div class="nb-controls">${b('edition-'+i,t('New version','新增版本'))}</div></div>`).join('') || blank(t('No creations in this wallet.','這個錢包還沒有作品。'),4);
    }
    if(tab===0){
      return [...versions.keys()].reverse().map(i=>{
        const v=versions[i],a=apps[v.app];
        return `<div class="nb-card">
          <div class="nb-row"><h3>${title(i)}</h3><em>${edition(i)}</em></div><p>${E(a.desc)}</p><code title="${a.id}">App ID · ${short(a.id)}</code>
          <div class="nb-row"><strong>${fmt(v.price)}</strong><div class="nb-controls">
          ${b('test-'+i,t('Verify','驗證'))}${own(i)?b('tab-2',t('Owned','已持有')):a.owner===wallet?b('buyas-'+i,t('Switch to ','換到錢包 ')+(wallet?'A':'B')):b('buy-'+i,t('Buy','購買'))}</div></div>
        </div>`;
      }).join('');
    }
    if(tab===5){
      const v=versions[probe];
      return `<div class="nb-card nb-test"><h3>${title(probe)} · ${edition(probe)}</h3>
        <p>${who(wallet)}　${addr[wallet]}</p><code>Software ID · ${apps[v.app].id}</code>
        <div class="nb-controls">${b('verify',t('Check license','驗證授權'))}${b('switch',t('Change wallet','切換錢包'))}</div>
        ${verified!==null?`<div class="nb-result ${verified?'ok':'no'}">${icon(verified?'checkSeal':'close',26)}<strong>${verified?t('Access granted','授權有效，允許啟動'):t('Access denied','沒有此版本授權')}</strong></div>`:''}
        </div>`;
    }
    const sale=tab===1;
    return licenses.filter(l=>sale?l.sale!==null:l.owner===wallet).reverse().map(l=>{
      const i=l.ver,owner=l.owner===wallet,id=l.id;
      return `<div class="nb-card">
        <div class="nb-row"><h3>License ID: ${id}</h3><em>${who(l.owner)}</em></div>
        <p>${title(i)} · Version: ${edition(i)}</p>
        <code>Software ID: ${apps[versions[i].app].id}</code>
        ${l.sale!==null?`<p>${t('Listed','已上架')} · ${fmt(l.sale)}</p>`:''}
        ${listId===id?I('sale',t('Resale price (Wei)','轉售價格（Wei）'),'inputmode="numeric"'):''}
        <div class="nb-controls">
          ${owner?b('test-'+i,t('Verify','驗證授權')):''}
          ${owner?(listId===id?b('confirm-'+id,t('List','確認上架'))+b('cancel',t('Cancel','取消')):b('list-'+id,l.sale!==null?t('Edit price','調整價格'):t('Resell','轉售'))+(l.sale!==null?b('unlist-'+id,t('Unlist','下架')):'')):b('second-'+id,t('Buy license','購入二手授權'),'',!!own(i))}
        </div></div>`;
    }).join('')||blank(sale?t('There are no listings yet.','目前沒有轉售中的授權。'):t('No licenses in this wallet.','目前的錢包尚未持有授權。'),sale&&licenses.some(l=>l.owner===wallet)?2:0);
  }
  function blank(s,to){return `<div class="nb-empty"><p>${s}</p>${b('tab-'+to,nav[to])}</div>`}
  function guide(){
    const next=(key,en,zh,other=false)=>cta(key,t(en,zh),other);
    const market=next('tab-0','View market','前往市集');
    const test=next('test-'+probe,'Test access','測試啟動');
    const walletSwap=next('switch','Switch wallet','切換錢包',true);
    const mine=licenses.find(l=>l.owner===wallet),firstListing=licenses.find(l=>l.sale!==null);
    if(tab===4)return [0,form.id?'12':'9',form.id?t('Price a specific version','同一款 App，可以有不同版本'):t('Register a new application','先替軟體取得一組 ID'),form.id?t('The new ID is filled in. Set a version such as home or pro and a price in Wei. The preview simulates approval on release.','版本表單已帶入 App ID。輸入 home 或 pro 等版本名稱，再以 Wei 定價。同一個 ID 能發佈多個版本，預覽會模擬審核通過。'):t('Enter a name and description, or use the sample. Registration creates a unique App ID. Version and price are entered separately.','用範例名稱或填入自己的軟體名稱和描述。按「新增 App」後，系統會產生一組專屬 ID，接著才能為不同版本定價。'),form.id?next('publish','Publish version','發佈版本'):next('register','Register app','註冊 App')+next('tab-0','Browse apps','直接逛市集',true)];
    if(tab===3)return [0,'10',t('Your creations','開發者的作品集'),t('Each release shares its parent App ID. Add a new version here, or see the existing releases on the market.','各版本共用同一組 App ID。從作品集新增版本，或到官方市集查看已發佈的版本和售價。'),market];
    if(tab===0&&status==='buyer')return [1,'13',t('You are the buyer now','已切換至買家的錢包'),t('The account changed. Buy the selected version and check its License ID in My Purchases.','已換到另一個示範錢包。按下購買後，在 My Purchases 查看這個版本的授權編號。'),next('buy-'+probe,'Buy '+edition(probe),'購買 '+edition(probe))];
    if(tab===0)return [1,'12–13',status==='published'?t('Your release is on the market','新版本已出現在市集'):t('Buy a license for a version','購買指定版本的使用權'),t('Select Verify to try opening the app before you buy. A purchase calls buyLicense in the original contract, creating a unique NFT in the buyer’s wallet.','可以先按「驗證」試著啟動軟體。原作購買時會呼叫 buyLicense，為買家鑄造一張帶有獨立編號的 NFT 授權。'),next('test-'+(versions.length-1),'Check access first','先驗證授權')+walletSwap];
    if(tab===5)return [2,'5, 26',verified===null?t('Verify this wallet','目前的錢包能啟動嗎？'):verified?t('Access granted','驗證通過，可以啟動'):t('Access denied','此錢包無法啟動'),verified===null?t('Verify checks the selected wallet, App ID and version together. Switch accounts to test a different owner.','原作的 verify 會一起核對目前錢包、App ID 和版本。切換錢包後再測一次，就能對照兩位使用者的權限。'):verified?t('This wallet owns license #'+own(probe).id+'. Test the same version with the other wallet or put it up for resale.','這個錢包持有第 '+own(probe).id+' 號授權。試著換另一個錢包驗證同一版本，或將這張授權轉售。'):t('No matching license was found. A different version of this app cannot unlock this release.','找不到與錢包和版本相符的授權。即使擁有同一軟體的其他版本，也無法開啟這個版本。'),(verified===null?next('verify','Verify now','開始驗證'):verified?next('list-'+own(probe).id,'Sell license','轉售這張授權'):market)+walletSwap];
    if(listId!==null)return [3,'14',t('Set a resale price','替手上的授權開價'),t('You decide the price in Wei. Listing keeps the original license in your wallet until a new buyer purchases it.','用 Wei 設定轉售價。掛到自由市場後，成交之前仍由你持有，期間可以調價或下架。'),next('confirm-'+listId,'Confirm listing','確認上架')];
    if(tab===2)return [2,'11',status==='transferred'?t('The owner has changed','授權移轉完成'):mine?t('A license in your wallet','授權已經在錢包裡'):t('Your licenses','我的授權'),status==='transferred'?t('The buyer holds the original License ID. Now check the previous wallet to confirm that access moved.','買家取得原本的 License ID，編號沒有改變。試著切回賣家的錢包，驗證舊持有人還能不能啟動。'):t('My Purchases links each License ID to one App ID and version. Open the verification test or list a license for another buyer.','My Purchases 列出每張授權的編號、軟體 ID 和版本。可以測試啟動，也可以把持有的授權轉售給另一位買家。'),mine?test+next('list-'+(own(probe)||mine).id,'Resell','轉售授權',true):market+walletSwap];
    return [3,'14',t('Transfer the same license','把同一張授權交給下一位買家'),firstListing?t('Switch to the other wallet to buy a listing. The original transferLicense call changes ownership and keeps the License ID.','換到另一個錢包購買二手授權。原作會呼叫 transferLicense 變更持有人，交易前後的 License ID 相同。'):t('List a license from My Purchases first. The seller can change the price or take it off the market until a sale.','先從 My Purchases 選一張授權上架。賣家可在成交前修改價格，或把授權從自由市場下架。'),!firstListing?(mine?next('list-'+mine.id,'List my license','上架我的授權'):market):firstListing.owner===wallet?next('switch','Switch to buyer','切換為買家'):own(firstListing.ver)?walletSwap:next('second-'+firstListing.id,'Buy license #'+firstListing.id,'購入第 '+firstListing.id+' 號授權')];
  }
  function draw(){
    const [active,slide,title,description,actions]=guide();
    stage(root,{app:shell(),klass:'nb-layout',sections:[['tab-4',t('Publish','開發上架')],['tab-0',t('Market','官方市集')],['tab-2',t('Licenses','我的授權')],['tab-1',t('Resale','自由市場')]],active,slide,title,description,actions,
      note:t('Simulated wallets and contract calls. No wallet connection, blockchain transaction or payment.','錢包、合約與金額皆為模擬，無須連接錢包，不會產生交易。')});
  }
  const wei=s=>/^\d{1,24}$/.test(s)&&BigInt(s)>0n?BigInt(s):0n;
  function act(action){
    const [key,value]=action.split('-'),i=Number(value);
    const err=msg=>{reason=msg;draw()};
    reason='';status='';
    const small=matchMedia('(max-width:1010px)').matches;
    let lic=licenses.find(l=>l.id===i);
    if(key==='reset'){reset();draw();return;}
    if(key==='menu'){fold=!fold;draw();return;}
    if(small)fold=true;
    if(key==='tab'){tab=i;listId=null;verified=null;if(tab===2)probe=licenses.find(l=>l.owner===wallet)?.ver??probe;}
    if(key==='switch'){
      wallet=1-wallet;verified=null;listId=null;latest=null;form.id='';
      if(tab===2)probe=licenses.find(l=>l.owner===wallet)?.ver??probe;
    }
    if(key==='register'){
      if(!form.name.trim())return err(t('Enter an app name.','請輸入 App 名稱。'));
      latest=apps.length;apps.push({name:form.name.trim(),desc:form.desc.trim(),owner:wallet,id:hash(latest+1)});
      form.id=apps[latest].id;
    }
    if(key==='edition'){latest=i;form.id=apps[i].id;form.name=apps[i].name;form.desc=apps[i].desc;form.version='';tab=4;}
    if(key==='publish'){
      const a=apps.findIndex(a=>a.id===form.id.trim()&&a.owner===wallet);
      if(a<0)return err(t('Use an App ID registered to this wallet.','請使用這個錢包註冊的 App ID。'));
      if(!form.version.trim()||versions.some(v=>v.app===a&&v.name===form.version.trim()))return err(t('Choose a new version name.','請輸入尚未發佈的版本名稱。'));
      if(!wei(form.price))return err(t('Enter a positive whole price in Wei.','價格請填大於零的整數 Wei。'));
      probe=versions.length;versions.push({name:form.version.trim(),app:a,price:wei(form.price)});tab=0;status='published';form.id='';latest=null;
    }
    if(key==='test'){probe=i;tab=5;verified=null;}
    if(key==='verify')verified=!!own(probe);
    if(key==='buyas'){wallet=1-wallet;probe=i;verified=null;status='buyer';latest=null;form.id='';}
    if(key==='buy'||key==='second'){
      const isNew=key==='buy',v=isNew?i:lic.ver;
      const publisher=apps[versions[v].app].owner;
      const cost=isNew?versions[v].price:lic.sale,seller=isNew?publisher:lic.owner;
      if(!cost||own(v)||seller===wallet)return;
      if(cost>balances[wallet])return err(t('Insufficient demo balance.','示範餘額不足，請調低售價。'));
      balances[wallet]-=cost;if(seller!==-1)balances[seller]+=cost;
      if(isNew)licenses.push({id:licenses.length+1,ver:v,owner:wallet,sale:null});
      else{lic.owner=wallet;lic.sale=null;status='transferred';}
      probe=v;tab=2;listId=null;
    }
    if(key==='list'&&lic?.owner===wallet){listId=i;form.sale=String(lic.sale??(versions[lic.ver].price/2n||1n));tab=2;}
    if(key==='confirm'&&lic?.owner===wallet){
      if(!wei(form.sale))return err(t('Enter a positive resale price in Wei.','轉售價請填入正整數 Wei。'));
      lic.sale=wei(form.sale);listId=null;tab=1;
    }
    if(key==='cancel')listId=null;
    if(key==='unlist'&&lic?.owner===wallet){lic.sale=null;listId=null;tab=2;}
    draw();
    if(key==='register'||key==='edition') {
      const pane=root.querySelector('.nb-main'), dest=pane.querySelector('.nb-card:nth-child(2)');
      if(dest&&dest.getBoundingClientRect().top>pane.getBoundingClientRect().top+60)pane.scrollTop=dest.getBoundingClientRect().top-pane.getBoundingClientRect().top;
    }
  }
  root.addEventListener('input',e=>{if(Object.hasOwn(form,e.target.name)){
    form[e.target.name]=e.target.value;
    if(e.target.name==='id')root.querySelector('.nb-main [data-do="publish"]').disabled=!form.id.trim();
  }});
  root.addEventListener('click',e=>{const key=e.target.closest('[data-do]')?.dataset.do;if(key)act(key);});
  reset();draw();return draw;
}




const questions = () => [
  t('Where does my message go?', '我的訊息會去哪裡？'),
  t('What does TCP do?', 'TCP 做什麼？'),
  t('Why Ollama?', '為什麼用 Ollama？')
];
// Illustrative responses, never sent to an inference endpoint.
function responseFor(message) {
  if (/tcp|socket|傳輸|連線/i.test(message)) return 'tcp';
  if (/ollama|模型|推論|model/i.test(message)) return 'ollama';
  if (/python|伺服器|server/i.test(message)) return 'python';
  if (/雲|資料|哪|訊息|手機|local|where|go|data|message|cloud|phone|flutter/i.test(message)) return 'path';
  if (/hello|嗨|你好|安安|^hi/i.test(message)) return 'hello';
  return 'other';
}
function reply(kind) {
  const messages={
    welcome: t('Hi! I’m LLaMA, your local AI assistant. Ask me about the link between your phone and this computer.','嗨！很高興見到你！我是 LLaMA，你的本機 AI 助理。想知道你的手機怎麼和電腦對話嗎？'),
    path: t('The phone sends your text over the local network. Python passes it to Ollama on the computer, then returns the answer to Flutter.','手機透過區域網路把文字送到電腦，Python 交給本機的 Ollama，收到完整回覆後才傳回 Flutter。'),
    tcp: t('TCP keeps the bytes in order between the phone and the Python server. The app still needs to know where each message ends.','TCP 讓手機和 Python 伺服器依序收發位元組。每則訊息在哪裡結束，仍要由應用程式判斷。'),
    ollama: t('Ollama runs the model on the computer. The phone only needs to send your text and display the result.','Ollama 在電腦上執行語言模型。手機只要送出文字、接收答案，不需要自己載入模型。'),
    python: t('The Python server accepts the phone’s connection, passes a prompt to Ollama and returns the complete answer.','Python 伺服器負責接收手機連線，將問題交給 Ollama，再把完整答案傳回去。'),
    hello:t('Hello! Try asking what TCP does, or disconnect the simulated network and send another message.','嗨！試著問我 TCP 的用途，或切斷模擬連線，再傳一次訊息。'),
    other:t('Your message made the round trip. This preview uses sample replies. Ask about TCP, Python or Ollama to explore the system.','這則訊息已完成往返。這裡使用預設回覆，可以試著問我 TCP、Python 或 Ollama 的用途。')
  };
  return messages[kind];
}
function mountChat(root) {
  let turn, messages, phase, paused, online, draft, timer;
  const running=()=> phase>0 && phase<5;
  function reset() {
    clearTimeout(timer);
    messages=[{greeting:true},{kind:'welcome'}]; turn=null; phase=0; online=true; paused=false; draft='';
  }
  function rows() {
    return [
      [t('Ready for a message','等待訊息'),t('Choose a question or type your own. Pause the trip to inspect one step at a time.','從手機傳送一個問題，看看藍色標記如何沿著路徑移動。按「逐步檢視」就能自己控制每一步。')],
      [t('Flutter sends the prompt','Flutter 送出問題'),t('The iPhone sends text to a Python server over a TCP connection on the local network.','iPhone 將文字透過區域網路上的 TCP 連線送往 Python 伺服器。')],
      [t('Python receives the request','Python 收到請求'),t('The server reads the prompt and passes it to the model running on this computer.','伺服器讀取問題，將文字交給同一台電腦上的模型。')],
      [t('Ollama prepares an answer','Ollama 產生回答'),t('The computer runs the model. The phone waits for a complete answer.','Ollama 在電腦上執行 LLaMA 模型並產生回答。這時手機仍在等待，不需要載入模型。')],
      [t('Python sends the reply','Python 傳回結果'),t('Python receives the full answer and sends it back over the same TCP connection.','Python 取得完整答案，透過原本的 TCP 連線傳回手機。')],
      [t('The answer reaches the phone','手機收到完整回覆'),t('Flutter displays the reply in one bubble. You can now send the next message.','Flutter 一次顯示完整回覆。現在可以再傳送下一則訊息。')]
    ];
  }

  function diagram(){
    const current=[-1,0,1,2,1,0][phase]??-1;
    const parts=['Flutter','Python','Ollama'];
    const direction=phase>3?'returning':'outgoing';
    return `<div class="ai-diagram ${direction}" data-phase="${phase}">
      <div class="ai-devices"><span>iPhone</span><span>${t('Computer','本機電腦')}</span></div>
      <div class="ai-route">
        ${parts.map((name,i)=>`<div class="ai-node ${i===current?'active':''}">
        <div>${icon(['phone','server','model'][i],26)}</div><strong>${name}</strong></div>
        ${i!==2 ? `<div class="ai-wire ${i===0&&!online?'broken':''} ${(i===0&&[1,5].includes(phase))||(i===1&&[2,4].includes(phase))?'lit':''}"><span>${i===0?'TCP':phase>=3?t('Reply','回覆'):t('Prompt','提問')}</span><i></i></div>`:''}`).join('')}
      </div>
    </div>`;
  }
  function draw(){
    const busy=running(),failed=phase===-1;
    let [title,description]=failed?[t('The message is on hold','訊息暫時留在手機上'),t('The TCP connection broke. Reconnect to retry the same message. The conversation will only show the original bubble.','TCP 連線中斷，手機暫時收不到回覆。按「重新連線並重送」後，同一則問題會從第一步重新送出。')]:rows()[phase];
    if(!online&&!failed){title=t('Connection offline','模擬連線已中斷');description=t('Try sending a question while disconnected. Then reconnect to resend it.','試著送出一則訊息，看看當手機連不到電腦時，如何保留並重送問題。');}
    const bubbles=messages.map(m=>`<div class="se-bubble ${m.text||m.greeting?'mine':''}">${m.greeting?t('Hello!','嗨'):m.text?escapeText(m.text):reply(m.kind)}</div>`).join('');
    const content=`<h3>AI ChatBot</h3>
      <div class="se-feed" aria-label="${t('Conversation','聊天紀錄')}">
        ${bubbles}
        ${busy?`<div class="se-bubble waiting">${turn.replay?t('Replaying…','正在重播…'):t('Waiting for a reply…','等待回覆中…')}</div>`:''}
        ${failed?button('retry',t('Reconnect & retry','重新連線並重送'),{glyph:'reset',cls:'ai-retry'}):''}
      </div>
      <div class="se-prompts">${questions().map((q,i)=>button('ask-'+i,q,{disabled:busy||failed})).join('')}</div>
      ${composer(draft,t('Type a message…','輸入訊息…'),busy||failed)}`;
    const before=`<div class="ai-track"><div class="ai-toolbar"><b>${t('Message path','訊息路徑')} ${phase>0?`<span>${phase} / 5</span>`:''}</b>
      ${button('link',online?t('Disconnect','中斷連線'):t('Reconnect','重新連線'),{glyph:online?'wifi':'offline'})}</div>
      ${diagram()}<div class="ai-ticks">${[1,2,3,4,5].map(n=>`<i class="${phase>=n?'done':''}"></i>`).join('')}</div>
    </div>`;
    const actions=(busy?button('pause',paused?t('Resume','繼續'):t('Pause','暫停'),{glyph:paused?'play':'pause',cls:'se-primary'}):
       failed?button('retry',t('Reconnect & retry','重新連線並重送'),{glyph:'reset',cls:'se-primary'}):
       button('run',phase===5?t('Replay','重播流程'):t('Send an example','傳送範例'),{glyph:phase===5?'reset':'send',cls:'se-primary'}))+
       (failed?'':button('step',busy?t('Next step','下一步'):t('Step through','逐步檢視'),{glyph:'next'}));
    stage(root,{app:phone(content,'ai-phone'),klass:'ai-layout',title,description,before,actions,
      note:t('Preset responses and simulated connections. Your messages stay in this browser.','這裡以預設回覆模擬本機連線。訊息只留在瀏覽器中。')});
    moveToLatest(root);
  }

  function schedule() {
    clearTimeout(timer);
    if (running() && !paused) timer=setTimeout(advance,2100);
  }
  function advance() {
    if (!running()) return;
    phase++;
    if (phase===5 && !turn.replay) messages.push({kind:responseFor(turn.text)});
    draw();
    schedule();
  }
  function start(text, manual=false, replay=false) {
    if (!text.trim() || running()) return;
    turn={text:text.trim(),replay};
    if (!replay) messages.push({text:turn.text});
    paused=manual;
    phase=online?1:-1;
    draw();
    schedule();
  }
  root.addEventListener('input',e=>{ if (e.target.name==='message') draft=e.target.value; });
  root.addEventListener('submit',e=>{
    e.preventDefault();
    if (!draft.trim() || phase===-1 || running()) return;
    const message=draft;
    draft='';
    start(message);
  });
  root.addEventListener('click',e=>{
    const key=e.target.closest('[data-do]')?.dataset.do;
    if (!key) return;
    if (key.startsWith('ask-')) return start(questions()[+key.at(-1)]);
    if (key==='run'||key==='step') {
      if (running()) {
        paused=true;
        advance();
      } else if (phase!==-1) {
        start(turn?.text || questions()[0],key==='step',phase===5);
      }
      return;
    }
    if (key==='reset') reset();
    if (key==='pause') paused=!paused;
    if (key==='link' || key==='retry') {
      online=key==='retry' || !online;
      if (!online && running()) phase=-1;
      if (online && phase===-1) { phase=1; paused=false; }
    }
    draw(); schedule();
  });
  reset(); draw();
  return draw;
}



// Invented sequences for exercising the UI. The numbers are not quotes.
const stocks=[
  {id:'2330',en:'TSMC',zh:'台積電',test:/台積|臺積|tsmc|taiwan semi/i,
    closes:[598,604,601,607,609,614,610,607,613,615,623,619,622,630,631,626,619,622,627,634,638,632,636,641,637,642,651,648,653,659]},
  {id:'2317',en:'Hon Hai',zh:'鴻海',test:/鴻海|hon ?hai|foxconn/i,
    closes:[111,112,111.5,112,110,108,107,108.5,109,108,111,112,113.5,112,111,110,112.5,115,116,114,115,113,112,114,113,111,110,111,112,114]},
  {id:'2454',en:'MediaTek',zh:'聯發科',test:/聯發|mediatek/i,
    closes:[912,904,892,890,897,902,908,895,904,908,900,893,897,891,887,894,905,900,903,907,904,898,903,908,914,902,900,895,906,910]}
];
const pct=value=>(value>0?'+':'')+value.toFixed(2)+'%';
const quote=value=>value.toFixed(2);
const nameOf=i=>t(stocks[i].en,stocks[i].zh);
const ratio=(price,base)=>100*(price/base-1);

function parseQuery(source, previous, duration) {
  const line=source.normalize('NFKC');
  const daysMatch=line.match(/(\d+)\s*(?:個?交易日|日|天|-?days?|d\b)/i);
  const days=daysMatch ? Number(daysMatch[1]) : /一個月|一月|month|三十[天日]/i.test(line)?30:/一週|五[天日]|week/i.test(line)?5:/十[天日]/.test(line)?10:duration;
  const codes=line.match(/\d{4,}/g)||[];
  const matches=stocks.flatMap((stock,i)=>stock.test.test(line)||codes.includes(stock.id)?[i]:[]);
  const compare=/比較|對比|vs|compare/i.test(line);
  const periodOnly=line.replace(/(?:近|最近|過去|改成|改為|last|past|the|show|[0-9]+|個?交易日|天|日|days?|d|一個月|一月|month|三十[天日]|一週|五[天日]|week|十[天日]|走勢圖?|[ ?？])/gi,'');
  if (!matches.length && !compare && periodOnly) return null;
  if (![5,10,30].includes(days) || codes.some(code=>!stocks.some(stock=>stock.id===code)) || (!matches.length&&!daysMatch&&!compare&&!/一個月|month|一週|五[天日]|week|十[天日]/i.test(line))) return null;
  const selected=matches.length?matches:[...previous];
  if (compare && selected.length===1) selected.push(previous.find(i=>i!==selected[0])??(selected[0]===0?1:0));
  return {selected,days};
}

const examples=()=>[t('TSMC, 5 days','台積電近五日'),t('Compare 2330 and 2317','比較台積電和鴻海'),t('2330, 30-day trend','台積電 30 日走勢圖'),t('How do I use this?','你可以做什麼？')];
const high=(i,day)=>stocks[i].closes[day]+[1,.5,2][i]*[2,5,6,3,1,4,3][(day+i)%7];
function mountStocks(root){
  let selected,days,at,history,draft,lines,domain,mode,expanded;
  const zero=()=>({selected:[0],days:5,mode:0});
  function reset(){
    ({selected,days,mode}=zero());at=days-1;draft='';history=[{example:0},zero()];expanded=false;
  }
  function stockReply(entry,hIndex){
    const name=idx=>nameOf(idx)+' '+stocks[idx].id;
    if(entry.example!==undefined)return examples()[entry.example];
    if(entry.query)return escapeText(entry.query);
    if(entry.error)return t('Try codes 2330, 2317 and 2454. For this demo, use 5, 10 or 30 trading days.','範例支援台積電 2330、鴻海 2317、聯發科 2454。請輸入 5、10 或 30 個交易日。');
    if(entry.mode===3)return t('Hi! I can look up sample stock prices, compare two or three companies and plot a trend. Try “2330”.','你好！可以輸入「台積電」查近五日價格，也能問「比較鴻海和聯發科」，或請我畫一張走勢圖。');
    const ids=entry.selected,d=entry.days,i=ids[0],cmp=ids.length>1;
    const data=ids.map(n=>stocks[n].closes.slice(-d));
    const start=data[0][0],end=data[0].at(-1);
    const header=`<b>${cmp?t('Company comparison','多家公司比較'):name(i)}</b><small>${t(d+' sessions · sample data','近 '+d+' 個交易日 · 示範資料')}</small>`;
    const call=button('view-'+hIndex,t('Explore chart','查看走勢圖')+icon('next',14),{cls:'st-view'});
    if(entry.mode===2){
      const plots=data.map(a=>a.map(p=>cmp?ratio(p,a[0]):p));
      const max=Math.max(...plots.flat()),min=Math.min(...plots.flat());
      return header+`<svg class="st-inline" viewBox="0 0 228 126" role="img" aria-label="${t('Trend chart','走勢圖')}"><path d="M28 9v99h193" stroke="#969da6" fill="none"/>
        ${[0,1,2,3].map(k=>`<path d="M28 ${10+k*32}H221" stroke="#dde1e8" stroke-width=".8"/><text x="24" y="${13+k*32}" text-anchor="end" font-size="9" fill="#414653">${(max-(max-min)*k/3).toFixed(0)}${cmp?'%':''}</text>`).join('')}
        ${plots.map((a,j)=>`<polyline fill="none" points="${a.map((v,q)=>`${29+189*q/(d-1)},${10+96*(max-v)/(max-min||1)}`).join(' ')}" stroke="var(--series-${ids[j]})" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
        <g font-size="9" fill="#474f5b"><text x="26" y="120">1</text><text x="120" y="120">${Math.ceil(d/2)}</text><text x="207" y="120">${d}</text></g></svg>
        ${ids.map((n,k)=>`<div class="st-summary"><i style="background:var(--series-${n})"></i>${nameOf(n)}　${pct(ratio(data[k].at(-1),data[k][0]))}</div>`).join('')}${call}`;
    }
    if(cmp){
      return header+ids.map((n,k)=>`<div class="st-line-item"><b>${name(n)}</b><span>${quote(data[k][0])} → ${quote(data[k].at(-1))}</span><strong>${pct(ratio(data[k].at(-1),data[k][0]))}</strong></div>`).join('')+call;
    }
    const peak=Math.max(...data[0].map((v,k)=>high(i,k+30-d)));
    const shown=Math.min(d,5);
    return header+`<table><thead><tr><th>${t('Day','交易日')}</th><th>${t('Close','收盤價')}</th><th>${t('High','最高價')}</th></tr></thead>
      <tbody>${data[0].slice(-shown).map((price,j)=>`<tr><td>${t('D'+(d-shown+j+1),'第 '+(d-shown+j+1)+' 日')}</td><td>${quote(price)}</td><td>${quote(high(i,30-shown+j))}</td></tr>`).join('')}</tbody></table>
      <p>${t('Change from day 1: '+pct(ratio(end,start))+'. Highest price: NT$'+quote(peak)+'.',d+' 日收盤漲跌幅為 '+pct(ratio(end,start))+'，期間最高價 '+quote(peak)+' 元。')}</p>${call}`;
  }

  function prepare() {
    const compare=selected.length>1;
    lines=selected.map(i=>{
      const values=stocks[i].closes.slice(-days);
      return {i,values,y:values.map(n=>compare?ratio(n,values[0]):n)};
    });
    const all=lines.flatMap(r=>r.y);
    const lo=Math.min(...all), hi=Math.max(...all);
    const range=hi-lo||1;
    const step=Math.max(0.5,Math.ceil(range/4*2)/2);
    const min=Math.floor(lo/step)*step;
    const max=Math.max(min+step,Math.ceil(hi/step)*step);
    domain={min,max,step,compare};
  }
  const x=n=>n/(days-1)*100;
  const y=v=>100-(v-domain.min)/(domain.max-domain.min)*100;
  const ticks=()=>Array.from({length:Math.round((domain.max-domain.min)/domain.step)+1},(_,n)=>domain.min+n*domain.step);
  function chart() {
    const labels=ticks();
    return `<div class="st-chart">
      <div class="st-unit">${domain.compare?t('Sample data · Change since day 1 (%)','示例數據 · 相對首日漲跌幅（%）'):t('Sample closing price (NT$)','示例收盤價（元）')}</div>
      <div class="st-plot">
        ${labels.map(v=>`<div class="st-guide ${v===0?'zero':''}" style="top:${y(v)}%"><span>${v}</span></div>`).join('')}
        <svg class="st-lines" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true">
          ${lines.map((line,k)=>`<polyline fill="none" stroke="var(--series-${line.i})" points="${line.y.map((v,j)=>`${x(j)*6},${y(v)*2.4}`).join(' ')}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" stroke-width="3" ${k===1?'stroke-dasharray="8 5"':k===2?'stroke-dasharray="2 5"':''}/>`).join('')}
        </svg>
        <div class="st-cursor">${lines.map(line=>`<i style="background:var(--series-${line.i})"></i>`).join('')}</div>
        <input type="range" name="day" aria-label="${t('Trading day','交易日')}" min="1" max="${days}" value="${at+1}" step="1">
        ${[0,Math.floor((days-1)/2),days-1].map(n=>`<span class="st-axis" style="left:${x(n)}%">${t('Day '+(n+1),'第 '+(n+1)+' 日')}</span>`).join('')}
      </div>
    </div>`;
  }
  function readout() {
    const cursor=root.querySelector('.st-cursor');
    cursor.style.left=x(at)+'%';
    const range=root.querySelector('[name=day]');
    range.value=String(at+1);
    const summary=[];
    lines.forEach((line,k)=>{
      cursor.children[k].style.top=y(line.y[at])+'%';
      const n=line.values[at], change=pct(ratio(n,line.values[0]));
      const item=root.querySelector('[data-series="'+line.i+'"]');
      item.querySelector('strong').textContent=quote(n);
      item.querySelector('small').textContent=change;
      item.querySelector('em').textContent=t('High ','高 ')+quote(high(line.i,30-days+at));
      summary.push(nameOf(line.i)+' '+quote(n)+' ('+change+')');
    });
    const day=t('Day '+(at+1),'第 '+(at+1)+' 日');
    root.querySelector('.st-day').textContent=day;
    range.setAttribute('aria-valuetext',day+' · '+summary.join(', '));
  }

  function explain(){
    if(expanded)return [t('Inspect the returned chart','沿著曲線逐日查看'),t('Drag across the chart or use the arrow keys. Day, close, high and change are updated together.','拖曳折線圖，或用方向鍵移動游標。下方會同步顯示當天收盤價、最高價，以及相對第一天的漲跌幅。'),'10–11'];
    if(mode===-1)return [t('Try another query','找不到這個示範代號'),t('The preview supports TSMC, Hon Hai and MediaTek. Please enter one or more of these names and a 5, 10 or 30 day period.','試試台積電、鴻海或聯發科。預覽可同時查這三家公司，區間可選 5、10 或 30 個交易日。'),'8–9'];
    if(mode===3)return [t('A regular conversation','一般問題走另一條路'),t('In the original bot, a general message goes straight to GPT, skipping price lookup and image generation.','原作收到一般問題時，會交給 GPT 直接回答，省下查股價和產生圖片的步驟。這裡用預設訊息示範。'),'8'];
    if(mode===2)return [t('From a question to a LINE chart','把一句話變成折線圖'),t('After GPT identifies the ticker, Python plots the data with pandas and Matplotlib. Cloudinary hosts the chart for LINE. Drag to inspect the sample.','原作由 GPT 辨識股票，Python 用 pandas 整理資料、Matplotlib 繪圖，再透過 Cloudinary 將圖送回 LINE。可拖曳下方曲線查看數值。'),'7–11'];
    if(selected.length>1)return [t('Start every series at zero','不同股價，怎麼放在一起比？'),t('The chart uses each company’s first close as a baseline. Comparing percentage changes puts every series on the same scale.','各家公司股價不同。圖表把各自第一天的收盤價設為基準，改用百分比比較，就能直接對照這段期間的變化。'),'6, 8'];
    if(days!==5)return [t('Compare closing prices and highs','收盤價和盤中高點有多遠？'),t('The line follows the closing price over '+days+' sessions. The table in LINE lists the five latest closes and highs. Move the cursor to read another day.','圖表顯示這 '+days+' 個交易日的收盤價，LINE 列出最近五天的收盤與最高價。移動游標可比較各天數值。'),'5, 8–9'];
    return [t('Ask for a company by name','輸入公司名稱，就能查股價'),t('The original bot identifies the stock, retrieves prices with twstock and returns a summary. Compare the daily high with the close by dragging on the chart.','原作先辨認公司與代號，再透過 twstock 查詢股價。LINE 會列出最近五天的收盤價與最高價，下方可逐日對照。'),'5, 8–9'];
  }
  function draw(){
    prepare();
    const [title,description,slide]=explain();
    const content=`<div class="st-head"><span>${icon('back',18)} 99+</span><b>Open AI</b><span>${icon('search',17)} ${icon('menu',18)}</span></div>
      <div class="se-feed" aria-label="${t('LINE messages','LINE 對話')}">
        <div class="st-label">${t('Demo','示範對話')}</div>
        ${history.map((h,n)=>h.query||h.example!==undefined?`<div class="se-bubble mine">${stockReply(h,n)}</div>`:`<div class="st-message"><div class="st-avatar">${icon('chart',15)}</div><div class="se-bubble">${stockReply(h,n)}</div></div>`).join('')}
      </div>
      <div class="se-prompts">${examples().slice(0,3).map((p,i)=>button('query-'+i,[t('5 days','近五日'),t('Compare','比較公司'),t('30-day chart','30 日走勢')][i])).join('')}</div>
      ${composer(draft,t('Enter name or code','輸入公司或代號')).replace('<input',icon('bubble',19)+'<input')}`;
    const details=`<div class="st-output guide-extras">
      <div class="st-toolbar"><b><span class="st-day"></span></b>
        <div class="st-switch" role="group" aria-label="${t('Period','查詢天數')}">${[5,10,30].map(d=>button('range-'+d,d+t('D',' 天'),{selected:days===d})).join('')}</div>
      </div>
      <div class="st-selection" role="group" aria-label="${t('Companies','比較公司')}">${stocks.map((s,i)=>button('symbol-'+i,`<i style="background:var(--series-${i})"></i>${nameOf(i)} <span>${s.id}</span>`,{selected:selected.includes(i),disabled:selected.length===1&&selected[0]===i})).join('')}</div>
      ${chart()}
      <div class="st-data">${lines.map(line=>`<div data-series="${line.i}"><span>${nameOf(line.i)}</span><strong></strong><em></em><small></small></div>`).join('')}</div>
    </div>`;
    stage(root,{app:phone(content,'st-phone'),klass:'st-layout',sections:[['query-0',t('Quotes','查股價')],['query-1',t('Compare','比較公司')],['query-2',t('Chart','畫走勢圖')],['query-3',t('Chat','一般對話')]],active:mode,title,description,slide,details:mode===3||mode===-1?'':details,actions:mode===3||mode===-1?cta('query-0',t('Try TSMC','試查台積電')):'',
      note:t('Fictional stock data for this preview. No live quotes or investment guidance.','使用虛構數據示範查詢流程，未串接即時行情，不提供投資建議。')});
    if(root.querySelector('.st-output'))readout();
    moveToLatest(root);
  }
  function add(entry){history.push(entry);if(history.length>32)history=history.slice(-32)}
  function show(data){
    selected=[...data.selected];days=data.days;at=days-1;mode=data.mode;expanded=false;
  }
  function run(query,index){
    const previous=selected.slice();
    add(index===undefined?{query}:{example:index});
    expanded=false;
    const isChart=/走勢|趨勢|圖|plot|chart|trend/i.test(query);
    const plainStock=stocks.some(s=>s.test.test(query)||query.includes(s.id));
    const cleaned=query.replace(/幫我|畫一張|畫出|畫|生成|給我|趨勢圖?|走勢圖?|的|請|[！!，,]|chart|plot|trend/gi,'').trim();
    const result=index===0?zero():index===1?{selected:[0,1],days:30}:index===2?{selected:[0],days:30}:parseQuery(cleaned,previous,plainStock?(isChart?30:5):days);
    if(index===3||(!result&&!plainStock&&!/股|[0-9]|走勢|圖|比較|交易|台積|聯發|鴻海|ticker|stock|day|chart/i.test(query))){
      mode=3;add({mode});draw();return;
    }
    if(!result){
      mode=-1;add({error:true});draw();return;
    }
    result.mode=isChart?2:result.selected.length>1?1:0;
    add(result);show(result);draw();
  }
  root.addEventListener('click',e=>{
    const control=e.target.closest('[data-do]');if(!control)return;
    const [key,arg]=control.dataset.do.split('-');
    if(key==='reset')reset();
    if(key==='query')return run(examples()[+arg],+arg);
    if(key==='range'||key==='symbol'){
      if(key==='range')days=+arg;
      if(key==='symbol')selected=selected.includes(+arg)?selected.filter(i=>i!==+arg):[...selected,+arg].sort((a,b)=>a-b);
      if(!selected.length)selected=[0];
      at=days-1;mode=selected.length>1?1:2;expanded=false;
      add({query:selected.map(nameOf).join(t(' & ','、'))+' · '+days+t(' days',' 日')+t(' chart','走勢圖')});
      add({selected:[...selected],days,mode:2});
    }
    if(key==='view'){show(history[+arg]);expanded=true;}
    draw();
    if(key==='view'){
      const range=root.querySelector('[name=day]');range.focus({preventScroll:true});
      if(matchMedia('(max-width:760px)').matches)root.querySelector('.st-output').scrollIntoView({block:'center'});
    }
  });
  root.addEventListener('submit',e=>{e.preventDefault();if(!draft.trim())return;const message=draft.trim();draft='';run(message);});
  root.addEventListener('input',e=>{if(e.target.name==='message')draft=e.target.value;if(e.target.name==='day'){at=+e.target.value-1;readout();}});
  root.addEventListener('pointermove',e=>{
    if(e.target.name!=='day'||e.pointerType!=='mouse'||e.buttons)return;
    const rect=e.target.getBoundingClientRect();
    at=Math.min(days-1,Math.max(0,Math.round((e.clientX-rect.left)/rect.width*(days-1))));
    readout();
  });
  reset();draw();return draw;
}


const projects = [
  {key:'mijing',mount:mountMap,glyph:'map',tab:['Mijing','覓徑 Mijing'],short:['Mijing','覓徑'],
    title:['Mijing','覓徑 <span>Mijing</span>'],type:['iOS · Travel journal','iOS · 旅行日誌'],
    lead:['Mark the places you have been and how they felt, and read the stories friends and other travelers left there.','在地圖上記下去過的地方和當時的心情，也能看朋友和其他人留下的故事。'],
    video:'zAio6N_cqA4',slides:'https://www.canva.com/design/DAG77QQ99j0/sAOFtz3s33IqcJC7K4yD2A/view'},
  {key:'nebula',mount:mountMarket,glyph:'license',tab:['Nebula Market','Nebula Market'],short:['Nebula','Nebula'],
    title:['Nebula Market','Nebula Market'],type:['Desktop · Software licensing','桌面應用程式 · 軟體授權'],
    lead:['A marketplace for software licenses. Each license is an NFT that can be verified and resold.','買賣軟體授權的市集。每份授權是一個 NFT，可以驗證，也可以轉賣。'],
    video:'H5aj_MFhBm4',extra:'uJcP2b_NbDU',slides:'https://www.canva.com/design/DAGmQcP8vx0/yKB8-b4BMJb_f-6iVBpoAA/view'},
  {key:'local-ai-chatbot',mount:mountChat,glyph:'bubble',tab:['Local AI Chatbot','本地 AI 聊天機器人'],short:['Local AI','本地 AI'],
    title:['Local AI Chatbot','本地 AI 聊天機器人'],type:['Flutter · Local inference','Flutter · 本機推論'],
    lead:['Chat from an iPhone with an AI model running on your own computer, without sending messages to a cloud AI service.','用 iPhone 跟自己電腦上的 AI 模型聊天，不必把訊息送到雲端 AI 服務。'],video:'4jLwm5LyvbU'},
  {key:'stock-assistant',mount:mountStocks,glyph:'chart',tab:['StockAI','StockAI 股市小幫手'],short:['StockAI','StockAI'],
    title:['StockAI','股市小幫手 <span>StockAI</span>'],type:['LINE Bot · Data visualization','LINE Bot · 資料視覺化'],
    lead:['Made for family members who already use LINE. Check a price, compare companies, or get a 30-day chart.','做給習慣用 LINE 的家人。問一句話就能查股價、比較幾家公司，或拿到 30 天趨勢圖。'],
    video:'2ZCj3vfZZ0k',slides:'https://www.canva.com/design/DAHJal35urI/cHA8_1RakRQDC7WVqzHfXw/view'}
];

export async function attachDemo(key, hero) {
  const selected = projects.find(p => p.key === key);
  if (!selected || !hero) return;
  const host = document.createElement('div');
  const shadow = host.attachShadow({mode:'open'});
  const response = await fetch(new URL('./demo.css', import.meta.url));
  if (!response.ok) throw Error('Could not load demo styles');
  const styles = document.createElement('style');
  styles.textContent = await response.text();
  const container = document.createElement('div');
  container.className = 'demo';
  container.innerHTML = '<nav class="preview-nav"></nav><div id="demos"></div>';
  shadow.append(styles, container);
  const nav = container.querySelector('nav');
  const panel = container.querySelector('#demos');
  panel.dataset.key = key;
  const root = document.documentElement;
  function navigation() {
    nav.setAttribute('aria-label', t('Software projects','軟體工程專案'));
    nav.replaceChildren(...projects.map(p => {
      const a = document.createElement('a');
      a.href = p.key === 'nebula' ? './nebula.html' : './project.html?id=' + p.key;
      if (p === selected) a.setAttribute('aria-current','page');
      a.setAttribute('aria-label', t(...p.tab));
      a.innerHTML = icon(p.glyph,19) + '<span class="long">' + t(...p.tab) + '</span><span class="short">' + t(...p.short) + '</span>';
      return a;
    }));
  }
  // Initialize off-document so the original project remains usable on failure.
  container.dataset.theme = root.dataset.theme || 'light';
  navigation();
  const redraw = selected.mount(panel);
  const back = hero.querySelector('.back-link');
  const tags = hero.querySelector('.tags');
  hero.replaceChildren(back, host);
  if (tags) hero.append(tags);
  hero.style.paddingBlock = '24px 42px';
  back.style.marginBottom = '6px';
  const feed = panel.querySelector('.se-feed');
  if (feed) feed.scrollTop = feed.scrollHeight;
  let lang = root.lang;
  new MutationObserver(() => {
    container.dataset.theme = root.dataset.theme || 'light';
    if (lang !== root.lang) {
      lang = root.lang;
      navigation();
      redraw();
    }
  }).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
}
