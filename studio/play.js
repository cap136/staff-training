/* Story and Game Maker: reading, practice and hosting (play.js)
   read  = a scrolling story, questions answered right on the page
   solo  = one block at a time with a score, no host needed
   host  = the big screen: phones (through the sheet's web app), teams on this screen, or just show it */
window.PLAY=(function(){
"use strict";
const {$,$$,esc,IC,T,LET,COL,C}=ST;
let timers=[],LIVE=null;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
function stop(){timers.forEach(clearTimeout);timers=[];if(LIVE)LIVE.dead=1;LIVE=null;document.onkeydown=null;try{speechSynthesis.cancel()}catch(e){}}
const go=h=>{location.hash=h};
const br=t=>esc(t||"").replace(/\n/g,"<br>");
const cred=d=>{const s=[...new Set([d.cover,...d.blocks].filter(b=>b&&b.cr).map(b=>b.cr))];return s.length?`<p class="credit">${s.map(esc).join("<br>")}</p>`:""};
/* the choices as they'll show: blanks taken out, each keeps its own number (i) */
function opts(b,mix){let L;if(b.k==="order")L=b.o.filter(x=>x.trim()).map((t,i)=>({t,i}));else L=(b.o||[]).map((t,i)=>({t,i})).filter(x=>x.t.trim());if(b.k==="order"){let s;do{s=ST.shuffle(L.length)}while(L.length>1&&s.every((x,i)=>x===i));return s.map(x=>L[x])}return mix&&b.k==="pick"&&!b.keep?ST.shuffle(L.length).map(x=>L[x]):L}
const right=b=>b.k==="type"?b.a.filter(x=>x.trim())[0]:b.k==="scale"?String(b.v):b.k==="order"?b.o.filter(x=>x.trim()).join(" → "):(b.c||[]).map(i=>b.o[i]).filter(Boolean).join(" or ");
function still(b){ /* a block that isn't a question */
 if(b.k==="text")return `<div class="rt">${ST.clean(b.h)}</div>`;
 const w=`style="width:${b.w||100}%"`,cap=b.cap?`<p class="cap">${br(b.cap)}</p>`:"";
 if(b.k==="image"){const s=ST.src(b.img);return s?`<figure class="wf" ${w}><img src="${esc(s)}" alt="${esc(b.cap||"")}" referrerpolicy="no-referrer"></figure>${cap}`:""}
 const m=ST.media(b);return m?`<div class="wf med" ${b.k==="audio"?"":w}>${m}</div>${cap}`:""}
const qtop=(b,h)=>`<${h||"h2"} class="qq">${br(b.q)}</${h||"h2"}>${b.sub?`<p class="sub">${esc(b.sub)}</p>`:""}${b.img&&ST.src(b.img)?`<figure class="wf qi" style="width:${b.w||60}%"><img src="${esc(ST.src(b.img))}" alt="" referrerpolicy="no-referrer"></figure>`:""}`;
/* one question someone answers here. done(answer) */
function ask(el,b,L,done){let h="";
 if(["pick","tf","poll"].includes(b.k))h=`<div class="ops">${L.map((o,k)=>`<button type="button" class="op" data-i="${o.i}" style="--c:${COL[k]}"><i>${LET[k]}</i><span>${br(o.t)}</span></button>`).join("")}</div>`;
 if(b.k==="order")h=`<ol class="ops ord">${L.map((o,k)=>`<li class="op" data-i="${o.i}" style="--c:${COL[k]}"><i>${IC.grip}</i><span>${br(o.t)}</span><button type="button" class="mv" data-mv="-1" aria-label="Move up">${IC.up}</button><button type="button" class="mv" data-mv="1" aria-label="Move down">${IC.down}</button></li>`).join("")}</ol>`;
 if(b.k==="type"||b.k==="words")h=`<input class="in big" maxlength="${b.k==="type"?80:120}" placeholder="Type your answer" aria-label="Your answer" autocomplete="off">`;
 if(b.k==="scale"){const st=Number.isInteger(b.min)&&Number.isInteger(b.max)&&Number.isInteger(b.v===undefined?0:b.v)?1:.1,mid=Math.round((b.min+b.max)/2/st)*st;h=`<output class="sv2">${+mid.toFixed(1)}</output><input type="range" class="rg" min="${b.min}" max="${b.max}" step="${st}" value="${mid}" aria-label="Your number"><div class="rl"><span>${b.min}</span><span>${b.max}</span></div>`}
 const need=["order","type","words","scale"].includes(b.k);el.innerHTML=h+(need?'<button type="button" class="b yel send">Send my answer</button>':"");
 if(b.k==="order"){const ol=$("ol",el);Sortable.create(ol,{animation:150,filter:".mv",preventOnFilter:false});ol.onclick=e=>{const m=e.target.closest("[data-mv]");if(!m)return;const li=m.closest("li");+m.dataset.mv<0?li.previousElementSibling&&li.previousElementSibling.before(li):li.nextElementSibling&&li.nextElementSibling.after(li);m.focus()}}
 if(b.k==="scale")$(".rg",el).oninput=e=>$(".sv2",el).textContent=e.target.value;
 const fin=a=>{$$("button,input",el).forEach(x=>x.disabled=true);done(a)};
 $$("button.op",el).forEach(x=>x.onclick=()=>{x.classList.add("mine");fin(+x.dataset.i)});
 if(need){const s=()=>{const i=$("input",el);if(b.k==="order")return fin($$("li",el).map(x=>+x.dataset.i));if(b.k==="scale")return fin(+i.value);if(i.value.trim())fin(i.value.trim());else i.focus()};$(".send",el).onclick=s;const i=$("input.in",el);if(i)i.onkeydown=e=>{if(e.key==="Enter")s()}}}
function told(el,b,a){const s=ST.SCORED(b)||(["pick","tf","type","order","scale"].includes(b.k)),g=s?ST.grade(b,a):0;
 $$("button.op",el).forEach(x=>{if(b.c&&b.k!=="poll"){const ok=b.c.includes(+x.dataset.i);x.classList.toggle("ok",ok);x.classList.toggle("no",!ok)}});
 const d=document.createElement("div");d.className="fb "+(s?g===1?"ok":"no":"");d.setAttribute("role","status");d.innerHTML=(s?`<b>${g===1?"That's right.":g>0?"Part of it is right.":"Not this one."}</b>${g<1&&!["pick","tf"].includes(b.k)?`<p>The answer: ${esc(right(b))}</p>`:""}`:"<b>Thanks for sharing.</b>")+(b.why?`<p>${br(b.why)}</p>`:"");el.appendChild(d);return g}

/* ---------- read a story ---------- */
const cover=d=>{const c=d.cover&&ST.src(d.cover.img);return `<header class="cvr">${c?`<img src="${esc(c)}" alt="" referrerpolicy="no-referrer">`:""}<h1>${esc(d.t||"Untitled")}</h1>${d.d?`<p>${esc(d.d)}</p>`:""}</header>`};
function read(d,el,pre){el.innerHTML=`<div class="rd" style="${ST.themeCss(d)}">${pre?"":`<div class="pg" aria-hidden="true"><i></i></div><nav class="rn"><a class="b" href="#">${IC.back}All stories</a>${ST.canEdit()&&!d.ready?`<a class="b" href="#edit/${d.id}">Edit</a>`:""}</nav>`}<div class="col">${cover(d)}${d.blocks.map(b=>`<section class="rb k-${b.k}" data-b="${b.id}">${T[b.k].q||b.k==="talk"?qtop(b):still(b)}<div class="an"></div></section>`).join("")}${cred(d)}</div></div>`;
 d.blocks.forEach(b=>{if(!T[b.k].q)return;const a=$(`[data-b="${b.id}"] .an`,el);ask(a,b,opts(b,!d.keep),x=>told(a,b,x))});
 if(!pre){const i=$(".pg i",el);window.onscroll=()=>{const h=document.documentElement;i.style.width=Math.min(100,h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100)+"%"}}}

/* ---------- front page of a game ---------- */
function front(d,el){const n=d.blocks.filter(b=>T[b.k].q).length;el.innerHTML=`<div class="rd" style="${ST.themeCss(d)}"><nav class="rn"><a class="b" href="#">${IC.back}All games</a>${ST.canEdit()&&!d.ready?`<a class="b" href="#edit/${d.id}">Edit</a>`:""}</nav><div class="col">${cover(d)}<section class="rb fr"><p>${n} ${n===1?"question":"questions"}</p><div class="row"><a class="b yel lg" href="#host/${d.id}">${IC.play}Host it</a><a class="b lg" href="#solo/${d.id}">Practice on my own</a></div></section>${cred(d)}</div></div>`}

/* ---------- practice alone ---------- */
function solo(d,el,pre){let i=-1,ok=0,tot=0;const miss=[],L=d.blocks.filter(b=>!ST.gap(b));
 const box=h=>{el.innerHTML=`<div class="rd so" style="${ST.themeCss(d)}">${pre?"":`<nav class="rn"><a class="b" href="#${d.ready?"":"open/"+d.id}">${IC.back}Leave</a><span class="cnt">${i<0?"":Math.min(i+1,L.length)+" of "+L.length}</span></nav>`}<div class="pgs"><i style="width:${L.length?Math.max(0,i)/L.length*100:0}%"></i></div><div class="col">${h}</div></div>`};
 const next=()=>{i++;if(i>=L.length)return end();const b=L[i],nb=`<button type="button" class="b yel lg nx">${i===L.length-1?"Finish":"Next"}</button>`;box(`<section class="rb k-${b.k}">${T[b.k].q||b.k==="talk"?qtop(b):still(b)}<div class="an"></div><div class="row end nxr" ${T[b.k].q?"hidden":""}>${nb}</div></section>`);const a=$(".an",el),nr=$(".nxr",el);$(".nx",el).onclick=next;
  if(T[b.k].q)ask(a,b,opts(b,!d.keep),x=>{const g=told(a,b,x);if(ST.SCORED(b)){tot++;if(g===1)ok++;else miss.push(b)}nr.hidden=false;$(".nx",el).focus()})};
 const end=()=>{box(`<section class="rb fin"><h2>${tot?`${ok} of ${tot} right`:"All done"}</h2>${miss.length?`<h3>Worth another look</h3>${miss.map(b=>`<div class="ms"><b>${br(b.q)}</b><p>${esc(right(b))}</p>${b.why?`<p class="w">${br(b.why)}</p>`:""}</div>`).join("")}`:tot?"<p>You got every one.</p>":""}<div class="row"><button type="button" class="b yel lg ag">Go again</button>${pre?"":'<a class="b lg" href="#">All games</a>'}</div></section>`);$(".ag",el).onclick=()=>solo(d,el,pre)};
 next()}

/* ---------- sounds (made here, no files) ---------- */
let AC,SND=ST.get(ST.LS+"-studio-snd",1);
function beep(k){if(!SND)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const seq={tick:[[880,0,.05]],go:[[392,0,.12],[523,.12,.2]],end:[[330,0,.15],[262,.15,.3]],win:[[392,0,.14],[494,.14,.14],[587,.28,.14],[784,.42,.45]],join:[[659,0,.08]]}[k];seq.forEach(([f,t,l])=>{const o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.value=f;const s=AC.currentTime+t;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.16,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+l);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+l+.03)})}catch(e){}}

/* ---------- host ---------- */
const HK=ST.LS+"-studio-host";
async function gpost(b){const r=await fetch(ST.API,{method:"POST",body:JSON.stringify(b)});return r.json()}
function qr(t){const q=qrcode(0,"M");q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}
function host(d,el){
 const L=d.blocks.filter(b=>!ST.gap(b)),old=ST.get(HK,null);
 const G=LIVE={mode:"",i:-1,ph:"setup",P:[],hist:[],code:"",tok:"",L,ord:{}};
 const saveG=()=>{if(G.mode)ST.put(HK,{id:d.id,at:Date.now(),G:Object.assign({},G,{L:undefined,dead:undefined})})};
 const cur=()=>L[G.i],fast=!d.slow;
 const frame=(h,foot,cls)=>{el.innerHTML=`<div class="ho ${cls||""}" style="${ST.themeCss(d)}"><div class="hb"><button type="button" class="b" data-h="quit">${IC.x}<span>End</span></button><b class="ht">${esc(d.t||"Live game")}</b>${G.code?`<span class="hc">Code <b>${esc(G.code)}</b></span>`:""}<button type="button" class="ib" data-h="snd" aria-pressed="${!!SND}" title="Sound on or off" aria-label="Sound on or off">${IC.say}</button><button type="button" class="ib" data-h="full" title="Full screen" aria-label="Full screen">${IC.full}</button></div><div class="hm">${h}</div><div class="hf">${foot||""}</div></div>`};
 const nextB=(t,k)=>`<button type="button" class="b yel lg" data-h="${k||"next"}">${t}</button>`;
 el.onclick=e=>{const b=e.target.closest("[data-h]");if(!b||G.dead)return;const k=b.dataset.h,v=b.dataset.v;
  if(k==="quit"){if(G.ph==="setup"||G.ph==="end"){localStorage.removeItem(HK);go(d.ready?"":"open/"+d.id);return}const m=MK.modal(`<h2>End this game?</h2><p>Go straight to the final scores, or leave without them.</p><div class="row end"><button type="button" class="b" data-x>Keep playing</button><button type="button" class="b" id="lv">Leave</button><button type="button" class="b yel" id="fs">Final scores</button></div>`,"small");$("#lv",m).onclick=()=>{m.remove();localStorage.removeItem(HK);if(G.mode==="phones")send({ph:"over"});go("")};$("#fs",m).onclick=()=>{m.remove();end()}}
  else if(k==="snd"){SND=SND?0:1;ST.put(ST.LS+"-studio-snd",SND);b.setAttribute("aria-pressed",!!SND)}
  else if(k==="full"){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}
  else if(k==="mode")choose(v);else if(k==="resume")resume();else if(k==="next")next();else if(k==="show")reveal();else if(k==="board")board();else if(k==="go"){beep("go");next()}
  else if(k==="addt"){G.P.push({n:G.P.length+1,name:"Team "+(G.P.length+1),s:0,r:0});saveG();lobby()}else if(k==="rmt"){G.P=G.P.filter(p=>p.n!==+v);if(G.mode==="phones")gpost({action:"gKick",c:G.code,tok:G.tok,n:+v}).catch(()=>{});G.gone=(G.gone||[]).concat(+v);lobby()}
  else if(k==="team"){const p=G.P.find(p=>p.n===+v);p.got=!p.got;b.setAttribute("aria-pressed",p.got);b.classList.toggle("got",p.got)}
  else if(k==="say"){const q=cur();ST.speak(q.q+". "+(["pick","poll","tf"].includes(q.k)?G.ord[G.i].map((o,x)=>LET[x]+", "+o.t).join(". "):""))}
  else if(k==="count"){const w=v;G.okw=G.okw||[];G.okw=G.okw.includes(w)?G.okw.filter(x=>x!==w):G.okw.concat(w);score(true);showReveal()}
  else if(k==="more"){G.t0-=0;G.end+=15000;G.secs+=15;b.disabled=true;later(()=>b.disabled=false,800);send()}
  else if(k==="copyr")ST.copy(results(),"Results copied. Paste them into a sheet.");else if(k==="again"){localStorage.removeItem(HK);host(d,el)}};
 el.oninput=e=>{if(e.target.dataset.tn){G.P.find(p=>p.n===+e.target.dataset.tn).name=e.target.value.slice(0,20);saveG()}};
 document.onkeydown=e=>{if(G.dead||/INPUT|TEXTAREA|BUTTON|A/.test(document.activeElement.tagName)||$(".mo"))return;if(e.key===" "||e.key==="ArrowRight"){const b=$(".hf .yel",el);if(b){e.preventDefault();b.click()}}};

 /* 1. how do you want to play? */
 function setup(){const n=L.filter(b=>T[b.k].q).length,skip=d.blocks.length-L.length;
  frame(`<div class="su"><h1>${esc(d.t||"Live game")}</h1><p>${n} ${n===1?"question":"questions"}${skip?`. ${skip} unfinished ${skip===1?"block":"blocks"} will be skipped`:""}</p>${old&&old.id===d.id&&Date.now()-old.at<3*36e5?`<button type="button" class="b yel lg" data-h="resume">Pick up where you left off</button>`:""}
  <div class="ways"><button type="button" data-h="mode" data-v="phones"><b>On their phones</b><span>Everyone joins with a code and answers on their own phone or computer.</span></button><button type="button" data-h="mode" data-v="teams"><b>Teams, one screen</b><span>No phones. Teams hold up fingers or talk, and you tap who got it.</span></button><button type="button" data-h="mode" data-v="show"><b>Just show it</b><span>Questions on the screen with a timer. No names, no scores.</span></button></div><p class="ms2" id="hmsg" role="status"></p></div>`)}
 async function choose(m){const say=t=>{const x=$("#hmsg",el);if(x)x.innerHTML=t};
  if(m==="show"){G.mode=m;beep("go");return next()}
  if(m==="teams"){G.mode=m;G.P=[1,2,3].map(n=>({n,name:"Team "+n,s:0,r:0}));return lobby()}
  if(!ST.API)return say("Phones need this site's sheet connected. Teams and Just show it work now.");
  if(!ST.pin()&&!await MK.askPin())return;say("Opening the room…");
  try{const j=await gpost({action:"gOpen",key:ST.pin(),title:d.t||"Live game"});if(G.dead)return;if(!j.ok)throw j;G.mode=m;G.code=j.c;G.tok=j.tok;lobby();poll()}
  catch(e){say(e&&e.error==="Unknown action"?"Phones aren't switched on yet: the Staff Training sheet's script needs its live game update. Teams and Just show it work now.":e&&e.error==="PIN"?"The Editor PIN has changed. Open any story to edit and type the new one, then try again.":"Can't reach the sheet right now. Teams and Just show it still work.")}}
 function resume(){Object.assign(G,old.G,{L});if(G.mode==="phones")poll();if(G.ph==="lobby")lobby();else if(G.ph==="q"){G.end=Date.now()+Math.max(5000,G.end-old.at);ask1(true)}else if(G.ph==="reveal")showReveal();else if(G.ph==="board")board();else if(G.ph==="end")end();else slide()}
 /* 2. everyone joins */
 const jurl=()=>new URL("../live/",location.href.split("#")[0]).href;
 function lobby(){G.ph="lobby";saveG();if(G.mode==="teams"){frame(`<div class="lb"><h1>Name your teams</h1><div class="tms">${G.P.map((p,i)=>`<div class="tm" style="--c:${COL[i%6]}"><input class="in" data-tn="${p.n}" value="${esc(p.name)}" aria-label="Team name" maxlength="20">${G.P.length>1?`<button type="button" class="ib" data-h="rmt" data-v="${p.n}" aria-label="Remove team">${IC.x}</button>`:""}</div>`).join("")}</div>${G.P.length<8?`<button type="button" class="b" data-h="addt">${IC.plus}Add a team</button>`:""}</div>`,nextB("Start","go"));return}
  const u=jurl();frame(`<div class="lb"><div class="jn"><div class="qr">${qr(u+"?c="+G.code)}</div><div><p>Scan the square, or go to</p><b class="ur">${esc(u.replace(/^https?:\/\//,"").replace(/\/$/,""))}</b><p>and type this code</p><b class="cd2">${esc(G.code)}</b></div></div><p class="wh" id="wh"></p><div class="who" id="who"></div></div>`,nextB("Start","go"));who()}
 function who(){const w=$("#who",el);if(!w)return;$("#wh",el).textContent=G.P.length?G.P.length+(G.P.length===1?" person is here":" people are here"):"Waiting for people to join…";w.innerHTML=G.P.map(p=>`<button type="button" data-h="rmt" data-v="${p.n}" title="Tap to remove">${esc(p.name)}</button>`).join("");$(".hf .yel",el).disabled=!G.P.length}
 /* what the phones get */
 function pack(x){const b=cur(),s={v:Date.now(),ph:G.ph,i:G.i,t:d.t||""};if(x&&x.ph){s.ph=x.ph}
  if(b&&["q","wait","reveal","board"].includes(s.ph)&&T[b.k].q){s.k=b.k;s.q=b.q;s.sub=b.sub||"";s.left=Math.max(0,G.end-Date.now());s.secs=G.secs;const im=ST.src(b.img);if(/^https:/.test(im))s.img=im;if(G.ord[G.i])s.o=G.ord[G.i].map(o=>o.t);if(b.k==="scale"){s.min=b.min;s.max=b.max;s.st=[b.min,b.max,b.v].every(Number.isInteger)?1:.1}}
  if(["reveal","board","end"].includes(s.ph)){s.s={};const R=rank();R.forEach((p,k)=>s.s[p.n]=[p.s,k+1,p.g||0,p.ok==null?-1:p.ok]);s.of=R.length;if(s.ph==="reveal"&&b&&ST.SCORED(b)){s.a=right(b)}if(s.ph==="reveal"&&b)s.why=b.why||""}
  return s}
 let q=Promise.resolve();function send(x){if(G.mode!=="phones")return q;const st=pack(x);return q=q.then(async()=>{for(let n=0;n<3;n++){try{const j=await gpost({action:"gSet",c:G.code,tok:G.tok,state:JSON.stringify(st)});if(j.ok)return;if(j.error==="gone"){ST.toast("This room has closed. Start a new game to use phones.");return}}catch(e){}await new Promise(r=>setTimeout(r,700))}ST.toast("The phones may be behind: the connection dropped.")})}
 async function pull(){const j=await gpost({action:"gPoll",c:G.code,tok:G.tok});if(!j.ok||G.dead)return;let nw=0;j.p.forEach(p=>{if((G.gone||[]).includes(p.n))return;let me=G.P.find(x=>x.n===p.n);if(!me){me={n:p.n,name:p.name,s:0,r:0};G.P.push(me);nw=1}if(p.a&&p.a.i===G.i&&["q","wait"].includes(G.ph))me.a=p.a});if(nw){saveG();if(G.ph==="lobby"){beep("join");who()}}}
 async function poll(){if(G.dead||G.mode!=="phones"||G.ph==="end")return;try{if(["lobby","q"].includes(G.ph))await pull()}catch(e){}if(G.dead)return;if(G.ph==="q"){tally();if(G.P.length&&G.P.every(p=>p.a))later(()=>{if(G.ph==="q")reveal()},500)}later(poll,G.ph==="lobby"?1800:1300)}
 const tally=()=>{const t=$("#tal",el);if(t)t.textContent=`${G.P.filter(p=>p.a).length} of ${G.P.length} answered`};
 /* 3. block by block */
 function next(){G.i++;G.P.forEach(p=>{p.a=null;p.got=false;p.g=0;p.ok=null});G.okw=[];if(G.i>=L.length)return end();T[cur().k].q?ask1():slide()}
 const step=()=>`<span class="stp2">${G.i+1} of ${L.length}</span>`;
 function clock(){const c=$("#clk",el);if(!c||G.dead)return;const s=Math.max(0,Math.ceil((G.end-Date.now())/1000));c.textContent=s>=60?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):s;const f=$("#clf",el);if(f)f.style.width=Math.max(0,(G.end-Date.now())/(G.secs*1000)*100)+"%";c.classList.toggle("lo",s<=5);if(s<=5&&s>0&&clock.l!==s){clock.l=s;beep("tick")}if(s<=0){if(cur().k==="talk"){beep("end");return}if(G.mode==="phones"){if(G.ph==="q")later(()=>{if(G.ph==="q")reveal()},900);return}beep("end");return}later(clock,200)}
 function slide(){const b=cur();G.ph="slide";if(b.k==="talk"){G.secs=b.secs;G.end=Date.now()+b.secs*1000}saveG();frame(`<div class="sl2 k-${b.k}">${b.k==="talk"?qtop(b,"h1")+`<div class="bc" id="clk"></div>`:still(b)}</div>`,step()+nextB(G.i===L.length-1?"Finish":"Next"));if(b.k==="talk")clock();send()}
 function ask1(keep){const b=cur();G.ph="q";if(!keep){G.secs=b.secs||20;G.end=Date.now()+G.secs*1000+(G.mode==="phones"?1500:0);G.ord[G.i]=b.o?opts(b,!d.keep):null}saveG();const O=G.ord[G.i];
  frame(`<div class="qs">${qtop(b,"h1")}${O?`<div class="ops n${O.length}">${O.map((o,k)=>`<div class="op" style="--c:${COL[k]}"><i>${LET[k]}</i><span>${br(o.t)}</span></div>`).join("")}</div>`:`<p class="tip">${{type:"Type your answer",words:"Type a few words",scale:`Pick a number from ${b.min} to ${b.max}`}[b.k]}</p>`}</div>`,`<div class="tl2"><i id="clf"></i></div><b class="clk" id="clk"></b>${G.mode==="phones"?'<span id="tal"></span>':""}${step()}<span class="gr"></span>${btnS("say",IC.say,"Read it out loud")}<button type="button" class="b" data-h="more">+15 sec</button>${nextB("Show the answer","show")}`,"isq");clock();tally();send()}
 const btnS=(k,i,t)=>`<button type="button" class="ib" data-h="${k}" title="${t}" aria-label="${t}">${i}</button>`;
 async function reveal(){if(G.ph!=="q")return;G.ph="wait";const at=G.i;if(G.mode==="phones"){const b=$("[data-h=show]",el);if(b){b.disabled=true;b.textContent="Counting…"}await send();try{await pull()}catch(e){}if(G.dead||G.i!==at)return}beep("end");score();showReveal()}
 function grade(p){const b=cur();if(!p.a)return null;if(b.k==="type"&&(G.okw||[]).includes(ST.norm(p.a.a)))return 1;return ST.grade(b,p.a.a)}
 /* phones answer with the place on their screen; pull() turned nothing around, so map it here once */
 function score(again){const b=cur();if(G.mode==="phones")G.P.forEach(p=>{if(p.a&&!p.a.m){const O=G.ord[G.i];if(["pick","tf","poll"].includes(b.k))p.a.a=O[+p.a.a]?O[+p.a.a].i:null;else if(b.k==="order")p.a.a=(Array.isArray(p.a.a)?p.a.a:[]).map(x=>O[+x]?O[+x].i:-1);p.a.m=1}if(again){p.s-=p.g||0;if(p.ok===1)p.r--}const g=grade(p);p.ok=ST.SCORED(b)?(g==null?0:g):null;p.g=ST.SCORED(b)&&g?ST.points(b,g,p.a.ms||0,fast):0;p.s+=p.g;if(p.ok===1)p.r++});
  const h={i:G.i,q:b.q,k:b.k,sc:ST.SCORED(b),n:G.P.filter(p=>p.a).length,r:G.P.filter(p=>p.ok===1).length};G.hist=G.hist.filter(x=>x.i!==G.i).concat(h)}
 function showReveal(){const b=cur();G.ph="reveal";saveG();const O=G.ord[G.i],A=G.P.filter(p=>p.a),ph=G.mode==="phones";let h="";
  if(["pick","tf","poll"].includes(b.k)){const n=O.map(o=>A.filter(p=>p.a.a===o.i).length),mx=Math.max(1,...n);h=`<div class="ops n${O.length} rv">${O.map((o,k)=>`<div class="op ${b.k==="poll"?"":(b.c||[]).includes(o.i)?"ok":"no"}" style="--c:${COL[k]}">${ph?`<em style="width:${n[k]/mx*100}%"></em>`:""}<i>${b.k!=="poll"&&b.c.includes(o.i)?IC.check:LET[k]}</i><span>${br(o.t)}</span>${ph?`<strong>${n[k]}</strong>`:""}</div>`).join("")}</div>`}
  else if(b.k==="order")h=`<ol class="ops ord rv">${b.o.filter(x=>x.trim()).map((t,k)=>`<li class="op ok" style="--c:${COL[k]}"><i>${k+1}</i><span>${br(t)}</span></li>`).join("")}</ol>`;
  else{if(b.k!=="words")h=`<p class="big ans">${esc(right(b))}</p>`;if(ph){const m={};A.forEach(p=>{const k=ST.norm(p.a.a)||String(p.a.a);(m[k]=m[k]||{t:String(p.a.a),n:0,k}).n++});const W=Object.values(m).sort((x,y)=>y.n-x.n);h+=`<div class="wc">${W.map(w=>{const ok=b.k==="type"?ST.grade(b,w.t)||(G.okw||[]).includes(w.k):b.k==="scale"?ST.grade(b,w.t):0;return `<${b.k==="type"?`button type="button" data-h="count" data-v="${esc(w.k)}"`:"span"} class="wd ${ok?"ok":""}" style="font-size:${Math.min(44,20+w.n*5)}px">${esc(w.t)}${w.n>1?` <small>${w.n}</small>`:""}</${b.k==="type"?"button":"span"}>`}).join("")||"<p>No answers this time.</p>"}</div>${b.k==="type"&&W.length?'<p class="tip">Tap an answer to count it as right.</p>':""}`}}
  if(G.mode==="teams"&&ST.SCORED(b))h+=`<div class="got"><p>Tap every team that got it</p>${G.P.map((p,i)=>`<button type="button" class="tb2 ${p.got?"got":""}" data-h="team" data-v="${p.n}" aria-pressed="${!!p.got}" style="--c:${COL[i%6]}">${esc(p.name)}</button>`).join("")}</div>`;
  const last=G.i===L.length-1;frame(`<div class="qs">${qtop(b,"h1")}${h}${b.why?`<p class="whyb">${br(b.why)}</p>`:""}</div>`,step()+(ph&&ST.SCORED(b)?`<span>${G.P.filter(p=>p.ok===1).length} of ${G.P.length} got it</span>`:"")+'<span class="gr"></span>'+(ST.SCORED(b)&&G.mode!=="show"&&!d.nobd&&!last?nextB("Scores","board"):nextB(last?"Final scores":"Next",G.mode==="teams"?"board":"next")));send()}
 function bank(){if(G.mode!=="teams")return;const b=cur();G.P.forEach(p=>{if(p.got){p.g=1000*(b.pts===2?2:1);p.s+=p.g;p.r++;p.got=false}});const h=G.hist.find(x=>x.i===G.i);if(h){h.n=G.P.length;h.r=G.P.filter(p=>p.g).length}}
 const rank=()=>G.P.slice().sort((a,b)=>b.s-a.s||a.n-b.n);
 function board(){const from=G.ph;if(from==="reveal")bank();if(from==="reveal"&&(d.nobd||G.i===L.length-1||!ST.SCORED(cur())))return next();G.ph="board";saveG();const R=rank().slice(0,8),mx=Math.max(1,R[0]?R[0].s:1);frame(`<div class="bd"><h1>Scores</h1>${R.map((p,k)=>`<div class="br" style="--c:${COL[k%6]}"><b>${k+1}</b><span>${esc(p.name)}</span><i><u style="width:${p.s/mx*100}%"></u></i><strong>${p.s.toLocaleString()}</strong></div>`).join("")}</div>`,step()+'<span class="gr"></span>'+nextB("Next"));send()}
 function results(){return "Place\tName\tPoints\tRight\n"+rank().map((p,k)=>[k+1,p.name,p.s,p.r].join("\t")).join("\n")+"\n\nQuestion\tGot it\tAnswered\n"+G.hist.map(h=>[h.q.replace(/\s+/g," "),h.sc?h.r:"",h.n].join("\t")).join("\n")}
 function end(){const first=G.ph!=="end";if(first&&G.ph==="reveal")bank();G.ph="end";saveG();const R=rank(),sc=G.hist.filter(h=>h.sc),hard=sc.filter(h=>h.n&&h.r/Math.max(h.n,1)<.7).sort((a,b)=>a.r/a.n-b.r/b.n).slice(0,3),tot=sc.length,sh=G.mode==="show"||!R.length||!tot;
  frame(`<div class="en"><h1>${sh?"That's all":"Final scores"}</h1>${sh?`<p class="tip">Thanks for playing.</p>`:`<div class="pod">${[1,0,2].filter(k=>R[k]).map(k=>`<div class="p${k+1}" style="--c:${COL[[3,0,1][k]]}"><span>${esc(R[k].name)}</span><div><b>${k+1}</b><small>${R[k].s.toLocaleString()} points<br>${R[k].r} of ${tot} right</small></div></div>`).join("")}</div>${R.length>3?`<div class="rest">${R.slice(3).map((p,k)=>`<span>${k+4}. ${esc(p.name)} <b>${p.s.toLocaleString()}</b></span>`).join("")}</div>`:""}`}
  ${hard.length&&!sh?`<div class="hard"><h2>Worth talking about</h2>${hard.map(h=>`<p>${br(h.q)} <b>${h.r} of ${h.n} got it</b></p>`).join("")}</div>`:""}</div>`,`<span id="svd" role="status"></span><span class="gr"></span>${sh?"":'<button type="button" class="b" data-h="copyr">Copy results</button>'}<button type="button" class="b yel lg" data-h="again">Play again</button>`);
  if(first)beep("win");send();if(G.mode==="phones"&&!G.saved)q.then(async()=>{const s=t=>{const x=$("#svd",el);if(x)x.textContent=t};s("Saving results…");try{const j=await gpost({action:"gSave",c:G.code,tok:G.tok,title:d.t||"Live game",of:tot,players:R.map((p,k)=>[k+1,p.name,p.s,p.r]),qs:G.hist.map(h=>[h.q,h.sc?h.r:"",h.n])});if(j.ok){G.saved=1;saveG();s("Results saved in the Game Results tab of your sheet.")}else throw 0}catch(e){s("Results couldn't be saved. Use Copy results.")}})}
 setup()}
return {read,solo,host,front,stop,ask,opts};
})();
