// One repetition, drawn from one clock. The waveforms and effort rating are
// illustrative. The two phase times follow the motion of the forearm.
export const duration=12;
const pi=Math.PI, tau=2*pi;
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const progress=(x,a,b)=>clamp((x-a)/(b-a));
const phase=(x,a,b)=>{const u=progress(x,a,b);return u*u*(3-2*u);};
const down=.684, up=-1.025;
const liftStart=.48, peak=liftStart+1.5, finish=peak+2.5;
const ink='#0b1321', paper='#fff6df', coral='#ff7144', mint='#69f0d4';
const skin='#efa16e', light='#ffca8e', shade='#be614e', deep='#743e47';
const font='Arial, "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
const paths=new Map();
function drawPath(c,d,fill,edge,width=4){
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path);}
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path);}
}
function line(c,x,y,x2,y2,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function ellipse(c,x,y,rx,ry,fill,stroke,width=3){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
function round(c,x,y,w,h,r,fill,stroke,width=3){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
function type(c,s,x,y,size,color=paper,weight=700,align='left'){
  c.font=weight+' '+size+'px '+font;
  c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
}
function fade(c,amount,fn){
  if(amount<=0)return;
  c.save();c.globalAlpha*=amount;fn();c.restore();
}
function dots(c,x,y,w,h,size,step,col){
  c.fillStyle=col;c.beginPath();
  for(let r=0;r*step<h;r++){
    for(let i=0;i*step<w;i++){
      const a=x+i*step+(r%2)*step*.5,b=y+r*step;
      const radius=size*(1-.95*i*step/w);
      c.moveTo(a+radius,b);c.arc(a,b,radius,0,tau);
    }
  }
  c.fill();
}

// The drawing is layered at the shoulder, elbow and grip. The elbow stays
// planted while the biceps shorten and the hand follows a circular arc.
function athlete(c,flex){
  const p=(d,f,s,w)=>drawPath(c,d,f,s,w);
  // Far arm, neck and jersey.
  p('M89 278Q-54 277 -67 545L-85 845H70L165 391Z',shade,ink);
  p('M130 120Q136 211 77 230L144 323L263 292L242 181Z',skin,ink,6);
  p('M143 150L235 183L245 241L224 269L180 213L131 191Z',shade);
  p('M167 165L239 211L241 237L211 233Z',deep);
  p('M-37 308Q-9 260 91 213Q113 251 188 254L235 236Q304 243 337 317Q335 395 303 473L283 582L309 855H-45Z',coral,ink,6);
  p('M-18 267L72 230Q48 302 62 364L-10 428Z','#ff9b51');
  p('M114 316Q116 432 268 473L253 532L276 695L188 661L281 801L279 854H-25V741L147 690L-10 659L138 608L34 587L192 559Q119 485 114 316Z','#db4135');
  p('M30 466L123 411L52 480L103 464L-22 593L42 487L-19 508L83 387Z',paper);
  p('M94 216Q124 280 231 242M85 221Q123 294 231 252',null,ink,4);
  p('M11 297L69 260M15 307L60 281',null,paper,5);
  p('M212 253C88 252 98 453 262 490',null,ink,7);
  p('M208 243C71 243 82 465 259 502',null,'#ffb265',6);
  dots(c,4,726,174,95,3.5,12,'#9d2d32');

  // Side profile.
  c.save();c.translate(196,186);c.rotate(.055*(1-flex));c.translate(-196,-186);
  p('M128 132Q119 68 213 52L287 79L282 115L291 136L286 148L302 174Q305 180 285 184L281 195L276 201L276 212Q269 244 246 239L205 227Q177 211 162 181L140 173Z',skin,ink,5);
  p('M146 131L180 116L178 151L204 146L192 170L234 195L254 225L278 207Q270 248 241 234L201 220L162 179Z',shade);
  p('M167 170Q204 217 258 222L274 213Q268 239 253 237L208 226Q185 214 167 170Z',deep);
  p('M246 103L280 92L278 120L246 132L268 149L235 166L253 144L225 139Z',light);
  p('M108 169Q88 152 89 124L73 126L85 108L65 95L91 89Q66 57 123 55L119 38L153 46Q158 16 189 37Q214 11 238 37Q283 15 288 50Q331 53 303 87L314 91Q287 111 255 93Q211 99 189 120L179 154L154 144L145 177L121 161L114 183Z',ink,'#405070',3);
  p('M87 97L124 89L109 70L137 76L148 56L176 62Q201 39 236 53L262 43Q243 71 202 73Q175 74 157 99L153 83L123 113L121 101L100 128Z','#293b5b');
  p('M184 58L220 47M157 67L174 55M110 93L128 88',null,'#6c7d99',3);
  p('M171 162C152 119 125 155 147 178Q165 195 175 177',skin,ink,4);
  p('M150 160Q165 153 163 172L157 170',null,deep,4);
  p('M234 124L248 119L279 131L273 137L232 131Z',ink);
  p('M247 143L274 144Q266 154 254 151Z',paper,ink,3);
  ellipse(c,264,147,4,5,ink);
  p('M276 157L289 175L281 174M260 198L279 197',null,ink,3);
  p('M216 139Q212 151 217 156',null,light,5);
  c.restore();

  // Shoulder and active upper arm.
  c.beginPath();c.moveTo(216,257);
  c.bezierCurveTo(302,230,323,307,324,337);
  c.bezierCurveTo(357+flex*29,352-flex*24,372+flex*21,409,391,471);
  c.bezierCurveTo(396,537,315,552,286,508);
  c.bezierCurveTo(258,456,214,421,194,371);
  c.bezierCurveTo(161,356,149,273,216,257);
  c.fillStyle=skin;c.fill();c.strokeStyle=ink;c.lineWidth=6;c.stroke();
  p('M200 273Q266 226 313 310Q273 266 235 302L207 314L214 292L183 318Z',light);
  p('M170 329Q186 357 223 354L252 324L254 353L293 349Q249 370 277 416L294 448L310 489L341 517Q304 533 282 492L211 398L197 369Q175 363 170 329Z',shade);
  p('M210 365Q248 384 269 432L237 403Z',deep);
  p('M288 382Q319 372 319 344M203 362L224 374',null,deep,3);
  p('M304 389Q333 376 340 365L363 416L347 402Q321 402 304 389Z',light);
}

function dumbbell(c){
  // The two solid end plates straddle the curled fingers.
  const plate=(x,y,r,face,side,near)=>{
    const hex=(cx,cy,k,color,edge)=>{
      c.beginPath();
      for(let i=0;i<6;i++){
        const a=i*pi/3-.16;
        c.lineTo(cx+Math.cos(a)*k*.78,cy+Math.sin(a)*k);
      }
      c.closePath();c.fillStyle=color;c.fill();
      if(edge){c.strokeStyle=edge;c.lineWidth=5;c.stroke();}
    };
    hex(x-24,y-8,r,side,ink);
    hex(x,y,r,face,ink);
    hex(x-1,y,r*.82,near?'#334964':'#25344c');
    ellipse(c,x,y,21,26,'#10192b','#687e95',4);
    ellipse(c,x,y,10,13,'#506480',ink,2);
    if(near)line(c,x-38,y-50,x+14,y-61,'#c4daed',4);
  };
  plate(-46,-15,65,'#304765','#526b86',false);
  line(c,-41,-14,51,17,ink,35);
  line(c,-41,-14,51,17,'#879bb1',26);
  line(c,-42,-20,51,11,'#e2e9ef',5);
  drawPath(c,'M-53 -8L-36 -40Q-27 -54 -13 -47L21 -26Q40 -8 26 27Q16 48 -10 43L-54 32Z',skin,ink,4);
  for(let k=0;k<4;k++){
    c.save();c.translate(-28+13*k,-36+6*k);c.rotate(.38);
    round(c,-7,-5,17,37,7,k===3?shade:skin,ink,3);
    line(c,-2,2,4,2,light,3);c.restore();
  }
  drawPath(c,'M-52 0Q-48 -23 -27 -28L-8 -28Q3 -24 -1 -15L-23 -6L-30 13',skin,ink,4);
  plate(60,21,74,'#21314a','#627993',true);
}
function forearm(c){
  const p=(d,f,s,w)=>drawPath(c,d,f,s,w);
  p('M-35 -26Q4 -67 62 -52C128 -42 179 -22 236 -26L261 -33L270 32L236 30C152 26 89 48 33 50Q-13 56 -34 27',skin,ink,5);
  p('M-31 18Q10 38 71 23L181 15L240 18L239 27Q148 24 51 45Q-14 59 -31 18Z',shade);
  p('M5 -32Q47 -60 110 -37L202 -21L116 -22L85 -29L30 -24Z',light);
  p('M58 29Q99 21 129 7M106 23L155 15',null,deep,2.5);
  c.save();c.translate(286,0);dumbbell(c);c.restore();
  // White cover, black case and the narrow strip of woven webbing.
  c.save();c.translate(190,2);c.rotate(.035);
  round(c,-15,-36,32,70,6,'#0c1220',ink,3);
  round(c,-17,17,36,12,3,'#263446',ink,2.5);
  round(c,-12,20,26,5,2,ink);
  round(c,-39,-32,78,43,7,'#182338',ink,4);
  round(c,-39,-38,78,23,5,paper,ink,4);
  p('M-35 -18L-17 -22L31 -22L36 -18Z','#acbcc8');
  round(c,-12,-39,25,51,3,'#121a26',ink,2);
  round(c,-17,-1,35,8,2,'#465a70',ink,2);
  round(c,23,-7,9,4,2,'#9eacbd');
  c.restore();
}

function clock(c,t,zh){
  const s=zh?'秒':'s';
  type(c,zh?'啞鈴彎舉':'Biceps curl',770,198,zh?72:64);
  const row=(y,up,time,total)=>{
    const color=up?mint:'#ffae68';
    const a=clamp(time/total);
    const direction=up?-1:1;
    line(c,789,y-16,789,y+16,color,7);
    line(c,777,y+2*direction,789,y+15*direction,color,7);
    line(c,801,y+2*direction,789,y+15*direction,color,7);
    type(c,up?(zh?'舉起':'Lift'):(zh?'放下':'Lower'),825,y+12,38,color);
    const amount=(a*total).toFixed(1);
    type(c,amount,770,y+115,101,time<=0?'#61728e':paper,800);
    type(c,s,935,y+112,37,'#a9b9ca',600);
    line(c,775,y+150,1117,y+150,'#37485e',7);
    if(a>0)line(c,775,y+150,775+342*a,y+150,color,7);
  };
  row(298,true,t-liftStart,peak-liftStart);
  row(536,false,t-peak,finish-peak);
}

function sensorLines(c,t,zh,origin){
  const head=phase(t,5.1,7.55),exit=phase(t,7.65,8.74);
  const start=mix(633,863,exit),end=mix(1136,908,exit);
  const tint=c.createLinearGradient(452,0,800,0);
  tint.addColorStop(0,'rgba(13,24,42,0)');tint.addColorStop(1,'#0e1a2f');
  c.fillStyle=tint;c.fillRect(452,0,768,800);
  for(const signal of [0,1]){
    const col=signal?coral:mint;
    const y=mix(signal?570:289,422,exit);
    const base=y+20;
    const x0=origin.x+24, y0=origin.y+(signal?22:-22);
    c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x0+144,y0,start-140,base,start,base);
    c.strokeStyle=col;c.lineWidth=5;c.stroke();
    ellipse(c,x0,y0,10,10,col,ink,3);
    fade(c,1-phase(t,7.55,7.94),()=>{
      type(c,signal?(zh?'光學訊號':'Optical signal'):(zh?'手腕動作':'Wrist motion'),start,y-91,46,paper);
      type(c,signal?'PPG':'IMU',end,y-92,35,col,700,'right');
    });
    c.beginPath();c.moveTo(start,base);let x=start,v=base;
    for(let i=0;i<=head*200;i++){
      const u=i/200;
      const f=(u*5)%1;
      const lobe=(a,b)=>Math.exp(-(((f-a)/b)**2));
      // One rise and fall for the motion envelope. A systolic peak
      // and a smaller reflected wave distinguish the optical waveform.
      const wave=signal?
        86*lobe(.26,.129)+32*lobe(.59,.145)+10*lobe(.8,.155):
        95*(phase(u,0,.375)-phase(u,.375,1));
      x=mix(start,end,u);v=base-wave*(1-exit);c.lineTo(x,v);
    }
    c.strokeStyle=col;c.lineWidth=7;c.stroke();
    ellipse(c,x,v,10,10,paper,col,3);
  }
}

// A simplified version of the orange workout screen. The labels and all
// example values are drawn in the same frame as the exercise.
function phone(c,t,zh){
  const f=phase(t,7.85,8.85);
  if(!f)return;
  c.save();c.translate(mix(1350,945,f),400);c.rotate((1-f)*.17);
  c.translate(-193,-346);
  round(c,-4,8,394,692,57,'#050b16');
  round(c,0,0,386,692,54,'#111826','#718399',4);
  round(c,12,12,362,668,43,'#fff9ee');
  round(c,143,24,100,20,12,ink);
  type(c,zh?'訓練紀錄':'Workout',40,95,35,ink,800);
  type(c,zh?'示意':'Example',347,93,23,'#536376',600,'right');
  round(c,33,117,320,221,31,'#ff8c33');
  type(c,zh?'啞鈴彎舉':'Biceps curl',57,176,40,ink,800);
  const n=phase(t,8.9,9.32);
  c.save();c.translate(57,302);
  c.scale(1+.08*Math.sin(pi*n),1+.08*Math.sin(pi*n));
  type(c,n>.36?'01':'00',0,0,111,ink,800);c.restore();
  type(c,zh?'下':'rep',zh?202:194,299,zh?41:32,ink);
  // Small dumbbell pictogram.
  c.save();c.translate(295,264);c.rotate(-pi/4);
  line(c,-35,0,35,0,ink,10);
  for(const sign of [-1,1]){
    line(c,23*sign,-22,23*sign,22,ink,12);
    line(c,36*sign,-13,36*sign,13,ink,9);
  }
  c.restore();
  const timing=phase(t,9.12,9.57);
  fade(c,timing,()=>{
    for(const i of [0,1]){
      const x=i?215:44;
      type(c,zh?(i?'放下':'舉起'):(i?'Lower':'Lift'),x,397,31,'#394e62');
      type(c,i?'2.5':'1.5',x,460,59,ink,800);
      type(c,zh?'秒':'s',x+95,459,25,'#394e62');
    }
    line(c,194,379,194,461,'#cdd3d3',2);
  });
  const effort=phase(t,9.55,10.28);
  fade(c,phase(t,9.45,9.78),()=>{
    round(c,33,504,320,142,24,'#c5f2e1');
    type(c,zh?'費力程度估計':'Est. effort',54,564,zh?27:28,'#104e45',700);
    type(c,Math.round(4*effort)+'/10',331,565,39,'#104e45',800,'right');
    for(let i=0;i<10;i++)round(c,55+i*28.1,595,22,23,5,i<4*effort?'#006d5c':'#90caba');
  });
  c.restore();
}

export function drawRep(canvas,time,zh=true){
  const c=canvas.getContext('2d',{alpha:false});
  const t=Math.max(0,Math.min(time,duration));
  c.setTransform(canvas.width/1200,0,0,canvas.height/800,0,0);
  c.lineCap='round';c.lineJoin='round';
  const bg=c.createLinearGradient(50,620,1100,50);
  bg.addColorStop(0,'#1b3455');bg.addColorStop(1,'#0c1527');
  c.fillStyle=bg;c.fillRect(0,0,1200,800);
  const flex=phase(t,liftStart,peak)-phase(t,peak,finish);
  const close=phase(t,4.64,5.54)-phase(t,7.76,8.88);
  const angle=mix(down,up,flex);
  const ox=337,oy=481;
  const shot=2.43,rotate=(.10-down)*close;
  const scale=mix(1,shot,close);
  const x=ox+190*Math.cos(angle)+11*Math.sin(angle);
  const y=oy+190*Math.sin(angle)-11*Math.cos(angle);
  const focal={x:mix(x,274,close),y:mix(y,401,close)};
  // The virtual camera tracks a fixed point on the cuff.
  const sun=c.createRadialGradient(250,360,60,250,360,481);
  sun.addColorStop(0,'#33547c');sun.addColorStop(1,'#192e4b');
  ellipse(c,206,400,481,481,sun,'#2c4565',3);
  dots(c,457,0,237,135,3,15,'#385573');
  c.save();c.translate(focal.x,focal.y);c.rotate(rotate);c.scale(scale,scale);c.translate(-x,-y);
  fade(c,1-close,()=>{
    // The marks of a clock follow the exact arc swept by the grip.
    for(let i=0;i<=40;i++){
      const a=mix(down,up,i/40),r=371,b=r+(i%5?8:19);
      line(c,ox+r*Math.cos(a),oy+r*Math.sin(a),ox+b*Math.cos(a),oy+b*Math.sin(a),
        i/40<=flex+.0001?(t<peak?mint:'#ffae68'):'#607c99',i%5?2.2:4);
    }
    c.beginPath();c.arc(ox,oy,362,down,angle,true);
    c.lineWidth=7;c.strokeStyle=t<peak?mint:'#ffae68';c.stroke();
    const a=angle;
    ellipse(c,ox+362*Math.cos(a),oy+362*Math.sin(a),10,10,paper,ink,4);
  });
  athlete(c,flex);
  c.translate(ox,oy);c.rotate(angle);
  forearm(c);
  const beat=t*1.27%1;
  fade(c,.8*(1-beat),()=>ellipse(c,190,-11,46+beat*31,46+beat*31,null,mint,3));
  ellipse(c,190,-11,6,6,mint,ink,2);
  c.restore();
  fade(c,1-phase(t,4.55,5.00),()=>clock(c,t,zh));
  fade(c,phase(t,5.02,5.58)-phase(t,8.21,8.86),()=>sensorLines(c,t,zh,focal));
  phone(c,t,zh);
}

// Use a single playhead for pointer, keyboard and automatic playback. A
// background tab or an offscreen player never consumes the remaining time.
function mountPlayer(player){
  const canvas=player.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx?.roundRect || !window.Path2D) return;
  const button=player.querySelector('button');
  const slider=player.querySelector('input');
  const timer=player.querySelector('span');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  let zh=root.lang.startsWith('zh'), playing=!reduced.matches;
  let time=0, frame=0, visible=false, start=0, last=0;
  function render(){
    drawRep(canvas,time,zh);
    slider.value=time;
    slider.style.setProperty('--elapsed',(100*time/duration)+'%');
    const second=Math.floor(time);
    const stamp='0:'+String(second).padStart(2,'0')+' / 0:'+duration;
    if(timer.textContent!==stamp)timer.textContent=stamp;
  }
  function tick(now){
    if(now-last>=1000/30-1){
      last=now;
      time=Math.max(0,Math.min(duration,(now-start)/1000));
      render();
      if(time>=duration){playing=false;sync();return;}
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    const state=playing?'pause':time>=duration?'replay':'play';
    if(player.dataset.action!==state){
      player.dataset.action=state;
      button.setAttribute('aria-label',state[0].toUpperCase()+state.slice(1)+' animation');
    }
    cancelAnimationFrame(frame);
    if(visible && !document.hidden && playing){
      start=performance.now()-1000*time;
      frame=requestAnimationFrame(tick);
    }
  }
  function toggle(){
    if(time>=duration){time=0;render();}
    playing=!playing;
    sync();
  }
  button.addEventListener('click',toggle);
  canvas.addEventListener('click',toggle);
  slider.addEventListener('input',()=>{
    playing=false;
    time=slider.valueAsNumber;
    render();sync();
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
  new ResizeObserver(()=>{
    const size=Math.min(600,Math.round(canvas.clientWidth*Math.min(window.devicePixelRatio,2)/3));
    if(!size || size*3===canvas.width)return;
    canvas.width=size*3;canvas.height=size*2;
    render();
  }).observe(canvas);
  render();sync();
  player.hidden=false;
  player.parentElement.classList.add('animated');
}
const player=document.querySelector('.rep-player');
if(player)mountPlayer(player);
