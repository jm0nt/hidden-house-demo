const targets = [
  { id:'chimney-cat', name:'cat sitting on the chimney', x:708, y:80, r:27, hint:'High up, guarding the smoky brick stack.' },
  { id:'tv-man', name:'tiny man inside the TV', x:488, y:433, r:28, hint:'Look for the little screen under the roof.' },
  { id:'upside-cat', name:'upside-down rooftop creature', x:371, y:94, r:25, hint:'Near the antenna, doing gravity wrong.' },
  { id:'moon', name:'cheese moon with one eye', x:167, y:143, r:55, hint:'Way out in the black sky on the left.' },
  { id:'ladder-mouse', name:'mouse climbing the ladder', x:429, y:571, r:25, hint:'A small climber on the ladder by the round window.' },
  { id:'hanging-bulb', name:'lonely hanging light bulb', x:640, y:505, r:22, hint:'It dangles from the floor of the attic.' },
  { id:'sleepy-bunk', name:'sleepy cat in the bunk bed', x:910, y:540, r:35, hint:'A nap is happening inside a square bed frame.' },
  { id:'fridge', name:'mysterious spotted fridge', x:456, y:375, r:38, hint:'Cold box, left side, just below the roof.' },
  { id:'roof-crawl', name:'creature crawling over roof tiles', x:810, y:287, r:30, hint:'Halfway across the roof, moving sideways.' },
  { id:'sky-swimmer', name:'tiny swimmer in the smoke-cloud', x:1083, y:292, r:32, hint:'Floating in the bright cloud on the right.' }
];

const viewport = document.getElementById('viewport');
const world = document.getElementById('world');
const hotspots = document.getElementById('hotspots');
const floatLayer = document.getElementById('floatLayer');
const list = document.getElementById('targetList');
const foundCount = document.getElementById('foundCount');
const totalCount = document.getElementById('totalCount');
const barFill = document.getElementById('barFill');
const message = document.getElementById('message');
const toast = document.getElementById('toast');

let state = { found:new Set(), scale:0.9, x:60, y:30, dragging:false, lastX:0, lastY:0, audio:null, sound:false };
totalCount.textContent = targets.length;

function init(){
  targets.forEach(t => {
    const li = document.createElement('li'); li.id = `li-${t.id}`; li.textContent = t.name; list.appendChild(li);
    const h = document.createElement('button'); h.className='hotspot'; h.id=`hot-${t.id}`; h.title=t.name;
    h.style.left=t.x+'px'; h.style.top=t.y+'px'; h.style.width=h.style.height=(t.r*2)+'px';
    h.addEventListener('click', e => { e.stopPropagation(); findTarget(t); });
    hotspots.appendChild(h);
  });
  centerWorld(); update(); bind();
}
function bind(){
  viewport.addEventListener('pointerdown', e => { state.dragging=true; viewport.classList.add('dragging'); state.lastX=e.clientX; state.lastY=e.clientY; });
  window.addEventListener('pointerup', () => { state.dragging=false; viewport.classList.remove('dragging'); });
  window.addEventListener('pointermove', e => { if(!state.dragging) return; state.x += e.clientX-state.lastX; state.y += e.clientY-state.lastY; state.lastX=e.clientX; state.lastY=e.clientY; updateTransform(); });
  viewport.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : .88, e.clientX, e.clientY); }, { passive:false });
  document.getElementById('zoomIn').onclick=()=>zoom(1.18, innerWidth/2, innerHeight/2);
  document.getElementById('zoomOut').onclick=()=>zoom(.84, innerWidth/2, innerHeight/2);
  document.getElementById('centerBtn').onclick=centerWorld;
  document.getElementById('resetBtn').onclick=reset;
  document.getElementById('hintBtn').onclick=hint;
  document.getElementById('soundBtn').onclick=toggleSound;
  window.addEventListener('resize', centerWorld);
}
function updateTransform(){ world.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`; }
function centerWorld(){ const vw=viewport.clientWidth, vh=viewport.clientHeight; state.scale=Math.min(vw/1280, vh/720)*0.96; state.x=(vw-1280*state.scale)/2; state.y=(vh-720*state.scale)/2; updateTransform(); }
function zoom(mult, cx, cy){ const old=state.scale; const next=Math.max(.55, Math.min(3.8, old*mult)); const rect=viewport.getBoundingClientRect(); const px=cx-rect.left, py=cy-rect.top; const wx=(px-state.x)/old, wy=(py-state.y)/old; state.scale=next; state.x=px-wx*next; state.y=py-wy*next; updateTransform(); }
function findTarget(t){ if(state.found.has(t.id)) return; state.found.add(t.id); document.getElementById(`li-${t.id}`).classList.add('found'); document.getElementById(`hot-${t.id}`).classList.add('found'); ring(t.x,t.y); chime(); toastMsg(`Found: ${t.name}`); update(); if(state.found.size===targets.length){ message.textContent='You found everything. The house is pretending not to be impressed.'; toastMsg('Scene complete ✦'); } else { const next = targets.find(n=>!state.found.has(n.id)); message.textContent=`Next: find the ${next.name}.`; } }
function ring(x,y){ const r=document.createElement('div'); r.className='ring'; r.style.left=x+'px'; r.style.top=y+'px'; floatLayer.appendChild(r); setTimeout(()=>r.remove(),800); }
function update(){ foundCount.textContent=state.found.size; barFill.style.width=(state.found.size/targets.length*100)+'%'; }
function hint(){ const next=targets.find(t=>!state.found.has(t.id)); if(!next){ toastMsg('No hints left. You cleaned the place out.'); return; } message.textContent=next.hint; const el=document.getElementById(`hot-${next.id}`); el.classList.add('reveal'); setTimeout(()=>el.classList.remove('reveal'),2200); }
function reset(){ state.found.clear(); document.querySelectorAll('li').forEach(li=>li.classList.remove('found')); document.querySelectorAll('.hotspot').forEach(h=>h.classList.remove('found','reveal')); message.textContent='First task: find the cat sitting on the chimney.'; update(); centerWorld(); toastMsg('Reset. The weirdos are hiding again.'); }
function toastMsg(txt){ toast.textContent=txt; toast.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>toast.classList.remove('show'),1700); }
function toggleSound(){ state.sound=!state.sound; document.getElementById('soundBtn').textContent=`Sound: ${state.sound?'on':'off'}`; if(state.sound) startDrone(); else stopDrone(); }
function startDrone(){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; const ctx=new C(); const gain=ctx.createGain(); gain.gain.value=.025; gain.connect(ctx.destination); const osc=ctx.createOscillator(); osc.type='sine'; osc.frequency.value=110; const lfo=ctx.createOscillator(); const lfoGain=ctx.createGain(); lfo.frequency.value=.07; lfoGain.gain.value=18; lfo.connect(lfoGain); lfoGain.connect(osc.frequency); osc.connect(gain); osc.start(); lfo.start(); state.audio={ctx,osc,lfo,gain}; }
function stopDrone(){ if(!state.audio) return; state.audio.gain.gain.exponentialRampToValueAtTime(.0001, state.audio.ctx.currentTime+.2); setTimeout(()=>state.audio.ctx.close(),250); state.audio=null; }
function chime(){ if(!state.sound || !state.audio) return; const ctx=state.audio.ctx; const osc=ctx.createOscillator(); const gain=ctx.createGain(); osc.frequency.value=440 + state.found.size*37; osc.type='triangle'; gain.gain.value=.055; gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime+.25); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+.27); }
init();
