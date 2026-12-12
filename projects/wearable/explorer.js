import { overview, parts, projections } from './parts.js';
const studio=document.querySelector('.studio');
const find=s=>studio.querySelector(s);
const buttons=[...studio.querySelectorAll('[data-select]')];
const slider=find('input[type="range"]');
const next=find('[data-next]');
const back=find('.return-all');
const photo=find('.reference');
const app=find('.app-shot');
const [openStill,closedStill]=studio.querySelectorAll('.still');
const views=Object.keys(projections);
const order=Object.keys(parts);
let current='exploded', viewer;

function setSlider(value) {
  slider.value=value;
  slider.style.setProperty('--progress',value+'%');
}
function select(name,manual=false) {
  const component=parts[name], projection=projections[name];
  const entry=component||projection||overview;
  if (!manual) setSlider(name==='assembled'||projection ? 0 : 100);
  for (const button of buttons) {
    const active=button.dataset.select===name && (!manual||+slider.value===100||+slider.value===0);
    if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed',String(active));
  }
  if(current!==name) {
    current=name;
    const all=entry===overview;
    app.hidden=!all;
    photo.hidden=!entry.photo;
    if(entry.photo) {
      const [x,y,w,h]=entry.photo;
      const frame=find('.photo-crop');
      frame.style.aspectRatio=w+'/'+h;
      const img=frame.querySelector('img');
      img.style.width=623/w*100+'%';
      img.style.left=-x/w*100+'%';
      img.style.top=-y/h*100+'%';
    }
    find('[data-category]').textContent=entry.category;
    find('[data-name]').textContent=entry.name;
    find('[data-description]').textContent=entry.description;
    const list=projection?views:order;
    find('[data-order]').textContent=all?'': '0'+(list.indexOf(name)+1)+' / 0'+list.length;
    find('.research-link').hidden=!all;
    back.hidden=all;
    next.textContent=projection?'Next view':all?'Explore the parts':
      name===order.at(-1)?'Reassemble':'Next part';
  }
  if(viewer)viewer.show(name,manual,manual?+slider.value/100:null);
  else {
    const closed=name==='assembled'||name==='band'||name==='lid';
    openStill.hidden=closed;
    closedStill.hidden=!closed;
    studio.dataset.view=name;
  }
  if(!manual && component && !studio.classList.contains('ready'))next.focus({preventScroll:true});
}
for(const button of buttons) button.addEventListener('click',()=>{
  const isPin=button.hasAttribute('data-point');
  select(button.dataset.select);
  if(isPin||button.hidden)next.focus({preventScroll:true});
});
next.addEventListener('click',()=>{
  if(Object.hasOwn(projections,current))select(views[(views.indexOf(current)+1)%views.length]);
  else select(order[order.indexOf(current)+1] || 'assembled');
});
slider.addEventListener('input',()=>select(+slider.value===0?'assembled':'exploded',true));
find('[data-home]').addEventListener('click',()=>select('exploded'));
for(const button of studio.querySelectorAll('[data-scale]')){
  button.addEventListener('click',()=>viewer?.scale(1.18**Number(button.dataset.scale)));
}
studio.classList.add('enhanced');

function fallback(){
  viewer=null;
  studio.classList.remove('ready');
  studio.classList.add('static');
  select('exploded');
}
import('./viewer.js').then(module=>{
  viewer=module.setupViewer(studio,select,fallback);
  studio.classList.add('ready');
  if(current!=='exploded')viewer.show(current,true);
}).catch(fallback);
