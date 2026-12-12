import { overview, parts, projections } from './parts.js';

const studio=document.querySelector('.studio');
const find=selector=>studio.querySelector(selector);
const buttons=[...studio.querySelectorAll('[data-select]')];
const slider=find('input[type="range"]');
const next=find('[data-next]');
const previous=find('[data-previous]');
const back=find('.return-all');
const power=find('[data-power]');
const inspectButton=find('[data-inspect]');
const views=Object.keys(projections);
const order=Object.keys(parts);
const stills=[...studio.querySelectorAll('img[data-still]')];
let current='exploded', viewer, powered=false;

function setSlider(value){
  slider.value=value;
  slider.style.setProperty('--progress',value+'%');
}

function select(name,manual=false){
  const component=parts[name], projection=projections[name];
  const entry=component||projection||overview;
  if(!manual)setSlider(name==='assembled'||projection ? 0 : 100);
  for(const button of buttons){
    const active=button.dataset.select===name && (!manual||+slider.value===100||+slider.value===0);
    if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed',String(active));
  }
  if(current!==name){
    current=name;
    const all=entry===overview;
    find('.app-shot').hidden=!all;
    find('[data-category]').textContent=entry.category;
    find('[data-name]').textContent=entry.name;
    find('[data-description]').textContent=entry.description;
    const list=projection?views:order;
    find('[data-order]').textContent=all?'': '0'+(list.indexOf(name)+1)+' / 0'+list.length;
    find('.research-link').hidden=!all;
    previous.hidden=back.hidden=all;
    power.hidden=name!=='switch';
    inspectButton.hidden=!component?.inspect;
    inspectButton.setAttribute('aria-pressed','false');
    inspectButton.querySelector('span').textContent=component?.inspect || '';
    previous.setAttribute('aria-label',projection?'Previous view':'Previous part');
    next.textContent=projection?'Next view':all?'Explore the parts':
      name===order.at(-1)?'Reassemble':'Next part';
  }
  if(viewer)viewer.show(name,manual,manual?+slider.value/100:null);
  else {
    for(const img of stills)img.hidden=img.dataset.still!==name;
    studio.dataset.view=name;
  }
}
function flip(on=!powered){
  powered=on;
  power.setAttribute('aria-pressed',String(powered));
  power.querySelector('span').textContent=powered?'Switch on':'Switch off';
  viewer?.setPower(powered);
}
power.addEventListener('click',event=>{
  if(event.target.tagName!=='I')return flip();
  const box=event.target.getBoundingClientRect();
  flip(event.clientX>box.left+box.width/2);
});
inspectButton.addEventListener('click',()=>{
  const part=parts[current];
  const inspect=inspectButton.getAttribute('aria-pressed')!=='true';
  if(current==='port'||current==='base')setSlider(inspect?0:100);
  inspectButton.setAttribute('aria-pressed',String(inspect));
  inspectButton.querySelector('span').textContent=inspect?part.back:part.inspect;
  find('[data-description]').textContent=inspect?part.closeup:part.description;
  viewer?.show(current,false,null,inspect);
});
for(const button of buttons) button.addEventListener('click',()=>{
  select(button.dataset.select);
  if(button.hasAttribute('data-point')||button.hidden)next.focus({preventScroll:true});
});
function step(delta){
  if(Object.hasOwn(projections,current))select(views[(views.indexOf(current)+delta+views.length)%views.length]);
  else if(current===order[0]&&delta===-1)select(order.at(-1));
  else select(order[order.indexOf(current)+delta] || 'assembled');
}
previous.addEventListener('click',()=>step(-1));
next.addEventListener('click',()=>step(1));
slider.addEventListener('input',()=>select(+slider.value===0?'assembled':'exploded',true));
find('[data-home]').addEventListener('click',()=>select('exploded'));
for(const button of studio.querySelectorAll('[data-scale]')){
  button.addEventListener('click',()=>viewer?.scale(1.18**Number(button.dataset.scale)));
}
for(const link of document.querySelectorAll('[data-board]')){
  link.addEventListener('click',()=>{
    select(link.dataset.board);
    find('[data-select="'+link.dataset.board+'"]').focus({preventScroll:true});
  });
}
studio.classList.add('enhanced');

function fallback(){
  viewer=null;
  studio.classList.remove('ready');
  studio.classList.add('static');
  select(current);
}
import('./viewer.js').then(module=>{
  viewer=module.setupViewer(studio,select,fallback,flip);
  studio.classList.add('ready');
  if(current!=='exploded')viewer.show(current,true);
}).catch(fallback);
