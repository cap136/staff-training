/* Morning to Night: the game itself (day.js)
   Controls are kept small on purpose: arrows, A (do it) and B (read it to me). Tapping things works too.
   #teacher and #student open one version by itself. The student page never links to the staff side. */
(function(){
"use strict";
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const LS="stt-day-",get=(k,d)=>{try{return JSON.parse(localStorage.getItem(LS+k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
const cv=$("#cv"),g=cv.getContext("2d"),box=$("#box"),top=$("#top");ART.use(g);
let me=get("me",{skin:2,hair:1,top:1,style:1}),D=null,ver="",S=null,mode="title",sel=0,row=0,px=160,want=null,dir=1,held={},tick=0,sc=null,out=null,snd=get("snd",1);
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* sounds, made here */
let AC;function beep(...n){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();n.forEach((f,i)=>{const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime+i*.08;o.type="square";o.frequency.value=f;v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+.1)})}catch(e){}}
const speak=t=>{try{const on=speechSynthesis.speaking;speechSynthesis.cancel();if(!on)speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t),{rate:.92}))}catch(e){}},hush=()=>{try{speechSynthesis.cancel()}catch(e){}};

/* ---------- the day ---------- */
const h=(s,k)=>(S.did[s]||[]).includes(k),V=x=>typeof x==="function"?x(h):x;
const fresh=()=>({i:-1,m:[3,3,3],did:{},log:[],snap:{}});
const copy=o=>JSON.parse(JSON.stringify(o));
function start(){S=fresh();next()}
function next(){hush();out=null;S.i++;while(D.scenes[S.i]&&D.scenes[S.i].kind==="then"&&!D.scenes[S.i].when(h))S.i++;sc=D.scenes[S.i];if(!sc)return finish();
 const s=copy(S);delete s.snap;S.snap[sc.id]=s;sel=0;want=null;px=sc.kind==="pick"?20:110;dir=1;
 if(sc.kind==="then"){apply(sc,null);mode="out"}else{mode=sc.kind;S.left=sc.kind==="pick"?V(sc.n):1}draw()}
function apply(o,lab,key){const e=V(o.e),was=S.m.slice();S.m=S.m.map((v,i)=>Math.max(0,Math.min(6,v+e[i])));
 if(key){(S.did[sc.id]=S.did[sc.id]||[]).push(key);S.log.push({id:sc.id,t:sc.t,lab,later:[]})}
 else{const f=S.log.filter(x=>x.id===sc.from);if(f.length)f[f.length-1].later.push(V(o.r))}
 out={r:V(o.r),y:V(o.y),e,was,lab};e.reduce((a,b)=>a+b,0)<0?beep(262,196):beep(392,523,659)}
function choose(){if(mode==="pick"){const L=things(),t=L[sel];if(!t)return;apply(t.o,t.lab,t.o.k);S.left--;mode="out"}else{const c=sc.c[sel];apply(c[1],V(c[0]),c[1].k);S.left=0;mode="out"}draw()}
function onward(){hush();beep(440);if(sc.kind==="pick"&&S.left>0){mode="pick";sel=0;out=null;want=null;return draw()}next()}
function things(){const n=sc.th.length;return sc.th.map((t,i)=>({t:t[0],lab:V(t[1]),o:t[2],x:Math.round(58+(n===1?100:i*(228/(n-1)))-8)})).filter(t=>!h(sc.id,t.o.k))}
function finish(){mode="end";sel=0;const n=S.m[0]+S.m[1]+S.m[2],e=D.ends.find(x=>n>=x[0]);S.end=e;const k="ends-"+ver,f=get(k,[]);if(!f.includes(e[1])){f.push(e[1]);put(k,f)}beep(392,494,587,784);draw()}
function rewind(id){const snap=S.snap,s=copy(snap[id]);s.snap={};for(const x of D.scenes){if(x.id===id)break;if(snap[x.id])s.snap[x.id]=snap[x.id]}s.i--;S=s;next()}

/* ---------- words under the picture ---------- */
const bars=(m,w)=>D?D.m.map((n,i)=>`<span class="mt" role="img" aria-label="${n}: ${m[i]} of 6"><b>${n}</b><i class="m${i}">${[0,1,2,3,4,5].map(k=>`<u class="${k<m[i]?"on":""} ${w&&w[i]!==m[i]&&k>=Math.min(w[i],m[i])&&k<Math.max(w[i],m[i])?(m[i]>w[i]?"up":"dn"):""}"></u>`).join("")}</i></span>`).join(""):"";
const list=L=>`<div class="ls" role="group">${L.map((x,i)=>`<button type="button" data-i="${i}" class="${i===sel?"on":""}">${esc(x)}</button>`).join("")}</div>`;
const who=()=>sc.who&&D.names[sc.who]?`<b class="who">${esc(D.names[sc.who][0])}</b>`:"";
const signed=(n,i)=>n?`<span class="${n>0?"up":"dn"}">${D.m[i]} ${n>0?"+":"−"}${Math.abs(n)}</span>`:"";
let said="";
function draw(){paint();const t=mode==="title"||mode==="look";top.innerHTML=t?"":`<span class="tm">${mode==="end"?"Good night":esc(sc.t)}</span>${bars(S.m,out&&out.was)}`;top.hidden=t;
 let H="";
 if(mode==="title"){const L=menu();H=`<h1>Morning to Night</h1><p>${D?esc(D.title)+". "+esc(D.sub):"One day, small choices, and what comes after them."}</p>${list(L.map(x=>x[0]))}${D&&get("ends-"+ver,[]).length?`<p class="sm">Endings you've found: ${get("ends-"+ver,[]).length} of 3</p>`:""}`;said="Morning to Night. "+L.map(x=>x[0]).join(". ")}
 if(mode==="look"){const r=rows();H=`<h2>Who are you today?</h2><div class="lk">${r.map((x,i)=>`<div class="${i===row?"on":""}" data-row="${i}"><b>${x[0]}</b>${x[1]?`<button type="button" data-ch="-1" aria-label="${x[0]}, last one">&lsaquo;</button><span>${x[3]?`<i style="background:${x[3][me[x[1]]]}"></i>`:ART.HS[me[x[1]]]}</span><button type="button" data-ch="1" aria-label="${x[0]}, next one">&rsaquo;</button>`:'<button type="button" data-go="1" class="go">Start the day</button>'}</div>`).join("")}</div>`;said="Who are you today? Change your look, then start the day."}
 if(mode==="pick"){const L=things(),k=V(sc.n);H=`<p class="say">${S.left===k?esc(V(sc.say)):"You have time for one more thing."}</p>${list(L.map(x=>x.lab))}`;said=(S.left===k?V(sc.say):"One more thing.")+" "+L.map(x=>x.lab).join(". ")}
 if(mode==="ask"){H=`<p class="say">${who()}${esc(V(sc.say))}</p>${list(sc.c.map(c=>V(c[0])))}`;said=V(sc.say)+" You can: "+sc.c.map(c=>V(c[0])).join(". Or: ")}
 if(mode==="out"){const f=sc.kind==="then"&&S.log.filter(x=>x.id===sc.from).map(x=>x.lab);H=`${sc.kind==="then"?`<p class="bk">This goes back to earlier${f&&f.length?`, when you picked ${f.map(x=>`“${esc(x.replace(/[“”]/g,""))}”`).join(" and ")}`:""}</p>`:`<p class="bk">You picked “${esc(out.lab.replace(/[“”]/g,""))}”</p>`}<p class="say">${esc(out.r)}</p><div class="why"><b>Why it happened</b><p>${esc(out.y)}</p></div><p class="ch">${out.e.map(signed).join("")||"<span>No change</span>"}</p><div class="ls"><button type="button" data-i="0" class="on">${sc.kind==="pick"&&S.left>0?"One more thing":S.i>=D.scenes.length-1?"End of the day":"Keep going"}</button></div>`;said=out.r+" Why it happened: "+out.y}
 if(mode==="end"){const L=S.log;H=`<h2>${esc(S.end[1])}</h2><p class="say">${esc(S.end[2])}</p><div class="ls"><button type="button" data-i="0" class="${sel===0?"on":""}">Play a new day</button></div><p class="bk">Or go back to a moment and try something else</p><div class="ls lg">${L.map((x,i)=>`<button type="button" data-i="${i+1}" class="${sel===i+1?"on":""}"><small>${esc(x.t)}</small>${esc(x.lab)}${x.later.map(z=>`<em>Later: ${esc(z)}</em>`).join("")}</button>`).join("")}</div>`;said=S.end[1]+". "+S.end[2]}
 const y=mode===draw.m?box.scrollTop:0;box.innerHTML=H;box.className="box "+mode;box.scrollTop=y;draw.m=mode;const on=box.querySelector(".ls .on,.lk .on");if(on&&mode!=="out"&&(sel||mode==="look"))on.scrollIntoView({block:"nearest"});$("#a").textContent="A";$("#ah").textContent=mode==="out"?"Next":"Pick"}
const menu=()=>(D?[["Start the day",()=>{mode="look";row=0;draw()}]]:[["Teacher day",()=>open("teacher")],["Student day",()=>open("student")]]).concat(D&&get("staff",0)&&ver!=="student"?[["Pick a different day",()=>{location.hash=""}]]:[]);
const open=v=>{location.hash=v};
const rows=()=>[["Skin","skin",5,ART.SK],["Hair","style",5],["Hair color","hair",6,ART.HC],["Shirt","top",6,ART.TC],["Start"]];
function change(d){const r=rows()[row];if(!r[1])return;me[r[1]]=(me[r[1]]+d+r[2])%r[2];put("me",me);beep(520);draw()}

/* ---------- the picture ---------- */
function paint(){g.clearRect(0,0,320,180);const kid=ver==="student",bl=!calm&&tick%170<6,F=ART.F+14;
 if(mode==="title"){ART.place("yard");ART.man(130,F,me,{blink:bl});ART.man(182,F,ART.WHO.milo,{kid:1,dir:-1,blink:tick%200<6,mood:1});return}
 if(mode==="look"){ART.place(kid?"kidroom":"bedroom");g.save();g.translate(160,F+4);g.scale(2,2);ART.man(0,0,me,{kid,blink:bl,mood:1});g.restore();return}
 if(mode==="end"){ART.place(kid?"kidroomn":"bedroomn");ART.thing("bed",230);ART.man(140,F,me,{kid,blink:tick%120<60,mood:S.end===D.ends[2]?0:1});return}
 ART.place(sc.at);
 if(sc.kind==="pick"){const L=things();L.forEach((t,i)=>{ART.thing(t.t,t.x);if(i===sel&&mode==="pick")ART.arrow(t.x,ART.F-(ART.tall[t.t]||48)-15+(calm?0:Math.floor(tick/18)%2))})}
 if(sc.who){const w=ART.WHO[sc.who];ART.man(206,F,w,{kid:w.kid,dir:-1,blink:tick%190<6,mood:out?(out.e[2]>0?1:out.e[2]<0?-1:0):0})}
 const moving=mode==="pick"&&want!=null&&Math.abs(want-px)>2;
 ART.man(Math.round(px),F,me,{kid,dir,blink:bl,step:moving?1+Math.floor(tick/7)%2:0,mood:out?(out.e[0]+out.e[1]+out.e[2]>=0?1:-1):0})}
function loop(){tick++;if(mode==="pick"){const L=things(),w=L[sel]&&L[sel].x+(L[sel].x>270?-26:24);want=w;if(want!=null&&Math.abs(want-px)>2){dir=want>px?1:-1;px+=dir*(calm?400:2.6);if((want-px)*dir<0)px=want}else if(L[sel])dir=L[sel].x>px?1:-1}if(tick%2===0)paint();requestAnimationFrame(loop)}

/* ---------- controls ---------- */
function count(){return mode==="title"?menu().length:mode==="pick"?things().length:mode==="ask"?sc.c.length:mode==="end"?S.log.length+1:1}
function press(k){
 if(mode==="look"){if(k==="up"||k==="down"){row=(row+(k==="up"?4:1))%5;beep(440);return draw()}if(k==="left"||k==="right")return change(k==="left"?-1:1);if(k==="a"){if(row===4){beep(523,659);return start()}row++;return draw()}}
 if(k==="b"){return speak(said)}
 if(["up","left"].includes(k)||["down","right"].includes(k)){const n=count();if(mode==="out"){box.scrollBy({top:k==="up"||k==="left"?-60:60});return}if(n<2)return;sel=(sel+(k==="up"||k==="left"?n-1:1))%n;beep(440);return draw()}
 if(k==="a"){if(mode==="title")return beep(523),menu()[sel][1]();if(mode==="pick"||mode==="ask")return choose();if(mode==="out"){if(box.scrollHeight-box.scrollTop-box.clientHeight>24){box.scrollBy({top:box.clientHeight-50});return}return onward()}if(mode==="end"){if(!sel){mode="look";row=4;return draw()}return rewind(S.log[sel-1].id)}}}
const KEY={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",Enter:"a"," ":"a",a:"a",z:"a",b:"b",x:"b"};
document.addEventListener("keydown",e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=KEY[e.key.length===1?e.key.toLowerCase():e.key];if(!k)return;const f=document.activeElement;if((e.key==="Enter"||e.key===" ")&&f&&f.closest("button,a")&&!f.closest("#box .ls"))return;e.preventDefault();if(e.repeat&&(k==="a"||k==="b"))return;press(k)});
document.querySelectorAll("[data-k]").forEach(b=>{b.addEventListener("click",()=>press(b.dataset.k))});
box.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.ch){row=+t.closest("[data-row]").dataset.row;return change(+t.dataset.ch)}if(t.dataset.go){row=4;return press("a")}sel=+t.dataset.i;press("a")});
cv.addEventListener("click",e=>{if(mode!=="pick")return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,L=things();let b=0;L.forEach((t,i)=>{if(Math.abs(t.x-x)<Math.abs(L[b].x-x))b=i});if(Math.abs(L[b].x-x)>40)return;if(b===sel&&Math.abs((want||0)-px)<3)return press("a");sel=b;beep(440);draw()});
$("#snd").onclick=()=>{snd=snd?0:1;put("snd",snd);$("#snd").setAttribute("aria-pressed",!!snd);beep(523)};$("#snd").setAttribute("aria-pressed",!!snd);
$("#quit").onclick=()=>{hush();S=null;sc=null;out=null;sel=0;mode="title";draw()};
function route(){hush();const v=location.hash.slice(1);D=DAYS[v]||null;ver=D?v:"";if(!D)put("staff",1);S=null;sc=null;out=null;sel=0;mode="title";$("#home").hidden=ver==="student";document.title=(D?D.title+" · ":"")+"Morning to Night";draw()}
addEventListener("hashchange",route);route();loop();
window.DAY={press,get mode(){return mode},get S(){return S}};
})();
