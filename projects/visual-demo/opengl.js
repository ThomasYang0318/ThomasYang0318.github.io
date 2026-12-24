export const markup = `
<article id="gl" data-busy>
  <div class="display">
   <div class="win" id="glWin">
    <div class="titlebar"><i class="traffic" aria-hidden="true"></i><strong id="glTitle">HW1: OBJ Loader</strong></div>
    <div id="glArea">
     <canvas id="scene" width="1300" height="1200" tabindex="0" aria-label="3D model" role="group"></canvas>
     <div id="loader">
      <div class="hud"><div id="modeText">Mode: POINTS</div><div class="keys">[L] Load &nbsp;[D] Delete &nbsp;[F1/F2/F3] Mode &nbsp;[Right-Click] Menu &nbsp;[Esc] Exit</div></div>
      <div class="loadButtons">
       <button data-cmd="load" aria-controls="modelPicker" aria-haspopup="dialog">Load OBJ...</button>
       <button data-cmd="remove">Delete Model</button>
       <button data-cmd="0">Point Mode</button>
       <button data-cmd="1">Wireframe Mode</button>
       <button data-cmd="2">Solid Mode</button>
       <button data-cmd="exit">Exit</button>
      </div>
      <div id="objMenu" hidden>
       <button data-cmd="load" aria-controls="modelPicker" aria-haspopup="dialog">Load OBJ...</button><button data-cmd="remove">Delete model</button><hr>
       <button data-cmd="0">Mode: Point</button><button data-cmd="1">Mode: Wireframe</button><button data-cmd="2">Mode: Solid</button><hr>
       <button data-cmd="exit">Exit</button>
      </div>
     </div>
     <div id="lightHUD" hidden>
      <pre>Controls:
Lights: 1=Dir toggle  2=Spot toggle  3=Point toggle  0=All on
Move Point: J/L=left/right  I/K=up/down  U/O=forward/back
Move Spot : F/H=left/right  T/G=up/down  R/Y=forward/back
Rotate Obj: A/D=Y axis  W/S=X axis
Skybox: Q/E=rotate  Z/X=texture</pre>
      <pre id="readout"></pre>
     </div>
     <div id="loaderStatus" role="status"><span id="loadingText"></span><button id="retry" hidden></button></div>
     <div id="resume" hidden><button class="outline" id="start"><span data-zh="重新開啟視窗" data-en="Reopen window">Reopen window</span></button></div>
    </div>
   </div>
   <div class="under">
    <span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6C4 6.8 1.5 8.5 1.5 11c0 3 4.7 5.5 10.5 5.5S22.5 14 22.5 11c0-2.5-2.5-4.2-6.5-5M9.5 13l3.5 3.5L9.5 20"/></svg> <span data-zh="拖曳旋轉模型" data-en="Drag to rotate">Drag to rotate</span></span>
    <button id="resetView"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 10a8 8 0 1 1 .6 6M4 5v5h5"/></svg> <span data-zh="重設場景" data-en="Reset scene">Reset scene</span></button>
   </div>
  </div>
  <aside>
   <div class="intro"><slot name="title"></slot>
    <p><span data-zh="這個渲染器分四個階段寫完：讀模型、加材質、加光照和紋理，最後拿來做場景。" data-en="I wrote this renderer in four stages: load models, add materials, add lighting and textures, then use it to build scenes.">I wrote this renderer in four stages: load models, add materials, add lighting and textures, then use it to build scenes.</span></p></div>
   <div id="steps" aria-label="OpenGL">
    <button data-step="0" aria-pressed="true"><span>01</span>OBJ Loader<b>›</b></button>
    <button data-step="1"><span>02</span>Shader and Material<b>›</b></button>
    <button data-step="2"><span>03</span>Lighting and Texturing<b>›</b></button>
   </div>
   <div class="context">
    <strong id="modelInfo"></strong><p id="glNote" aria-live="polite"></p>
    <div id="modelSelect" class="seg"></div>
    <div id="lights" hidden>
     <div class="seg"><button data-light="0"><span data-zh="平行光" data-en="Directional">Directional</span></button><button data-light="1"><span data-zh="聚光燈" data-en="Spot">Spot</span></button><button data-light="2"><span data-zh="點光源" data-en="Point">Point</span></button><button data-light="3"><span data-zh="全開" data-en="All on">All on</span></button></div>
     <div class="sceneTools"><button id="sky"><span data-zh="換背景" data-en="Change sky">Change sky</span></button><input type="range" id="pan" min="-180" max="180" step="1" value="0" aria-label="Skybox angle"></div>
    </div>
   </div>
   <div class="links"><a id="glCode" href="https://github.com/ThomasYang0318/OBJ-Loader">GitHub <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h5.8v5.8M20 4l-9.5 9.5M10 5H5a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 5 20h12a1.5 1.5 0 0 0 1.5-1.5v-5"/></svg></a><a id="movie"><span data-zh="示範影片" data-en="Video">Video</span> <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h5.8v5.8M20 4l-9.5 9.5M10 5H5a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 5 20h12a1.5 1.5 0 0 0 1.5-1.5v-5"/></svg></a></div>
  </aside>
 </article>
 <dialog id="modelPicker" aria-labelledby="pickerTitle">
 <div class="pickerHead">
  <h2 id="pickerTitle"><span data-zh="選擇模型" data-en="Choose a model">Choose a model</span></h2>
  <button type="button" id="closePicker"><span data-zh="取消" data-en="Cancel">Cancel</span></button>
 </div>
 <div id="presets">
  <button type="button" data-preset="0">
   <img alt="" src="./visual-demo/assets/Bunny.webp"><span class="presetName"><span data-zh="兔子" data-en="Bunny">Bunny</span><small>Bunny.obj</small></span>
  </button>
  <button type="button" data-preset="1">
   <img alt="" src="./visual-demo/assets/Forklift.webp"><span class="presetName"><span data-zh="堆高機" data-en="Forklift">Forklift</span><small>Forklift.obj</small></span>
  </button>
  <button type="button" data-preset="2">
   <img alt="" src="./visual-demo/assets/ColorCube.webp"><span class="presetName"><span data-zh="方塊" data-en="Cube">Cube</span><small>ColorCube.obj</small></span>
  </button>
 </div>
</dialog>
`;

export function start(root, english) {
  const $ = selector => root.querySelector(selector);
  const $$ = selector => Array.from(root.querySelectorAll(selector));
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
  const makeCanvas = (width, height) => Object.assign(document.createElement('canvas'), {width, height});
  let lang = Number(english);
  const T = (zh,en) => lang ? en : zh;
  function unpack(name,data,groups){

   let k=0;
   function get(){
    let val=0,s=0,c;
    do{c=data[k++];val|=(c&127)<<s;s+=7}while(c&128);
    return val>>>1^-(val&1);
   }
   const count=get(),tris=get();
   const xyz=new Float32Array(count*3),faces=new Uint32Array(tris*3);
   for(let j=0;j<3;j++)for(let i=j,v=0;i<xyz.length;i+=3)xyz[i]=(v+=get())/32767;
   for(let i=0,v=0;i<faces.length;i++)faces[i]=v+=get();
   return {name:name+'.obj',count,xyz,faces,groups};
  }

  // Each .bin stores two signed varints (vertex and triangle counts), then
  // delta-coded x, y, z and face indices. Groups record index counts and RGB.
  const sources = [["Bunny",[[432138,[255,255,255]]],982516],["Forklift",[[25740,[59,60,65]],[1584,[204,204,204]],[192,[204,204,204]],[2562,[255,171,74]]],64068],["ColorCube",[[6,[255,0,0]],[6,[0,255,0]],[6,[0,0,255]],[6,[0,255,255]],[6,[255,0,255]],[6,[255,255,0]]],84]];
  const scene = $('#scene');
  const ctx = scene.getContext('2d', {alpha: false});
  const rad = Math.PI / 180;
  const viewer = $('#gl');
  const retry = $('#retry');
  let update, failed = false;

  function refresh(en) {
    lang = Number(en);
    if (update) {
      update();
      return;
    }
    $('#loadingText').textContent = failed
      ? T('模型載入失敗，請再試一次。', 'The models could not be loaded.')
      : T('正在載入模型…', 'Loading models…');
    retry.textContent = T('重新載入', 'Retry');
    retry.hidden = !failed;
  }

  async function loadModels() {
    failed = false;
    refresh(lang);
    viewer.querySelectorAll('aside, .under, #loader, #scene').forEach(el => el.inert = true);
    let models;
    try {
      models = await Promise.all(sources.map(async ([name, groups, size]) => {
        const response = await fetch(new URL('assets/' + name + '.bin', import.meta.url));
        if (!response.ok) throw new Error(name + ' returned ' + response.status);
        const data = new Uint8Array(await response.arrayBuffer());
        if (data.length !== size) throw new Error(name + ' is incomplete');
        return unpack(name, data, groups);
      }));
    } catch (error) {
      console.warn('Preview model error', error);
      failed = true;
      refresh(lang);
      return;
    }
    update = initialize(...models);
    viewer.removeAttribute('data-busy');
    $('#loaderStatus').hidden = true;
    viewer.querySelectorAll('aside, .under, #loader, #scene').forEach(el => el.inert = false);
  }
  retry.onclick = loadModels;
  loadModels();
  return refresh;

  function initialize(bunny, forklift, cube) {
    let step = 0, paused = false;
    function buildNormals(mesh){
     const {xyz:v,faces:f}=mesh,n=new Float32Array(v.length);
     for(let j=0;j<f.length;j+=3){
      const a=f[j]*3,b=f[j+1]*3,c=f[j+2]*3;
      const u=v[b]-v[a],l=v[b+1]-v[a+1],w=v[b+2]-v[a+2];
      const x=v[c]-v[a],y=v[c+1]-v[a+1],z=v[c+2]-v[a+2];
      for(let t=j;t<j+3;t++){
       const k=f[t]*3;n[k]+=l*z-w*y;n[k+1]+=w*x-u*z;n[k+2]+=u*y-l*x;
      }
     }
     for(let k=0;k<n.length;k+=3){
      const d=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=d;n[k+1]/=d;n[k+2]/=d;
     }
     mesh.n=n;
    }
    buildNormals(bunny);
    function defaults(i){return {
     model:i===1?forklift:bunny,mode:i===0?0:2,yaw:0,pitch:0,
     on:[true,true,true],point:[.8,0,.8],spot:[0,1,0],sky:0,pan:0
    }}
    const states=[0,1,2].map(defaults);
    const state=()=>states[step];
    const skies = new Map();
    function environment(index) {
      if (!skies.has(index)) {
        const pic = new Image();
        pic.onload = () => { if (step===2) requestRender() };
        pic.src = new URL('assets/'+['studio','sun','veranda'][index]+'.webp', import.meta.url).href;
        skies.set(index,pic);
      }
      return skies.get(index);
    }
    function rotation(yaw,pitch){
     const x=pitch*rad,y=yaw*rad,c=Math.cos(x),s=Math.sin(x),a=Math.cos(y),b=Math.sin(y);
     return [a,0,-b,b*s,c,a*s,b*c,-s,a*c];
    }
    function transform(x,y,z,m,out,k){
     out[k]=m[0]*x+m[3]*y+m[6]*z;
     out[k+1]=m[1]*x+m[4]*y+m[7]*z;
     out[k+2]=m[2]*x+m[5]*y+m[8]*z;
    }
    function cameraFor(stage){
     const t=stage===0,f=1/Math.tan(rad*(t?20:15)),cam=t?[0,.5,2]:[0,1,5],d=Math.hypot(...cam);
     return {f,d,cam,up:cam[2]/d,down:cam[1]/d,scale:t?.488:.75};
    }
    function GPU(){
     const plane=makeCanvas(1300,1200);
     const gl=plane.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});
     if(!gl||!gl.getExtension('OES_element_index_uint'))return null;
     const prog=gl.createProgram();
     function compile(kind,source){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(prog,shader);gl.deleteShader(shader);
     }
     compile(gl.VERTEX_SHADER,`precision highp float;
    attribute vec3 aPos;
    attribute vec3 aNormal;
    uniform mat3 rotateObj;
    uniform vec4 view;
    uniform vec2 sizes;
    uniform float pointSize;
    varying vec3 vPosWS;
    varying vec3 vNormalWS;
    varying vec2 vTexcoord;
    void main(){
     vec3 p=rotateObj*aPos*sizes.x;
     vPosWS=p;
     vNormalWS=rotateObj*aNormal;
     vTexcoord=vec2(0.);
     float w=view.y-dot(p.zy,view.zw);
     gl_Position=vec4(p.x*view.x/sizes.y,(p.y*view.z-p.z*view.w)*view.x,w-1.,w);
     gl_PointSize=pointSize;
    }
    `);
     compile(gl.FRAGMENT_SHADER,`precision highp float;
    uniform bool lit;

    varying vec3 vPosWS;
    varying vec3 vNormalWS;
    varying vec2 vTexcoord;

    uniform sampler2D mapKd;
    uniform int hasMapKd;
    uniform vec3 dirLightDir;
    uniform vec3 dirLightRadiance;
    uniform vec3 pointLightPos;
    uniform vec3 pointLightIntensity;
    uniform vec3 spotLightPos;
    uniform vec3 spotLightDir;
    uniform vec3 spotLightIntensity;
    uniform float spotLightCutoffStart;
    uniform float spotLightCutoffTotal;
    uniform vec3 ambientLight;
    uniform vec3 cameraPos;
    uniform vec3 Ka;
    uniform vec3 Kd;
    uniform vec3 Ks;
    uniform float Ns;

    void main()
    {
        if (!lit) {gl_FragColor=vec4(Kd,1.0);return;}
        vec3 diffuseKd = Kd;
        if (hasMapKd == 1) {
            diffuseKd = texture2D(mapKd, vTexcoord).rgb;
        }

        vec3 N = normalize(vNormalWS);
        vec3 V = normalize(cameraPos - vPosWS);

        vec3 color = diffuseKd * ambientLight;

        // Directional light (Blinn-Phong).
        vec3 Ld = normalize(-dirLightDir);
        float diffD = max(dot(N, Ld), 0.0);
        vec3 Hd = normalize(Ld + V);
        float specD = pow(max(dot(N, Hd), 0.0), Ns);
        color += (diffuseKd * diffD + Ks * specD) * dirLightRadiance;

        // Point light (Blinn-Phong + attenuation).
        vec3 Lp = normalize(pointLightPos - vPosWS);
        float diffP = max(dot(N, Lp), 0.0);
        vec3 Hp = normalize(Lp + V);
        float specP = pow(max(dot(N, Hp), 0.0), Ns);
        float distP = max(length(pointLightPos - vPosWS), 0.001);
        float attP = 1.0 / (distP * distP);
        color += attP * (diffuseKd * diffP + Ks * specP) * pointLightIntensity;

        // Spot light (Blinn-Phong + attenuation + linear cone falloff).
        vec3 toLight = spotLightPos - vPosWS;      // point -> light
        vec3 lightToPoint = vPosWS - spotLightPos; // light -> point
        float distS = max(length(toLight), 0.001);
        vec3 L = normalize(toLight);
        vec3 Ls = normalize(lightToPoint);
        float diffS = max(dot(N, L), 0.0);
        vec3 Hs = normalize(L + V);
        float specS = pow(max(dot(N, Hs), 0.0), Ns);
        float attS = 1.0 / (distS * distS);

        float cosInner = cos(radians(spotLightCutoffStart));
        float cosOuter = cos(radians(spotLightCutoffTotal));
        float cosTheta = dot(normalize(spotLightDir), Ls);

        float spotFactor;
        if (cosTheta >= cosInner) {
            spotFactor = 1.0;
        } else if (cosTheta <= cosOuter) {
            spotFactor = 0.0;
        } else {
            spotFactor = (cosTheta - cosOuter) / (cosInner - cosOuter);
        }

        color += spotFactor * attS * (diffuseKd * diffS + Ks * specS) * spotLightIntensity;

        gl_FragColor = vec4(color, 1.0);
    }
    `);
     gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
     gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
     // Supply a complete neutral texture for the original optional map_Kd sampler.
     const neutral=gl.createTexture();
     gl.bindTexture(gl.TEXTURE_2D,neutral);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
     const pv=gl.createBuffer(),nv=gl.createBuffer(),idx=gl.createBuffer();
     function bind(buf,name,data){
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(prog,name);
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
     }
     const uniforms={};
     function u(name){return uniforms[name]??(uniforms[name]=gl.getUniformLocation(prog,name))}
     const v=(name,arr)=>gl.uniform3fv(u(name),arr);
     let last=null,wired=false;
     return function drawGL(st,cam,m,mode){
      if(gl.isContextLost())throw Error('WebGL lost');
      const mesh=st.model,f=mesh.faces,wire=mode===1;
      if(plane.width!==scene.width)plane.width=scene.width;
      gl.viewport(0,0,plane.width,plane.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      if(last!==mesh){
       bind(pv,'aPos',mesh.xyz);bind(nv,'aNormal',mesh.n||mesh.xyz);
      }
      if(last!==mesh||wire!==wired){
       gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);
       let indices=f;
       if(wire){
        indices=new Uint32Array(2*f.length);
        for(let i=0,j=0;i<f.length;i+=3){
         indices[j++]=f[i];indices[j++]=f[i+1];indices[j++]=f[i+1];indices[j++]=f[i+2];indices[j++]=f[i+2];indices[j++]=f[i];
        }
       }
       gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);last=mesh;wired=wire;
      }
      gl.uniformMatrix3fv(u('rotateObj'),false,m);
      gl.uniform4f(u('view'),cam.f,cam.d,cam.up,cam.down);
      gl.uniform2f(u('sizes'),cam.scale,plane.width/plane.height);
      gl.uniform1f(u('pointSize'),mesh.count<500?14:mesh.count<20000?3:1.82);
      gl.uniform1i(u('lit'),step===2&&mode===2?1:0);
      v('cameraPos',cam.cam);v('dirLightDir',[0,0,-1]);v('ambientLight',[.2,.2,.2]);
      v('pointLightPos',st.point);v('spotLightPos',st.spot);v('spotLightDir',[0,-1,0]);
      const black=[0,0,0];
      v('dirLightRadiance',st.on[0]?[.6,.6,.6]:black);
      v('pointLightIntensity',st.on[2]?[.5,.1,.1]:black);
      v('spotLightIntensity',st.on[1]?[.25,.25,.1]:black);
      v('Ks',[.8,.8,.8]);gl.uniform1f(u('Ns'),256);
      gl.uniform1f(u('spotLightCutoffStart'),30);gl.uniform1f(u('spotLightCutoffTotal'),45);
      gl.uniform1i(u('hasMapKd'),0);
      v('Kd',[1,1,1]);
      if(!mode)gl.drawArrays(gl.POINTS,0,mesh.count);
      else if(wire)gl.drawElements(gl.LINES,f.length*2,gl.UNSIGNED_INT,0);
      else{
       let off=0;
       for(const [count,c] of mesh.groups){
        if(step===1)v('Kd',appearance(c).map(v=>v/255));
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,off);off+=count*4;
       }
      }
      if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw failed');
      ctx.drawImage(plane,0,0);
     };
    }
    function appearance(c){
     return c[0]===59?[74,75,83]:c[1]===171?[255,186,92]:c;
    }

    // Same camera and three light sources for browsers without a WebGL context.
    function lightAt(p,n,k,st,c){
     const x=p[k],y=p[k+1],z=p[k+2],nx=n[k],ny=n[k+1],nz=n[k+2];
     const iv=1/Math.sqrt(x*x+(1-y)*(1-y)+(5-z)*(5-z)),vx=-x*iv,vy=(1-y)*iv,vz=(5-z)*iv;
     function amount(lx,ly,lz){
      const lambert=Math.max(0,lx*nx+ly*ny+lz*nz);
      const u=lx+vx,v=ly+vy,w=lz+vz;
      const spec=Math.max(0,(u*nx+v*ny+w*nz)/Math.sqrt(u*u+v*v+w*w+1e-12));
      return lambert+.8*Math.pow(spec,256);
     }
     function local(q,spot){
      const a=q[0]-x,b=q[1]-y,d=q[2]-z,atten=1/Math.max(1e-6,a*a+b*b+d*d),t=Math.sqrt(atten);
      const cone=spot?clamp((b*t-.70710678)/.15891862,0,1):1;
      return cone*atten*amount(a*t,b*t,d*t);
     }
     const dir=.2+(st.on[0]?.6*amount(0,0,1):0);
     const pt=st.on[2]?local(st.point,false):0,sp=st.on[1]?local(st.spot,true):0;
     c[k]=(dir+.5*pt+.25*sp)*255;c[k+1]=(dir+.1*pt+.25*sp)*255;c[k+2]=(dir+.1*pt+.1*sp)*255;
    }
    let scratch;
    function software(st,cam,m,mode){
     const mesh=st.model,v=mesh.xyz,f=mesh.faces,W=scene.width,H=scene.height;
     if(!scratch||scratch.len<v.length||scratch.W!==W){
      const floats=()=>new Float32Array(v.length);
      scratch={W,len:v.length,p:floats(),n:floats(),c:floats(),z:new Float32Array(W*H)};
     }
     const {p,n,c,z}=scratch,lit=step===2&&mode===2;
     const frame=ctx.getImageData(0,0,W,H),pixels=frame.data,packed=new Uint32Array(pixels.buffer);
     for(let k=0;k<v.length;k+=3){
      transform(v[k]*cam.scale,v[k+1]*cam.scale,v[k+2]*cam.scale,m,p,k);
      if(lit){
       transform(mesh.n[k],mesh.n[k+1],mesh.n[k+2],m,n,k);
       lightAt(p,n,k,st,c);
      }
      const depth=1/(cam.d-(p[k+2]*cam.up+p[k+1]*cam.down)),scale=H*.5*cam.f*depth;
      p[k]=W*.5+p[k]*scale;p[k+1]=H*.5-(p[k+1]*cam.up-p[k+2]*cam.down)*scale;p[k+2]=depth;
     }
     if(mode===0){
      const r=mesh.count<500?6:mesh.count<20000?1:0;
      for(let j=0;j<v.length;j+=3){
       const x=p[j]|0,y=p[j+1]|0;
       if(x<r||y<r||x>=W-r-1||y>=H-r-1)continue;
       let pixel=y*W+x;
       if(!r){
        packed[pixel]=packed[pixel+1]=packed[pixel+W]=0xffffffff;
        if(p[j]%1+p[j+1]%1>1.15)packed[pixel+W+1]=0xffffffff;
       }else for(let i=-r;i<=r;i++)packed.fill(0xffffffff,pixel+i*W-r,pixel+i*W+r+1);
      }
     }else if(mode===1){
      function line(i,j){
       const x=p[i],y=p[i+1],dx=p[j]-x,dy=p[j+1]-y;
       const len=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))),sx=dx/len,sy=dy/len;
       for(let a=0;a<=len;a++){
        const px=(x+a*sx)|0,py=(y+a*sy)|0;
        if(px>=0&&px<W&&py>=0&&py<H)packed[py*W+px]=0xffffffff;
       }
      }
      for(let j=0;j<f.length;j+=3){
       const a=f[j]*3,b=f[j+1]*3,d=f[j+2]*3;
       line(a,b);line(b,d);line(d,a);
      }
     }else{
      z.fill(0);
      let off=0;
      for(const [len,color] of mesh.groups){
       const rgb=step===1?appearance(color):[255,255,255];
       const solid=(255<<24)|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0];
       const last=off+len;
       for(;off<last;off+=3){
        const a=f[off]*3,b=f[off+1]*3,d=f[off+2]*3;
        const ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],dx=p[d],dy=p[d+1];
        const det=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);
        if(Math.abs(det)<.00001)continue;
        const x1=Math.max(0,Math.ceil(Math.min(ax,bx,dx)-.5)),x2=Math.min(W-1,Math.floor(Math.max(ax,bx,dx)-.5));
        const y1=Math.max(0,Math.ceil(Math.min(ay,by,dy)-.5)),y2=Math.min(H-1,Math.floor(Math.max(ay,by,dy)-.5));
        const sx=(by-dy)/det,sy=(dx-bx)/det,tx=(dy-ay)/det,ty=(ax-dx)/det;
        for(let y=y1;y<=y2;y++){
         let i=y*W+x1;
         let aa=(x1+.5-dx)*sx+(y+.5-dy)*sy,bb=(x1+.5-dx)*tx+(y+.5-dy)*ty;
         for(let x=x1;x<=x2;x++,i++,aa+=sx,bb+=tx){
          const dd=1-aa-bb;
          if(aa<-.00001||bb<-.00001||dd<-.00001)continue;
          const depth=p[a+2]*aa+p[b+2]*bb+p[d+2]*dd;
          if(depth<=z[i])continue;
          z[i]=depth;
          if(!lit){packed[i]=solid;continue}
          for(let k=0;k<3;k++)pixels[4*i+k]=c[a+k]*aa+c[b+k]*bb+c[d+k]*dd;
         }
        }
       }
      }
     }
     ctx.putImageData(frame,0,0);
    }
    let gpu=null,pendingFrame=0;
    try{gpu=GPU()}catch(e){gpu=null}
    function requestRender(){
     if(!pendingFrame)pendingFrame=requestAnimationFrame(render);
    }
    function render(){
     if(pendingFrame)cancelAnimationFrame(pendingFrame);pendingFrame=0;
     if(paused)return;
     const st=state(),cam=cameraFor(step),m=rotation(st.yaw,st.pitch);
     const W=step===0?1300:1200,H=1200;
     if(scene.width!==W)scene.width=W;
     ctx.fillStyle='#83a4ca';ctx.fillRect(0,0,W,H);
     if(step===2){
      const pic=environment(st.sky);
      if(pic.complete&&pic.naturalWidth){
       const span=st.sky===0?.093:.13;
       const center=[.673,.51,.23][st.sky]+st.pan/360;
       const offset=st.sky===0?.556:.498;
       const size=W/span,left=W/2-size*center,top=H/2-size*offset/2;
       for(let t=-1;t<=1;t++)ctx.drawImage(pic,left+t*size,top,size,size/2);
      }
     }
     if(!st.model)return;
     if(st.model===cube)cam.scale=step===0?.33:.60;
     if(gpu){try{gpu(st,cam,m,st.mode)}catch(e){gpu=null}}
     if(!gpu)software(st,cam,m,st.mode);
     if(step===2){
      function lamp(q,color){
       const depth=cam.d-(q[2]*cam.up+q[1]*cam.down);
       if(depth<=.1)return;
       const k=H*.5*cam.f/depth,x=W/2+q[0]*k,y=H/2-(q[1]*cam.up-q[2]*cam.down)*k;
       ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();
      }
      if(st.on[1])lamp(st.spot,'#00f93c');
      if(st.on[2])lamp(st.point,'#ff2822');
     }
    }

    const picker=$('#modelPicker'), presets=[bunny,forklift,cube];
    const picks=$$('[data-preset]'),loadButton=$('.loadButtons [data-cmd="load"]');
    function placePicker(){
     if(!picker.open)return;
     const bounds=$('#glArea').getBoundingClientRect();
     const x=bounds.left+(bounds.width-picker.offsetWidth)*.5;
     const y=bounds.top+(bounds.height-picker.offsetHeight)*.5;
     picker.style.left=Math.round(clamp(x,12,innerWidth-picker.offsetWidth-12))+'px';
     picker.style.top=Math.round(clamp(y,12,innerHeight-picker.offsetHeight-12))+'px';
    }
    function chooseModel(){
     if(step!==0||picker.open||paused)return;
     const current=presets.indexOf(state().model);
     picks.forEach((button,i)=>{
      button.setAttribute('aria-current',i===current?'true':'false');
      button.toggleAttribute('autofocus',i===Math.max(0,current));
     });
     picker.showModal();placePicker();
     picks[Math.max(0,current)].focus({preventScroll:true});
    }
    function closePicker(){
     if(picker.open)picker.close();
     if(step===0)loadButton.focus({preventScroll:true});
    }
    picks.forEach((button,i)=>button.onclick=()=>{closePicker();useObject(presets[i])});
    $('#closePicker').onclick=closePicker;
    picker.addEventListener('cancel',e=>{e.preventDefault();closePicker()});
    picker.addEventListener('click',e=>{
     if(e.target!==picker)return;
     const b=picker.getBoundingClientRect();
     if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePicker();
    });
    picker.addEventListener('keydown',e=>{
     const i=picks.indexOf(root.activeElement);
     if(i<0)return;
     const n=picks.length;
     const index={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1}[e.key];
     if(Number.isInteger(index)){e.preventDefault();picks[index].focus()}
    });
    window.addEventListener('resize',placePicker);

    const steps=[
     ['HW1: OBJ Loader','OBJ-Loader','ttChRcuhHQU'],
     ['Shader and Material','Shader-and-Material','pkUp02u5Pzg'],
     ['Lighting and Texturing','Lighting-and-Texturing','56LOqgYDw74']
    ];
    const skyNames=['Photo Studio','Sunflowers','Veranda'];
    const menu=$('#objMenu');
    function glStatus(){
     const {model,mode,on,point,spot,sky,pan}=state();
     $('#glTitle').textContent=steps[step][0];
     $('#glWin').classList.toggle('darkBar',step===2);
     $('#glWin').classList.toggle('square',step!==0);
     $('#glCode').href='https://github.com/ThomasYang0318/'+steps[step][1];
     $('#glCode').title='GitHub · '+steps[step][1];
     $('#movie').href='https://www.youtube.com/watch?v='+steps[step][2];
     $('#loader').hidden=step!==0;
     $('#lightHUD').hidden=$('#lights').hidden=step!==2;
     $('#modelSelect').hidden=step===2;
     $('#modeText').textContent='Mode: '+['POINTS','WIREFRAME','SOLID'][mode];
     $('#resume').hidden=!paused;
     $('#scene').tabIndex=paused?-1:0;
     $('#scene').setAttribute('aria-label',(model?.name||'OBJ')+T('，拖曳旋轉，按 Home 重設場景。',', drag to rotate. Home resets the scene.'));
     for(const b of $$('[data-cmd]')){
      if(b.dataset.cmd==='remove')b.disabled=!model;
      if(+b.dataset.cmd>0)b.disabled=model?.faces.length===0;
      if(+b.dataset.cmd>=0)pressed(b,+b.dataset.cmd===mode);
     }
     for(const b of $$('[data-step]'))pressed(b,+b.dataset.step===step);
     for(const b of $$('[data-light]'))pressed(b,+b.dataset.light===3?on.every(Boolean):on[+b.dataset.light]);
     const format=p=>p.map(x=>x.toFixed(2)).join(',');
     const flag=i=>on[i]?'ON ':'OFF';
     $('#readout').textContent='DirLight  : '+flag(0)+' dir=(0.00,0.00,-1.00)\nPointLight: '+flag(2)+' pos=('+format(point)+')\nSpotLight : '+flag(1)+' pos=('+format(spot)+')';
     $('#pan').value=pan;
     $('#pan').setAttribute('aria-label',T('旋轉背景','Rotate environment'));
     let msg,info;
     if(step===0&&model){
      const verts=model.count.toLocaleString('en-US'),faces=(model.faces.length/3).toLocaleString('en-US');
      info=model.name+' · '+(mode===0?verts+T(' 個頂點',' vertices'):faces+T(' 個三角形',' triangles'));
      msg=[
       T('每個白點都是 OBJ 檔中的一個頂點。切到 Wireframe Mode，看看頂點怎麼連成三角形。','Each dot is an OBJ vertex. Choose Wireframe Mode to see the triangles that connect them.'),
       T('線框畫出每個三角形的邊。換成方塊會更容易看清楚，再按 Solid Mode 填滿表面。','Each line marks a triangle edge. Try the cube, then fill its faces with Solid Mode.'),
       T('三角形填滿後，前面的表面會遮住後方。接著看第二階段如何把不同零件分色。','Filled triangles hide surfaces behind them. Stage 02 uses materials to give each part its own color.')
      ][mode];
      if(model===cube&&mode===0)msg=T('方塊只有八個頂點。切到 Wireframe Mode，看看每個面如何分成兩個三角形。','The cube has eight vertices. Choose Wireframe Mode to see how two triangles form each face.');
      if(model===cube&&mode===1)msg=T('六個面各由兩個三角形組成。拖曳方塊，再按 Solid Mode 看哪些面會被遮住。','Each of the six faces is made of two triangles. Rotate the cube, then use Solid Mode to check which faces are hidden.');
     }else if(step===1){
      info=model.name+' · '+model.groups.length+T(' 種材質',' materials');
      msg=model===forklift?T('拖曳堆高機看看輪胎和車身。程式會依照 OBJ 裡的材質分組，再用 MTL 檔指定的顏色繪製各部位。','Rotate the forklift and look at its tires and body. OBJ material groups tell the shader which MTL color to apply to each part.'):T('六個面各自指定材質。拖曳方塊，就能看見背面的顏色。','The six faces have different materials. Rotate the cube to reveal the other colors.');
     }else if(step===2){
      info='Bunny.obj · '+skyNames[sky];
      msg=on.every(Boolean)?T('關掉平行光和聚光燈，只留紅色點光源。用 J 和 L 左右移動它，觀察兔子身上的亮斑。','Leave only the red point light on. Use J and L to move it sideways and watch the highlight travel over the bunny.'):!on.some(Boolean)?T('現在只剩環境光。打開一盞燈，比較耳朵和背部的明暗。','Only ambient light remains. Turn one source on and compare the ears and back.'):on[2]?T('紅色點光源越靠近表面，照度越高。用 J、L 移動光源，或拖曳模型看亮斑變化。','The closer the red point light, the brighter the surface. Use J and L to move it or drag the model.'):on[1]?T('黃色聚光燈只照亮一個錐形範圍。按 F、H 移動光源，看看光斑邊緣。','The yellow spotlight falls in a cone. Use F and H to move it across the ears.'):T('平行光從固定方向照射。轉動模型，面向光線的部位會變亮。','Directional light has a fixed direction. Rotate the model to bring surfaces into the light.');
     }else{info=T('尚未載入模型','No model loaded');msg=T('點選 Load OBJ... 或按 L，從內建模型中選一個載入。','Click Load OBJ... or press L to choose a built-in model.')}
     $('#modelInfo').textContent=info;
     $('#glNote').textContent=msg;
     const choices=step===1?[forklift,cube]:presets;
     const labels=new Map([[bunny,T('兔子','Bunny')],[forklift,T('堆高機','Forklift')],[cube,T('方塊','Cube')]]);
     const menuBar=$('#modelSelect');
     if(menuBar.childElementCount!==choices.length)menuBar.replaceChildren(...choices.map(()=>document.createElement('button')));
     Array.from(menuBar.children).forEach((btn,i)=>{
      const obj=choices[i];btn.textContent=labels.get(obj);pressed(btn,obj===model);btn.title=obj.name;
      btn.onclick=()=>useObject(obj);
     });
     requestRender();
    }
    function useObject(obj){
     const st=state();st.model=obj;st.yaw=obj===cube?-28:0;st.pitch=obj===cube?8:0;
     paused=false;glStatus();
    }
    function goStep(i){step=i;paused=false;menu.hidden=true;glStatus()}
    function resetStage(){states[step]=defaults(step);goStep(step)}
    $('#resetView').onclick=resetStage;
    $('#start').onclick=()=>{resetStage();scene.focus({preventScroll:true})};
    $$('[data-step]').forEach(b=>b.onclick=()=>goStep(+b.dataset.step));
    function command(cmd){
     menu.hidden=true;
     if(cmd==='load'){chooseModel();return}
     if(cmd==='exit'){paused=true;glStatus();$('#start').focus({preventScroll:true});return}
     if(cmd==='remove')state().model=null;
     else if(state().model?.faces.length!==0)state().mode=+cmd;
     glStatus();
    }
    $$('[data-cmd]').forEach(b=>b.onclick=()=>command(b.dataset.cmd));
    scene.addEventListener('contextmenu',e=>{
     if(step!==0)return;
     e.preventDefault();menu.hidden=false;
     const r=$('#glArea').getBoundingClientRect();
     menu.style.left=clamp(e.clientX-r.left,4,r.width-menu.offsetWidth-4)+'px';
     menu.style.top=clamp(e.clientY-r.top,4,r.height-menu.offsetHeight-4)+'px';
    });
    document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(menu))menu.hidden=true});
    document.addEventListener('focusin',e=>{if(!e.composedPath().includes(menu))menu.hidden=true});
    let drag=null;
    scene.onpointerdown=e=>{
     if(e.button||!e.isPrimary||paused||!state().model)return;
     scene.setPointerCapture(e.pointerId);
     drag=[e.pointerId,e.clientX,e.clientY,state().yaw,state().pitch,250/scene.clientWidth];
    };
    scene.onpointermove=e=>{
     if(!drag||drag[0]!==e.pointerId)return;
     const st=state();
     st.yaw=drag[3]+(e.clientX-drag[1])*drag[5];st.pitch=drag[4]+(e.clientY-drag[2])*drag[5];requestRender();
    };
    scene.onlostpointercapture=()=>drag=null;
    function toggleLight(i){
     const st=state();if(i===3)st.on.fill(true);else st.on[i]=!st.on[i];glStatus();
    }
    $$('[data-light]').forEach(b=>b.onclick=()=>toggleLight(+b.dataset.light));
    function changeSky(dir){const s=state();s.sky=(s.sky+dir+3)%3;glStatus()}
    $('#sky').onclick=()=>changeSky(1);
    $('#pan').oninput=e=>{state().pan=+e.target.value;requestRender()};
    document.addEventListener('keydown',e=>{
     if(picker.open||e.ctrlKey||e.altKey||e.metaKey||paused||e.defaultPrevented)return;
     // Keep browsing shortcuts available in the article, gallery and navigation.
     const inDemo = e.composedPath().includes(root);
     if (!inDemo && (e.target !== document.body || e.key.toLowerCase() !== 'l' || step !== 0)) return;
     const rect = scene.getBoundingClientRect();
     if (rect.bottom < 0 || rect.top > innerHeight) return;
     const k=e.key.toLowerCase(),s=state();
     if(e.composedPath()[0].tagName==='INPUT'&&k!=='escape')return;
     if(k==='escape'){if(!menu.hidden)menu.hidden=true;else command('exit')}
     else if(k==='home')resetStage();
     else if(/^f[123]$/.test(k))command(String(+k[1]-1));
     else if(step===0&&['l','d','1','2','3'].includes(k))command(k==='l'?'load':k==='d'?'remove':String(+k-1));
     else if(step===2&&['1','2','3','0'].includes(k))toggleLight((+k+3)%4);
     else if(step===2&&(k==='z'||k==='x'))changeSky(k==='z'?-1:1);
     else if(step===2&&(k==='q'||k==='e')){s.pan=((s.pan+(k==='q'?-1:1)*.03/rad+540)%360)-180;glStatus()}
     else if(step===2&&['j','l','i','k','u','o','f','h','t','g','r','y','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
      const n=['j','l','i','k','u','o','f','h','t','g','r','y','arrowleft','arrowright','arrowup','arrowdown'].indexOf(k);
      const spot=n>=6&&n<12,j=n%6,pos=spot?s.spot:s.point;
      if(s.on[spot?1:2])pos[j>>1]=Math.round((pos[j>>1]+[-.2,.2,.2,-.2,-.2,.2][j])*10)/10;
      glStatus();
     }else if(['arrowleft','arrowright','arrowup','arrowdown','a','w','s','d'].includes(k)){
      if(k==='a'||k==='arrowleft')s.yaw-=k==='a'?2:6;
      if(k==='d'||k==='arrowright')s.yaw+=k==='d'?2:6;
      if(k==='w'||k==='arrowup')s.pitch-=k==='w'?2:6;
      if(k==='s'||k==='arrowdown')s.pitch+=k==='s'?2:6;
      requestRender();
     }else return;
     e.preventDefault();
    });

    glStatus();
    return glStatus;
  }
}
