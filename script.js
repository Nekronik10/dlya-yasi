// ===== МЕНЯЙ ТЕКСТИ ТА ФОТО ТУТ (photo — назва файлу поруч з index.html) =====
// [x, y, розмір, колір, заголовок, комплімент, photo]
const stars = [
 [14,17,1.1,"#bcd4ff","Гравітація","Ньютону знадобилося яблуко, щоб відкрити тяжіння. Мені вистачило тебе."],
 [43,13,.7,"#fff","Прогноз погоди","Коли ти усміхаєшся, у мене ясно, навіть якщо за вікном злива."],
 [79,19,1,"#ffd9a0","Баг у системі","Я пробував не думати про тебе. Програма зависла."],
 [62,27,.8,"#ffc1dd","Улюблена пісня","Твій сміх я поставив би на повтор і ніколи не перемикав."],
 [27,30,.9,"#fff","Магнітне поле","Куди б я не дивився, мій внутрішній компас показує на тебе."],
 [88,37,.7,"#bcd4ff","Рідкісне явище","Комети прилітають раз на сотні років. Такі, як ти, ще рідше."],
 [9,43,.8,"#ffd9a0","Твої очі","Астрономи шукають нові галактики, а я знайшов їх у твоїх очах."],
 [47,41,1.2,"#cdb8ff","Дім","Дім — це не адреса. Це коли ти поруч."],
 [72,49,.9,"#fff","Суперсила","Ти одним «привіт» лагодиш увесь мій день."],
 [28,54,.7,"#ffc1dd","Секунди","Поруч із тобою годинник явно шахраює: година минає за хвилину."],
 [89,62,1,"#cdb8ff","Переклад","У жодній мові немає слова, яке вмістило б, яка ти гарна."],
 [12,66,1,"#fff","Бажання","Побачив падаючу зірку й розгубився: моє бажання вже збулося."],
 [55,61,.8,"#ffd9a0","Тепло","Твої обійми — єдина зимова куртка, яку я хочу носити."],
 [37,72,1,"#bcd4ff","Мистецтво","Художники все життя шукають таку красу, а вона мені пише."],
 [72,75,.8,"#ffc1dd","Назавжди","Всесвіт розширюється, і те, що я відчуваю до тебе, теж."],
].map(([x,y,k,color,title,text,photo=""])=>({x,y,k,color,title,text,photo}));
const main = {x:50,y:85,k:1.8,color:"#ff9fc4",title:"Моя головна зірка",photo:"",
  text:"Ясечко, усі ці зірки гарні, але жодна не світить мені так, як ти. Я тебе кохаю."};

const $ = id => document.getElementById(id);
const map = $("map"), scene = $("scene"), seen = new Set();
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current, opener;

// --- зірки та сузір’я ---
function burst(x,y){
  if (calm) return;
  for (let i=0;i<24;i++){
    const p = document.createElement("i"), a = i/24*6.28, r = 50+Math.random()*90;
    p.className = "spark"; p.style.left = x+"px"; p.style.top = y+"px";
    document.body.append(p);
    p.animate([{transform:"none",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(0)`,opacity:0}],
      {duration:900,easing:"ease-out"}).onfinish = () => p.remove();
  }
}
function typeText(t){
  const box = $("text"); box.textContent = ""; let i = 0;
  t.split(" ").forEach(word => {
    const w = document.createElement("b"); w.style.cssText = "display:inline-block;font-weight:inherit";
    [...word].forEach(c => {
      const s = document.createElement("span"); s.textContent = c;
      s.style.animationDelay = (0.9 + i++*0.04)+"s"; w.append(s);
    });
    box.append(w," ");
  });
}
function open(s,b){
  current = s; opener = b;
  const r = b.getBoundingClientRect();
  document.body.classList.add("flying"); $("sky").inert = true; chime();
  b.classList.add("seen"); if (s !== main) seen.add(s);
  if (s === main) voice.play().then(() => { song.pause(); out.gain.value = 0; }).catch(() => {});
  save();
  scene.style.setProperty("--c",s.color);
  $("title").textContent = s.title;
  $("photo").hidden = !s.photo; if (s.photo) $("photo").src = s.photo;
  typeText(s.text);
  scene.hidden = false; $("close").focus({preventScroll:true});
  galaxy(s.color);
  const orb = scene.querySelector(".orb"), o = orb.getBoundingClientRect();
  if (!calm) orb.animate([{transform:`translate(${r.x+r.width/2-o.x-o.width/2}px,${r.y+r.height/2-o.y-o.height/2}px) scale(.08)`},{transform:"none"}],
    {duration:1400,easing:"cubic-bezier(.65,0,.2,1)"});
}
function close(){
  scene.hidden = true; document.body.classList.remove("flying");
  $("sky").inert = false; update(); opener.focus({preventScroll:true});
  if (current === main){ voice.pause(); voice.currentTime = 0; resume(); map.classList.add("done"); save(); finale(); }
  if (map.classList.contains("done")) $("hint").textContent = "Усе небо — твоє, Ясечко";
}
function addStar(s,i){
  const b = document.createElement("button");
  b.className = "star"+(s===main?" main":""); b.ariaLabel = s.title;
  b.style.cssText = `left:${s.x}%;top:${s.y}%;--c:${s.color};--k:${s.k};--d:${-i*.7}s`;
  b.onclick = () => open(s,b); map.append(b); return b;
}
stars.forEach(addStar);
const last = addStar(main,stars.length);
$("lines").setAttribute("d",[[0,1,4,6,9,11,13,15],[1,3,2,5,8,10,14,15],[4,7,3],[7,12,8],[12,13]]
  .map(p=>"M"+p.map(i=>{const s=stars[i]||main; return s.x+" "+s.y}).join(" L")).join(" "));
function update(){
  const left = stars.length-seen.size;
  last.disabled = left>0;
  $("hint").style.setProperty("--p", seen.size/stars.length*100+"%");
  $("hint").textContent = left ? `✦ Ще чекають зірок: ${left}` : "Засяяла головна зірка";
}
update();
$("close").onclick = close;

const KEY = "yasya-sky";
function save(){
  try { localStorage.setItem(KEY, JSON.stringify({seen:stars.map((s,i)=>seen.has(s)?i:-1).filter(i=>i>=0), done:map.classList.contains("done")})); } catch {}
}
try {
  if (location.hash === "#reset") localStorage.removeItem(KEY);
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old){
    old.seen.forEach(i => { seen.add(stars[i]); map.querySelectorAll(".star")[i].classList.add("seen"); });
    update();
    if (old.done){ map.classList.add("done"); last.classList.add("seen"); $("hint").textContent = "Усе небо — твоє, Ясечко"; }
  }
} catch {}

function finale(){
  for (let i=0; i<(calm?0:40); i++){
    const p = document.createElement("i"); p.className = "spark";
    p.style.left = Math.random()*innerWidth*1.3+"px"; p.style.top = "-10px";
    document.body.append(p);
    p.animate([{transform:"none",opacity:1},{transform:`translate(-${innerHeight*.5}px,${innerHeight}px)`,opacity:0}],
      {duration:1400+Math.random()*1200, delay:Math.random()*4000, fill:"backwards"}).onfinish = () => p.remove();
  }
  setTimeout(() => $("card").hidden = false, calm ? 0 : 5500);
}
$("card").onclick = () => $("card").hidden = true;
addEventListener("keydown", e => { if (e.key==="Escape" && !scene.hidden) close(); });

// --- музика: власна мелодія, файл не потрібен ---
let ac, out, on = true, step = 0;
function note(midi,when,len,vol){
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = "sine"; o.frequency.value = 440*2**((midi-69)/12);
  g.gain.setValueAtTime(0,when);
  g.gain.linearRampToValueAtTime(vol,when+.03);
  g.gain.exponentialRampToValueAtTime(.001,when+len);
  o.connect(g).connect(out); o.start(when); o.stop(when+len);
}
const chords = [[48,64,67,72],[45,64,69,72],[41,65,69,72],[43,62,67,71]];
function play(){
  const c = chords[Math.floor(step/8)%4], t = ac.currentTime+.05;
  if (step%8===0) note(c[0],t,4,.18);
  note(c[[1,2,3,2,1,3,2,3][step%8]]+(step%32>15?12:0),t,1.8,.1);
  step++;
}
function chime(){ [84,88,91,96].forEach((n,i)=>note(n,ac.currentTime+i*.09,1.5,.08)); }
const song = new Audio("song.mp3"), voice = new Audio("voice.mp3");
song.loop = true;
let synth;
function melody(){
  if (synth) return;
  play(); synth = setInterval(() => { if (on && !document.hidden && voice.paused) play(); },480);
}
function resume(){
  out.gain.value = on?1:0;
  if (on && !synth) song.play().catch(melody);
}
voice.onended = resume;
$("start").onclick = () => {
  ac = new (window.AudioContext||window.webkitAudioContext)();
  out = ac.createGain(); out.connect(ac.destination);
  song.play().catch(melody);
  $("intro").hidden = true; $("sky").hidden = false;
  if (map.classList.contains("done")) finale();
};
$("music").onclick = () => {
  on = !on; out.gain.value = on?1:0; song.muted = !on;
  $("music").textContent = on?"Вимкнути музику":"Увімкнути музику";
};

// --- фон: мерехтіння та падаючі зірки ---
const cv = $("bg"), cx = cv.getContext("2d");
const dots = Array.from({length:420},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.5+.2,p:Math.random()*6}));
let shot;
const milky = Array.from({length:1400},()=>({u:Math.random()*1.2-.1, v:(Math.random()+Math.random()+Math.random()-1.5)*.28,
  s:Math.random()*1.3+.3, a:Math.random()*.5+.1}));
function resize(){ const q = devicePixelRatio||1; cv.width = innerWidth*q; cv.height = innerHeight*q; cx.setTransform(q,0,0,q,0,0); }
addEventListener("resize", () => { resize(); if (calm) draw(0); }); resize();
function draw(t){
  cx.clearRect(0,0,innerWidth,innerHeight);
  cx.fillStyle = "#fff";
  for (const d of dots){
    cx.globalAlpha = .4+.6*Math.abs(Math.sin(t/900+d.p));
    cx.beginPath(); cx.arc(d.x*innerWidth,d.y*innerHeight,d.r,0,7); cx.fill();
  }
  cx.fillStyle = "#e6dcff";
  for (const m of milky){
    cx.globalAlpha = m.a;
    cx.fillRect((m.u+m.v*.5)*innerWidth, (1-m.u+m.v*.5)*innerHeight*.9, m.s, m.s);
  }
  if (calm) return;
  if (!shot && Math.random()<.006) shot = {x:Math.random()*innerWidth,y:Math.random()*innerHeight*.4,a:1};
  if (shot){
    cx.globalAlpha = shot.a; cx.strokeStyle = "#ffe3a3"; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(shot.x,shot.y); cx.lineTo(shot.x-90,shot.y-40); cx.stroke();
    shot.x += 9; shot.y += 4; shot.a -= .016;
    if (shot.a<=0) shot = null;
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// --- жива зірка: пил збирається в кулю з кільцем і обертається в 3D ---
function galaxy(color){
  const c = scene.querySelector(".orb"), g = c.getContext("2d");
  const q = devicePixelRatio||1, W = c.clientWidth;
  c.width = c.height = W*q; g.setTransform(q,0,0,q,0,0);
  const pts = Array.from({length:1600},(_,i) => {
    const d = Math.pow(Math.random(),1.6), a = (i%3)*2.094 + d*5 + (Math.random()-.5)*(.9-d*.5);
    return {d:d*.46, a, lift:(Math.random()-.5)*.03*(1-d), r:Math.random()*1.3+.35, white:i%4===0 || d<.12};
  });
  const start = performance.now();
  (function frame(now){
    if (scene.hidden) return;
    const t = calm ? 9 : Math.max(0,now-start)/1000, k = 1-Math.pow(1-Math.min(t/2,1),4);
    g.clearRect(0,0,W,W);
    g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(W/2,W/2,0,W/2,W/2,W*(.3+.02*Math.sin(t*2)));
    glow.addColorStop(0,color); glow.addColorStop(1,"transparent");
    g.globalAlpha = .45*k; g.fillStyle = glow; g.fillRect(0,0,W,W);
    for (const p of pts){
      const a = p.a + t*(.25+.12*(1-p.d*2)), d = p.d*k;
      const x = Math.cos(a)*d, y = Math.sin(a)*d*.55 + p.lift;
      g.globalAlpha = Math.max(.25,1-p.d*1.4);
      g.fillStyle = p.white ? "#fff" : color;
      g.beginPath(); g.arc(W/2+(x*.94-y*.34)*W,W/2+(x*.34+y*.94)*W,p.r,0,7); g.fill();
    }
    if (!calm) requestAnimationFrame(frame);
  })(start);
}
