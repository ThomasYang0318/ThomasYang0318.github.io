// An articulated point cloud in metres. Poses are illustrative, never sensor readings.
// Every ring follows the local axis of its bone, keeping the model three-dimensional
// even on mobile browsers without WebGL. X is forward, Y is up and Z is lateral.
const tau = Math.PI * 2;
const { sin, cos, sqrt, max, min, abs } = Math;
const clamp = x => max(0, min(x, 1));
const mix = (a, b, t) => a + (b - a) * t;
const offset = ([x,y,z], dx, dy, dz = 0) => [x + dx, y + dy, z + dz];
const reach = (a, length, angle, dz = 0) =>
  offset(a, length * sin(angle), -length * cos(angle), dz);

// Each cross-section gives distance along a bone, two radii and a forward offset.
const forms = {
  trunk: [[-.22,.03,.08,-.045],[-.13,.104,.145,-.04],[.04,.132,.16,-.023],[.25,.104,.14,0],
    [.41,.097,.14,0],[.62,.123,.172,.009],[.78,.143,.189,.008],[.95,.119,.194,0],[1.04,.084,.166,0],[1.13,.06,.074,.018]],
  neck: [[0,.084,.082],[.55,.061,.06],[1,.066,.067]],
  head: [[0,.026,.032,.065],[.09,.065,.061,.038],[.25,.089,.074,.018],[.42,.098,.084,.009],
    [.58,.105,.089,0],[.74,.097,.084,-.008],[.89,.072,.068,-.012],[.98,.035,.04,-.013],[1,0,0,-.012]],
  thigh: [[-.15,.045,.054],[-.035,.099,.082,-.006],[.2,.101,.084],[.44,.089,.078,.007],
    [.72,.071,.063,.009],[.91,.058,.054],[1.02,.05,.048],[1.1,.022,.032]],
  shin: [[-.08,.035,.04],[.07,.056,.05],[.25,.066,.06,-.014],[.4,.06,.053,-.014],
    [.68,.039,.038,-.005],[.95,.029,.034],[1.08,.025,.028]],
  shoe: [[-.27,.012,.021,-.02],[-.19,.047,.042,-.02],[.04,.062,.046,-.011],
    [.34,.048,.049,-.022],[.7,.036,.053,-.034],[.94,.027,.045,-.034],[1.08,.006,.023,-.024]],
  arm: [[-.21,.022,.022],[-.14,.063,.06],[.06,.077,.069],[.28,.068,.062],
    [.36,.06,.053],[.57,.061,.052,.006],[.8,.049,.042],[1,.038,.039],[1.1,.019,.024]],
  forearm: [[-.1,.028,.028],[.12,.048,.042],[.3,.048,.041],[.58,.038,.033],[.98,.025,.027],[1.06,.021,.024]],
  hand: [[-.08,.02,.022],[.26,.036,.028],[.65,.043,.032],[.9,.032,.025],[1,.017,.018]],
};

// Distances and widths are sampled once. A stable seed keeps particles attached
// to their original locations during rotation, resize and changes of pose.
function randomSource() {
  let state = 1423;
  return () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
}

function surface(name, count, random) {
  const profile = forms[name];
  const result = [];
  for (let i = 0; i < count; i++) {
    const t = mix(profile[0][0], profile.at(-1)[0], (i + random()) / count);
    const j = profile.findIndex(p => p[0] >= t) || 1;
    const a = profile[j-1], b = profile[j];
    const radius = k => mix(a[k] || 0, b[k] || 0, (t-a[0]) / (b[0]-a[0]));
    const angle = 2.39996 * i + .64 * random();
    const u = cos(angle), v = sin(angle);
    let x = radius(1) * u + radius(3);
    const z = radius(2) * v;
    if (name === 'head' && u > 0) {
      // Brow, bridge of nose, mouth, and a small depression around each eye.
      x += max(0, 1 - abs(.375 - t) * 7) * .025 * max(0, 1 - abs(z) * 44);
      x -= max(0, 1 - abs(.49 - t) * 16) * .013 * max(0, 1 - abs(abs(z) - .035) * 45);
      x += max(0, 1 - abs(.23 - t) * 23) * .008 * u;
    }
    result.push({t, x, z, u, v, grain:random(), speed:random(), drift:random()});
  }
  return result;
}

export function skeleton(action, phase) {
  const cycle = phase * tau;
  const run = action === 'run', jump = action === 'jump';
  const stride = cos(cycle);
  const bend = run ? 0 : (1 + cos(cycle)) * .5;
  const lift = jump ? .215 * bend ** 2 : 0;
  const flex = jump ? .68 * (1 - bend) : 1.19 * bend;
  const tilt = run ? .41 + .026 * cos(2*cycle) : .06 + .51 * flex;
  const hip = run ? [-.02, .944 + .015 * cos(2*cycle + .34), 0]
    : [-.44 * sin(flex) + .443 * sin(.45 * flex), .09 + lift + .44 * cos(flex) + .443 * cos(.45*flex), 0];
  const chest = offset(hip, .55 * sin(tilt), .55 * cos(tilt));
  const chin = offset(chest,.16 * sin(tilt + .24),.123 * cos(tilt));
  const crown = offset(chin, run ? -.005 : 0, .231);
  const bones = [['trunk', hip, chest], ['neck', chest, offset(chin,0,.07)], ['head', chin, crown]];
  for (const side of [1,-1]) {
    const beat = stride * side;
    const start = offset(hip, -.006, 0, side * .084);
    const thigh = run ? .298 + .977 * beat : flex;
    const calf = run ? -.79 + .43 * beat + .74 * side * sin(cycle) - .12 * sin(cycle)**2 + .1 * sin(2*cycle) : -.45 * flex;
    const knee = reach(start,.44,thigh,side * (run ? -.01 : .04));
    const heel = reach(knee,.443,calf,side * .013);
    const foot = run ? -.61 + .38 * beat + .56 * sin(cycle) * side : -.1 - 1.03 * lift;
    const toe = offset(heel,.202 * cos(foot),.202 * sin(foot), side*.018);
    const shoulder = offset(chest, run ? -.052 * beat : 0, -.008, side * .193);
    const upper = run ? -.24 - 1.08 * beat : jump ? .28 + 2.66 * bend : .25 + 1.26 * bend;
    const lower = run ? upper + 1.41 - .028 * beat : upper + .22;
    const elbow = reach(shoulder,.317,upper,side * (run ? .065 : .014));
    const wrist = reach(elbow,.264,lower,side * (run ? -.086 + .045 * beat : -.035));
    const fist = reach(wrist,.123,lower + .09,-side*.016);
    bones.push(['thigh',start,knee],['shin',knee,heel],['shoe',heel,toe],
      ['arm',shoulder,elbow],['forearm',elbow,wrist],['hand',wrist,fist]);
  }
  return bones;
}

const counts = {trunk:3900,neck:390,head:1160,thigh:1460,shin:940,shoe:500,arm:780,forearm:565,hand:277};
const cooling = [[134,103,255],[86,128,255],[45,199,255],[49,244,226],[130,255,233],[229,255,255]];
const daylight = [[71,36,181],[55,51,204],[6,97,203],[0,137,177],[0,131,123],[6,89,132]];
function palette(dark) {
  const stops = dark ? cooling : daylight;
  return Array.from({length:121}, (_,i) => {
    const k = min(4, Math.floor(i/24));
    const v = stops[k].map((c,j) => Math.round(mix(c,stops[k+1][j], i/24-k)));
    return 'rgb(' + v.join(',') + ')';
  });
}

function platform(ctx, x, y, scale, dark) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale * .146);
  ctx.strokeStyle = dark ? '#6dbdff' : '#2482b5';
  for (const radius of [.58, .69, .81]) {
    ctx.lineWidth = .003;
    ctx.globalAlpha = radius === .69 ? .48 : .21;
    ctx.beginPath();
    ctx.arc(0,0,radius,0,tau);
    ctx.stroke();
  }
  ctx.globalAlpha = .56;
  ctx.lineWidth = .003;
  ctx.beginPath();
  for (let i=0; i<120; i++) {
    const a = i*tau/120, r = i%5 ? .788 : .76;
    ctx.moveTo(r*cos(a),r*sin(a));
    ctx.lineTo(.81*cos(a),.81*sin(a));
  }
  ctx.stroke();
  ctx.restore();
}

// A small, composited canvas needs no animation framework, model download or GPU.
export function createCloud(ctx, compact = false) {
  const random = randomSource();
  const parts = skeleton('run',0).map(([key]) =>
    surface(key, Math.round(counts[key] * (compact ? .56 : 1)), random));
  const colors = [palette(false), palette(true)];
  return function draw({ width, height, yaw, phase, action, time, dark, pointer }) {
    const scale = min(width/2.22,height/(action === 'jump' ? 2.87 : 2.22));
    const cx = width * .52, cy = height * .905;
    const ca = cos(yaw), sa = sin(yaw);
    const palette = colors[+dark];
    const bones = skeleton(action,phase);
    const size = max(.83, scale * (compact ? .0073 : .0057));
    ctx.clearRect(0,0,width,height);
    platform(ctx,cx,cy,scale,dark);
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    for (let n=0; n<bones.length; n++) {
      const [,a,b] = bones[n];
      const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
      const len=sqrt(dx*dx+dy*dy);
      const vx = dy/len, vy = -dx/len;
      const points = parts[n];
      for (let i=0; i<points.length; i++) {
        const { t, x, z, u, v, grain, speed, drift } = points[i];
        const px = a[0] + dx*t + vx*x;
        const pz = a[2] + dz*t + z;
        const py = a[1] + dy*t + vy*x;
        const depth = px*sa + pz*ca;
        const view = scale * (1 + depth * .115);
        let sx = cx + (px*ca - pz*sa) * view;
        let sy = cy - (py - .095*depth) * view;
        const facing = sa * vx*u + ca*v;
        let energy = .38 + .45*(1-abs(facing)) + .26*grain;
        if (facing < -.32) energy *= .4;
        const wave = sin(11*py + time*2.4);
        let tint = .43 + px*.58 + .29*depth + .115*u*vx + .105*wave + .105*grain;
        // Some points peel off the back of the silhouette into particle trails.
        if (speed < .27) {
          const flight = (grain + time*(.12+speed)) % 1;
          const d = flight*flight;
          sx -= scale*d*(.27 + 1.25*drift);
          sy += scale*d*((speed-.105)*2.5 + .075*sin(d*6+py*3+time));
          energy *= .86 * (1-d);
          tint -= .46*flight;
        }
        if (pointer) {
          const xDist = sx-pointer.x, yDist = sy-pointer.y;
          const amp = max(0, 1 - (xDist*xDist+yDist*yDist)/(scale*scale*.126));
          sx += amp * .46 * (xDist-yDist);
          sy += amp * .46 * (yDist+xDist);
          tint += amp*.47;
        }
        const r = size * (.51 + grain * .78 + (grain > .975 ? .57 : 0));
        ctx.fillStyle = palette[Math.floor(clamp(tint)*120)];
        ctx.globalAlpha = clamp(energy * (dark ? .9 : .99));
        ctx.fillRect(sx, sy, r, r);
        if (speed < .035 && action === 'run') {
          ctx.globalAlpha *= .31;
          ctx.fillRect(sx - 24*r*drift, sy, 24*r*drift, .48*r);
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  };
}

export function startMotionLab(lab) {
  const canvas = lab.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const poses = lab.querySelectorAll('[data-pose]');
  const playback = lab.querySelector('[data-playback]');
  const angles = { run:.27, squat:.99, jump:.78 };
  let action = 'run', yaw = angles.run, phase = 0, time = 0;
  let playing = !reduced.matches, visible = true, last = 0, frame = 0;
  let width, height, draw, compact, pointer, drag;

  function paint() {
    draw({width, height, yaw, action, phase, time, pointer,
      dark: document.documentElement.dataset.theme === 'dark'});
  }
  function tick(now) {
    frame = 0;
    if (!playing || !visible || document.hidden) return;
    if (now - last >= 1000 / (compact ? 25 : 30)) {
      const dt = last ? min((now - last) / 1000, .08) : 0;
      last = now;
      time += dt;
      // Linger at full stride, then carry the weight quickly over the planted foot.
      const speed = action === 'run' ? .22 + .34 * sin(tau * phase)**2 : .31;
      phase = (phase + dt * speed) % 1;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function updatePlayback() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    playback.dataset.playing = String(playing);
    playback.setAttribute('aria-label', playing ? 'Pause motion' : 'Play motion');
    playback.title = playback.getAttribute('aria-label');
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const nextCompact = width < 480;
    if (!draw || nextCompact !== compact) {
      compact = nextCompact;
      draw = createCloud(ctx, compact);
    }
    const ratio = min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    paint();
  }
  function reset() {
    phase = time = 0;
    pointer = null;
    yaw = angles[action];
    paint();
  }
  function rotate(angle) {
    yaw += angle;
    paint();
  }
  function toggle() {
    playing = !playing;
    if (!playing && pointer) {
      pointer = null;
      paint();
    }
    updatePlayback();
  }
  poses.forEach(button => button.addEventListener('click', () => {
    action = button.dataset.pose;
    poses.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    reset();
  }));
  playback.addEventListener('click', toggle);
  lab.querySelector('[data-reset]').addEventListener('click', reset);
  lab.querySelectorAll('[data-rotate]').forEach(button => {
    button.addEventListener('click', () => rotate(Number(button.dataset.rotate)*tau/12));
  });

  canvas.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') rotate(-tau/24);
    else if (event.key === 'ArrowRight') rotate(tau/24);
    else if (event.key === 'Home') reset();
    else if (event.key === ' ' || event.key === 'Enter') toggle();
    else return;
    event.preventDefault();
  });
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX, angle:yaw};
    canvas.classList.add('dragging');
    pointer = null;
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      yaw = drag.angle + (event.clientX - drag.x)*tau/width;
      paint();
    } else if (playing && event.pointerType === 'mouse' && !reduced.matches) {
      pointer = {x:event.offsetX, y:event.offsetY};
    }
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
    canvas.classList.remove('dragging');
    paint();
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; paint(); });
  reduced.addEventListener('change', () => {
    playing = !reduced.matches;
    reset();
    updatePlayback();
  });
  new MutationObserver(paint).observe(document.documentElement, {attributes:true,attributeFilter:['data-theme']});
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', updatePlayback);
  lab.classList.add('interactive');
  resize();
  updatePlayback();
}
