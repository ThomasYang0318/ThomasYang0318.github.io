// Coordinates are for a visual reconstruction. X is the long edge, +Y is the lid,
// +Z the buckle. Board features follow the photos, not an electronic CAD layout.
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
const glass = mat(0x10242d, .44, .14);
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
  board(g,charcoal,64,1.32,29.6,outerHoles,3.05,nickel);
  // Double header and solder pads, following the colour sequence in the top photo.
  const colors=[0x9e2722,0xb7a338,0x218047,0x239258,0x3365ad].map(c=>mat(c,.15,.37));
  for (let row=0;row<2;row++) {
    box(g, socket,0,-1.88,-11.75+row*2.54,50.8,2.44,2.48,.15);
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
  box(g,nickel,20.93,2.28,12.34,8.95,3.33,7.7,.58);
  box(g,black,20.93,2.24,16.165,8.02,2.52,.28,.13);
  box(g,steel,20.93,2.24,16.33,5.65,.5,.23,.1);
  for(let i=0;i<9;i++)box(g,gold,18.83+i*.528,2.48,16.27,.2,.12,.3);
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
    t('USB & Power',20.7,7.19,.94,pi);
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
  // The IMU daughterboard is shorter than the computer and mounted to one side.
  board(g,red,30.8,1.15,14.1,[[-12.7,4.49,1.1],[12.7,4.49,1.1]],1.35,tin);
  box(g,socket,.02,-1.6,-4.89,30.08,2.06,2.45,.13);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*2.54;
    disc(g,tin,x,.7,-4.9,.93,.27,12);
    box(g,nickel,x,-1.45,-4.9,.55,4.92,.55);
    smd(g,x,-2.78,.58,i);
  }
  ic(g,-.33,.94,.58,3.53,3.53);
  ic(g,4.29,.73,.58,2.14,2.14);
  for (const x of [-10.7,-7.7,-5.3,8.6,11.4])for(let i=0;i<3;i++)smd(g,x,-.8+1.4*i,.58,i);
  printing(g,0,.62,0,30.8,14,(c,t,line)=>{
    t('LSM9DS0',.4,5.58,1.35,pi);
    t('9DOF',7,5.58,.98,pi);
    t('IMU',-6.3,5.48,1.07,pi);
    for(let i=0;i<12;i++)t(['VIN','3V','GND','SCL','SDA','SDO','CS','DR','INT','G','X','M'][i],(i-5.5)*2.54,-1.78,.58,pi/2);
    line([[-10.1,3.65],[-10.1,-.19],[-6.7,-.19]],'#ffefe6',.21);
    c.strokeStyle='#ffe3da'; c.lineWidth=.13; c.strokeRect(-2.5,-1.52,4.53,4.68);
  });
}

function optics(g) {
  // The sensor cluster is soldered to the underside of the green board. Turn the
  // board around its long axis in the viewer before entering the bottom view.
  board(g,green,64,1.38,29.6,outerHoles,.94,null);
  for(const [x,z] of outerHoles) for(const y of [-.7,.7]) ring(g,tin,x,y,z,1.59,.13);
  box(g,socket,0,5.06,-10.48,50.86,8.73,5.04,.26);
  for(let row=0;row<2;row++)for(let i=0;i<20;i++){
    const x=pitch(i), z=-11.75+2.54*row;
    box(g,black,x,9.436,z,1.77,.03,1.76);
    box(g,steel,x,9.462,z,1.03,.04,.98);
    box(g,black,x,9.49,z,.8,.02,.75);
    disc(g,tin,x,-.83,z,.91,.29,12);
    disc(g,nickel,x,-1.03,z,.56,.19,12);
  }
  box(g,socket,-14.8,1.71,-4.15,30.21,2.07,2.51,.13);
  for (let i=0;i<12;i++) {
    const x=-14.8+(i-5.5)*2.54;
    disc(g,gold,-x,-.74,-4.15,.91,.13,12);
    disc(g,black,-x,-.84,-4.15,.53,.17,12);
    box(g,black,x,2.78,-4.15,1.46,.08,1.53);
  }
  printing(g,0,.714,0,64,29.6,(_,txt,line)=>{
    for(let i=0;i<8;i++){
      const x=-16+i*2.5;
      line([[x,-3],[x,1+i*.46],[x+7,8+i*.46],[19+i*.48,8+i*.46],[21+i*.48,6+i*.46],[21+i*.48,2]],'#2d7554',.15);
      line([[21-i*2.54,-8],[21-i*2.54,-4+i*.5],[19-i*2.54,-2+i*.5],[19-i*2.54,2+i*.42]],'#0b4938',.26);
    }
    txt('IMU',-10.5,4.85,1.36,0,'#cdd7b7');
    for(let i=0;i<3;i++)txt('+',21+i*2,12,1.3);
  });
  const x=-18.7, z=.73;
  box(g,green,x,-.969,z,16.3,.56,16.23,.23);
  // Four dark photodiodes around the central multiwavelength source.
  for(let i=0;i<4;i++){
    const angle=i*pi/2;
    const a=x+6.04*Math.cos(angle), b=z+6.04*Math.sin(angle);
    for(const [m,y,w,d,h] of [[tin,-1.38,2.78,4.78,.3],[black,-1.76,2.68,4.17,.56],[glass,-2.08,2.25,3.64,.19]]) {
      box(g,m,a,y,b,w,h,d,.16).rotation.y=angle;
    }
  }
  box(g,nickel,x,-1.48,z,5.82,.43,5.82,.19);
  box(g,white,x,-1.78,z,5.32,.66,5.32,.19);
  disc(g,ceramic,x,-2.15,z,1.65,.19,26);
  disc(g,white,x,-2.32,z,1.44,.21,26);
  for (let j=0;j<5;j++) {
    const theta=j*2*pi/5;
    box(g,j===0 ? gold : tin,x+.7*Math.cos(theta),-2.454,z+.7*Math.sin(theta),.48,.1,.48);
  }
  ic(g,-3.72,.08,-.69,3.89,3.81,-1);
  for(let i=0;i<9;i++)smd(g,5.82+i*1.92,.97,-.69,i,-1);
  for(let i=0;i<6;i++){
    const xx=-8.2+i*3.26;
    box(g,chip,xx,-1.26,9.6,1.91,1.13,1.41,.15);
    for(const dz of [-1,1])box(g,nickel,xx,-.91,9.6+dz*.88,.82,.47,.75);
  }
  printing(g,0,-.714,0,64,29.6,(_,txt,line)=>{
    for(let i=0;i<5;i++){
      line([[-24+i*2,-6],[-24+i*2,-4],[-21+i*2,-1],[3+i,-1]],'#378568',.22);
      line([[3+i,2],[3+i,5],[8+i,10]],'#326951',.17);
    }
    for(let i=0;i<9;i++)txt('R'+(i+1),-5.82-i*1.92,3.16,.72);
    for(let i=0;i<6;i++)txt('Q'+(i+1),8.2-i*3.26,11.97,.82);
    txt('AFE',3.55,3.4,.95);
  },true);
  printing(g,x,-1.27,z,15.8,15.8,(_,txt)=>{
    txt('D1',3.5,-5.82,.89); txt('D2',5.74,3.39,.89);
    txt('D3',-3.66,5.68,.89); txt('D4',-5.86,-3.52,.89);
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
function tray(g) {
  const outer=rect(74.6,45.1,2.3), inner=rect(71.84,42.8,1.54);
  outer.holes.push(inner);
  shell(g,housing,outer,0,25.75,.45);
  const floor=rect(74.6,45.1,2.32);
  const port=rect(17.7,17.7,2.22);
  const path=new T.Path(port.getPoints(40).map(p=>p.add(new T.Vector2(-18.7,-.73))));
  floor.holes.push(path);
  shell(g,housing,floor,-11.89,1.97,.39);
  box(g,glass,-18.7,-12.63,.73,17.01,.43,17.01,.21);
  for (const [x,z] of outerHoles) {
    disc(g,housing,x,-10.32,z,2.45,2.72);
    ring(g,steel,x,-8.95,z,1.36,.19);
  }
}

function strap(g) {
  // A continuous woven loop passes over the lid and through the black keeper.
  const coords=[[0,16.18],[15,16.18],[20.4,16.1],[23.6,15.2],[25.2,12],
    [25.7,4],[26.05,-4],[28.5,-13],[30,-22],[28,-37],[21,-48],
    [11,-53],[0,-54.8],[-13,-52],[-25,-44],[-31.3,-30],[-29.1,-16],
    [-25.9,-4],[-25.3,8],[-24.2,14],[-21,16],[-15,16.18]];
  const curve=new T.CatmullRomCurve3(coords.map(([z,y])=>new T.Vector3(0,y,z)),true);
  const fabricMap=texture(128,128,(c,w,h)=>{
    c.fillStyle='#1c1c21';c.fillRect(0,0,w,h);
    for(let i=-1;i<17;i++)for(let j=0;j<16;j++){
      const x=j*8, y=i*8+4*(j%2);
      const gradient=c.createLinearGradient(x,y,x+7,y+1);
      gradient.addColorStop(0,'#101116');gradient.addColorStop(.4,'#393b40');gradient.addColorStop(1,'#1d1d20');
      c.fillStyle=gradient;c.fillRect(x,y,7,7);
    }
  });
  fabricMap.wrapS=fabricMap.wrapT=T.RepeatWrapping;
  fabricMap.repeat.set(3,23);
  const woven=mat(0xffffff,.08,.76,{map:fabricMap,bumpMap:fabricMap,bumpScale:.052,side:T.DoubleSide});
  const pos=[],uv=[],indices=[],steps=172;
  const cross=[[-11.95,-.72],[-12.28,-.43],[-12.28,.43],[-11.95,.72],[11.95,.72],[12.28,.43],[12.28,-.43],[11.95,-.72],[-11.95,-.72]];
  const paths=[[],[]];
  for(let i=0;i<=steps;i++){
    const t=i/steps, p=curve.getPointAt(t), d=curve.getTangentAt(t);
    cross.forEach(([x,offset],j)=>{
      pos.push(x,p.y+d.z*offset,p.z-d.y*offset);
      uv.push((x+12.28)/24.56,t);
      if(i<steps&&j<cross.length-1) {
        const a=i*cross.length+j, b=a+cross.length;
        indices.push(a,b,b+1,a,b+1,a+1);
      }
    });
    if (i<steps) for(let j=0;j<2;j++) paths[j].push(new T.Vector3(j?11.55:-11.55,p.y+d.z*.76,p.z-d.y*.76));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  add(g,geo,woven,0,0,0);
  const stitch=mat(0x303139,.02,.66);
  for(const seam of paths)add(g,new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),162,.24,6,true),stitch,0,0,0);
  for(const x of [-13.49,13.49])box(g,socket,x,-.45,25.9,2.09,10,6.1,.68);
  box(g,housing,0,-.45,28.99,28.95,10.18,3.02,.82);
  box(g,socket,0,-.45,24.23,28.64,9.42,1.54,.42);
  box(g,black,0,-12.1,28.96,23.95,12.12,1.88,.9).rotation.x=-.22;
}

export function buildDevice() {
  const layers = {};
  for (const [id,make] of Object.entries({band:strap,lid:cover,cpu:computer,imu:inertia,ppg:optics,base:tray})) {
    const obj=new T.Group();
    make(obj);
    layers[id]=batch(obj);
    obj.name=id;
    obj.children.forEach(child=>child.userData.layer=id);
  }
  return layers;
}
