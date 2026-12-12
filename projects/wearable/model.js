// Coordinates are for a visual reconstruction. X is the long edge, +Y is the lid,
// +Z the USB-C side. Board features follow the photos, not an electronic CAD layout.
import * as T from './vendor/three.min.js';

const pi = Math.PI;
const mat = (color, metalness = 0, roughness = .5, extra = {}) =>
  new T.MeshStandardMaterial({color, roughness, metalness, ...extra});

function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

const nickel = mat(0xc5c9d2, .86, .29);
const steel = mat(0x626875, .65, .38);
const gold = mat(0xe7b454, .69, .29);
const tin = mat(0xadacac, .68, .42);
const ceramic = mat(0xd1b99a, .24, .52);
const white = mat(0xf9f6ec, .02, .4);
const socket = mat(0x181b20, .12, .38);
const black = mat(0x090a0f, .12, .56);
const chip = mat(0x27272e, .14, .42);
const green = mat(0x0e5541, .21, .39);
const red = mat(0xb01722, .16, .38);
const charcoal = mat(0x232327, .13, .45);
const lidIvory = mat(0xbbbcc1, .03, .43);
const housing = mat(0x202025, .16, .37);

function add(parent, geom, material, x, y, z) {
  const mesh = new T.Mesh(geom, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function box(group, m, x, y, z, w, h, d, r = 0) {
  const geometry = r ? new T.RoundedBoxGeometry(w, h, d, r > .6 ? 4 : 2, r) : new T.BoxGeometry(w,h,d);
  return add(group, geometry, m, x,y,z);
}
function disc(group, m, x, y, z, r, height, steps=24) {
  return add(group, new T.CylinderGeometry(r,r,height,steps),m,x,y,z);
}
function ring(group, m, x,y,z, r, thickness) {
  const part = add(group,new T.TorusGeometry(r,thickness,8,36),m,x,y,z);
  part.rotation.x = pi/2;
  return part;
}
function rect(w,d,r) {
  const a=w/2-r, b=d/2-r;
  const shape = new T.Shape();
  shape.moveTo(-a,-b-r);
  shape.lineTo(a,-b-r);
  shape.absarc(a,-b,r,-pi/2,0,false);
  shape.lineTo(a+r,b);
  shape.absarc(a,b,r,0,pi/2,false);
  shape.lineTo(-a,b+r);
  shape.absarc(-a,b,r,pi/2,pi,false);
  shape.lineTo(-a-r,-b);
  shape.absarc(-a,-b,r,pi,pi*1.5,false);
  return shape;
}

function shell(group, material, shape, y, thickness, bevel = .12) {
  const geom = new T.ExtrudeGeometry(shape,{depth:thickness-2*bevel, bevelEnabled:bevel>0,
    steps:1, curveSegments:10, bevelSegments:3, bevelThickness:bevel, bevelSize:bevel});
  geom.rotateX(-pi/2);
  return add(group,geom,material,0,y+bevel-thickness/2,0);
}

// Merge fixed details per material. Every moving layer remains separately pickable.
function batch(group) {
  const batches = new Map();
  for (const child of group.children) {
    child.updateMatrix();
    const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry;
    geo.applyMatrix4(child.matrix);
    const shapes = batches.get(child.material) || [];
    shapes.push(geo);
    batches.set(child.material, shapes);
  }
  group.clear();
  for (const [m, shapes] of batches) {
    const merged = T.mergeGeometries(shapes);
    add(group,merged,m,0,0,0);
    shapes.forEach(g=>g.dispose());
  }
  return group;
}

function board(group, material, w, h, d, holes, r, plating) {
  const shape = rect(w-.15,d-.15,r);
  for (const [x,z,radius] of holes) {
    const hole = new T.Path();
    hole.absarc(x,-z,radius,0,pi*2,true);
    shape.holes.push(hole);
    if (plating) {
      for(const y of [h/2,-h/2]) ring(group,plating,x,y,z,radius+.38,.31);
    }
  }
  shell(group,material,shape,0,h,.075);
}

// Create the fine silkscreen and solder-mask artwork independently of resolution.
function printing(group, x,y,z, w,d, draw, underside=false) {
  const scale= w>24 ? 20 : 33;
  const map=texture(Math.ceil(w*scale),Math.ceil(d*scale),(c,width,height)=>{
    c.scale(width/w,height/d);
    c.translate(w/2,d/2);
    c.fillStyle='#f4f4ee';
    c.strokeStyle='#f4f4ee';
    c.lineWidth=.095;
    c.lineJoin='round';
    const text=(s,u,v,size,rotate=0,color='#efeff1')=>{
      c.save(); c.translate(u,v); c.rotate(rotate); c.fillStyle=color;
      c.font='bold '+(size*10)+'px sans-serif'; c.textAlign='center'; c.textBaseline='middle';
      c.scale(.1,.1); c.fillText(s,0,0); c.restore();
    };
    const line=(coords,color='#dadadd',stroke=.085)=>{
      c.beginPath(); c.strokeStyle=color; c.lineWidth=stroke;
      coords.forEach(([u,v],i)=>i===0?c.moveTo(u,v):c.lineTo(u,v)); c.stroke();
    };
    draw(c,text,line);
  });
  const plane = add(group,new T.PlaneGeometry(w,d),mat(0xffffff,0,.54,{map,alphaTest:.29}),x,y,z);
  plane.rotation.x=underside?pi/2:-pi/2;
  if (underside) plane.rotation.z=pi;
}

const outerHoles = [[-28.65,-11.5,1.44],[28.65,-11.5,1.44],[-28.65,11.5,1.44],[28.65,11.5,1.44]];
const pitch = i => (i-9.5)*2.54;
function smd(g,x,z,y,kind=0,dir=1) {
  const m=[ceramic,chip,tin][kind%3];
  box(g,m,x,y+dir*.24,z,.98,.46,.76);
  for (const side of [-1,1]) box(g,tin,x+side*.63,y+dir*.24,z,.32,.48,.8);
}
function ic(g,x,z,y,w,d,dir=1) {
  box(g,chip,x,y+dir*.6,z,w,1.18,d,.18);
  const n=Math.round(w/1.22);
  for(let i=0;i<n;i++) {
    const pos=(i-(n-1)/2)*.91;
    for(const side of [-1,1]) {
      box(g,nickel,x+pos,y+dir*.24,z+side*d/2,.39,.42,.65);
      box(g,nickel,x+side*w/2,y+dir*.24,z+pos,.65,.42,.39);
    }
  }
  disc(g,steel,x-w*.33,y+dir*1.2,z-d*.33,.2,.03);
}

function computer(g) {
  board(g,charcoal,65,1.32,30,outerHoles,3.05,nickel);
  // Double header and solder pads, following the colour sequence in the top photo.
  const colors=[0x9e2722,0xb7a338,0x218047,0x239258,0x3365ad].map(c=>mat(c,.15,.37));
  for (let row=0;row<2;row++) {
    box(g, socket,0,-1.82,-11.75+row*2.54,50.8,2.32,2.48,.15);
    for(let i=0;i<20;i++){
      const x=pitch(i),z=-11.75+row*2.54;
      const k= i<2 ? row : i===7||i===8 ? 1 : i===13 ? 4 : (i+row)%2+2;
      box(g,colors[k],x,.692,z,2.2,.055,2.16);
      disc(g,nickel,x,.776,z,.66,.16,12);
      box(g,gold,x,-2.27,z,.53,7.75,.53);
    }
  }
  const y=.66;
  // Processor, shield, two switches and the front edge USB-C socket.
  box(g,chip,-1.98,y+.66,.52,12.2,1.3,12.2,.27);
  box(g,nickel,-20.4,y+1.16,.55,10.8,2.3,10.5,.45);
  box(g,mat(0xe1e4e6,.38,.43),-20.4,y+2.3,.55,9.95,.08,9.84,.04);
  for(let i=0;i<12;i++){
    const p=(i-5.5)*.89;
    for(const v of [-1,1]){
      box(g,tin,-20.4+p,.86,.55+v*5.45,.42,.36,.58);
      box(g,tin,-20.4+v*5.61,.86,.55+p,.64,.36,.42);
    }
  }
  printing(g,-1.98,1.983,.52,12,12,(_,txt)=>{
    txt('Rockchip',2.83,0,1.95,pi/2,'#b1ac9f');
    txt('RV1106',.43,0,1.1,pi/2,'#989488');
    txt('ARM',-1.48,0,1.06,pi/2,'#989488');
    txt('•',-4.56,-4.5,1.28);
  });
  for (const x of [3.18,9.45]) {
    box(g,white,x,1.93,12.61,4.34,2.5,3.64,.31);
    box(g,nickel,x,3.11,12.61,3.84,.3,3.37,.14);
    disc(g,socket,x,3.52,12.63,1.14,.78);
  }
  for(const x of [-8.73,-3.65]){
    box(g,white,x,2.16,12.11,4.32,3.01,3.65,.27);
    box(g,ceramic,x,2.18,13.9,3.2,1.7,.32);
  }
  box(g,gold,-14.67,1.1,12.06,3.42,.87,3.42);
  disc(g,nickel,-14.67,1.9,12.06,1.46,1.08);
  disc(g,gold,-14.67,2.5,12.06,1,.2);
  disc(g,black,-14.67,2.65,12.06,.42,.17);
  box(g,white,28.85,1.44,.72,3.1,1.5,16.16,.17);
  box(g,nickel,30.46,1.78,.72,.54,1.52,15.55);
  for(let j=0;j<19;j++)box(g,gold,27.05,.96,.72+(j-9)*.69,.84,.41,.31);
  ic(g,9.55,.81,y,3.18,3.18);
  ic(g,-11.25,4.63,y,2.9,2.9);
  for(const [u,v,num] of [[-28.8,-5,8],[-12.3,-5.62,6],[6.4,-5.6,10],[12.36,-4.2,9],[16.3,-4.07,3],[24.34,-4.4,9],[-11.35,7.37,3]]) {
    for(let j=0;j<num;j++)smd(g,u,v+j*1.31,y,j);
  }
  for(let i=0;i<12;i++)smd(g,-6.6+1.77*i,8.57,y,i);
  box(g,red,-23,.88,13.23,3.66,.42,1.35);
  printing(g,0,.731,0,64,29.6,(c,t,line)=>{
    t('Luckfox Pico Zero',5.58,-6.46,1.61,pi);
    t('ANT',-14.7,9.4,.89,pi);
    t('BOOT',3.3,10,.86,pi); t('USER',9.56,10,.86,pi);
    t('CAMERA',26.24,.18,.9,pi/2);
    t('MIC',-30.21,4.9,.8,pi);
    for(let i=0;i<8;i++)t('C'+(i+1),-26.96,-4.43+1.14*i,.7,0);
    for(let i=0;i<6;i++)t('R'+(i+7),14.14,-4.2+1.27*i,.72,0);
    line([[15,-1.8],[17,-3.84],[19,-1.8],[21,-3.84],[23.4,-1.54],[21.15,.46],[19,-1.4],[17.18,.56],[15,-1.8]],'#eee',.74);
    line([[15,2.16],[17,.24],[19,2.18],[21.1,.24],[23.1,2.19],[21.04,4.18],[19,2.52],[17.05,4.22],[15,2.16]],'#eee',.74);
    for (const [u,v,w,h] of [[-26.4,-5.7,12.1,12.4],[-8.5,-5.88,13,12.85],[7.2,-1.6,4.44,4.72],[-25.56,-13.65,51,6]]) {
      c.lineWidth=.086;c.strokeStyle='#c2c5ce';c.strokeRect(u,v,w,h);
    }
  });
  // Small passives and mask lines on the other side remain illustrative.
  for(let i=0;i<16;i++)smd(g,-7+1.78*(i%8),3+Math.floor(i/8)*1.55,-.67,i,-1);
}

function inertia(g) {
  // Keep the mating features fixed to J2 while clearing the taller J1 socket.
  const pinZ=j2Z-imuZ;
  const holes=imuMounts.map(([x,z])=>[x-imuX,z-imuZ,.92]);
  board(g,red,33.02,1.15,15.24,holes,.84,tin);
  box(g,socket,.02,-1.6,pinZ,32.21,2.06,2.45,.13);
  for(let i=0;i<13;i++){
    const x=imuPin(i);
    disc(g,tin,x,.7,pinZ,.9,.27,12);
    box(g,nickel,x,-2.15,pinZ,.55,6.29,.55);
    smd(g,x,-2.78,.58,i);
  }
  ic(g,-.33,.94,.58,3.53,3.53);
  ic(g,4.29,.73,.58,2.14,2.14);
  for (const x of [-10.7,-7.7,-5.3,8.6,11.4])for(let i=0;i<3;i++)smd(g,x,-.8+1.4*i,.58,i);
  printing(g,0,.62,0,32.8,14,(c,t,line)=>{
    t('LSM9DS0',.4,5.58,1.35,pi);
    t('9DOF',7,5.58,.98,pi);
    t('IMU',-6.3,5.48,1.07,pi);
    for(let i=0;i<13;i++)t(['VIN','3V','GND','SCL','SDA','SDOG','SDOXM','CSG','CSXM','INT1','INT2','DRDY','INTG'][i],imuPin(i),-1.78,.58,pi/2);
    line([[-10.1,3.65],[-10.1,-.19],[-6.7,-.19]],'#ffefe6',.21);
    c.strokeStyle='#ffe3da'; c.lineWidth=.13; c.strokeRect(-2.5,-1.52,4.53,4.68);
  });
}

// Board coordinates are read from the two faces of the prototype. Looking
// at the underside reverses X. J2 lines up with the IMU on the opposite face.
export const imuX=-16.04, imuZ=.08;
export const optX=19.84, optZ=.04;
const j2Z=-6.5;
const imuMounts=[[-31.14,4.68,.97],[-1.94,4.68,.97]];
const imuPin = i => (i-6)*2.54;
function optics(g) {
  const j2=Array.from({length:13},(_,i)=>[imuX+imuPin(i),j2Z,.56]);
  board(g,green,68,1.38,32.0,[...outerHoles,...j2,...imuMounts],.33,null);
  for(const [x,z] of outerHoles)for(const y of [-.7,.7])ring(g,tin,x,y,z,1.53,.088);
  const header=rect(50.86,5.04,.26);
  for(let row=0;row<2;row++)for(let i=0;i<20;i++){
    const x=pitch(i), z=-11.75+2.54*row;
    const cut=new T.Path(rect(1.42,1.42,.09).getPoints(3).map(pt=>pt.add(new T.Vector2(x,-10.48-z))));
    header.holes.push(cut);
    box(g,steel,x,8.57,z,1.38,.13,1.4);
    box(g,black,x,8.65,z,1.15,.06,1.15);
    // Rounded through-hole solder fillets on the reverse face.
    disc(g,tin,x,-.82,z,.9,.3,12);
    ring(g,tin,x,-.97,z,.56,.25);
    box(g,nickel,x,-1.14,z,.63,.37,.63,.11);
  }
  const strip=shell(g,socket,header,5.06,8.73,.035);
  strip.position.z=-10.48;
  for(const [x,z] of j2)for(const y of [-.708,.708])ring(g,gold,x,y,z,.736,.182);
  printing(g,0,.722,0,68,32,(ctx,txt,line)=>{
    const ink='#e9f0de';
    ctx.strokeStyle=ink;ctx.lineWidth=.14;
    ctx.beginPath();ctx.roundRect(-32.54,-14.83,65.08,29.66,3.14);ctx.stroke();
    line([[-32.54,-7.66],[.75,-7.66],[.75,7.48],[-32.54,7.48]],ink,.14);
    txt('J2',-18.88,8.49,1.04,0,ink);
    txt('J1',.35,-7.95,.75,pi,ink);
    txt('1',-26,-9.06,.8,0,ink);
    txt('2',-26,-11.81,.8,0,ink);
    for(let i=0;i<7;i++){
      const x=5.54+i*1.51;
      line([[x,-7.92],[x,-3.25],[x-1.05,-2.2],[x-1.05,1.1],[x-2.99,3.04],[x-3,8.2]],'#0c4936',.24);
    }
    for(let i=0;i<4;i++){
      const z=1.16+i*.41;
      line([[-1.07-i*2.53,-5.59],[-1.07-i*2.53,-3.77],[2.4-i*2.53,-.3],[2.4-i*2.53,z],[5.2,z],[7.72,z+2.52],[7.72,10.23]],'#1b6044',.13);
    }
    line([[-21,3.08],[-17.3,3.08],[-9.74,10.64],[18.8,10.64],[21.24,8.2]],'#0b3e30',.21);
    line([[18.15,-8.35],[18.15,-4.7],[24.1,1.25],[24.1,9.85]],'#0b4230',.22);
  });
  // D1–D4 are surface-mounted on the board itself around the five-die LED.
  const ink=mat(0x16151a,.15,.25);
  for(let i=0;i<4;i++){
    const angle=i*pi/2;
    const x=optX+6.57*Math.cos(angle),z=optZ+6.57*Math.sin(angle);
    for(const [m,y,w,h,d] of [[black,-.94,2.93,.47,5.02],[tin,-1.209,2.44,.12,4.07],[ink,-1.301,2.06,.11,3.74]]){
      box(g,m,x,y,z,w,h,d,.052).rotation.y=angle;
    }
    box(g,ceramic,x+.98*Math.cos(angle)-2.1*Math.sin(angle),-1.298,z+.98*Math.sin(angle)+2.1*Math.cos(angle),.33,.15,.43,.045);
  }
  for(const sign of [-1,1])for(let i=-1;i<=1;i++)box(g,tin,optX+sign*2.86,-.894,optZ+i*1.52,1.15,.45,1.04,.13);
  box(g,white,optX,-1.15,optZ,5.07,.97,5.08,.15);
  disc(g,ceramic,optX,-1.65,optZ,2.19,.06,32);
  disc(g,white,optX,-1.693,optZ,1.69,.06,32);
  for(const [dx,dz] of [[-.6,-.24],[-.6,.24],[0,-.24],[0,.24],[.6,0]]){
    box(g,steel,optX+dx,-1.745,optZ+dz,.39,.054,.35,.018);
    box(g,gold,optX+dx,-1.778,optZ+dz,.15,.02,.15);
  }
  // U2 is the optical front end. Keep five packages and their traces along the edge.
  box(g,mat(0x667799,.24,.52),3.56,-.992,-.34,2.28,.63,3.23,.11);
  for(const z of [-2.53,-.61,1.39])smd(g,7.58,z,-.69,z>0?0:1,-1);
  smd(g,-.85,.1,-.69,0,-1);
  const caps=[-9.16,-11.1,-13.1,-15.14,-22.01,-23.6];
  for(const x of caps)smd(g,x,2.01,-.69,0,-1);
  ic(g,-18.5,2.01,-.69,1.53,2.81,-1);
  smd(g,-7.63,10.98,-.69,0,-1);
  for(let i=0;i<5;i++){
    const x=13.11-i*4.05;
    box(g,chip,x,-1.13,10.48,2.92,.95,1.51,.12);
    for(const [dx,dz] of [[-.97,1.03],[.97,1.03],[0,-1.03]])box(g,tin,x+dx,-1.02,10.48+dz,.93,.57,1.66,.11);
  }
  printing(g,0,-.724,0,68,32,(ctx,txt,line)=>{
    const ink='#e5ede8';
    for(let i=0;i<5;i++){
      const x=-13.11+i*4.05;
      line([[x,9.63],[x,8.39],[x+1.8,6.59],[7.4+i*.42,6.59-i*.4],[9.1+i*.42,4.89-i*.4],[9.1+i*.42,-1],[5.06,-3.26-i*.35],[-3.75,-3.26-i*.35]],'#34735c',.117);
      txt(['TR5','TR4','TR1','TR2','TR3'][i],x,13.65,.99,0,ink);
    }
    for(const [x,z,id] of [[-26.4,3.59,'D1'],[-16.2,6.63,'D2'],[-13.28,3.55,'D3'],[-16.28,-6.62,'D4'],[-19.85,-3.34,'U3'],[-3.5,-2.68,'U2'],[18.48,.11,'U1'],[.82,-1.53,'C8'],[7.62,9.27,'C9']]){
      txt(id,x,z,1.01,0,ink);
    }
    for(const [i,x] of caps.entries())txt('C'+(6-i),-x,.15,.91,0,ink);
    line([[-29.17,3.12],[-29.17,-1.73],[-27.62,-3.28],[-25.11,-3.28],[-25.11,-6.41],[-23.23,-8.3],[-9.68,-8.3],[-7.68,-6.3]],'#054130',.3);
    for(let i=0;i<3;i++)line([[-21.01+i*.41,3.02],[-21.01+i*.41,4.12],[-16.03+i*.41,4.12],[-14.48+i*.41,5.67],[-7.09,5.67+i*.36]],'#34735c',.12);
  },true);
}

function cover(g) {
  // Combined lid and enclosure envelope is 75.5 × 46 × 29.7 in model units.
  shell(g,lidIvory,rect(74.3,44.8,2.35),0,3.95,.6);
  shell(g,white,rect(70.6,41.5,1.55),-2.52,1.09,.14);
  const grain = texture(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#d6d6d7';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#bebebf';ctx.lineWidth=1.1;
    for(let y=-w;y<h;y+=4) {
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+w);ctx.stroke();
    }
  });
  grain.wrapS=grain.wrapT=T.RepeatWrapping; grain.repeat.set(3,2);
  // The soft contact shadow travels with the strap. This avoids another
  // render pass and a large shadow map on phones.
  const contact=texture(256,8,(ctx,w,h)=>{
    const edge=ctx.createLinearGradient(0,0,w,0);
    for(const [at,tone] of [[0,'#fff'],[.23,'#fff'],[.3,'#ccc'],[.34,'#353535'],
      [.66,'#353535'],[.71,'#a8a8a8'],[.81,'#fff'],[1,'#fff']])edge.addColorStop(at,tone);
    ctx.fillStyle=edge; ctx.fillRect(0,0,w,h);
  });
  g.userData.strapShadow=contact;
  const top=add(g,new T.PlaneGeometry(73.81,44.35),
    mat(0xe2e4e6,.03,.68,{map:grain,bumpMap:grain,bumpScale:.19,aoMap:contact}),0,1.984,0);
  top.rotation.x=-pi/2;
}
// Locations refer to the assembled coordinate system, in model millimetres.
// Centre the boards independently of the cutout. The plug body can enter
// the case to reach the recessed connector on the unmodified computer.
export const boardZ=0, baseY=-1.975;
const wallY=-.2;
export const mount = {
  switch: {x:-37.75,y:baseY+wallY,z:0, yaw:-pi/2, w:14,h:8.4,r:.82},
  port:   {x:20.93,y:4.49,z:23, yaw:0, w:14.5,h:8.4,r:1.9}
};

function caseWalls(g){
  // Make real apertures in the two panels. The other two sides are unbroken.
  const radius=2.75, thick=2.05, maxX=37.75, maxZ=23;
  const cx=maxX-radius, cz=maxZ-radius;
  const height=25.34, centerY=wallY;
  function panel(half,depth,yaw){
    const shape=rect(half*2,height,.001);
    for(const item of Object.values(mount)){
      if(item.yaw!==yaw)continue;
      const u=item.x*Math.cos(yaw)-item.z*Math.sin(yaw);
      const hole=rect(item.w,item.h,item.r).getPoints(12);
      shape.holes.push(new T.Path(hole.map(pt=>pt.add(new T.Vector2(u,item.y-baseY-centerY)))));
    }
    const geom=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,curveSegments:2});
    const distance=depth-thick;
    add(g,geom,housing,Math.sin(yaw)*distance,centerY,Math.cos(yaw)*distance).rotation.y=yaw;
  }
  panel(cx,maxZ,0);
  panel(cx,maxZ,pi);
  panel(cz,maxX,-pi/2);
  panel(cz,maxX,pi/2);
  // Leave a clear path through the wall for the plug's moulded shoulder.
  // The shroud ends just in front of the socket and travels with the case.
  const usb=mount.port;
  const lip=rect(usb.w+1.9,usb.h+1.9,usb.r+.95);
  lip.holes.push(rect(usb.w,usb.h,usb.r));
  const recess=new T.ExtrudeGeometry(lip,{depth:4.5,bevelEnabled:false,curveSegments:12});
  add(g,recess,black,usb.x,usb.y-baseY,maxZ-thick-4.5);
  const edge=rect(usb.w+.78,usb.h+.78,usb.r+.39);
  edge.holes.push(rect(usb.w+.14,usb.h+.14,usb.r+.07));
  const bevel=new T.ExtrudeGeometry(edge,{depth:.12,bevelEnabled:true,
    bevelSize:.06,bevelThickness:.06,bevelSegments:3,curveSegments:12});
  add(g,bevel,socket,usb.x,usb.y-baseY,maxZ+.02);
  for(let i=0;i<4;i++){
    const a=i*pi/2,b=a+pi/2;
    const corner=new T.Shape();
    corner.absarc(0,0,radius,a,b,false);
    corner.absarc(0,0,radius-thick,b,a,true);
    corner.closePath();
    const round=shell(g,housing,corner,centerY,height,0);
    round.position.x=Math.sign(Math.cos(a+.1))*cx;
    round.position.z=-Math.sign(Math.sin(a+.1))*cz;
  }
  const rim=rect(75.08,45.58,2.54);
  rim.holes.push(rect(71.82,42.32,.91));
  shell(g,housing,rim,12.626,.498,.21);
}

// The cell fills the empty half of the board stack next to the red IMU.
// Foil, crimped edges, insulating tape and lead routing are visual approximations.
function cell(g) {
  const foil=mat(0xc9ced4,.58,.34);
  const wrap=mat(0xe4a32b,.32,.34);
  const tape=mat(0xd38a15,.25,.28);
  const lead=mat(0xb91618,.06,.43);
  box(g,foil,-.6,0,0,25.05,6.42,19.73,1.31);
  box(g,foil,-.76,0,0,25.64,.31,20.38,.15);
  for(const z of [-9.7,9.7])box(g,tin,-.63,0,z,24.9,.49,.62,.16);
  box(g,wrap,11.67,0,0,4.15,6.08,19.46,1.03);
  box(g,tape,13.19,0,0,1.47,5.48,19.03,.5);
  for(const y of [-3.16,3.16])box(g,wrap,11.05,y,0,3.75,.17,18.2,.07);
  box(g,black,13.96,.05,0,.31,2.28,17.39,.15);
  printing(g,-1.52,3.224,0,20.1,15.7,(ctx,txt,line)=>{
    const ink='#30373c';
    txt('Li-ion',-3.97,-1.73,3.27,0,ink);
    // Polarity marks and a battery pictogram avoid inventing a capacity or part number.
    line([[-8.1,1.4],[7.68,1.4]],ink,.13);
    line([[4.09,-2.78],[7.53,-2.78],[7.53,-.92],[4.09,-.92],[4.09,-2.78]],ink,.17);
    line([[7.92,-2.25],[7.92,-1.45]],ink,.32);
    for(let j=0;j<3;j++) line([[4.74+j,-2.38],[4.74+j,-1.28]],ink,.65);
    txt('−',7.03,-5.52,1.53,0,ink);
    txt('+',7.03,5.57,1.51,0,ink);
    const recycle=[[0,-1.43],[1.13,.86],[-1.13,.86],[0,-1.43]];
    line(recycle.map(([x,z])=>[x-6.86,z+4.4]),ink,.2);
    txt('Li',-6.86,4.57,.8,0,ink);
  });
  // Short insulated pigtail, kept clear of the rear pin headers.
  for (const [i,m] of [black,lead].entries()){
    const k=i*1.04;
    const path=[[12.88,.02,4+k],[14.34,.14,5+k],[15,.49,7.79+k],
      [14.18,.82,10.84+k],[10,.54,11.45+k],[6.3,.23,11.14+k],[4.1,.12,11.16+k]];
    add(g,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),28,.426,9,false),m,0,0,0);
  }
  box(g,white,2.94,.11,11.67,3.31,2.28,3.44,.24);
  box(g,white,2.9,1.44,11.67,2.29,.48,2.76,.12);
  for(const z of [11,12.34]){
    box(g,steel,1.266,.09,z,.08,1.21,.86,.03);
    box(g,tin,3.01,1.016,z,1.11,.44,.56,.09);
  }
}

// Component coordinates put the control surface on local +Z.
// The housing and the control share a common cutout on the IMU side.
function powerSwitch(g) {
  // A shallow panel-mount body leaves space for the IMU directly behind it.
  box(g,socket,0,0,-1.66,13.43,7.9,3.26,.56);
  for(const x of [-4,4]){
    box(g,ceramic,x,0,-3.44,2.1,2.7,.51,.2);
    box(g,gold,x,0,-3.92,1.04,1.83,.62,.12);
  }
  const bezel=rect(15.62,9.98,1.27);
  bezel.holes.push(rect(12.7,7.53,.86));
  const frame=new T.ExtrudeGeometry(bezel,{
    depth:.96,bevelEnabled:true,bevelSize:.17,bevelThickness:.17,bevelSegments:3,curveSegments:10
  });
  add(g,frame,socket,0,0,.17);
  box(g,black,0,0,-.93,12.87,7.62,1.05,.49);
}

function rocker(g) {
  // The white marks are part of the moving key. Local +X is the 1 end.
  box(g,chip,0,0,.57,11.93,6.77,2.56,.58);
  const zero=ring(g,white,-3.06,0,1.89,1.31,.166);
  zero.rotation.x=0;
  zero.scale.x=.79;
  box(g,white,3.15,0,1.9,.334,2.9,.15,.064);
  box(g,white,2.84,1.06,1.9,.93,.31,.15,.064).rotation.z=.59;
  box(g,white,3.14,-1.33,1.9,1.73,.3,.15,.064);
}

// The receptacle and the opening in the enclosure are separate geometries.
function receptacle(g){
  const sleeve=rect(8.96,3.32,1.52);
  sleeve.holes.push(rect(8.29,2.72,1.22));
  const barrel=new T.ExtrudeGeometry(sleeve,{depth:7.42,bevelEnabled:true,
    bevelSize:.05,bevelThickness:.06,bevelSegments:2,curveSegments:12});
  add(g,barrel,nickel,0,0,-7.48);
  box(g,black,0,0,-6.98,8.31,2.78,.8,.38);
  box(g,socket,0,0,-3.93,5.98,.68,5.36,.31);
  for(let i=0;i<12;i++){
    for(const side of [-1,1])box(g,gold,(i-5.5)*.467,side*.341,-3.9,.195,.05,4.17,.021);
  }
  for(const x of [-4.17,4.17])for(const z of [-6.12,-1.12]){
    box(g,steel,x,-1.28,z,.61,1.05,.99,.16);
  }
}

// The two eyelets are part of the base, with open slots along the long walls.
// Use the same centreline for the fabric so the strap clears both lips.
const strapZ=25.43;
function eyelets(g){
  for (const sign of [-1,1]){
    const wing=rect(34.1,5.87,1.4);
    wing.holes.push(rect(29.3,3.85,1.06));
    const loop=shell(g,housing,wing,wallY,3.74,.28);
    loop.position.z=sign*strapZ;
  }
}

// A bevel and a faint diagonal reflection keep the clear cover visible
// both against the empty cut-out and above the dark photodiodes.
function opticalWindow(parent){
  const reflection=texture(256,256,(ctx,w,h)=>{
    const gloss=ctx.createLinearGradient(0,0,w,h*.64);
    for(const [stop,alpha] of [[0,.55],[.22,.27],[.24,.91],[.31,.38],
      [.34,.69],[.35,.32],[.6,.21],[.87,.32],[1,.76]]){
      gloss.addColorStop(stop,'rgba(255,255,255,'+alpha+')');
    }
    ctx.fillStyle=gloss;
    ctx.fillRect(0,0,w,h);
  });
  const glass=mat(0xd3f0ff,.025,.115,{
    map:reflection,transparent:true,opacity:.32,depthWrite:false,envMapIntensity:1.3
  });
  const pane=shell(parent,glass,rect(17.17,17.17,1.99),-12.63,.43,.115);
  const {position,uv}=pane.geometry.attributes;
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/17.4,.5+position.getZ(i)/17.4);
  }
  pane.name='ppg-window';
  pane.position.x=optX;
  pane.position.z=optZ+boardZ;
  pane.renderOrder=2;
}

function tray(g) {
  caseWalls(g);
  eyelets(g);
  const floor=rect(74.6,45.1,2.32);
  const port=rect(17.7,17.7,2.22);
  const path=new T.Path(port.getPoints(40).map(p=>p.add(new T.Vector2(optX,-optZ-boardZ))));
  floor.holes.push(path);
  shell(g,housing,floor,-11.89,1.97,.39);
  for (const [x,z] of outerHoles) {
    disc(g,housing,x,-10.32,z+boardZ,2.45,2.72);
    ring(g,steel,x,-8.95,z+boardZ,1.36,.19);
  }
}

// A fine, continuous weave. The denser borders turn over the rounded edges.
// A short repeating tile keeps the threads at the same scale as the strap bends.
function blackWebbing() {
  const cloth=texture(512,256,(ctx,w,h)=>{
    const pixels=ctx.createImageData(w,h);
    let seed=1743;
    for(let x=0;x<w;x++){
      const edge=Math.min(x,w-1-x);
      const border=edge<16;
      const warp=2*pi*x/(border?6:10.5);
      const ridge=Math.sin(warp);
      const binding=border?5.8:-7*Math.exp(-((edge-18)**2)/12);
      for(let y=0;y<h;y++){
        const pick=2*pi*y/8;
        const fill=Math.cos(pick);
        const over=.5+.5*Math.sin(warp/2)*Math.sin(pick/2);
        const yarn=border?ridge*.8+fill*.2:ridge*(.4+.48*over)+fill*(.55-.42*over);
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const tone=22+binding+12*yarn+12*(seed/4294967296-.5);
        const i=4*(y*w+x);
        pixels.data[i]=tone; pixels.data[i+1]=tone; pixels.data[i+2]=tone+1;
        pixels.data[i+3]=255;
      }
    }
    ctx.putImageData(pixels,0,0);
  });
  cloth.wrapT=T.RepeatWrapping;
  cloth.repeat.y=18;
  return mat(0xffffff,0,.83,{map:cloth,bumpMap:cloth,bumpScale:.13,
    envMapIntensity:.39,side:T.DoubleSide});
}

// The buckle stays on the short end. Its clear opening accepts the wide
// webbing, while the outside of the frame fits through a case eyelet.
function makeBuckle(parent) {
  const buckle=new T.Group();
  buckle.name='buckle';
  const frame=rect(27.6,11.1,1.57);
  frame.holes.push(rect(25.63,8.55,.84));
  const finish=mat(0x2b2e33,.47,.32);
  shell(buckle,finish,frame,0,1.65,.18).position.z=4.77;
  box(buckle,finish,0,0,-.68,25.35,2.15,3.16,.48);
  batch(buckle);
  parent.add(buckle);
  return buckle;
}

// Sample a reference wrist from the lid down, then trim different lengths
// on each side for the buckle and for the free end that wraps its outer bar.
function strap(g) {
  const side=[[0,0],[11,-.025],[17.5,-.075],[20.7,-.12],[23.05,-.455],
    [24.48,-1.76],[25.23,-4.62],[strapZ,-9.4],[strapZ,-18.22],
    [26.5,-23.9],[30.7,-32.45],[32.8,-40.2],[31.2,-49.1],[25.8,-56.4],
    [17.8,-61.65],[9.25,-64.44],[0,-65.35]];
  const full=[...side,...side.slice(1,-1).reverse().map(([z,y])=>[-z,y])];
  const curve=new T.CatmullRomCurve3(full.map(([z,y])=>new T.Vector3(0,y,z)),true);
  const half=144, fixed=half-9, free=half-19;
  const tailSteps=160, ds=.23, steps=fixed+free+tailSteps;
  curve.arcLengthDivisions=half*8;
  const rest=curve.getSpacedPoints(2*half).slice(0,half+1);
  const bends=rest.slice(1).map((point,i)=>{
    const delta=point.clone().sub(rest[i]);
    return {length:delta.length(),run:delta.z,belowSlot:point.y<-19};
  });
  // The free loop rounds out once lifted off the case.
  const length=bends.reduce((sum,b)=>sum+b.length,0);
  let distance=0,previous=0;
  for(const bend of bends){
    distance+=bend.length;
    const s=Math.sin(pi*distance/length);
    const z=length/pi*(s+.075*s*s*s);
    bend.relaxed=z-previous;
    previous=z;
  }
  const fixedLength=bends.slice(0,fixed).reduce((sum,b)=>sum+b.length,0);
  const freeLength=bends.slice(0,free).reduce((sum,b)=>sum+b.length,0);
  const total=fixedLength+freeLength+tailSteps*ds;
  const material=blackWebbing();
  const cross=[[-11.91,-.58],[-12.28,-.26],[-12.28,.26],[-11.91,.58],
    [11.91,.58],[12.28,.26],[12.28,-.26],[11.91,-.58],[-11.91,-.58]];
  const stride=cross.length;
  const geometry=new T.BufferGeometry(),indices=[],uv=[];
  const position=new T.Float32BufferAttribute(new Float32Array((steps+1)*stride*3),3);
  let along=0;
  for(let i=0;i<=steps;i++){
    if(i)along+=i<=fixed?bends[fixed-i].length:i<=fixed+free?bends[i-fixed-1].length:ds;
    cross.forEach(([x],j)=>{
      uv.push((x+12.28)/24.56,along/total);
      if(i<steps && j<stride-1) {
        const a=i*stride+j,b=a+stride;
        indices.push(a,b,b+1,a,b+1,a+1);
      }
    });
  }
  for(const start of [0,steps*stride]){
    indices.push(start,start+1,start+6,start,start+6,start+7,start+1,start+2,start+5,
      start+1,start+5,start+6,start+2,start+3,start+4,start+2,start+4,start+5);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',position);
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const fabric=add(g,geometry,material,0,0,0);
  fabric.name='webbing';
  const buckle=makeBuckle(g);
  const angles=new Float64Array(fixed);
  function section(row,y,z,theta,inset=0){
    const dy=Math.sin(theta), dz=Math.cos(theta);
    for(let j=0;j<stride;j++){
      const [x,offset]=cross[j];
      position.setXYZ(row*stride+j,x-Math.sign(x)*inset,y+dz*offset,z-dy*offset);
    }
  }
  const smooth=(s,lo,hi)=>{
    const t=Math.min(1,Math.max(0,(s-lo)/(hi-lo)));
    return t*t*(3-2*t);
  };
  let lastOpen, lastFlat, lastLoose;
  g.userData.unfold=(open,flat,loose=0)=>{
    if(open===lastOpen && flat===lastFlat && loose===lastLoose)return;
    lastOpen=open; lastFlat=flat; lastLoose=loose;
    // First draw the free end through the frame. Only after the rounded
    // tip clears the bar can the two sides swing apart and straighten.
    const release=open*(1-loose)+flat*loose;
    const pull=smooth(release,0,.49);
    const swing=smooth(release,.49,1);
    const straighten=flat*(1-loose)+swing*loose;
    for(let i=0;i<fixed;i++){
      const bend=bends[i];
      const run=bend.run+(bend.relaxed-bend.run)*loose;
      let a=-Math.acos(Math.max(-1,Math.min(1,run/bend.length)));
      if(bend.belowSlot){
        if(i>54 && i<free)a+=.59*pull*Math.sin(pi*(i-54)/(free-54));
        a+=(-pi/2-a)*swing*(1-loose);
      }
      angles[i]=a*(1-straighten);
    }
    let y=0,z=0,tailY=0,tailZ=0;
    for(let i=0;i<=fixed;i++){
      if(i>0){
        y+=Math.sin(angles[i-1])*bends[i-1].length;
        z+=Math.cos(angles[i-1])*bends[i-1].length;
      }
      const theta=i===0?0:(angles[i-1]+(angles[i]??angles[i-1]))/2;
      section(fixed-i,y,-z,-theta);
      if(i<=free)section(fixed+i,y,z,theta);
      if(i===free){tailY=y;tailZ=z;}
    }
    const shift=(fixedLength+10.65-freeLength-tailSteps*ds)*.5*straighten;
    fabric.position.z=shift;
    buckle.position.set(0,y,-z+shift);
    buckle.rotation.x=(pi+angles[fixed-1])*smooth(release,.45,.6);

    // Integrate in fabric length, with denser sampling around the return.
    // As the gap grows, the bend travels towards the tip, keeping the
    // fabric on opposite sides of the bar without stretching the weave.
    const run=z+tailZ-9.69, radius=1.84;
    const turn=run+pi*radius;
    for(let i=1;i<=tailSteps;i++){
      const s=(i-.5)*ds;
      const u=Math.min(1,s/6);
      const approach=.31*(1-u)*(1-3*u);
      const bend=Math.min(pi,Math.max(0,(s-run)/radius));
      const wrap=-pi+approach+bend+.029*Math.max(0,s-turn)*(1-pull)**5;
      const theta=(wrap+(-pi/2-wrap)*swing*(1-loose))*(1-straighten);
      tailY+=ds*Math.sin(theta);
      tailZ+=ds*Math.cos(theta);
      const r=3.45, cut=Math.max(0,r-(tailSteps-i)*ds);
      section(fixed+free+i,tailY,tailZ,theta,r-Math.sqrt(r*r-cut*cut));
    }
    position.needsUpdate=true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  };
  g.userData.unfold(0,0);
}

export function buildDevice() {
  const layers={};
  for(const [id,make] of Object.entries({band:strap,lid:cover,cpu:computer,imu:inertia,battery:cell,ppg:optics,base:tray})){
    const obj=new T.Group();
    make(obj);
    if(id==='battery')for(const item of obj.children){item.scale.z*=.93;item.position.z*=.93;}
    layers[id]=id==='band'?obj:batch(obj);
    obj.name=id;
  }

  // These fittings belong to their parent assemblies, including during
  // picking, detail views, and transitions. Only the rocker itself pivots.
  opticalWindow(layers.base);
  const socketBody=new T.Group();
  receptacle(socketBody);
  batch(socketBody);
  socketBody.position.set(mount.port.x,2.24,16.18);
  layers.cpu.add(socketBody);

  const control=new T.Group(), key=new T.Group();
  powerSwitch(control);batch(control);
  rocker(key);batch(key);
  key.name='rocker';
  control.add(key);
  control.name='switch';
  const sw=mount.switch;
  control.position.set(sw.x,sw.y-baseY,sw.z);
  control.rotation.y=sw.yaw;
  layers.base.add(control);

  for(const [id,layer] of Object.entries(layers)){
    layer.traverse(node=>{if(node.isMesh)node.userData.layer=id;});
  }
  return layers;
}
