export const markup = `
<article id="ps">
  <div class="display">
   <div class="win darkBar" id="psWin">
    <div class="titlebar"><i class="traffic" aria-hidden="true"></i><strong>Multimedia Tools and Applications HW1: TINY PHOTOSHOP</strong></div>
    <div class="psArea">
     <div id="board">
      <div id="frame"><canvas id="photo" role="img" aria-label="Edited image"></canvas><div id="comparison" hidden><canvas id="before" role="img" aria-label="Original image"></canvas><div class="divider"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5m8-10 5 5-5 5"/></svg></div><input type="range" min="0" max="100" value="50" id="split" aria-label="Before and after"></div></div>
      <div id="progress" role="status" hidden></div>
     </div>
     <div class="toolbar" lang="en">
      <div class="fileTools">
       <button id="loadImage">Load Image</button>
       <button id="resetImage">Reset Image</button>
      </div>
      <div class="sizeTools">
       <div>Resizing</div>
       <label class="trackbar">Wd<span class="rail"><span>60.0</span><span>640.0</span><input type="range" id="width" min="60" max="640" step="1" value="452" aria-label="Wd"><output for="width">452.0</output></span></label>
       <label class="trackbar">Ht<span class="rail"><span>60.0</span><span>640.0</span><input type="range" id="height" min="60" max="640" step="1" value="640" aria-label="Ht"><output for="height">640.0</output></span></label>
       <label class="fixed"><input type="checkbox" id="ratio" checked>Fixed Ratio</label>
      </div>
      <div class="pixelTools">
       <div>Pixel Processing</div>
       <button data-op="inc">Contrast++</button>
       <button data-op="dec">Contrast--</button>
       <button data-op="gray">Grayscale</button>
       <button data-op="invert">Invert</button>
      </div>
      <div class="filters">
       <div>Filtering</div>
       <label class="trackbar">SigS<span class="rail"><span>0.0</span><span>5.0</span><input type="range" id="sigmaS" min="0" max="5" step="0.1" value="3" aria-label="SigS"><output for="sigmaS">3.0</output></span></label>
       <label class="trackbar">SigR<span class="rail"><span>0.0</span><span>50.0</span><input type="range" id="sigmaR" min="0" max="50" step="0.1" value="15" aria-label="SigR"><output for="sigmaR">15.0</output></span></label>
       <button data-op="gaussian">Gaussian Filter</button>
       <button data-op="bilateral">Bilateral Filter</button>
       <button data-op="sobel">Sobel Filter</button>
      </div>
     </div>
    </div>
   </div>
   <div class="under">
    <button id="compare" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5m8-10 5 5-5 5"/></svg> <span data-zh="比較原圖" data-en="Compare original">Compare original</span></button>
    <button id="download"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5"/></svg> <span data-zh="儲存 PNG" data-en="Save PNG">Save PNG</span></button>
   </div>
  </div>
  <aside>
   <div class="intro"><slot name="title"></slot>
    <p><span data-zh="我用 C++ 獨立寫的影像編輯器，可以縮放、調色、模糊和偵測邊緣。" data-en="An image editor I wrote on my own in C++. It resizes, adjusts color, blurs, and detects edges.">An image editor I wrote on my own in C++. It resizes, adjusts color, blurs, and detects edges.</span></p>
   </div>
   <div class="samples">
    <h2><span data-zh="原作測試圖" data-en="Original samples">Original samples</span></h2>
    <div class="thumbs">
     <button data-sample="0"><img alt="drama.png" src="./visual-demo/assets/drama.webp"></button>
     <button data-sample="1"><img alt="kumamon.jpg" src="./visual-demo/assets/kumamon.jpg"></button>
     <button data-sample="2"><img alt="Kato.jpg" src="./visual-demo/assets/Kato.jpg"></button>
    </div>
   </div>
   <div class="context">
    <strong id="photoInfo"></strong><p id="psNote" aria-live="polite"></p>
    <button id="undo" class="outline"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 10a8 8 0 1 1 .6 6M4 5v5h5"/></svg> <span data-zh="復原上一步" data-en="Undo last edit">Undo last edit</span></button>
   </div>
   <div class="links"><a id="psCode" href="https://github.com/ThomasYang0318/ThomasYang0318.github.io/tree/mini-photoshop-source/Mini-Photoshop"><span data-zh="GitHub 原始碼" data-en="GitHub source">GitHub source</span> <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h5.8v5.8M20 4l-9.5 9.5M10 5H5a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 5 20h12a1.5 1.5 0 0 0 1.5-1.5v-5"/></svg></a></div>
   <input type="file" accept="image/png,image/jpeg,image/webp,image/bmp,image/avif,image/gif" id="imageFile" hidden>
  </aside>
 </article>
`;

export function start(root, english) {
  const $ = selector => root.querySelector(selector);
  const $$ = selector => Array.from(root.querySelectorAll(selector));
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
  const makeCanvas = (width, height) => Object.assign(document.createElement('canvas'), {width, height});
  let lang = Number(english);
  const T = (zh,en) => lang ? en : zh;
  const mirror=(i,n)=>n<2?0:i<0?Math.min(n-1,-i):i>=n?Math.max(0,n+n-i-2):i;
  const makeLUT=(sigmaR)=>{
    const weights=new Float32Array(3*255*255+1);
    for(let i=0;i<weights.length;i++)weights[i]=Math.exp(-i/(2*sigmaR*sigmaR));
    return weights;
  };
  let distances,lastR;

  // Run the full bilateral neighborhood a few scanlines at a time on large photos.
  function kernel(image,key,sigmaS=3,sigmaR=15,contrast=0){
    const {width:w,height:h,data:src}=image;
    const out=new Uint8ClampedArray(src);
    if((sigmaS===0&&(key==="gaussian"||key==="bilateral"))||(sigmaR===0&&key==="bilateral"))return {out,rows(){}};
    if(key==='sobel'){
      const stride=w*4;
      return {out,rows(y0,y1){
        for(let y=y0;y<y1;y++){
          const top=mirror(y-1,h)*stride,mid=y*stride,bottom=mirror(y+1,h)*stride;
          for(let x=0;x<w;x++){
            const a=mirror(x-1,w)*4,b=x*4,c=mirror(x+1,w)*4;
            for(let i=0;i<3;i++){
              const tl=src[top+a+i],tr=src[top+c+i],bl=src[bottom+a+i],br=src[bottom+c+i];
              const gx=tr-tl+br-bl+2*(src[mid+c+i]-src[mid+a+i]);
              const gy=bl-tl+br-tr+2*(src[bottom+b+i]-src[top+b+i]);
              out[mid+b+i]=Math.sqrt(gx*gx+gy*gy);
            }
          }
        }
      }};
    }
    if(key==='bilateral'){
      if(!distances||sigmaR!==lastR){lastR=sigmaR;distances=makeLUT(sigmaR)}
      const s=sigmaS,r=Math.max(1,Math.ceil(s*2));
      const spatial=[],offsets=[];
      for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
        if(x*x+y*y>r*r)continue;
        spatial.push(Math.exp(-(x*x+y*y)/(2*s*s)));offsets.push(x,y);
      }
      const offsets1D=spatial.map((_,i)=>4*(offsets[2*i]+offsets[2*i+1]*w));
      return {out,rows(y0,y1){
        for(let y=y0;y<y1;y++)for(let x=0;x<w;x++){
          const k=4*(y*w+x),red=src[k],green=src[k+1],blue=src[k+2];
          let R=0,G=0,B=0,S=0;
          const inside=x>=r&&y>=r&&x<w-r&&y<h-r;
          for(let j=0;j<spatial.length;j++){
            const n=inside?k+offsets1D[j]:4*(mirror(y+offsets[2*j+1],h)*w+mirror(x+offsets[2*j],w));
            const dr=src[n]-red,dg=src[n+1]-green,db=src[n+2]-blue;
            const weight=spatial[j]*distances[dr*dr+dg*dg+db*db];
            S+=weight;R+=weight*src[n];G+=weight*src[n+1];B+=weight*src[n+2];
          }
          out[k]=R/S;out[k+1]=G/S;out[k+2]=B/S;
        }
      }};
    }
    if(key==='gaussian'){
      const s=sigmaS,r=Math.max(1,Math.ceil(s*3));
      const g=Array.from({length:r*2+1},(_,i)=>Math.exp(-((i-r)**2)/(2*s*s))),sum=g.reduce((s,a)=>s+a,0);
      const weights=g.map(a=>a/sum),tmp=new Float32Array(src.length);
      let available=0;
      return {out,rows(y0,y1){
        const limit=Math.min(h,y1+r);
        for(let y=available;y<limit;y++)for(let x=0;x<w;x++){
          const i=4*(y*w+x);let red=0,green=0,blue=0;
          for(let j=-r;j<=r;j++){
            const a=4*(y*w+mirror(x+j,w)),weight=weights[j+r];
            red+=weight*src[a];green+=weight*src[a+1];blue+=weight*src[a+2];
          }
          tmp[i]=red;tmp[i+1]=green;tmp[i+2]=blue;
        }
        available=limit;
        for(let y=y0;y<y1;y++)for(let x=0;x<w;x++){
          const i=4*(y*w+x);let red=0,green=0,blue=0;
          for(let j=-r;j<=r;j++){
            const a=4*(mirror(y+j,h)*w+x),weight=weights[j+r];
            red+=weight*tmp[a];green+=weight*tmp[a+1];blue+=weight*tmp[a+2];
          }
          out[i]=red;out[i+1]=green;out[i+2]=blue;
        }
      }};
    }
    return {out,rows(y0,y1){
      for(let i=y0*w*4;i<y1*w*4;i+=4){
        if(key==='gray')out[i]=out[i+1]=out[i+2]=.299*src[i]+.587*src[i+1]+.114*src[i+2];
        else if(key==='invert')for(let c=i;c<i+3;c++)out[c]=255-src[c];
        else if(key==='contrast')for(let c=i;c<i+3;c++)out[c]=128+(src[c]-128)*(259*(contrast+255))/(255*(259-contrast));
      }
    }};
  }

  const photo=$('#photo'),oldCanvas=$('#before'),photoCtx=photo.getContext('2d',{willReadFrequently:true});
  const sizeControls=[$('#width'),$('#height')];
  let original=null,base=null,edit=null,contrast=0,busy=false,imageName='',sample=0;
  let imageSerial=0,revision=0,op='ready',compare=false,historyStack=[],sizeMemo=null;
  const sampleNames=['drama.png','kumamon.jpg','Kato.jpg'];
  const notes={
   ready:['按 Sobel Filter，看看程式如何沿著頭髮與字體找出輪廓。再開啟「比較原圖」拖曳分隔線。','Click Sobel Filter to trace the hair and lettering, then enable Compare original and drag the divider.'],
   bear:['連按五次 Contrast++，比較熊本熊和海面的亮暗差異。用 Reset Image 還原。','Click Contrast++ five times and compare the bear with the sky. Reset Image restores the sample.'],
   scale:['拖曳 Wd 或 Ht 改變尺寸。取消 Fixed Ratio，就能分開調整寬度和高度。','Move Wd or Ht to resize. Uncheck Fixed Ratio to adjust width and height separately.'],
   resize:['每個新像素取自附近四個像素的加權平均。鎖定 Fixed Ratio 可保留原圖比例。','Bilinear resizing blends four nearby pixels. Fixed Ratio keeps the proportions of the source.'],
   gray:['依紅、綠、藍的亮度貢獻加權，讓彩色像素變成灰階。','Each gray value is a weighted sum of the red, green and blue channels.'],
   invert:['每個色彩通道都用 255 減去原值。再按一次 Invert 就能反轉回來。','Each channel becomes 255 minus its old value. Click Invert again to reverse it.'],
   sobel:['Sobel 逐色計算水平和垂直的亮度變化，讓輪廓變亮，顏色相近的區域則變暗。','Sobel measures horizontal and vertical changes in each color channel. Edges appear bright and uniform areas go dark.'],
   gaussian:['高斯濾波讓相鄰像素的顏色更接近。提高 SigS 再套用，細節會變得更模糊。','Gaussian smoothing averages nearby colors. Raise SigS and apply again to soften more detail.'],
   bilateral:['雙邊濾波同時考慮距離和色差。降低 SigR 再套用，較能保留輪廓。','Bilateral filtering weighs distance and color difference. Reduce SigR before applying it to preserve stronger edges.'],
   sigmaS:['SigS 控制取樣範圍。調整後按 Gaussian Filter 或 Bilateral Filter 套用。','SigS controls spatial spread. Choose Gaussian Filter or Bilateral Filter to apply it.'],
   sigmaR:['SigR 控制雙邊濾波可混合的色差。數值越小，越能保留顏色分界。','SigR controls the range of colors mixed by Bilateral Filter. A low value preserves edges.'],
   zero:['目前參數是 0，影像沒有變化。請把對應的 SigS 或 SigR 往右調，再套用濾鏡。','A zero setting leaves the image unchanged. Raise the relevant SigS or SigR value and try again.'],
   user:['選擇濾鏡或調整顏色。照片只在這個瀏覽器內處理。','Pick a filter or adjust the colors. Your picture stays in this browser.'],
   error:['無法讀取圖片，請改用 JPG、PNG 或 WebP。','Cannot read this image. Try a JPG, PNG or WebP.'],
   reset:['已還原載入時的尺寸與色彩。你可以繼續套用不同的處理效果。','Original size and colors restored. Try another adjustment or filter.'],
   undo:['已復原上一步，先前的編輯仍然保留。','Undid the last change. Earlier edits are preserved.'],
   comparing:['左邊是原圖，右邊是處理結果。拖曳白線查看同一個位置的差異。','Drag the divider. The left side shows the original and the right shows your edit.']
  };
  function resizeImage(im,w,h){
   if(im.width===w&&im.height===h)return im;
   const src=im.data,W=im.width,H=im.height,img=new ImageData(w,h),dst=img.data;
   for(let y=0;y<h;y++){
    const oy=clamp((y+.5)*H/h-.5,0,H-1),y0=Math.floor(oy),y1=Math.min(H-1,y0+1),b=oy-y0;
    for(let x=0;x<w;x++){
     const ox=clamp((x+.5)*W/w-.5,0,W-1),x0=Math.floor(ox),x1=Math.min(W-1,x0+1),a=ox-x0;
     const k=4*(W*y0+x0),l=4*(W*y0+x1),i=4*(W*y1+x0),j=4*(W*y1+x1);
     for(let t=0;t<4;t++)dst[(y*w+x)*4+t]=Math.floor((1-b)*((1-a)*src[k+t]+a*src[l+t])+b*((1-a)*src[i+t]+a*src[j+t])+1e-6);
    }
   }
   return img;
  }
  function sliderText(el){
   const t=(+el.value- +el.min)/(+el.max- +el.min);
   const label=el.nextElementSibling;label.textContent=(+el.value).toFixed(1);
   label.style.left=t*100+'%';
  }
  function photoState(){
   $('#photoInfo').textContent=edit?imageName+' · '+edit.width+' × '+edit.height:'';
   const msg=op==='contrast'?[('對比參數已調到 '+(contrast>0?'+':'')+contrast+'。亮部與暗部會隨著每次操作累積變化。'),'Contrast is now '+contrast+'. Each click applies the new value to the current image.']:notes[op];
   $('#psNote').textContent=msg[lang];
   $$('.thumbs button').forEach(b=>pressed(b,+b.dataset.sample===sample));
   $('#undo').disabled=!historyStack.length||busy;
   $('#compare').disabled=!edit||edit===original||busy;
   $('#download').disabled=!edit||busy;
   for(const el of $$('.toolbar input,.toolbar button[data-op]'))el.disabled=busy||!edit;
   $('#resetImage').disabled=!original;
   $('#comparison').hidden=!compare;
   pressed($('#compare'),compare);
  }
  function paintPhoto(){
   if(!edit)return;
   const {width:w,height:h}=edit;
   photo.width=w;photo.height=h;photoCtx.putImageData(edit,0,0);
   $('#frame').style.width=w/6.4+'%';$('#frame').style.height=h/6.4+'%';
   if(compare){
    oldCanvas.width=w;oldCanvas.height=h;
    oldCanvas.getContext('2d').putImageData(resizeImage(original,w,h),0,0);
   }
   sizeControls.forEach((el,i)=>{el.value=i?h:w;sliderText(el)});
   photoState();
  }
  function busyState(val){
   busy=val;$('#progress').hidden=!val;
   if(val)$('#progress').textContent=T('處理中…','Processing…');
   photoState();
  }
  function snapshot(){return {edit,base,contrast}}
  function saveUndo(snap){
   historyStack.push(snap);if(historyStack.length>12)historyStack.shift();
  }
  function clearCompare(){
   compare=false;$('#split').value=50;$('#comparison').style.setProperty('--split','50%');
  }
  function setSource(source,name,which,action){
   const W=source.naturalWidth||source.width,H=source.naturalHeight||source.height;
   const factor=Math.min(640/Math.max(W,H),Math.max(1,60/Math.min(W,H)));
   const w=clamp(Math.round(W*factor),60,640),h=clamp(Math.round(H*factor),60,640);
   const cv=makeCanvas(w,h),context=cv.getContext('2d');
   context.drawImage(source,0,0,w,h);
   const data=context.getImageData(0,0,w,h);
   revision++;imageSerial++;
   sample=which;imageName=name;original=base=edit=data;contrast=0;historyStack=[];sizeMemo=null;
   op=action;clearCompare();busyState(false);paintPhoto();
  }
  async function openSource(img,name,which,action){
   const stamp=++imageSerial;
   try{
    await img.decode();if(stamp!==imageSerial)return;
    setSource(img,name,which,action);
   }catch(e){if(stamp===imageSerial){op='error';photoState()}}
  }
  function useSample(which){
   const img=$$('.thumbs img')[which];
   return openSource(img,sampleNames[which],which,['ready','bear','scale'][which]);
  }
  $$('.thumbs button').forEach(btn=>btn.onclick=()=>useSample(+btn.dataset.sample));
  $('#loadImage').onclick=()=>$('#imageFile').click();
  $('#imageFile').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return;
   const url=URL.createObjectURL(file);
   const img=new Image();img.src=url;
   try{await openSource(img,file.name,-1,'user')}finally{URL.revokeObjectURL(url)}
  };
  $('#resetImage').onclick=()=>{
   revision++;imageSerial++;if(!original)return;
   if(edit!==original)saveUndo(snapshot());
   base=edit=original;contrast=0;sizeMemo=null;op='reset';clearCompare();busyState(false);paintPhoto();
  };
  $('#undo').onclick=()=>{
   if(!historyStack.length||busy)return;
   const last=historyStack.pop();
   edit=last.edit;base=last.base;contrast=last.contrast;
   sizeMemo=null;op='undo';clearCompare();paintPhoto();
  };
  $('#compare').onclick=()=>{
   if(!compare)lastAction=op;
   compare=!compare;
   op=compare?'comparing':lastAction;
   if(!compare)clearCompare();paintPhoto();
  };
  $('#split').oninput=e=>$('#comparison').style.setProperty('--split',e.target.value+'%');
  $('#download').onclick=()=>{
   if(!edit)return;
   photo.toBlob(blob=>{
    if(!blob)return;
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=imageName.replace(/\.[^.]*$/,'')+'-edited.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
   },'image/png');
  };
  let lastAction="ready";
  function sizeEdit(el){
   if(!original||busy)return;
   const W=el.id==='width',r=original.width/original.height;
   let w=+sizeControls[0].value,h=+sizeControls[1].value;
   if($('#ratio').checked){
    if(W){h=clamp(Math.round(w/r),60,640);w=clamp(Math.round(r*h),60,640)}
    else{w=clamp(Math.round(r*h),60,640);h=clamp(Math.round(w/r),60,640)}
   }
   if(edit.width!==w||edit.height!==h){
    if(!sizeMemo){sizeMemo=snapshot();saveUndo(sizeMemo)}
    edit=resizeImage(base,w,h);op=lastAction='resize';clearCompare();
   }
   paintPhoto();
  }
  sizeControls.forEach(el=>{
   el.oninput=()=>sizeEdit(el);
   el.onchange=el.onpointerup=el.onblur=()=>{sizeMemo=null};
  });
  $('#ratio').onchange=e=>{if(e.target.checked){sizeEdit($('#width'));sizeMemo=null}else{op='scale';photoState()}};
  for(const el of $$('.rail input')){
   sliderText(el);
   if(!sizeControls.includes(el))el.oninput=()=>{sliderText(el);op=el.id;photoState()};
  }
  async function processImage(key){
   if(!edit||busy)return;
   const s=+$('#sigmaS').value,r=+$('#sigmaR').value;
   if(((key==='gaussian'||key==='bilateral')&&s===0)||(key==='bilateral'&&r===0)){
    op='zero';photoState();return;
   }
   const id=++revision,snap=snapshot(),param=clamp(contrast+(key==='inc'?5:key==='dec'?-5:0),-255,255),effect=(key==='inc'||key==='dec')?'contrast':key;
   const heavy=key==='bilateral'||key==='gaussian';
   if(heavy)busyState(true);
   const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
   async function apply(im){
    const run=kernel(im,effect,s,r,param);
    let start=performance.now();
    for(let y=0;y<im.height;y+=8){
     run.rows(y,Math.min(im.height,y+8));
     if(heavy&&performance.now()-start>13){
      await wait();if(revision!==id)return null;start=performance.now();
     }
    }
    return new ImageData(run.out,im.width,im.height);
   }
   try{
    const current=await apply(snap.edit);
    if(revision!==id)return;
    const full=snap.base===snap.edit?current:await apply(snap.base);
    if(revision!==id)return;
    saveUndo(snap);edit=current;base=full;contrast=param;op=lastAction=effect;sizeMemo=null;clearCompare();
    paintPhoto();
   }finally{if(revision===id)busyState(false)}
  }
  $$('[data-op]').forEach(b=>b.onclick=()=>processImage(b.dataset.op));

  photoState();
  useSample(0);
  return function refresh(en) {
    lang = Number(en);
    $('#split').setAttribute('aria-label',T('拖曳比較原圖與處理結果','Drag to compare original and edited image'));
    $('#photo').setAttribute('aria-label',T('編輯結果','Edited image'));
    $('#before').setAttribute('aria-label',T('原圖','Original image'));
    if (busy) $('#progress').textContent = T('處理中…','Processing…');
    photoState();
  };
}
