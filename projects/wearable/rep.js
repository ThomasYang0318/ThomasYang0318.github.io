// The film is a tracked curl, a view through the optical window, then a
// phone on a bench. Draw the localized graphics against the media clock
// so that both languages use the same footage, even while scrubbing.
export const duration=12;
const clamp=x=>Math.min(1,Math.max(0,x));
function smooth(x,a,b){
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
const white='#fcfdfa', mint='#90f3cd', red='#ff887e', light='#becaca';
const font='Arial, "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
function type(c,text,x,y,size,color=white,weight=500,align='left'){
  c.font=weight+' '+size+'px '+font;
  c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y);
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function trace(c,x,y,w,h,color,head,value,width=4,tip=true){
  c.beginPath();
  const count=Math.ceil(head*220);
  for(let i=0;i<=count;i++){
    const u=Math.min(head,i/220);
    c.lineTo(x+u*w,y-h*value(u));
  }
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
  if(tip)dot(c,x+head*w,y-h*value(head),width*1.65,color);
}
function movement(u){
  return smooth(u,0,.375)-smooth(u,.375,1);
}
function pulse(u){
  const t=4*u%1;
  const lobe=(p,b)=>Math.exp(-(((t-p)/b)**2));
  return lobe(.22,.1)+.33*lobe(.52,.123)+.1*lobe(.73,.18);
}
function wrist(c,t,zh){
  const shade=c.createLinearGradient(0,476,0,800);
  shade.addColorStop(0,'rgba(5,12,17,0)');shade.addColorStop(1,'rgba(3,11,16,.69)');
  c.fillStyle=shade;c.fillRect(0,476,1200,324);
  const u=clamp((t-.57)/4);
  const stage=t<.57||t>=4.57?0:t<2.07?1:2;
  const captions=zh?['啞鈴彎舉','舉起','放下']:['Dumbbell curl','Lift','Lower'];
  type(c,captions[stage],68,640,47,white,600);
  type(c,'IMU',70,722,31,mint,600);
  trace(c,169,714,338,62,'rgba(255,255,255,.31)',1,movement,3,false);
  trace(c,169,714,338,62,mint,u,movement,5);
}
function optics(c,t,zh){
  // The light and traces illustrate sampling, not a recorded PPG signal.
  const u=clamp((t-5.5)/3), head=clamp((u-.05)/.87);
  const x=1200*(.332-.027*u),y=800*.507;
  const power=.18+.82*pulse(head);
  const halo=c.createRadialGradient(x,y,0,x,y,128+u*30);
  halo.addColorStop(0,'rgba(255,115,64,.98)');
  halo.addColorStop(.16,'rgba(251,32,15,.94)');
  halo.addColorStop(.48,'rgba(255,31,19,.47)');
  halo.addColorStop(1,'rgba(255,0,0,0)');
  c.save();c.globalAlpha=.35+.65*power;
  c.fillStyle=halo;c.fillRect(x-160,y-160,320,320);
  c.globalCompositeOperation='lighter';
  dot(c,x,y,6+power*7,'#ffc187');
  c.restore();
  const shadow=c.createLinearGradient(526,0,1180,0);
  shadow.addColorStop(0,'rgba(7,11,15,0)');shadow.addColorStop(.7,'rgba(6,12,15,.88)');
  c.fillStyle=shadow;c.fillRect(526,0,674,800);
  type(c,'PPG',718,294,32,red,600);
  type(c,zh?'光學訊號':'Optical signal',716,360,zh?47:45,white,600);
  trace(c,720,526,389,95,red,head,pulse,5);
}
function record(c,t,zh){
  // Project the readout onto the physical plane of the phone in the last
  // shot. Units below are millimetres, relative to the centre of the glass.
  c.transform(7.73664,1.16757,-1.28825,7.01181,593.72549,605.08099);
  c.globalAlpha=.26+.74*smooth(t,8.5,8.85);
  const u=smooth(t,8.7,9.91);
  type(c,zh?'啞鈴彎舉':'Dumbbell curl',-29,-52,zh?6.5:5.9,white,600);
  type(c,zh?'示意':'Demo',29,-52,3.6,light,500,'right');
  type(c,zh?'1 下':'1 rep',-29,-37.9,9.8,mint,600);
  trace(c,-4,-38,33,7.6,mint,u,movement,.62,false);
  trace(c,-4,-31.6,33,4.5,red,u,pulse,.49,false);
  c.globalAlpha=smooth(t,8.94,9.47);
  for(let i=0;i<2;i++){
    const x=i?3:-29;
    type(c,i?(zh?'放下':'Lower'):(zh?'舉起':'Lift'),x,-22.5,4.35,light);
    type(c,i?'2.5 s':'1.5 s',x,-12.6,7.45,white,600);
  }
  c.globalAlpha=smooth(t,9.3,9.9);
  type(c,zh?'費力程度估計':'Est. effort',-29,.4,4.5,light);
  type(c,'4 / 10',29,.4,5.56,white,600,'right');
  for(let i=0;i<10;i++){
    c.fillStyle=i<Math.round(4*smooth(t,9.46,10.17))?mint:'#344044';
    c.fillRect(-29+i*5.87,5,5.1,2.4);
  }
}
export function drawRep(canvas,time,zh=true){
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/1200,0,0,canvas.height/800,0,0);
  c.clearRect(0,0,1200,800);
  c.save();c.lineCap='round';c.lineJoin='round';
  if(time<5.5)wrist(c,time,zh);
  else if(time<8.5)optics(c,time,zh);
  else record(c,time,zh);
  c.restore();
}

function mountPlayer(player){
  const canvas=player.querySelector('canvas');
  const video=player.querySelector('video');
  if(!canvas.getContext('2d')||!video.canPlayType('video/mp4')||video.error)return;
  const button=player.querySelector('button');
  const slider=player.querySelector('input');
  const timer=player.querySelector('span');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  let zh=root.lang.startsWith('zh'), playing=!reduced.matches;
  let time=0,frame=0,visible=false;
  function render(){
    if(!video.seeking)drawRep(canvas,time,zh);
    slider.value=time;
    slider.style.setProperty('--elapsed',(100*time/duration)+'%');
    const stamp='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:'+duration;
    if(timer.textContent!==stamp)timer.textContent=stamp;
  }
  function action(){
    const state=playing?'pause':time>=duration?'replay':'play';
    if(player.dataset.action===state)return;
    player.dataset.action=state;
    button.setAttribute('aria-label',state[0].toUpperCase()+state.slice(1)+' animation');
  }
  function scheduleFrame(){
    frame=video.requestVideoFrameCallback?.(tick)??requestAnimationFrame(tick);
  }
  function cancelFrame(){
    if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frame);
    else cancelAnimationFrame(frame);
  }
  function tick(now,metadata){
    if(video.paused)return;
    time=metadata?.mediaTime??video.currentTime;
    render();
    scheduleFrame();
  }
  function sync(){
    action();
    if(!video.src)return;
    if(!visible||document.hidden||!playing){video.pause();return;}
    video.play().catch(error=>{
      // An interrupted play request is expected when the player leaves view.
      if(error.name!=='AbortError'){playing=false;action();}
    });
  }
  function toggle(){
    if(time>=duration){video.currentTime=time=0;render();}
    playing=!playing;sync();
  }
  video.addEventListener('play',()=>{
    cancelFrame();scheduleFrame();
  });
  video.addEventListener('pause',cancelFrame);
  video.addEventListener('ended',()=>{
    playing=false;time=duration;render();action();
  });
  function fallback(){
    playing=false;video.pause();
    player.hidden=true;
    player.parentElement.classList.remove('animated');
  }
  video.addEventListener('error',fallback);
  video.addEventListener('seeked',()=>{drawRep(canvas,time,zh);});
  button.addEventListener('click',toggle);
  canvas.addEventListener('click',toggle);
  slider.addEventListener('input',()=>{
    playing=false;
    video.pause();
    time=slider.valueAsNumber;
    if(video.src)video.currentTime=time;
    render();action();
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;sync();}});
  new MutationObserver(()=>{
    const next=root.lang.startsWith('zh');
    if(zh!==next){zh=next;render();}
  }).observe(root,{attributes:true,attributeFilter:['lang']});
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25;
    sync();
  },{threshold:[0,.25]}).observe(player);
  video.muted=true;
  render();action();
  player.hidden=false;
  player.parentElement.classList.add('animated');
  // Static servers that return 200 to a range request can play a clip but
  // refuse to seek in it. Load this small, silent clip once as a local URL.
  const source=video.dataset.src;
  function attach(src){
    video.src=src;
    if(time)video.currentTime=time;
    sync();
  }
  if(source.startsWith('data:')||location.protocol==='file:'){
    attach(source);
  }else{
    fetch(source).then(response=>{
      if(!response.ok)throw new Error('Could not load the wrist shot');
      return response.blob();
    }).then(blob=>{
      const url=URL.createObjectURL(blob);
      window.addEventListener('pagehide',event=>{
        if(!event.persisted)URL.revokeObjectURL(url);
      });
      attach(url);
    }).catch(fallback);
  }
}
const player=document.querySelector('.rep-player');
if(player)mountPlayer(player);
