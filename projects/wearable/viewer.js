import * as T from './vendor/three.min.js';
import { buildDevice } from './model.js';

const pi = Math.PI;
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => t*t*(3-2*t);
const parts = ['band','lid','cpu','imu','ppg','base'];
const shellParts = new Set(['band','lid','base']);

// A compact procedural studio reflection map keeps the board, glass and contacts
// legible without a downloaded HDR image or a background animation loop.
function studio() {
  const w=256,h=128, pixels=new Float32Array(w*h*4);
  for(let i=0;i<w;i++) for(let j=0;j<h;j++) {
    const u=i/w,v=j/h, sky=Math.max(0,v-.52);
    const light=(x,y,dx,dy)=>{
      const a=Math.abs((u-x)/dx),b=Math.abs((v-y)/dy);
      return Math.exp(-(a**6+b**6));
    };
    const key=light(.18,.72,.14,.08)*4.1;
    const rim=light(.64,.65,.08,.22)*2.7;
    const strip=light(.88,.47,.024,.31)*3;
    const s=.31+sky*1.6+.12*Math.cos(6*pi*v);
    pixels.set([s+key+rim*.76+strip,s+key*.98+rim*.85+strip,s*1.14+key*.92+rim+strip,1],(j*w+i)*4);
  }
  const image=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
  image.mapping=T.EquirectangularReflectionMapping;
  image.needsUpdate=true;
  return image;
}

const strapProgress = spread => ease(clamp(spread/.36,0,1));
function point(model,spread) {
  const open=ease(clamp((spread-.32)/.68,0,1));
  const apart=ease(clamp((spread-.52)/.48,0,1));
  const slide=strapProgress(spread);
  // Keep the loop square to the lid until the keeper has cleared the case.
  const turn=ease(clamp((slide-.61)/.39,0,1));
  model.band.position.set(-87*slide,-6*turn,9*turn);
  model.band.rotation.y=-.59*turn;
  model.band.rotation.z=-.1*turn;
  model.lid.userData.strapShadow.offset.x=-model.band.position.x/73.81;
  model.lid.position.y=12.875+42.8*open;
  model.cpu.position.y=2.25+23.6*apart;
  model.imu.position.set(-14.8,-5.24+.9*apart,.74);
  model.ppg.position.y=-10.25-21.75*apart;
  model.base.position.y=-1.975-59.5*open;
}
// Allow room for the loop as soon as it slides sideways, even on a narrow phone.
function framing(spread) {
  const slide=strapProgress(spread);
  return {x:-24*slide, width:116+74*slide, height:110+24*slide+46*spread};
}
const whole=(spread=1)=>({
  yaw:mix(.835,.54,spread), pitch:mix(.625,.434,spread), spread,
  y:mix(-11,-5,spread), z:1, ...framing(spread)
});
const views={
  assembled:whole(0),
  exploded:whole(1),
  top:{yaw:0,pitch:pi/2,x:0,y:0,z:0,width:88,height:55},
  side:{yaw:0,pitch:0,x:0,y:-2,z:0,width:88,height:43},
  bottom:{yaw:pi,pitch:-pi/2,x:0,y:0,z:0,width:88,height:55}
};
const detailViews = {
  band:{yaw:1.12,pitch:.36,y:-18,width:86,height:99},
  lid:{yaw:.49,pitch:.66,width:99,height:72},
  cpu:{yaw:.28,pitch:1.07,width:89,height:58},
  imu:{yaw:.18,pitch:1.11,width:44,height:31},
  ppg:{yaw:pi-.18,pitch:-1.19,width:87,height:57},
  base:{yaw:.58,pitch:.78,width:108,height:89}
};

export function setupViewer(root,select,fail) {
  const canvas=root.querySelector('canvas');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl) throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.02;
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-100,100,100,-100,.1,1250);
  const ray=new T.Raycaster(), cursor=new T.Vector2();
  scene.environment=studio();
  scene.environmentIntensity=.83;
  scene.add(new T.HemisphereLight(0xfffaff,0xbfd6f4,.56));
  for(const [c,strength,x,y,z] of [[0xfff6ed,2.04,-65,92,36],[0xe3edff,1.42,48,33,-62],[0xfff9f3,.77,6,-50,43]]){
    const sun=new T.DirectionalLight(c,strength);
    sun.position.set(x,y,z);
    scene.add(sun);
  }
  const model=buildDevice();
  for(const layer of Object.values(model))scene.add(layer);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let width=1,height=1, mode='exploded', zoom=1, frame, path, dirty=true, off=false;
  let position={...whole(),...Object.fromEntries(parts.map(id=>[id,1]))};
  const labelButtons = [...root.querySelectorAll('[data-point]')];
  const anchors={lid:[-30,1,2],band:[-10,14,16],cpu:[27,1,4],imu:[12,.5,1],ppg:[29,.4,1],base:[34,5,5]};
  const toScreen=new T.Vector3();
  function labels() {
    const face=mode==='exploded'&&!path&&zoom<=1.15&&position.spread>.96&&
      Math.abs(position.yaw-.54)<.27&&Math.abs(position.pitch-.434)<.16;
    root.classList.toggle('labeled',face);
    for(const el of labelButtons){
      el.hidden=!face;
      if(!face) continue;
      const id=el.dataset.point, left=id==='band'||id==='lid';
      const screen=toScreen.set(...anchors[id]).applyMatrix4(model[id].matrixWorld).project(camera);
      const x=(screen.x+1)*width*.5, y=(1-screen.y)*height*.5;
      // Place the strap label above the loop on compact layouts.
      const vertical=id==='band' && x < el.offsetWidth+68;
      el.toggleAttribute('data-vertical',vertical);
      if(vertical){
        const top=clamp(y-53,23,height-22);
        el.style.left=clamp(x-el.offsetWidth*.5,4,width-el.offsetWidth-4)+'px';
        el.style.top=top+'px';
        el.style.setProperty('--reach',(y-top)+'px');
        continue;
      }
      const clearance=Math.max(27,Math.min(55,width*.079))+(id==='base'?11:0);
      const start=left?Math.max(4,x-clearance-el.offsetWidth):Math.min(width-el.offsetWidth-4,x+clearance);
      el.style.left=start+'px';
      el.style.top=clamp(y,23,height-22)+'px';
      el.style.setProperty('--reach',Math.max(5,left?x-start-el.offsetWidth:start-x)+'px');
    }
  }
  function render() {
    const p=position;
    point(model,p.spread);
    for (const id of parts) {
      model[id].visible=p[id]>.001;
      model[id].scale.setScalar(Math.max(.001,p[id]));
    }
    const r=width/height;
    const size=Math.max(p.height,p.width/r)/zoom;
    camera.left=-size*r/2; camera.right=-camera.left;
    camera.top=size/2; camera.bottom=-camera.top;
    const a=p.yaw, b=clamp(p.pitch,-pi/2+.00001,pi/2-.00001);
    camera.position.set(p.x+500*Math.sin(a)*Math.cos(b),p.y+500*Math.sin(b),p.z+500*Math.cos(a)*Math.cos(b));
    camera.lookAt(p.x,p.y,p.z); camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    labels();
    dirty=false;
  }
  function animate(now) {
    frame=0;
    if(off)return;
    if(path) {
      const f=clamp((now-path.start)/path.duration,0,1);
      for(const k of Object.keys(position)) {
        position[k]=mix(path.from[k],path.to[k],ease(f));
      }
      if(path.assembling) Object.assign(position,framing(position.spread));
      if(f===1)path=null;
      dirty=true;
    }
    if(dirty)render();
    if(path)schedule();
  }
  function schedule(){
    dirty=true;
    if(!off&&!frame)frame=requestAnimationFrame(animate);
  }
  function resize(){
    width=canvas.clientWidth; height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(1850000/(width*height))));
    renderer.setSize(width,height,false);
    schedule();
  }
  function target(name) {
    const part=detailViews[name];
    const next={...whole(0), ...views[name], ...part};
    if(part) {
      point(model,1);
      const loc=model[name].position;
      next.x=loc.x; next.y=loc.y+(part.y||0); next.z=loc.z; next.spread=1;
      if(name==='band')next.yaw+=model.band.rotation.y;
    }
    for(const id of parts) {
      next[id]=part ? +(id===name) : +(!shellParts.has(id)||name==='assembled'||name==='exploded');
    }
    return next;
  }
  function show(name,immediate=false,spread=null) {
    mode=name;zoom=1;
    const next=target(name);
    if(spread!==null)Object.assign(next,whole(spread));
    if(immediate || reduced.matches) { position=next;path=null; }
    else {
      const from={...position};
      from.yaw=next.yaw+Math.atan2(Math.sin(from.yaw-next.yaw),Math.cos(from.yaw-next.yaw));
      const fullView=name==='assembled'||name==='exploded';
      const assembling=fullView && parts.every(id=>from[id]===1);
      path={from,to:next,start:performance.now(),duration:fullView?930:720,assembling};
    }
    root.dataset.view=name;
    schedule();
  }
  function settle(){
    if(path) {position={...path.to}; path=null;}
  }
  function scale(factor){
    settle();
    zoom=clamp(zoom*factor,.66,2.65);
    schedule();
  }
  function rotate(dx,dy) {
    settle();
    position.yaw+=dx;
    position.pitch=clamp(position.pitch+dy,-pi/2,pi/2);
    schedule();
  }
  function hit(x,y){
    const bounds=canvas.getBoundingClientRect();
    cursor.set((x-bounds.left)/bounds.width*2-1,1-(y-bounds.top)/bounds.height*2);
    ray.setFromCamera(cursor,camera);
    return ray.intersectObjects(Object.values(model).filter(layer=>layer.visible),true)[0]?.object.userData.layer;
  }

  let drag=null, pinch=0;
  const pointers=new Map();
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    drag={x:event.clientX,y:event.clientY,moved:pointers.size>1};
    if(pointers.size===2)pinch=distance();
    canvas.classList.add('holding');
  });
  canvas.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId)||!drag)return;
    const x=event.clientX,y=event.clientY;
    const previous=pointers.get(event.pointerId);
    pointers.set(event.pointerId,{x,y});
    if(pointers.size>1){
      const range=distance(); if(pinch>0)scale(range/pinch);pinch=range;return;
    }
    if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<4)return;
    drag.moved=true;
    rotate((previous.x-x)*5.3/width,(y-previous.y)*3.5/height);
  });
  function release(e){
    if(!pointers.delete(e.pointerId))return;
    if(drag&&!drag.moved&&e.type==='pointerup'&&!path) {
      const part=hit(e.clientX,e.clientY);
      if(part&&part!==mode)select(part);
    }
    if(!pointers.size){drag=null;pinch=0;canvas.classList.remove('holding');}
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
  canvas.addEventListener('wheel',e=>{
    if(document.activeElement!==canvas||e.ctrlKey||e.metaKey)return;
    const next=clamp(zoom*Math.exp(-e.deltaY*.0018),.66,2.65);
    if(next===zoom)return;
    e.preventDefault();scale(next/zoom);
  },{passive:false});
  canvas.addEventListener('keydown',e=>{
    const keys={ArrowLeft:()=>rotate(.16,0),ArrowRight:()=>rotate(-.16,0),ArrowUp:()=>rotate(0,.14),
      ArrowDown:()=>rotate(0,-.14),'+':()=>scale(1.16),'=':()=>scale(1.16),'-':()=>scale(1/1.16),
      Home:()=>select('exploded'),Escape:()=>select('exploded')};
    if(e.ctrlKey||e.metaKey||!Object.hasOwn(keys,e.key))return;
    e.preventDefault(); keys[e.key]();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();off=true;fail();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  resize();
  render();
  return {show,scale,rotate};
}
