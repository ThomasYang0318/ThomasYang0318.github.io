import * as T from './vendor/three.min.js';
import { buildDevice, imuX, imuZ, boardZ, baseY, optX, optZ } from './model.js';

const pi = Math.PI;
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => t*t*(3-2*t);
const parts = ['band','lid','cpu','imu','battery','ppg','base'];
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

const phase=(spread,lo,hi)=>ease(clamp((spread-lo)/(hi-lo),0,1));
function strapMotion(t,isolated=false){
  if(isolated){
    // The loose strap needs no clearance above the housing.
    return {open:0,rise:t,slide:t,flat:t};
  }
  return {
    open:phase(t,0,.165),
    rise:phase(t,.16,.36),
    slide:phase(t,.35,.53),
    flat:phase(t,.52,.745)
  };
}
export function positionDevice(model,spread,isolated=false,loose=Number(isolated)) {
  const {open,rise,slide,flat}=strapMotion(spread,isolated);
  const lift=phase(spread,.46,.84), lower=phase(spread,.48,.96);
  const apart=phase(spread,.63,1), middle=-5.24+3.1*apart;
  // The ends separate under the wrist. Keep both vertical in the slots,
  // then ease the full length out of the case before laying it flat.
  model.band.userData.unfold(open,flat,loose);
  model.band.position.set(-94*slide,16.18+111*rise-147*flat,2*flat);
  model.band.rotation.set(.30*flat,.36*flat,0,'YXZ');
  model.lid.userData.strapShadow.offset.x=rise*1.05;
  model.lid.position.y=12.875+42.8*lift;
  model.cpu.position.set(0,2.25+26.1*apart,boardZ);
  model.imu.position.set(imuX,middle,boardZ+imuZ);
  model.battery.position.set(16.36+9.1*apart,middle,boardZ+2.79);
  model.ppg.position.set(0,-10.25-22.5*apart,boardZ);
  model.base.position.y=baseY-59.5*lower;
}

function framing(spread) {
  const {open,rise,slide,flat}=strapMotion(spread);
  return {
    x:mix(-40,-25,flat)*slide,
    y:-11-17*open+82*rise-59*flat,
    width:116+87*slide,
    height:110+48*open+64*rise-30*flat+12*slide*(1-flat)
  };
}
const whole=(spread=1)=>({
  yaw:mix(-.48,.54,phase(spread,.12,.54)), pitch:mix(.34,.434,spread), spread,
  z:1, ...framing(spread)
});
const views={
  assembled:whole(0),
  exploded:whole(1),
  top:{yaw:0,pitch:pi/2,x:0,y:0,z:boardZ,width:88,height:55},
  side:{yaw:0,pitch:0,x:0,y:-2,z:boardZ,width:88,height:43},
  bottom:{yaw:pi,pitch:-pi/2,x:0,y:0,z:boardZ,width:88,height:55}
};
const detailViews = {
  band:{yaw:1.76,pitch:.84},
  battery:{yaw:.35,pitch:.84,width:42,height:33},
  lid:{yaw:.49,pitch:.66,width:99,height:72},
  cpu:{yaw:.28,pitch:1.07,width:89,height:58},
  imu:{yaw:.18,pitch:1.11,width:44,height:31},
  ppg:{yaw:pi-.18,pitch:-1.19,width:87,height:57},
  base:{yaw:-.91,pitch:.58,width:105,height:86}
};

function strapFrame(spread){
  const {flat}=strapMotion(spread,true);
  // Stay below the loop until the tip has passed through the buckle.
  const reveal=phase(flat,.24,.92);
  const dip=phase(flat,.4,.74)*(1-phase(flat,.74,1));
  return {
    x:-94*flat,y:mix(-15,-19.82,flat)-43*flat*(1-flat)-28*dip,z:2*flat,
    yaw:mix(1.06,detailViews.band.yaw,reveal),pitch:mix(-.57,detailViews.band.pitch,phase(flat,.32,1)),
    width:108+158*reveal+125*reveal*(1-reveal),height:103+31*reveal+134*reveal*(1-reveal)
  };
}

export function setupViewer(root,select,fail,flip) {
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
  // Isolate the material opacity per layer. Scaling a PCB would sweep the
  // header sideways through the IMU when changing to an individual part.
  for(const layer of Object.values(model)){
    layer.traverse(child=>{
      if(!child.isMesh)return;
      child.material=child.material.clone();
      child.userData.surfaceOpacity=child.material.opacity;
    });
    scene.add(layer);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let width=1,height=1, mode='exploded', zoom=1, frame, path, dirty=true, off=false;
  let position={...whole(),loose:0,...Object.fromEntries(parts.map(id=>[id,1]))};
  const labelButtons = [...root.querySelectorAll('[data-point]')];
  const anchors={
    lid:[25,1,1],band:[4,0,53],cpu:[27,1,-4],imu:[-10,.5,0],
    battery:[10,2.9,-2],ppg:[29,.4,1],base:[34,5,5]
  };
  const screenPoint=new T.Vector3();
  function project(layer,local){
    const s=screenPoint.set(...local).applyMatrix4(model[layer].matrixWorld).project(camera);
    return [(s.x+1)*width*.5,(1-s.y)*height*.5];
  }
  function labels() {
    const face=mode==='exploded'&&!path&&zoom<=1.15&&position.spread>.96&&
      Math.abs(position.yaw-.54)<.24&&Math.abs(position.pitch-.434)<.14;
    root.classList.toggle('labeled',face);
    for(const el of labelButtons){
      el.hidden=!face;
      if(!face)continue;
      const id=el.dataset.point, left=el.classList.contains('left-label');
      const [x,y]=project(id,anchors[id]);
      const distance={base:1.23,battery:1.07,imu:.55,band:.84}[id]||1;
      const clearance=Math.max(25,Math.min(55,width*.079))*distance;
      const start=left?Math.max(4,x-clearance-el.offsetWidth):Math.min(width-el.offsetWidth-4,x+clearance);
      el.style.left=start+'px';
      el.style.top=clamp(y,23,height-22)+'px';
      el.style.setProperty('--reach',Math.max(4,left?x-start-el.offsetWidth:start-x)+'px');
    }
  }
  const control=model.base.getObjectByName('switch');
  const actuator=control.getObjectByName('rocker');
  let switchMotion=null;
  actuator.rotation.y=-.19;
  function setPower(on){
    const tilt=on ? .19 : -.19;
    if(reduced.matches){actuator.rotation.y=tilt;switchMotion=null;}
    else switchMotion={from:actuator.rotation.y,to:tilt,start:performance.now()};
    schedule();
  }
  function render() {
    const p=position;
    positionDevice(model,p.spread,path?.followStrap,p.loose);
    for (const id of parts) {
      const layer=model[id], opacity=p[id];
      layer.visible=opacity>.001;
      if(!layer.visible || layer.userData.opacity===opacity)continue;
      layer.userData.opacity=opacity;
      layer.traverse(child=>{
        if(!child.isMesh)return;
        const m=child.material;
        // Keep the clear window clear after each assembly or detail transition.
        m.opacity=child.userData.surfaceOpacity*opacity;
        const fade=m.opacity<.999;
        if(m.transparent!==fade){m.transparent=fade;m.needsUpdate=true;}
      });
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
      // When leaving a detail, first reveal the rest of the stationary
      // assembly. Both directions then use exactly the slider's camera path.
      const focus=path.restore?phase(f,0,.3):ease(f);
      // The loop relaxes only after the case fades. Seat the fabric
      // again before showing the case on the way back.
      const seat=path.from.loose>path.to.loose && path.from.spread===0;
      for(const k of Object.keys(position)){
        let t=focus;
        if(k==='loose')t=seat?phase(f,0,path.restore ? .15 : .45):phase(f,.3,1);
        if(parts.includes(k) && !path.to[k])t=phase(f,0,.3);
        if(seat && k!=='band' && parts.includes(k))t=phase(f,path.restore ? .15 : .45,path.restore ? .3 : 1);
        position[k]=mix(path.from[k],path.to[k],t);
      }
      if(path.assembling){
        const movement=path.restore?phase(f,.3,1):ease(f);
        const framed=whole(mix(path.from.spread,path.to.spread,movement));
        for(const key of Object.keys(framed)){
          position[key]=mix(path.from[key],framed[key],path.restore?focus:1);
        }
        if(!path.restore){
          const start=whole(path.from.spread);
          position.yaw+=(path.from.yaw-start.yaw)*(1-movement);
          position.pitch+=(path.from.pitch-start.pitch)*(1-movement);
        }
      }
      if(path.followStrap)Object.assign(position,strapFrame(position.spread));
      if(f===1)path=null;
      dirty=true;
    }
    if(switchMotion){
      const t=clamp((now-switchMotion.start)/155,0,1);
      actuator.rotation.y=mix(switchMotion.from,switchMotion.to,ease(t));
      if(t===1)switchMotion=null;
      dirty=true;
    }
    if(dirty)render();
    if(path||switchMotion)schedule();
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
  function target(name,inspect) {
    const part=detailViews[name];
    const next={...whole(0), ...views[name], ...part, loose:Number(name==='band')};
    const fitted=inspect && (name==='base'||name==='band');
    if(part) {
      next.spread=fitted?0:1;
      positionDevice(model,next.spread);
      const loc=model[name].position;
      next.x=loc.x; next.y=loc.y+(part.y||0); next.z=loc.z+(part.z||0);
      if(name==='base' && fitted)Object.assign(next,{yaw:-.12,pitch:-1.49,width:94,height:76});
      if(name==='band')Object.assign(next,strapFrame(next.spread));
      if(name==='ppg' && inspect){
        next.x+=optX; next.y-=1.78; next.z+=optZ;
        next.yaw=pi-.055; next.pitch=-1.405; next.width=38; next.height=38;
      }
    }
    for(const id of parts) {
      if(part)next[id]=+(id===name || (fitted && name==='base' && id==='ppg'));
      else next[id]=+(!shellParts.has(id)||name==='assembled'||name==='exploded');
    }
    return next;
  }
  function show(name,immediate=false,spread=null,inspect=false) {
    const wholeBefore=(mode==='assembled'||mode==='exploded')&&!path;
    const followStrap=name==='band'&&mode==='band';
    mode=name;
    if(spread===null||!wholeBefore)zoom=1;
    const next=target(name,inspect);
    if(spread!==null){
      Object.assign(next,whole(spread));
      // Scrubbing keeps the visitor's chosen viewing angle and zoom.
      if(wholeBefore){
        const standard=whole(position.spread);
        next.yaw+=position.yaw-standard.yaw;
        next.pitch=clamp(next.pitch+position.pitch-standard.pitch,-pi/2,pi/2);
      }
    }
    if(immediate || reduced.matches) { position=next;path=null; }
    else {
      const from={...position};
      from.yaw=next.yaw+Math.atan2(Math.sin(from.yaw-next.yaw),Math.cos(from.yaw-next.yaw));
      const fullView=name==='assembled'||name==='exploded';
      const assembling=fullView && from.spread!==next.spread;
      const restore=assembling && parts.some(id=>from[id]<1);
      const duration=restore?2450:assembling?1750:followStrap?1400:760;
      path={from,to:next,start:performance.now(),duration,assembling,restore,followStrap};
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
    // Let a visitor select the optical board through its clear cover.
    const hits=ray.intersectObjects(Object.values(model).filter(layer=>layer.visible),true);
    return hits.find(hit=>hit.object.name!=='ppg-window')||hits[0];
  }

  let drag=null, pinch=0;
  const pointers=new Map();
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  // A gesture may begin on a callout as well as on the canvas. Capture on
  // a stable parent so a moving or hidden label cannot interrupt a pinch.
  const surface=canvas.closest('.device-stage')||canvas;
  surface.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const pin=event.target.closest('[data-point]');
    if(!pin && event.target!==canvas)return;
    const capture=pin?surface:canvas;
    capture.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,pin});
    drag={x:event.clientX,y:event.clientY,moved:pointers.size>1};
    if(pointers.size===2)pinch=distance();
    canvas.classList.add('holding');
  });
  surface.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId)||!drag)return;
    const x=event.clientX,y=event.clientY;
    const previous=pointers.get(event.pointerId);
    pointers.set(event.pointerId,{x,y,pin:previous.pin});
    if(pointers.size>1){
      const range=distance(); if(pinch>0)scale(range/pinch);pinch=range;return;
    }
    if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<4)return;
    drag.moved=true;
    rotate((previous.x-x)*5.3/width,(y-previous.y)*3.5/height);
  });
  function release(e){
    const start=pointers.get(e.pointerId);
    if(!pointers.delete(e.pointerId))return;
    if(drag&&!drag.moved&&e.type==='pointerup'&&!path) {
      if(start.pin){
        // Capture retargets the native click to the surface. Keyboard
        // activation continues to use the button's own click listener.
        if(e.target===surface)start.pin.click();
      }else{
        const picked=hit(e.clientX,e.clientY);
        const part=picked?.object.userData.layer;
        if(mode==='base' && (picked?.object.parent===actuator||picked?.object.parent===control)){
          const x=control.worldToLocal(picked.point).x;
          flip?.(Math.abs(x)<1.25 ? undefined : x>0);
        }else if(part&&part!==mode)select(part);
      }
    }
    if(!pointers.size){drag=null;pinch=0;canvas.classList.remove('holding');}
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,release);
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
  return {show,scale,rotate,setPower};
}
