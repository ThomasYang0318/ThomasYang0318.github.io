// Coordinate space in twelfths of a 0.1" pitch. Three 63-column terminal
// strips and four shared bus strips, following the bench layout on slide 33.
import {weights} from './circuit.js';
export const W=854, H=716, pitch=12;
export const X=n=>64+(n-1)*pitch;
export const Y=i=>142+i*216;
const dy={j:-66,i:-54,h:-42,g:-30,f:-18,e:18,d:30,c:42,b:54,a:66};
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const g=(x,y,s,attr='')=>`<g transform="translate(${x} ${y})" ${attr}>${s}</g>`;
const use=(id,x,y)=>`<use href="#${id}" x="${x}" y="${y}"/>`;
const rect=(x,y,w,h,c,r=0,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" ${a}/>`;
const circle=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
const line=(d,c,width=1,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" ${a}/>`;
const type=(x,y,s,size,color='#606669',weight=500,extra='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" ${extra}>${s}</text>`;
const grad=(id,colors,vert=true)=>`<linearGradient id="${id}" x2="${vert?0:1}" y2="${vert?1:0}">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
const red='#c95251',blue='#537eaa';
const scripts=`font-family="ui-monospace,Menlo,Consolas,monospace"`;
function definitions(){
  return `<defs>
    ${grad('socketMetal',['#8a8d8d','#d9dbda','#aeb1b0','#8c908f'])}
    ${grad('trench',['#c2c4c4','#d7d9d9','#dcdddd','#dcdddd','#dcdddd','#f8f8f8'])}
    ${grad('shell',['#f5f5f4','#ededec','#ededec','#eaeae9','#e8e9e8'])}
    ${grad('dipPin',['#696b6d','#c8cacb','#b0b4b7','#e4e5e4','#87898c'],false)}
    ${grad('resin',['#3c3d3e','#343536','#313233','#2d2e30'])}
    ${grad('film',['#bb986e','#ead2a3','#e9c992','#caa36f','#b69368'])}
    ${grad('cap',['#171a1b','#363b3e','#2b2e31','#111416'])}
    <radialGradient id="ledCast"><stop stop-color="#ff3c32" stop-opacity=".62"/><stop offset=".46" stop-color="#ff352b" stop-opacity=".25"/><stop offset="1" stop-color="#ff2019" stop-opacity="0"/></radialGradient>
    <g id="socket">
      <path d="M-3.4 -3.4H3.4L2 2H-2Z" fill="#c1c3c3"/>
      <path d="M-3.4 -3.4L-1.85 -2V2L-3.4 3.4Z" fill="#b8baba"/>
      <path d="M3.4 -3.4L1.85 -2V2L3.4 3.4Z" fill="#d2d3d2"/>
      <path d="M-3.4 3.4H3.4L2 1.85H-2Z" fill="#fcfcfc"/>
      ${rect(-1.95,-2,3.9,3.9,'#4b4e50',.62)}
      ${rect(-1.5,-1.8,3,1,'#323436',.25)}
    </g>
    <g id="five">${seq(5,i=>use('socket',i*12,0))}</g>
    <g id="terminalRow">${seq(63,i=>use('socket',X(i+1),0))}</g>
    <g id="powerRow">${seq(10,i=>use('five',X(i*6+3),0))}</g>
    <g id="chipPin">
      ${rect(-2.7,-2,5.4,4.2,'#55595b',.8)}
      ${rect(-1.8,-1.8,3.6,7,'url(#dipPin)',.6)}
      ${rect(-2.9,2,5.8,3,'url(#socketMetal)',.4)}
    </g>
  </defs>`;
}
const busY=(k,high)=>28+216*k+(high?12:0);
function terminal(i) {
  const y=Y(i);
  const labels=seq(13,k=>{
    const n=k===0?1:k*5;
    return type(X(n),-75,n,8.2)+type(X(n),81,n,8.2);
  });
  return g(0,y,rect(43,-85.5,809,171,'url(#shell)',2)+
    line('M44 -85H850M44 84.6H850','#fdfdfd',1.3)+
    rect(49,-7.1,797,14.2,'url(#trench)',1.6)+
    line('M50 -7H846','#bec0bf',1)+
    seq(9,i=>rect(X(4+i*7)-7,-3.3,14,6.6,'#d6d8d8',1.6))+
    labels+Object.entries(dy).map(([letter,offset])=>use('terminalRow',0,offset)
      +type(51,offset+2.8,letter.toUpperCase(),8.4)+type(821,offset+2.8,letter.toUpperCase(),8.4)).join('')+
    type(X(63),-75,'63',8.2)+type(X(63),81,'63',8.2)+
    seq(2,k=>line(`M833 ${k?24:-64}v40`,'#d4d5d5',1.1)));
}
function rail(i) {
  const y=Y(i)-108;
  const main=rect(43,y-21.2,809,42.4,'#ececeb',2)
    +line(`M45 ${y-20.6}H850`,'#fff',1)+line(`M45 ${y+20.9}H850`,'#b7b9b8',1);
  return main+[blue,red].map((color,m)=>{
    const yr=busY(i,m);
    return use('powerRow',0,yr)+line(`M73 ${yr+(m?8.5:-8.5)}H799`,color,1.5)+
      [59,813].map(x=>type(x,yr+3.6,m?'+':'−',12,color,600)).join('');
  }).join('');
}
function plastic(){
  return `<g text-anchor="middle" font-family="Arial,sans-serif">${
    rect(3,12,849,694,'#acafaf',4)+rect(3,10,849,694,'#d2d3d2',4)+
    rect(4,11,38,692,'url(#shell)',2)+
    line('M11 22V692',red,1.6)+line('M39 22V692',blue,1.5)+
    [18,31].map((x,k)=>type(x,30,k?'−':'+',12,k?blue:red,600)+
      type(x,693,k?'−':'+',12,k?blue:red,600)+seq(9,i=>g(x,46+i*72,'<g transform="rotate(90)">'+use('five',0,0)+'</g>'))).join('')+
    seq(4,rail)+seq(3,terminal)+line('M42 14V700','#b9bcbc',1)+line('M851 15V699','#c1c3c4',1)
  }</g>`;
}

export const chips=[
  // Interaction id, guide section, strip, first column, pins per side, IC marking
  ['aDriver','display',0,9,8,'CD4511BE'],
  ['comparator','compare',0,33,8,'7485'],
  ['encoder','encode',1,2,8,'CD4532BE'],
  ['check1','valid',1,23,7,'7402'],
  ['memory','store',1,35,7,'CD4013BE'],
  ['memory2','store',1,43,7,'CD4013BE'],
  ['bDriver','display',1,51,8,'CD4511BE'],
  ['clock','clock',2,1,4,'NE555'],
  ['johnson','clock',2,6,8,'74HC4017'],
  ['check2','valid',2,22,7,'7427'],
  ['check3','valid',2,34,7,'7411'],
  ['check4','valid',2,42,7,'7402'],
  ['sampleClock','store',2,51,4,'NE555']
];
export const centers={
  aDisplay:[X(4),Y(0)], bDisplay:[X(61),Y(1)],
  input:[X(24.5),Y(0)], lamps:[X(47),Y(1)-108], push:[X(60),Y(2)+54]
};
export const parts=[
  ['input','input',...centers.input,104,56,'DIP'],
  ['push','roll',...centers.push,61,61,'PUSH'],
  ['lamps','compare',...centers.lamps,106,35,'LED'],
  ['aDisplay','display',...centers.aDisplay,61,94,'A'],
  ['bDisplay','display',...centers.bDisplay,61,94,'B'],
  ...chips.map(([id,chapter,i,n,count,label])=>[id,chapter,X(n+(count-1)/2),Y(i),12*count,41,
    ({display:'4511',clock:id==='johnson'?'4017':'555',compare:'7485',valid:'0 / 7',encode:'4532',store:id==='sampleClock'?'555':'4013'})[chapter]]),
  ...weights.map((w,i)=>[`dip${w}`,'input',X(21+i),Y(0),12,27])
];
function legs(pairs){
  const len=(pairs-1)*12;
  return seq(pairs,i=>[use('chipPin',12*i-len/2,-18),
    `<g transform="scale(1,-1)">${use('chipPin',12*i-len/2,-18)}</g>`].join(''));
}
function chip([id,chapter,strip,n,count,label]){
  const x=X(n+(count-1)/2), y=Y(strip), w=count*12-1.4, l=-w/2;
  return g(x,y,legs(count)+
    rect(l+.6,-12,w,29,'#14191c',2,'opacity=".18"')+
    rect(l,-14,w,28.6,'#202224',1.7)+
    rect(l+.8,-13.8,w-1.6,25.4,'url(#resin)',1.6)+
    line(`M${l+1.5} -13H${-l-1.5}`,'#4c4c4d',1.4)+
    `<path d="M${l} -4.6a4.6 4.6 0 0 1 0 9.2" fill="#191b1e" stroke="#49494a" stroke-width=".8"/>`+
    circle(l+6.4,7.2,1.9,'#171819')+circle(l+6,6.5,.9,'#4c5051')+
    type(1.5,2.9,label,count===4?8.4:10.2,'#d1d2ce',500,scripts),
    `data-device="${id}"`);
}
function display(side){
  const [x,y]=centers[side+'Display'];
  const paths=['M-14 -31l3 -3h22l3 3-3 3h-22Z','M16 -29l3 3v22l-3 3-3-3v-22Z','M16 1l3 3V26l-3 3-3-3V4Z','M-14 31l3 -3h22l3 3-3 3h-22Z','M-16 1l3 3V26l-3 3-3-3V4Z','M-16 -29l3 3v22l-3 3-3-3v-22Z','M-14 0l3 -3h22l3 3-3 3h-22Z'];
  const body=seq(5,k=>[-1,1].map(d=>rect(-24+12*k-1.8,d===1?44:-54,3.6,10,'url(#dipPin)',.4)).join(''))+
    rect(-29,-44,61,93,'#242828',2,'opacity=".2"')+
    rect(-30,-46,60,93,'#181a1d',1.2)+rect(-29.5,-45.7,59,90,'#303033',1.1)+
    rect(-27,-43,54,84,'#252326',.5)+circle(20,31,3.2,'#4c373b')+
    `<g transform="skewX(-6.5)">${paths.map((d,k)=>`<path d="${d}" class="bar" data-seg="${side}${'abcdefg'[k]}"/>`).join('')}</g>`;
  return g(x,y,body,`data-device="${side}Display"`);
}
function dip(){
  const switches=seq(8,i=>g((i-3.5)*12,0,
    rect(-4.45,-10.7,8.9,21.4,'#103c6b',.75)+rect(-3.7,-9.5,7.4,18.3,'#28598a',.55)+
    `<g ${i<3?`data-slider="${weights[i]}"`:''} class="leverPiece">
       ${rect(-4,1.4,8,9.2,'#c4c9c8',.6)+rect(-4,.6,8,7.6,'#fafbfb',.55)}
       ${line('M-2.8 5h5.6','#dedfdc',.8)}</g>`+
    type(0,20.1,i+1,8,'#f4f8fa',600)));
  return g(...centers.input,legs(8)+rect(-51,-24,102,51,'#103b58',1.7)
    +rect(-51,-25.8,102,49.8,'#196fa9',1.7)+rect(-49.8,-24.6,99.6,1.5,'#4292c2')
    +type(-37,-14.4,'ON',9,'white',600)+type(36,-14.6,'DIP',8,'#d6edf9',600)+switches,'data-device="input"');
}
function lights(){
  return [44,47,50].map((n,k)=>g(X(n),Y(1)-108,
    line(k===2?'M0 -54V-21L-3 0M-12 -6H0':'M0 -42V-21L-3 0M-12 -6H0','#757570',2.8)+
    line(k===2?'M0 -54V-21L-3 0M-12 -6H0':'M0 -42V-21L-3 0M-12 -6H0','#cbc9c3',1.55)+
    `<g data-lamp-face="${k}" class="diode">
       ${circle(0,0,31,'url(#ledCast)','class="cast"')}
       ${circle(.4,1.3,14.4,'#55181b','opacity=".22"')}
       ${circle(0,0,13.8,'#902124','class="rim"')}
       ${circle(0,-.9,11.8,'#c43839','class="lens"')}
       <path d="M-7 -2H-2V4H-5ZM0 -3H7L3 3H0Z" fill="#631c24" opacity=".42" class="bond"/>
       ${circle(0,-1,8.8,'#ff7767','class="inner"')}
       ${line('M-8 -4Q-7 -8 -3 -9','#fff',2.4,'stroke-linecap="round" opacity=".53"')}
     </g>`)).join('');
}
function keycap(){
  const screws=[-1,1].map(a=>[-1,1].map(b=>circle(a*17,b*17,3.6,'#363839')+circle(a*17,b*17-.4,2.8,'#1d1f20')).join('')).join('');
  return g(...centers.push,[-1,1].map(d=>rect(-36,d*12-2,72,4,'url(#socketMetal)',.8)).join('')+
    rect(-25,-24,51,51,'#141618',3)+rect(-24.5,-24.5,49,47.5,'#393b3b',2)+rect(-21,-21,42,42,'#b3b4ae',2)+
    line('M-19 -21H19M-21 -20V20','#dedfdb',1)+screws+circle(0,0,15.5,'#222429')+
    `<g class="plunger">${circle(.4,.4,14.6,'#16191a')+circle(0,-1.9,13.7,'#373a3d')+circle(0,-2,12.9,'#2b2d30')+line('M-10 -9Q0 -21 10 -9','#4b4c4d',1.25)}</g>`,'data-device="push"');
}

// Terminal references use the same column and row markings as the board.
// Each link is assigned to a functional stage, not a pin-level netlist.
const T=(s,c,r)=>[X(c),Y(s)+dy[r]];
const A=(c,r)=>T(0,c,r),B=(c,r)=>T(1,c,r),C=(c,r)=>T(2,c,r);
const P=(i,c,plus=false)=>[X(c),busY(i,plus)];
const V=(k,plus=false)=>[plus?18:31,46+12*k];
const colors={y:'#daa91a',r:'#c4393e',o:'#d86c3c',b:'#246ba3',k:'#343e47',g:'#269171',w:'#fafaf6',p:'#714569'};
export const links=[];
const wire=(part,color,start,end,via=[],related=[])=>links.push({part,color,start,end,via,related});
const Ywire=(id,start,end,via=[],rel)=>wire(id,'y',start,end,via,rel);
function route(){
  // Bus jumpers down the left-hand supply strip.
  for(let k=0;k<4;k++){
    const low=[0,16,34,52][k], high=[1,18,36,51][k];
    wire('power','b',V(low),P(k,4),[[47,V(low)[1]],[47,busY(k,false)]]);
    wire('power','r',V(high,true),P(k,3,true),[[40,V(high,true)[1]],[40,busY(k,true)]]);
  }
  // Upper display and its decoder.
  const left='aDriver';
  for(const [n,r,m,z,turn] of [[3,'j',10,'h',69],[4,'j',11,'h',75],[5,'j',12,'h',81],[6,'j',13,'h',87]]){
    Ywire(left,A(n,r),A(m,z),[[X(n),turn],[X(m),turn]],['aDisplay']);
  }
  for(const [n,r,m,z,turn] of [[3,'a',11,'d',216],[4,'a',12,'d',222],[5,'a',13,'d',228]]){
    Ywire(left,A(n,r),A(m,z),[[X(n),turn],[X(m),turn]],['aDisplay']);
  }
  for(const [n,m] of [[9,9],[10,10],[14,15],[16,16]])Ywire(left,A(n,'a'),P(1,m),[],['aDisplay']);
  Ywire(left,A(9,'g'),P(0,9,true));
  for(let i=0;i<3;i++){
    const a=21+i;
    Ywire('input',P(0,a,true),A(a,'j'));
    Ywire('input',A(a,'b'),A(14+i,'c'),[[X(a),201-i*6],[X(14+i),201-i*6]],['aDriver','aDisplay']);
    Ywire('input',A(a,'d'),A(33+i,'d'),[[X(a)+6,181+i*6],[X(33+i),181+i*6]],['comparator']);
  }
  // A few short loopbacks in the two gaps.
  [30,31,32].forEach(n=>Ywire('comparator',A(n,'f'),A(n,'e')));
  Ywire('comparator',P(0,33,true),A(33,'j'));
  [[35,51],[34,50],[33,49]].forEach(([n,m],i)=>{
    Ywire('comparator',A(n,'ihg'[i]),A(m,'jih'[i]),[[X(n)+9,83+12*i],[X(m),83+12*i]],['bDriver']);
  });
  [49,50,55].forEach(c=>Ywire('comparator',A(c,'f'),A(c,'e')));
  Ywire('comparator',A(34,'g'),A(56,'g'),[],['bDriver']);
  // Connections running up from the right, leaving the IC markings visible.
  [51,52,56].forEach((n,i)=>{
    Ywire('bDriver',A(n,'a'),B(n,'i'),[[X(n)+5,232],[X(n)+5,285]],['comparator']);
    Ywire('bDriver',B(n,'h'),B(45+i,'c'),[[X(n)+2,349],[X(n)+2,390+6*i],[X(45+i),390+6*i]],['memory2']);
  });
  [36,37,40,42,43].forEach((n,i)=>Ywire('comparator',i===0||i===3?A(n,'a'):P(1,n,true),B(n,'j'),[],['memory']));
  // Segment leads on the right.
  [0,1,2,3].forEach(i=>{
    const n=59+i, m=54+i;
    wire('bDriver',i?'r':'y',B(n,'j'),B(m,'g'),[[X(n),292+i*8],[X(m),292+i*8]],['bDisplay']);
  });
  [0,1,2].forEach(i=>{
    Ywire('bDriver',B(59+i,'a'),B(58-i,'d'),[[X(59+i),438+i*6],[X(58-i),438+i*6]],['bDisplay']);
  });
  // The parallel coral links across the encoder trench are prominent on slide 22.
  [11,12,13,16,17,18,19,20,21,22].forEach(n=>wire('encoder','o',B(n,'f'),B(n,'e'),[],['check1']));
  for(const [n,m,r,c] of [[6,19,'j','y'],[8,20,'i','y'],[5,17,'h','k'],[4,16,'g','r'],[2,13,'c','g'],[3,11,'b','w'],[1,10,'a','w']]){
    wire('encoder',c,B(n,r),B(m,r),[],['johnson']);
  }
  for(const [n,m,r] of [[21,28,'j'],[21,27,'i'],[19,26,'h'],[18,25,'g'],[12,22,'b'],[15,23,'c'],[20,26,'a']]){
    Ywire('check1',B(n,r),B(m,r),[],['encoder']);
  }
  wire('check1','r',P(1,24,true),B(24,'j'));
  [31,32].forEach(n=>Ywire('check1',B(n,'g'),B(n,'d')));
  Ywire('memory',B(32,'h'),B(41,'h'),[],['check1']);
  Ywire('memory',B(33,'c'),B(46,'b'),[[X(33),400],[X(46),400]],['memory2','check1']);
  wire('memory','r',B(36,'i'),B(53,'b'),[[X(40),343],[X(43),395],[X(49),412]],['memory2','bDriver']);
  wire('memory2','r',B(44,'a'),B(55,'c'),[[X(44),418],[X(55),418]],['bDriver']);
  [25,34,39,41,45,53].forEach((c,i)=>Ywire('memory',B(c,'a'),P(2,c===34?34:c,false),[],['check1','memory2']));
  // Lower generation, validation and latch sections.
  wire('clock','r',B(6,'a'),C(7,'j'),[[X(7),453]],['johnson']);
  wire('clock','g',V(24),B(2,'h'));
  wire('clock','b',P(2,6,true),C(6,'i'));
  wire('clock','y',C(3,'h'),C(1,'c'),[[56,541],[56,616],[64,616]]);
  for(const [n,m,c] of [[4,10,'b'],[5,11,'r'],[6,12,'k']]){
    wire('clock',c,C(n,'a'),C(m,'a'),[[X(n),648+5*(n-4)],[X(m),648+5*(n-4)]],['johnson']);
  }
  [10,11,12].forEach((n,i)=>wire('johnson',i===1?'p':'k',B(n+1,'a'),C(n===10?9:n,'j'),[],['encoder']));
  [16,17,18,19].forEach((n,i)=>wire('encoder',i===3?'k':'w',B(n,'a'),C(n,'j'),[],['johnson']));
  for(let i=0;i<4;i++){
    wire('johnson',i===3?'b':'r',C(10-i,'jihg'[i]),C(21-i,'jihg'[i]),[],['encoder']);
  }
  [14,15,16].forEach((n,i)=>Ywire('johnson',B(n,'d'),C(n,'c'),[[X(n)-2,470],[X(n)-2,576]],['encoder','check2']));
  for(const [n,m,r] of [[27,32,'j'],[26,31,'i'],[25,30,'h'],[24,29,'g']]){
    wire('check2','g',C(n,r),C(m,r),[],['check3']);
  }
  for(const n of [30,31,50,55])Ywire('check3',C(n,'f'),C(n,'e'));
  wire('check2','g',C(27,'c'),P(3,27));
  wire('check3','b',C(40,'d'),P(3,40));
  Ywire('check3',C(31,'d'),C(35,'d'));
  Ywire('check3',C(32,'c'),C(36,'c'));
  [29,31,33,36,44,47].forEach((n,i)=>wire('check3',i===0?'r':'y',B(n,'b'),C(n,'j'),[],['memory','check4']));
  wire('check3','y',C(31,'h'),C(45,'h'),[],['check4']);
  wire('check4','r',C(48,'i'),C(56,'i'),[],['sampleClock']);
  wire('sampleClock','r',B(44,'d'),C(47,'i'),[[X(45),464],[X(45),520]],['memory2']);
  wire('sampleClock','o',B(33,'a'),C(56,'g'),[[X(34),541],[X(51),541]],['memory']);
  wire('sampleClock','o',B(35,'a'),P(2,57,true),[[X(37),429],[X(56),429]],['memory']);
  wire('sampleClock','r',B(37,'i'),C(57,'h'),[[X(43),378],[X(51),465]],['memory','memory2']);
  wire('push','w',C(54,'g'),C(60,'g'),[[X(58),547]],['sampleClock']);
  Ywire('push',C(60,'h'),C(60,'e'),[],['sampleClock']);
  wire('push','r',C(54,'a'),C(57,'b'),[[X(56),640]],['sampleClock']);
  Ywire('push',C(63,'b'),P(3,61,true),[[X(63),675]],['sampleClock']);
  [51,53,55].forEach(c=>Ywire('sampleClock',C(c,'b'),P(3,c),[],['push']));
}
route();
function rounded(points){
  let d='M'+points[0].join(' ');
  for(let i=1;i<points.length-1;i++){
    const [cx,cy]=points[i];
    const dist=([x,y])=>Math.hypot(x-cx,y-cy);
    const r=Math.min(6,dist(points[i-1])/2,dist(points[i+1])/2);
    const pt=([x,y])=>[cx+(x-cx)*r/(dist([x,y])||1),cy+(y-cy)*r/(dist([x,y])||1)].map(n=>+n.toFixed(2)).join(' ');
    d+=`L${pt(points[i-1])}Q${cx} ${cy} ${pt(points[i+1])}`;
  }
  return d+'L'+points.at(-1).join(' ');
}
function jumper({part,color,start,end,via,related},i){
  const d=rounded([start,...via,end]);
  return `<g class="jumper" data-link="${i}" data-joins="${[part,...related].join(' ')}">
      ${line(d,'#23252a',4.4,'opacity=".21" transform="translate(.45 1)"')}
      ${line(d,'#302917',3.95,'opacity=".37"')}
      ${line(d,colors[color],3.25,'class="jacket"')}
      ${line(d,'white',.55,'opacity=".28" transform="translate(-.26 -.75)"')}
      ${line(d,'transparent',7.2,'class="hitWire"')}
    </g>`;
}

export const passives=[
  ['lamps',A(37,'c'),A(44,'c')],['lamps',A(38,'b'),A(47,'b')],['lamps',A(39,'a'),A(50,'a')],
  ['aDriver',A(7,'j'),P(0,7)],['input',A(21,'a'),P(1,21)],['input',A(22,'a'),P(1,22)],['input',A(23,'a'),P(1,23)],
  ['clock',C(1,'i'),C(5,'i')],['clock',C(1,'a'),C(4,'c')],
  ['sampleClock',P(2,51,true),C(52,'h')],['sampleClock',C(50,'j'),C(54,'j')],
  ['bDriver',A(61,'a'),P(1,61,true)]
];
function resistor([id,p,q]){
  const [x,y]=p, [X2,Y2]=q;
  const angle=Math.atan2(Y2-y,X2-x)*180/Math.PI;
  const l=Math.hypot(X2-x,Y2-y);
  const body=rect(-11.4,-4.2,22.8,9.6,'#674632',3.9,'opacity=".21"')+
    rect(-11.4,-4.6,22.8,8.9,'url(#film)',3.5)+
    ['#864632','#392f26','#aa513c','#ad8436'].map((c,k)=>rect([-8,-4,0,6.6][k],-4.4,2,8.55,c,.45)).join('')+
    line('M-10 -2.3H10','#fff',.9,'opacity=".43"');
  return g((x+X2)/2,(y+Y2)/2,`<g transform="rotate(${angle})">${
    rect(-l/2,-1,l,2.35,'url(#socketMetal)',1)+body}</g>`,`class="passive" data-passive="${id}"`);
}
export const capacitors=[
  [[89,476],-8,'clock',P(2,5),C(2,'j')],
  [[52,508],158,'clock',C(1,'j'),C(2,'i')],
  [[717,480],25,'sampleClock',P(2,52),C(53,'j')]
];
function cap([[x,y],angle,part,p,q]){
  const a=angle*Math.PI/180;
  const feet=[p,q].map(([px,py],i)=>{
    const k=i?5:-5;
    const lx=x-19*Math.cos(a)-k*Math.sin(a);
    const ly=y-19*Math.sin(a)+k*Math.cos(a);
    const d=`M${px} ${py} L${lx} ${ly}`;
    return line(d,'#747777',2.1)+line(d,'#bebfbb',1.3);
  }).join('');
  return feet+g(x,y,`<g transform="rotate(${angle})">${
    rect(-21,-6,20,2,'#989b98')+rect(-21,4,20,2,'#989b98')+
    rect(-13,-9,36,21,'#474c4c',6,'opacity=".22"')+
    rect(-14,-10.5,36,21,'url(#cap)',5.5)+rect(-11,3,30,3.5,'#9da3a3',1)+
    rect(-10,-10.5,2,21,'#181a1b')+rect(-7,-10.5,1,21,'#41484c')+
    type(3,1,'− −',6.3,'#bbc1c2',600)+
    '<ellipse cx="20" cy="0" rx="5" ry="10.4" fill="#181b1c"/><ellipse cx="20.4" cy="-.5" rx="4" ry="8.8" fill="#a7aeaf"/>'+
    line('M18 -5L23 5M18 5L23 -5','#7b8182',.75)
  }</g>`,`class="passive" data-passive="${part}"`);
}
export function socketAt(x,y){
  const c=1+Math.round((x-X(1))/pitch);
  const s=Math.round((y-Y(0))/216);
  if(c<1||c>63||s<0||s>2||Math.abs(x-X(c))>5.3)return null;
  const letter=Object.keys(dy).find(l=>Math.abs(Y(s)+dy[l]-y)<5.3);
  if(!letter)return null;
  return {column:c,strip:s,letter:letter.toUpperCase(),x:X(c),y:Y(s)+(dy[letter]>0?42:-42)};
}
export function boardSVG(){
  return `<svg class="drawing" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" text-anchor="middle" font-family="Arial,sans-serif" aria-hidden="true" focusable="false">
    ${definitions()}${plastic()}
    <g class="harness" stroke-linejoin="round" stroke-linecap="round">${links.map((l,i)=>l.part!=='sampleClock'?jumper(l,i):'').join('')}</g>
    <g>${chips.map(chip).join('')}${display('a')}${display('b')}${dip()}${keycap()}</g>
    <g>${passives.map(resistor).join('')}${capacitors.map(cap).join('')}</g>
    <g class="harness" stroke-linejoin="round" stroke-linecap="round">${links.map((l,i)=>l.part==='sampleClock'?jumper(l,i):'').join('')}</g>
    ${lights()}
    <g class="holeMarker" display="none">
      <rect x="-5.7" y="-29" width="11.4" height="58" rx="4" fill="#f7c958" opacity=".43" stroke="#b08304"/>
      ${seq(5,k=>circle(0,12*(k-2),4.2,'none','stroke="#1b6356" stroke-width="1.6"'))}
    </g>
  </svg>`;
}
