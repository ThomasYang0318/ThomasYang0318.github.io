import {isFace,segments,relation} from './circuit.js';
import {W,H,parts,links,boardSVG,socketAt} from './prototype.js';
const el=id=>document.getElementById(id);
const bound=(v,a,b)=>Math.min(b,Math.max(a,v));
const hit=([id,topic,x,y,w,h,key])=>`<button type="button" class="target ${id.startsWith('dip')?'lever':''}" data-part="${id}" data-topic="${topic}"
  ${key?`data-key="${key}"`:''} style="left:${100*x/W}%;top:${100*y/H}%;width:${100*w/W}%;height:${100*h/H}%"></button>`;

export function makeBoard(container,activate) {
  container.innerHTML=`<div class="boardView">${boardSVG()}${parts.map(hit).join('')}</div><span id="partHint" hidden></span>`;
  const view=container.querySelector('.boardView');
  const drawing=view.querySelector('.drawing');
  const marker=drawing.querySelector('.holeMarker');
  const buttons=[...view.querySelectorAll('.target')];
  const targets=new Map(buttons.map(btn=>[btn.dataset.part,btn]));
  const bars=[...view.querySelectorAll('[data-seg]')];
  const lenses=[...view.querySelectorAll('[data-lamp-face]')];
  const switches=[...view.querySelectorAll('[data-slider]')];
  const jumpers=[...view.querySelectorAll('[data-link]')].map(node=>[node,links[Number(node.dataset.link)]]);
  const hint=el('partHint');
  const fit=el('zoomFit'), plus=el('zoomIn'),minus=el('zoomOut');
  let selected='',hover='',scale=1,ox=0,oy=0,drag=null,ignoreClick=false,pinch=null,tip='';
  const language=(cn,en)=>document.documentElement.lang==='en'?en:cn;
  const order=new Map(parts.map(([id,topic])=>[id,topic]));
  function related(id) {
    if(id.startsWith('dip'))return ['input'];
    if(id==='display')return ['bDisplay','bDriver'];
    if(id==='encode')return ['encoder'];
    if(id==='compare')return ['lamps','comparator'];
    if(id==='clock')return ['clock','johnson'];
    if(id==='store')return ['memory','memory2','sampleClock'];
    if(id==='valid')return ['check1','check2','check3','check4'];
    return id?[id]:[];
  }
  function highlight() {
    const active=related(hover||selected);
    const trace=active.length>0 && !container.classList.contains('rolling');
    view.classList.toggle('tracing',trace);
    for(const [node,l] of jumpers){
      const match=trace && active.some(id=>l.part===id||l.related.includes(id));
      node.classList.toggle('tracked',match);
    }
    for(const btn of buttons){
      const id=btn.dataset.part;
      btn.classList.toggle('selected',trace&&active.includes(id)&&!id.startsWith('dip'));
    }
  }
  function hideHint(){
    hint.hidden=true;
    tip='';
    marker.setAttribute('display','none');
    if(hover){hover='';highlight()}
  }
  function describe(id,target) {
    if(!target||!id||drag||pinch||container.classList.contains('rolling'))return;
    if(hover!==id){hover=id;highlight()}
    const label=id==='power'?language('電源軌','Power rail'):targets.get(id)?.getAttribute('aria-label');
    if(!label||tip===label)return;
    tip=label;
    marker.setAttribute('display','none');
    hint.textContent=label;
    hint.hidden=false;
    const r=target.getBoundingClientRect(), bounds=container.getBoundingClientRect();
    const hw=hint.offsetWidth/2+4;
    const above=r.top-bounds.top-hint.offsetHeight-7;
    hint.style.left=`${bound((r.left+r.right)/2-bounds.left,hw,bounds.width-hw)}px`;
    hint.style.top=`${bound(above<2?r.bottom-bounds.top+7:above,3,bounds.height-hint.offsetHeight-3)}px`;
  }
  // Track a strip of five internally connected holes under the pointer.
  function inspect(e) {
    if(e.pointerType!=='mouse'||drag||pinch||container.classList.contains('rolling'))return;
    const target=e.target.closest('[data-part],[data-link],[data-passive]');
    if(target){
      const id=target.dataset.part || target.dataset.passive || links[Number(target.dataset.link)].part;
      return describe(id,target);
    }
    if(hover)hideHint();
    const r=view.getBoundingClientRect();
    const sock=socketAt((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);
    if(!sock){hideHint();return}
    marker.removeAttribute('display');
    marker.setAttribute('transform',`translate(${sock.x} ${sock.y})`);
    if(scale<1.4){hint.hidden=true;return}
    hint.textContent=language(`第 ${sock.strip+1} 排　${sock.letter}${sock.column}`,`Strip ${sock.strip+1}   ${sock.letter}${sock.column}`);
    hint.hidden=false;
    const box=container.getBoundingClientRect(), hw=hint.offsetWidth/2+5;
    hint.style.left=bound(e.clientX-box.left,hw,box.width-hw)+'px';
    hint.style.top=bound(e.clientY-box.top-46,3,box.height-40)+'px';
  }
  function locate(){
    ox=bound(ox,1-scale,0);oy=bound(oy,1-scale,0);
    view.style.cssText=`width:${scale*100}%;height:${scale*100}%;left:${ox*100}%;top:${oy*100}%`;
    fit.textContent=Math.round(scale*100)+'%';
    minus.disabled=scale<=1;plus.disabled=scale>=4;
    container.classList.toggle('zoomed',scale>1);
  }
  function zoom(n,fx=.5,fy=.5){
    hideHint();
    const next=bound(n,1,4);
    ox=fx-(fx-ox)*next/scale;oy=fy-(fy-oy)*next/scale;
    scale=next;locate();
  }
  function ensure(target){
    if(!target||scale<=1||!container.clientWidth)return;
    const r=target.getBoundingClientRect(), b=container.getBoundingClientRect();
    if(r.left>b.left+4&&r.top>b.top+4&&r.right<b.right-4&&r.bottom<b.bottom-4)return;
    ox=.5-scale*parseFloat(target.style.left)/100;
    oy=.5-scale*parseFloat(target.style.top)/100;
    locate();
  }
  plus.addEventListener('click',()=>zoom(Math.min(4,Math.round(scale*1.5*10)/10)));
  minus.addEventListener('click',()=>zoom(scale<1.6?1:Math.round(scale/1.5*10)/10));
  fit.addEventListener('click',()=>zoom(1));
  const wires=el('wires');
  function setWires(on){
    wires.setAttribute('aria-pressed',String(on));
    view.classList.toggle('noWires',!on);
    hideHint();
  }
  wires.addEventListener('click',()=>setWires(wires.getAttribute('aria-pressed')!=='true'));
  container.addEventListener('pointermove',inspect);
  container.addEventListener('pointerleave',hideHint);
  container.addEventListener('pointerdown',e=>{
    ignoreClick=false;
    if(scale===1||e.button!==0||!e.isPrimary||e.target.closest('[data-part=push]'))return;
    hideHint();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox,oy};
  });
  container.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||pinch)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<5&&!ignoreClick)return;
    ignoreClick=true;
    container.setPointerCapture(drag.id);
    container.classList.add('dragging');
    ox=drag.ox+dx/container.clientWidth;
    oy=drag.oy+dy/container.clientHeight;
    locate();
  });
  function endDrag(e){
    if(drag?.id===e.pointerId){drag=null;container.classList.remove('dragging')}
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,endDrag);
  function gesture(e) {
    const [a,b]=e.touches,r=container.getBoundingClientRect();
    return {x:((a.clientX+b.clientX)/2-r.left)/r.width,y:((a.clientY+b.clientY)/2-r.top)/r.height,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  }
  container.addEventListener('touchstart',e=>{
    if(e.touches.length!==2)return;
    e.preventDefault();hideHint();drag=null;ignoreClick=true;
    const m=gesture(e);pinch={...m,scale,bx:(m.x-ox)/scale,by:(m.y-oy)/scale};
  },{passive:false});
  container.addEventListener('touchmove',e=>{
    if(e.touches.length!==2||!pinch)return;
    e.preventDefault();
    const m=gesture(e);
    scale=bound(m.d*pinch.scale/Math.max(1,pinch.d),1,4);
    ox=m.x-pinch.bx*scale;oy=m.y-pinch.by*scale;locate();
  },{passive:false});
  for(const event of ['touchend','touchcancel'])container.addEventListener(event,()=>{pinch=null});
  container.addEventListener('click',e=>{
    if(ignoreClick && e.detail){ignoreClick=false;return}
    const target=e.target.closest('[data-part],[data-link],[data-passive]');
    hideHint();
    if(!target){selected='';highlight();return}
    const id=target.dataset.part||target.dataset.passive||links[Number(target.dataset.link)].part;
    if(id==='power')return;
    if(id==='push'){
      if(!target.dataset.part)activate('sampleClock','store');
      return;
    }
    activate(id,order.get(id));
  });
  for(const btn of buttons){
    btn.addEventListener('focus',()=>{
      if(btn.matches(':focus-visible')){ensure(btn);describe(btn.dataset.part,btn)}
    });
    btn.addEventListener('blur',hideHint);
  }
  locate();
  return {
    readout(state,rolling){
      container.classList.toggle('rolling',rolling);
      for(const bar of bars){
        const [side,letter]=bar.dataset.seg;
        bar.classList.toggle('on',isFace(state[side])&&segments[state[side]].includes(letter));
      }
      const i=['>','=','<'].indexOf(relation(state.a,state.b));
      for(const lamp of lenses)lamp.classList.toggle('on',+lamp.dataset.lampFace===i);
    },
    refresh(state,labels,selection){
      for(const item of switches)item.classList.toggle('up',Boolean(state.dip&Number(item.dataset.slider)));
      for(const button of buttons) {
        const id=button.dataset.part;
        button.setAttribute('aria-label',labels[id]);
        if(id.startsWith('dip'))button.setAttribute('aria-pressed',String(Boolean(state.dip&Number(id.slice(-1)))));
      }
      if(!state.manual&&selection==='input')selection='aDisplay';
      if(selected!==selection){
        selected=selection;
        ensure(targets.get(related(selected)[0]));
      }
      highlight();
    },
    reset(){zoom(1);setWires(true);selected='';highlight()},
    hideHint
  };
}
