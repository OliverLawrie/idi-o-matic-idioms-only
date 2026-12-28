const DEV=true; // set false before launch
const $=s=>document.querySelector(s),scr=$("#screen"),go=$("#go"),bar=$("#bar i");
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const day=d=>d.toLocaleDateString("en-CA"),today=day(new Date()),yest=day(new Date(Date.now()-864e5)),dates=Object.keys(SETS);
const test=DEV&&new URLSearchParams(location.search).get("day");
const date=dates[test-1]||dates.filter(d=>d<=today).pop()||dates[0],set=SETS[date],KEY="idmI-"+date;
const S=get(KEY,{res:[],start:0,hint:false,done:false});
const GAMES=[["","👾"],["","🛸"],["","🪐"],["","🏛️"],["","🔧"]];
const COL={gold:"#ffd23f",green:"#4dff77",amber:"#ff9d1f",red:"#ff4d66"};
let ac,timer,auto,muted=false;
function tone(f,t=0,len=.1,type="square"){if(muted||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.06,s);g.gain.exponentialRampToValueAtTime(.001,s+len);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+len)}
function audio(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}
function el(tag,text="",cls=""){const e=document.createElement(tag);e.textContent=text;e.className=cls;scr.append(e);return e}
const clean=s=>s.toLowerCase().replace(/^the /,"").replace(/[^a-z0-9]/g,"");
function squash(p){const s=p.replace(/[aeiou\s]/g,""),sizes=[5,2,4,3,6];let out=[],i=0,n=0;while(i<s.length){const k=sizes[n++%5];out.push(s.slice(i,i+k));i+=k}return out.join(" ")}
const FLAG={German:"🇩🇪",Japanese:"🇯🇵",French:"🇫🇷",Italian:"🇮🇹",Russian:"🇷🇺",Spanish:"🇪🇸",Polish:"🇵🇱","Mandarin Chinese":"🇨🇳",Swedish:"🇸🇪",Korean:"🇰🇷",Portuguese:"🇵🇹",Dutch:"🇳🇱",Greek:"🇬🇷",Norwegian:"🇳🇴"};
const icon=i=>i<3?FLAG[set.m[i][0]]||"🌍":i===3?"🏛️":"🇬🇧";
function question(i){
if(i<3){const[l,orig,text,...o]=set.m[i];return{lang:l,orig,text,help:"What does it really mean?",a:o[0],o,h:"One wrong answer removed."}}
if(i===3){const[text,a,h]=set.latin;return{cat:"ENGLISH IDIOM IN LATIN",text,help:"Which English idiom is this?",a,h}}
const[text,a,,h]=set.swap;return{cat:"ONE WORD IS WRONG",text,help:"Type the correct word.",a,h}}
const shown=a=>a.split("|")[0];
function hud(){const st=get("idmI-streak",{n:0,last:""});$("#streak").textContent="STREAK "+([today,yest].includes(st.last)?st.n:0);
$("#lamps").replaceChildren(...[0,1,2,3,4].map(i=>{const b=document.createElement("b");b.textContent="●";if(S.res[i])b.style.color=COL[S.res[i].c];return b}))}
const day_=dates.indexOf(date);
const strip=t=>t.replace(/ \((Spanish|German|Italian)\)/,"");
const OOPS=["Lost in translation!","Linguistically challenged.","A grammatical catastrophe.","Not quite fluent, are we?","A complete mispronunciation.","Syntax error!","Vowel failure.","Word salad detected.","That doesn’t scan.","Dictionary disagrees.","A lexical disaster.","You’ve butchered the language."];
const RANKS=["Professional Shrugger","Phrasebook Hostage","Menu Pointer","Loud-and-Slow English Speaker","Gesture Interpretive Dancer","Confident Holiday Bluffer","Syllable Wrangler","Idiom Whisperer","Prolific Polyglot","Walking Rosetta Stone","Supreme Overlord of Babel"];
function rows(d){const x=SETS[dates[d]],[w,,full,m]=x.swap;return[...x.m.map(r=>[r[1],r[2],r[3]]),[x.latin[0],x.latin[1],x.latin[1]],[w,full,m]].map(r=>r.map(shown))}
function card(d,i,head){const[o,t,a]=rows(d)[i],c=el("div","","card");[head,"ORIGINAL: "+o,"TRANSLATION: "+t,(i===4?"MEANING: ":"ANSWER: ")+a].forEach(s=>{const p=document.createElement("p");p.textContent=s;c.append(p)})}
function title(i){const h=el("p","","big title");
if(i===3){const s=document.createElement("s");s.textContent="Greek";h.append("It’s all ",s," Latin to me")}else h.textContent=["What on earth does that mean?","Say what now?","Come again?","","One word wrong"][i]}
function intro(){const i=S.res.length;scr.innerHTML="";bar.style.width=0;
el("p","ROUND "+(i+1));title(i);el("div",icon(i),"icon");
el("p",i<3?`Which answer is the meaning of this ${set.m[i][0]} idiom translated into English?`:i===3?"A famous English idiom has turned into Latin. Can you turn it back?":"The machine has swapped one word in an English idiom. Type the word that should be there.","rule");
go.disabled=false;go.textContent="PLAY ROUND";next=ask}
function dist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function ask(){
const i=S.res.length,q=question(i);scr.innerHTML="";go.disabled=true;bar.style.width="100%";
if(!S.start){S.start=Date.now();put(KEY,S)}
title(i);scr.lastChild.classList.add("mini");el("div",icon(i),"icon"+(i<3?" march":""));el("div",i<3?"ORIGINATES FROM "+q.lang.toUpperCase():q.cat,"cat");if(i<3){el("p",q.orig,"big");el("p","“"+q.text+"”","lit")}else el("p",strip(q.text),"big");el("div",q.help,"help");
const msg=document.createElement("p");
const miss=()=>{tone(110,0,.3,"sawtooth");const c=$("#crt");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake")};
function finish(ok){
clearInterval(timer);const sec=Math.min(25,Math.round((Date.now()-S.start)/1000));
const coins=ok?100+Math.round(1000*((25-sec)/25)**2):0,c=!ok?"red":sec<=5?"gold":sec<=15?"green":"amber";
S.res.push({c,coins,hint:S.hint});S.start=0;S.hint=false;put(KEY,S);hud();scr.innerHTML="";bar.style.width=0;
el("p",ok?"CORRECT!":OOPS[Math.random()*OOPS.length|0],"win").style.color=COL[c];
if(ok){[523,659,784,1047,1319].forEach((f,n)=>tone(f,n*.07,.15));for(let n=0;n<20;n++){const b=el("span","★","bit");b.style.color=COL[c];b.style.setProperty("--x",Math.cos(n)*180+"px");b.style.setProperty("--y",Math.sin(n)*180+"px")}}else miss();
if(ok)el("p",shown(q.a),"ans");else{const r=rows(day_)[i];[r[0],"=",i===4?r[1]:shown(q.a)].forEach((t,k)=>el("p",t,["big","eq","ans"][k]))}el("p","+"+coins+" points");
if(S.res.length<5){go.disabled=false;go.textContent="NEXT ROUND";next=intro}else payoutSoon()}
let buttons=[];
if(q.o)buttons=[...q.o].sort(()=>Math.random()-.5).map(o=>{const b=el("button",o,"opt");b.onclick=()=>finish(o===q.a);return b});
else{const n=el("input");n.placeholder="TYPE ANSWER";n.setAttribute("aria-label","Your answer");
const check=()=>{if(!clean(n.value))return;q.a.split("|").some(a=>clean(a)===clean(n.value))?finish(true):(miss(),suggest(n.value))};
const suggest=v=>{msg.textContent="NOPE. TRY AGAIN!";const m=q.a.split("|").find(a=>dist(clean(v),clean(a))<=Math.min(3,Math.ceil(clean(a).length/6)));if(m){msg.textContent="";const b=document.createElement("button");b.textContent="Did you mean “"+m+"”?";b.onclick=()=>finish(true);msg.append(b)}};
n.onkeydown=e=>{if(e.key==="Enter")check()};el("button","LOCK IT IN ▶").onclick=check;n.focus()}
const h=el("button","HINT (-200 points)");
const show=()=>{h.disabled=true;msg.textContent=q.h;const w=buttons.find(b=>b.textContent===q.o?.[1]);if(w){w.disabled=true;w.style.textDecoration="line-through"}};
h.onclick=()=>{S.hint=true;put(KEY,S);show()};scr.append(msg);if(S.hint)show();
const tick=()=>{const s=(Date.now()-S.start)/1000;bar.style.width=Math.max(0,100-s*4)+"%";bar.style.background=COL[s<=5?"gold":s<=15?"green":"amber"];if(s>=25)finish(false)};
timer=setInterval(tick,100);tick()}
function payoutSoon(){go.disabled=false;go.textContent="REVEAL MY RANK";next=results;const p=el("p");let n=5;
const step=()=>{p.textContent="CALCULATING IN "+n;if(n--<=0)results();else auto=setTimeout(step,1000)};step()}
function results(){clearTimeout(auto);
const won=S.res.reduce((t,r)=>t+r.coins,0),fee=S.res.filter(r=>r.hint).length*200,total=Math.max(0,won-fee),rank=RANKS[Math.min(10,total/500|0)];
const first=!S.done;go.disabled=true;go.textContent="GAME OVER";
if(first){const st=get("idmI-streak",{n:0,last:""});if(st.last!==today){st.n=st.last===yest?st.n+1:1;st.last=today;put("idmI-streak",st)}S.done=true;put(KEY,S)}
hud();bar.style.width=0;
const show=()=>{scr.innerHTML="";el("p",`${total} / 5500 POINTS (${Math.round(total/55)}%)`,"big");el("p","YOUR RANK");el("p",rank,"win rank");
if(DEV)el("p",`DEMO ONLY: ahead of ${Math.round(total/5500*99)}% of players (made-up figure)`,"cat");
if(fee)el("p",`Scored ${won}, hints cost ${fee}`);
const text=`🕹️ The Idi-o-matic ${date}\nMy rank: ${rank}\n${S.res.map(r=>({gold:"🟡",green:"🟢",amber:"🟠",red:"🔴"})[r.c]).join("")}\n${total}/5500 points (${Math.round(total/55)}%)\nPlay here:`;
const b=el("button","SHARE RESULTS");b.onclick=async()=>{const full=text+" "+location.href.split("?")[0];
try{if(navigator.share)await navigator.share({text:full});else{await navigator.clipboard.writeText(full);b.textContent="COPIED! NOW PASTE IT"}}catch(e){if(e.name!=="AbortError")b.textContent=full}};
S.res.forEach((r,i)=>card(day_,i,`ROUND ${i+1}: +${r.coins}`))};
if(!first)return show();
scr.innerHTML="";el("p","ANALYSING YOUR FLUENCY...");const p=el("p","","big");let n=0,gap=70;
const spin=()=>{p.textContent=RANKS[n%11];tone(200+n*30,0,.05);if(n++<22){gap*=1.1;setTimeout(spin,gap)}else setTimeout(()=>{[523,659,784,1047].forEach((f,k)=>tone(f,k*.12,.3));show()},900)};spin()}
function archive(){if(!S.done&&(S.start||S.res.length))return;stop();scr.innerHTML="";el("p","ARCHIVE","big");
const past=dates.filter(d=>d<date);if(!past.length)el("p","Past puzzles appear here from tomorrow.");
past.forEach((d,k)=>[0,1,2,3,4].forEach(i=>card(k,i,d+" · ROUND "+(i+1))));
el("button","BACK").onclick=()=>S.done?results():boot()}
let waits=[],next;
const stop=()=>{waits.forEach(clearTimeout);waits=[]},later=(f,ms)=>waits.push(setTimeout(f,ms));
function boot(){stop();scr.innerHTML="";el("p","⏻","icon");el("p","PRESS POWER ON","big");go.disabled=false;go.textContent="POWER ON";next=glitch}
const BABEL={sense:["sentido","Sinn","意味"],language:["langue","idioma","язык"],broken:["cassé","kaputt","rotto"],translations:["traducciones","翻訳","Übersetzungen"],points:["puntos","Punkte","punti"],polyglot:["políglota","poliglotta","πολύγλωσσος"],translation:["traduction","번역","traducción"]};
function babble(p,t){const parts=t.split(/\b/);let n=0;const tick=()=>{p.textContent=parts.map((w,k)=>BABEL[w]&&(n+k)%4?BABEL[w][(n+k)%4-1]:w).join("");n++;later(tick,2200)};tick()}
function about(){stop();scr.innerHTML="";go.disabled=false;go.textContent="PROCEED";next=intro;
["The Idi-o-matic 5000 was built to make sense of every language.","Then someone spilt their Kool-Aid on it, and now it’s broken.","You have 25 seconds to make sense of the incorrect translations.","The faster you answer, the more points you win.","So are you a polyglot, or just lost in translation?"].forEach((t,i)=>later(()=>{babble(el("p","","line rule"),t);tone(600,0,.04)},i*1200))}
function glitch(){stop();scr.innerHTML="";go.disabled=false;go.textContent="SKIP";next=about;[110,165,220,330,440,660,880].forEach((f,k)=>tone(f,k*.13,.2,"sawtooth"));[1200,900,1500].forEach((f,k)=>tone(f,1.1+k*.15,.08));
const lines=["TRANSLATION SYSTEM COMPROMISED","PLEASE PROCEED WITH CAUTION","INITIALISING..."];
const alien=["ERREUR","SISTEMA","ACHTUNG","翻訳","ПРИВЕТ","AVANTI","CUIDADO","SPRACHE","ΓΛΩΣΣΑ","번역","LINGUA","VOORZICHTIG"];
lines.forEach((line,l)=>later(()=>{const p=el("p","","big");const words=line.split(" ");let n=0;
const flick=()=>{p.textContent=words.map((w,k)=>n>6+k*3?w:alien[Math.random()*alien.length|0]).join(" ");tone(150+Math.random()*500,0,.03);if(n++<7+words.length*3)later(flick,260)};flick()},l*1500));
later(()=>{about()},8000)}
go.onclick=()=>{stop();audio();tone(440,0,.08);next()};
const theme=d=>{document.body.classList.toggle("day",d);$("#mode").textContent=d?"NIGHT MODE":"DAY MODE";put("idmI-day",d?1:0)};
theme(!!get("idmI-day",0));$("#mode").onclick=()=>theme(!document.body.classList.contains("day"));
$("#old").onclick=archive;
$("#snd").onclick=e=>{muted=!muted;e.target.textContent=muted?"SOUND OFF":"SOUND ON"};
$("#replay").hidden=!DEV;
$("#replay").onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.reload()};
hud();if(S.done)results();else if(S.start)ask();else if(S.res.length)intro();else boot();

// now and then, one word slips into another language (never in questions or answers)
const SLIP={the:"le",what:"qué",which:"welche",idiom:"modismo",meaning:"Bedeutung",answer:"réponse",round:"ronda",english:"anglais",word:"parola",language:"Sprache",your:"tu",type:"escribe",points:"punti",rank:"rang",machine:"máquina",famous:"célèbre",correct:"corretto"};
setInterval(()=>{const hits=[];for(const root of [scr,$("h1")]){const w=document.createTreeWalker(root,4);let t;while(t=w.nextNode())if(!t.parentElement.closest(".line,.opt,.lit,.ans,.card,.cat,.big:not(.title),s"))for(const m of t.nodeValue.matchAll(/[A-Za-z]+/g))if(SLIP[m[0].toLowerCase()])hits.push([t,m])}
if(!hits.length)return;const[t,m]=hits[Math.random()*hits.length|0],old=t.nodeValue,sw=SLIP[m[0].toLowerCase()];
const now=old.slice(0,m.index)+(m[0]===m[0].toUpperCase()?sw.toUpperCase():sw)+old.slice(m.index+m[0].length);
t.nodeValue=now;setTimeout(()=>{if(t.nodeValue===now)t.nodeValue=old},1800)},25000);
