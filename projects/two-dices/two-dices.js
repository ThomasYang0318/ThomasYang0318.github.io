import {initial, isFace, setSource, setDIP, toggleInput, pulse, finishRoll, stepFace, relation, bits} from './circuit.js';
import {makeBoard} from './breadboard.js';
import {topics, panel, photos, slideFor} from './guide.js';
import {labels, partNames, photoText} from './copy.js';

const $ = id=>document.getElementById(id);
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const systemDark=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>root.dataset.theme==='dark';
const save=(key,value)=>{try{ localStorage.setItem(key,value); }catch{}};
let zh=root.lang!=='en', gallery=false, imageIndex=0;
let topic='compare', selection='', state=initial(), rolling=false;
let ticker=0, timeout=0, held=null, started=0, hasSample=false;
const tr=key=>labels[key][zh?0:1];
const text=(z,e)=>zh?z:e;
const name=(element,value)=>element.setAttribute('aria-label',value);
const press=(element,on)=>element.setAttribute('aria-pressed',String(on));
const useDefaultTheme=!root.dataset.theme;
if(useDefaultTheme) root.dataset.theme=systemDark.matches?'dark':'light';
const board=makeBoard($('mat'),onPart);
const setOfChapters=()=>gallery?photoText.map(a=>a[0][zh?0:1]):topics.map(tr);
const contextSlide=()=>topic==='compare'&&!isFace(state.a)?29:slideFor(topic,selection,state.manual);
const currentIndex=()=>gallery?imageIndex:topics.indexOf(topic);

function updateTheme() {
  press($('theme'),isDark());
  name($('theme'),tr(isDark()?'light':'dark'));
  $('theme').title=tr(isDark()?'light':'dark');
}
function setMenu(open){
  $('nav').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',String(open));
  name($('menu'),tr(open?'closeMenu':'openMenu'));
}
function updateLanguage(){
  root.lang=zh?'zh-TW':'en';
  document.title=text('Two Dices 雙骰子比較電路 — 楊啟宏','Two Dices — Yang Chi Hung');
  document.querySelector('meta[name=description]').content=tr('lead');
  $('language').textContent=text('English','繁中');
  $('language').lang=text('en','zh-TW');
  name($('language'),text('Switch to English','切換為繁體中文'));
  for(const tag of document.querySelectorAll('[data-text]'))tag.textContent=tr(tag.dataset.text);
  for(const id of ['views','hardware','modes','reset','prev','next','nav','zoomIn','zoomOut','zoomFit','closeReal'])name($(id),tr(id));
  for(const id of ['reset','zoomIn','zoomOut','zoomFit'])$(id).title=tr(id);
  $('original').alt=partNames(zh,state).image;
  setMenu($('nav').classList.contains('open'));
  updateTheme();
}
function renderPhotos() {
  const nameAt=i=>photoText[i][0][zh?0:1];
  const altAt=i=>photoText[i][1][zh?0:1];
  const current=$('photo');
  if(current.getAttribute('src')!==photos[imageIndex])current.src=photos[imageIndex];
  current.alt=altAt(imageIndex);
  if(!$('thumbs').childElementCount){
    $('thumbs').innerHTML=photos.map((src,i)=>`<button data-thumb="${i}"><img src="${src}" alt=""><span>${photoText[i][4]}</span></button>`).join('');
  }
  [...$('thumbs').children].forEach((button,i)=>{
    name(button,nameAt(i));press(button,imageIndex===i);
  });
  const [title,description,detail,,slide]=photoText[imageIndex];
  $('detail').innerHTML=`<div class="pageNo">${text(`簡報第 ${slide} 頁`,`Slide ${slide}`)}</div><h2>${title[zh?0:1]}</h2><p class="description">${description[zh?0:1]}</p><p class="description">${detail[zh?0:1]}</p>`;
  $('actions').innerHTML=`<button class="action" data-do="toPart">${slide===33?text('還原成品畫面','Restore original view'):text('在麵包板上試試','Try on the board')}</button>`;
}
function renderBoard(){
  const slide=contextSlide();
  $('seeSlide').textContent=text(`對照簡報第 ${slide} 頁`,`See slide ${slide}`);
  board.readout(state,rolling);
  board.refresh(state,partNames(zh,state),selection);
  $('rollText').textContent=tr(rolling?'rolling':state.manual?'rollB':'roll');
  $('roll').setAttribute('aria-busy',String(rolling));
  for (const button of $('modes').children)press(button,state.manual===(button.dataset.mode==='dip'));
  const [heading,graphic,description,actions='']=panel(state,topic,selection,zh,rolling);
  $('detail').innerHTML=`<h2>${heading}</h2>${graphic}<p class="description">${description}</p>`;
  $('actions').innerHTML=actions;
}

function render(speak=true) {
  const focused=document.activeElement;
  const restore=focused?.matches(':focus-visible')?focused.dataset.do:null;
  const chapters=setOfChapters();
  const index=currentIndex();
  $('hardware').hidden=gallery;
  $('photos').hidden=!gallery;
  $('guide').classList.toggle('photos',gallery);
  $('lead').textContent=tr(gallery?'photoLead':state.manual?'dipLead':'lead');
  document.querySelector('.note span').textContent=tr(gallery?'photoNote':'note');
  for (const button of $('views').children)press(button,gallery===(button.dataset.view==='photos'));
  $('guideName').textContent=tr(gallery?'gallery':'guide');
  $('counter').textContent=`${index+1} / ${chapters.length}`;
  $('chapters').innerHTML=chapters.map((label,i)=>`<button data-jump="${i}" aria-current="${i===index}">${label}</button>`).join('');
  if(gallery)renderPhotos();else renderBoard();
  if(restore){
    const next=document.querySelector(`[data-do="${restore}"]`) || $('actions').querySelector('button') || $('jump');
    next.focus({preventScroll:true});
  }
  if(!speak)$('announcement').textContent='';
  if(speak&&!rolling){
    const result=isFace(state.a)?`A ${state.a} ${relation(state.a,state.b)} B ${state.b}`:text('A 超出點數範圍','A out of range');
    $('announcement').textContent=[$('detail').querySelector('h2').textContent,gallery?'':result,$('detail').querySelector('p').textContent].join(' ');
  }
}
function stop() {
  if(!rolling)return;
  clearInterval(ticker);
  clearTimeout(timeout);
  if(!hasSample)finishRoll(state);
  held=null;
  rolling=false;
  topic=isFace(state.a)?'compare':'input';
  selection=topic==='compare'?'':'input';
}

function settle(){
  if(!rolling)return;
  stop();render();
}
function release(id){
  if(!rolling || held!==id)return;
  held=null;
  const elapsed=performance.now()-started;
  // A tap still shows a short roll. A sustained press latches the last display.
  if(elapsed<240 && !reduced.matches)timeout=setTimeout(settle,620-elapsed);
  else settle();
}
function roll(id=null){
  if(rolling||gallery)return;
  board.hideHint();
  closeMenu();
  held=id;
  started=performance.now();
  hasSample=false;
  rolling=true;
  selection='';
  topic='compare';
  render(false);
  if(!reduced.matches) {
    ticker=setInterval(()=>{
      finishRoll(state);
      hasSample=true;
      board.readout(state,true);
      for(const el of $('detail').querySelectorAll('[data-side]'))el.textContent=state[el.dataset.side];
      for(const el of $('detail').querySelectorAll('[data-bits]'))el.textContent=bits(state[el.dataset.bits]);
      const lamp=['>','=','<'].indexOf(relation(state.a,state.b));
      for(const el of $('detail').querySelectorAll('[data-lamp]'))el.classList.toggle('lit',Number(el.dataset.lamp)===lamp);
    },110);
  }
  if(id===null)timeout=setTimeout(settle,reduced.matches?60:620);
}
for(const button of [$('roll'),$('mat').querySelector('[data-part=push]')]){
  button.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary || rolling)return;
    button.setPointerCapture(event.pointerId);
    $('partHint').hidden=true;
    roll(event.pointerId);
  });
  for(const end of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(end,event=>release(event.pointerId));
  }
  // Keyboard / assistive click. Pointer clicks have already been handled.
  button.addEventListener('click',event=>{if(event.detail===0)roll()});
  button.addEventListener('contextmenu',event=>event.preventDefault());
}
window.addEventListener('blur',settle);
document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()});
document.addEventListener('keyup',event=>{if(event.code==='Space')release('key')});

function setTopic(next,part=next) {
  stop();
  topic=next;
  selection=part;
  render();
}
function onPart(id,next) {
  if (next==='roll')return;
  stop();
  if(id==='input')setSource(state,true);
  if(id.startsWith('dip'))toggleInput(state,Number(id.slice(-1)));
  setTopic(next,id);
}
function changeInput(manual) {
  stop();
  setSource(state,manual);
  setTopic('input');
}
function goTo(index) {
  stop();
  const count=setOfChapters().length;
  const chosen=(index+count)%count;
  if(gallery) {imageIndex=chosen;render()}
  else setTopic(topics[chosen]);
}
function closeMenu(){
  $('chapters').hidden=true;
  $('jump').setAttribute('aria-expanded','false');
}

function interact(id){
  stop();
  if(id==='toPart'){
    gallery=false;
    const [,,,part,page]=photoText[imageIndex];
    if(page===33){state=initial();board.reset();setLocations(false)}
    if(part==='input')setSource(state,page===29);
    const selected=({33:'',31:'comparator',21:topic==='display'?selection:'bDisplay'})[page]??part;
    setTopic(part,selected);
    revealBoard();
    return;
  }
  if(id==='tie'){
    setDIP(state,state.b);
    setTopic('compare','lamps');
    return;
  }
  if(id==='edit'){changeInput(true);return}
  if(id==='result'){setTopic('compare');return}
  if(id==='pulse')pulse(state);
  if(id==='sample')stepFace(state,'a');
  if(id==='capture')stepFace(state,'b');
  if(id==='A'||id==='B'){
    setTopic('display',id.toLowerCase()+'Display');return;
  }
  if(id==='stepDigit'){
    const side=['aDisplay','aDriver'].includes(selection)?'a':'b';
    if(side==='a'&&state.manual){changeInput(true);return}
    stepFace(state,side);
  }
  if(id.startsWith('bit')){
    toggleInput(state,Number(id.slice(-1)));setTopic('input',`dip${id.slice(-1)}`);return;
  }
  if(id.startsWith('code')){
    setDIP(state,Number(id.slice(-1)));setTopic('input');return;
  }
  render();
}
$('camera').addEventListener('click',()=>{
  if(rolling)settle();
  $('real').showModal();
});
$('closeReal').addEventListener('click',()=>$('real').close());
$('real').addEventListener('click',event=>{if(event.target===$('real'))$('real').close()});
$('language').addEventListener('click',()=>{
  zh=!zh;save('portfolio-language',zh?'zh-TW':'en');updateLanguage();render(false);
});
$('theme').addEventListener('click',()=>{
  root.dataset.theme=isDark()?'light':'dark';save('portfolio-theme',root.dataset.theme);updateTheme();
});
$('menu').addEventListener('click',()=>setMenu(!$('nav').classList.contains('open')));
for(const link of $('nav').querySelectorAll('a'))link.addEventListener('click',()=>setMenu(false));
document.addEventListener('click',event=>{
  if($('nav').classList.contains('open')&&!$('nav').contains(event.target)&&!$('menu').contains(event.target))setMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&$('nav').classList.contains('open')){setMenu(false);$('menu').focus();}
});
addEventListener('resize',()=>{if(innerWidth>840)setMenu(false)});
function revealBoard(){
  if(matchMedia('(max-width:920px)').matches){
    const active=gallery?$('photos'):$('hardware');
    if(active.getBoundingClientRect().top<0)active.scrollIntoView({block:'start'});
  }
}
function setGallery(open){
  stop();
  if(!gallery && open)imageIndex=photoText.findIndex((p)=>p[4]===contextSlide());
  gallery=open;
  render();
  revealBoard();
}
$('views').addEventListener('click',e=>{
  const pressed=e.target.closest('[data-view]');
  if(pressed)setGallery(pressed.dataset.view==='photos');
});
$('seeSlide').addEventListener('click',()=>setGallery(true));
$('thumbs').addEventListener('click',e=>{
  const thumb=e.target.closest('[data-thumb]'); if(thumb)goTo(Number(thumb.dataset.thumb));
});
$('modes').addEventListener('click',e=>{
  const mode=e.target.closest('[data-mode]');if(mode)changeInput(mode.dataset.mode==='dip');
});

function setLocations(on){
  $('mat').classList.toggle('locate',on);
  press($('locate'),on);
  if(on)revealBoard();
}
$('locate').addEventListener('click',()=>setLocations($('locate').getAttribute('aria-pressed')!=='true'));
$('reset').addEventListener('click',()=>{stop();state=initial();board.reset();setLocations(false);setTopic('compare','')});
$('prev').addEventListener('click',()=>goTo(currentIndex()-1));
$('next').addEventListener('click',()=>goTo(currentIndex()+1));
$('jump').addEventListener('click',()=>{
  const opening=$('chapters').hidden;
  $('chapters').hidden=!opening;
  if(opening)$('chapters').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
  $('jump').setAttribute('aria-expanded',String(opening));
});
$('chapters').addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target)return;
  closeMenu();$('jump').focus({preventScroll:true});goTo(Number(target.dataset.jump));
});
$('guide').addEventListener('click',e=>{
  const hit=e.target.closest('[data-do]');if(hit)interact(hit.dataset.do);
});
document.addEventListener('click',e=>{if(!e.target.closest('.jump'))closeMenu()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.jump'))closeMenu()});
document.addEventListener('keydown',e=>{
  if($('real').open)return;
  if(e.key==='Escape'&&!$('chapters').hidden){closeMenu();$('jump').focus();return}
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const onRoll=e.target.closest('#roll,[data-part="push"]');
  if(e.code==='Space'&&!gallery&&(onRoll||!e.target.closest('button,a,input,select,textarea,[contenteditable]'))){
    e.preventDefault();if(!e.repeat)roll('key');
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();closeMenu();goTo(currentIndex()+(e.key==='ArrowRight'?1:-1))}
});
updateLanguage();
render(false);

