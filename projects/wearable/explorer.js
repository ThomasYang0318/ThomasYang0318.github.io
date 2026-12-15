import { overview, parts, projections } from './parts.js?v=20261213-1';

const studio=document.querySelector('#device .studio');
const find=selector=>studio.querySelector(selector);
const buttons=[...studio.querySelectorAll('[data-select]')];
const slider=find('input[type="range"]');
const next=find('[data-next]');
const previous=find('[data-previous]');
const back=find('.return-all');
const power=find('[data-power]');
const inspectButton=find('[data-inspect]');
const description=find('[data-description]');
const sources=find('.sources');
const views=Object.keys(projections);
const order=Object.keys(parts);
const stills=[...studio.querySelectorAll('img[data-still]')];
let current='exploded', viewer, powered=false;

function setSlider(value){
  slider.value=value;
  slider.style.setProperty('--progress',value+'%');
}

function renderSources(products=[]){
  const links=products.map(([maker,model,url])=>{
    const item=document.createElement('li');
    const link=document.createElement('a');
    link.href=url;
    link.target='_blank';
    link.rel='noopener noreferrer';
    const label=document.createElement('strong');
    label.textContent=model;
    const brand=document.createElement('span');
    brand.textContent=maker;
    link.append(label,brand);
    item.append(link);
    return item;
  });
  sources.querySelector('ul').replaceChildren(...links);
  sources.hidden=!links.length;
}

const detailStills={band:'band-loop',base:'base-window'};
function detailVisible(){
  return !!detailStills[current] && inspectButton.getAttribute('aria-pressed')==='true';
}
function showStill(){
  const pose=detailVisible()?detailStills[current]:current;
  for(const img of stills)img.hidden=img.dataset.still!==pose;
  studio.dataset.view=current;
}

function select(name,manual=false){
  const component=parts[name], projection=projections[name];
  const entry=component||projection||overview;
  const wrapped=name==='band' && current==='assembled';
  if(!manual)setSlider(name==='assembled'||projection||wrapped ? 0 : 100);
  for(const button of buttons){
    const active=button.dataset.select===name && (!manual||+slider.value===100||+slider.value===0);
    if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed',String(active));
  }
  if(current!==name){
    current=name;
    const all=entry===overview;
    renderSources(entry.sources);
    find('[data-category]').textContent=entry.category;
    find('[data-name]').textContent=entry.name;
    if(name==='ppg'){
      const captions=[entry.description,entry.closeup].map((text,index)=>{
        const span=document.createElement('span');
        span.textContent=text;
        span.setAttribute('aria-hidden',String(index!==0));
        return span;
      });
      description.replaceChildren(...captions);
    }else description.textContent=wrapped?entry.closeup:entry.description;
    const list=projection?views:order;
    find('[data-order]').textContent=all?'': '0'+(list.indexOf(name)+1)+' / 0'+list.length;
    previous.hidden=back.hidden=all;
    power.hidden=name!=='base';
    inspectButton.hidden=!component?.inspect;
    inspectButton.setAttribute('aria-pressed',String(wrapped));
    inspectButton.querySelector('span').textContent=wrapped?entry.back:component?.inspect || '';
    previous.setAttribute('aria-label',projection?'Previous view':'Previous part');
    next.textContent=projection?'Next view':all?'Explore the parts':
      name===order.at(-1)?'Reassemble':'Next part';
  }
  if(viewer)viewer.show(name,manual,manual?+slider.value/100:null,wrapped);
  else showStill();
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
  inspectButton.setAttribute('aria-pressed',String(inspect));
  inspectButton.querySelector('span').textContent=inspect?part.back:part.inspect;
  if(current==='ppg'){
    description.children[0].setAttribute('aria-hidden',String(inspect));
    description.children[1].setAttribute('aria-hidden',String(!inspect));
    return;
  }
  description.textContent=inspect?part.closeup:part.description;
  setSlider(inspect?0:100);
  if(viewer)viewer.show(current,false,null,inspect);
  else showStill();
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
studio.classList.add('enhanced');

function fallback(){
  viewer=null;
  studio.classList.remove('ready');
  studio.classList.add('static');
  showStill();
}
async function start(){
  try{
    const module=await import('./viewer.js?v=20261213-1');
    viewer=module.setupViewer(studio,select,fallback,flip);
    studio.classList.add('ready');
    if(current!=='exploded')viewer.show(current,true,null,detailVisible());
  }catch{fallback();}
}

// Let the introduction paint before loading the 3D renderer.
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    start();
  },{rootMargin:'420px 0px'});
  observer.observe(studio);
}else start();
