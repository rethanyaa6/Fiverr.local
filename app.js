(function(){
"use strict";
const $=id=>document.getElementById(id);
const P=window.FL_PROVIDERS, ALL=window.FL_AREAS;
const CITY={
 blr:{name:'Bengaluru',also:['bangalore','blr'],start:'Indiranagar'},
 mum:{name:'Mumbai',also:['bombay'],start:'Bandra'},
 del:{name:'Delhi',also:['new delhi','delhi ncr'],start:'Hauz Khas'},
 hyd:{name:'Hyderabad',also:[],start:'Banjara Hills'},
 che:{name:'Chennai',also:['madras'],start:'T. Nagar'},
 pun:{name:'Pune',also:['poona'],start:'Koregaon Park'},
 kol:{name:'Kolkata',also:['calcutta'],start:'Park Street'},
 ahm:{name:'Ahmedabad',also:['amdavad'],start:'Navrangpura'},
 jai:{name:'Jaipur',also:[],start:'C-Scheme'}};
let AREAS=ALL.blr;

/* ---------- pictures: stock portraits for solo freelancers, invented logos for firms ---------- */
const AV={};
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
const SKIN=['#f1c7a3','#dca57c','#c68a62','#a86f4c','#8a5638'], HAIR=['#17120f','#2b1c14','#4a2e1f','#5b5b60'], TOP=['#2f6f8f','#b4533c','#6d5a9c','#3d7a57','#c08a2d','#44546a'], BG=['#fde7c7','#d7e8fb','#f8d8dd','#e4dcf7','#d9efe0','#fbe3d3'];
function head(x,y,s,h){const pick=(a,n)=>a[(h>>>n)%a.length], hair=pick(HAIR,3), style=(h>>>7)%4;
  const back=style===1?`<path d="M-17 2C-20 -26 20 -26 17 2L19 17H-19Z" fill="${hair}"/>`:style===2?`<circle cx="0" cy="-19" r="8" fill="${hair}"/>`:'';
  const top=style===3?`<path d="M-14 -5C-18 -22 -4 -23 0 -20C10 -25 18 -15 14 -4C8 -13 -6 -9 -14 -5Z" fill="${hair}"/>`:`<path d="M-14 -3C-16 -23 16 -23 14 -3C9 -12 -8 -13 -14 -3Z" fill="${hair}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${back}<path d="M-24 40C-22 14 22 14 24 40Z" fill="${pick(TOP,11)}"/><rect x="-5" y="8" width="10" height="11" fill="${pick(SKIN,0)}"/><ellipse cx="0" cy="-2" rx="13" ry="15" fill="${pick(SKIN,0)}"/>${top}<circle cx="-5" cy="-1" r="1.6" fill="#222"/><circle cx="5" cy="-1" r="1.6" fill="#222"/><path d="M-4 6Q0 9 4 6" stroke="#222" stroke-width="1.3" fill="none"/></g>`;}
// Portraits are shared out in turn, so the same face repeats as rarely as possible within one search.
let shots=null;
function portrait(p){
  const all=window.FL_PHOTOS||[]; if(!all.length)return null;
  if(!shots){shots={};const turn={},sets={a:all.filter(x=>x.set==='a'),b:all.filter(x=>x.set==='b')};
    P.filter(x=>x.kind==='solo').forEach(x=>{const k=FL_SET_A.has(x.name.split(' ')[0])?'a':'b', g=x.city+x.prof+k;
      if(!(g in turn))turn[g]=hash(g)%sets[k].length; shots[x.id]=sets[k][turn[g]++%sets[k].length];});}
  return shots[p.id];}
function avatar(p){
  if(AV[p.id])return AV[p.id];
  const h=hash(p.id+p.name), shot=p.kind==='solo'&&portrait(p);
  if(shot)return AV[p.id]=shot.file;
  const art=p.kind!=='solo'?FL_LOGO(p,h):`<rect width="64" height="64" fill="${BG[h%BG.length]}"/>${head(32,32,1.15,h)}`;
  return AV[p.id]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${art}</svg>`);
}
const face=p=>`<img class="av" src="${avatar(p)}" alt="">`;
const PROF={photo:'Event photographer',video:'Videographer, same-day edit',dj:'DJ or live musician',coord:'Day-of coordinator',design:'Site-visit designer',consult:'Design consultant',arch:'Architect',print:'Print supervision'};
const KIND={solo:'Solo freelancer',agency:'Agency',network:'Network'};
const DAY=864e5;
const today=new Date(); today.setHours(0,0,0,0);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=n=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+n);
const fmt=(d,o)=>d.toLocaleDateString('en-IN',o||{weekday:'short',day:'numeric',month:'short'});
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const short=n=>'₹'+(n>=1000?(Math.round(n/100)/10)+'k':n);

const base={city:'blr',prof:'photo',types:['solo','agency','network'],offset:2,dur:'full',max:80000,km:15,free:false,instant:false,rating:0,lang:'',sort:'best',venue:ALL.blr.Indiranagar.slice(),area:'Indiranagar'};
let S=Object.assign({},base,{types:base.types.slice(),venue:base.venue.slice()});
let limit=60, sel=null, hover=null, held=null, timer=null, shown=[];

/* ---------- calculations ---------- */
function km(a,b){const r=Math.PI/180,x=(b[0]-a[0])*r,y=(b[1]-a[1])*r;
  const h=Math.sin(x/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(y/2)**2;return 12742*Math.asin(Math.sqrt(h));}
const mins=d=>Math.max(5,Math.round(d*1.35/18*60/5)*5);
const rate=p=>S.dur==='half'?p.halfRate:p.dayRate;
const dist=p=>km(S.venue,[p.lat,p.lng]);
const travel=p=>Math.round(Math.max(0,dist(p)-p.travelFree)*p.perKm*2/10)*10;
const total=p=>rate(p)+travel(p);
const isFree=(p,o=S.offset)=>!p.busy.includes(o);
const nextFree=p=>{let o=S.offset+1;while(!isFree(p,o))o++;return addDays(o);};
function cuts(){const a=P.filter(p=>p.city===S.city&&(S.prof==='all'||p.prof===S.prof)).map(rate).sort((x,y)=>x-y);
  return [1,2].map(i=>Math.round(a[Math.floor(i*a.length/3)]/1000)*1000);}
const band=(p,c)=>rate(p)<c[0]?0:rate(p)<c[1]?1:2;
function passes(p,skip){
  const d=dist(p);
  if(p.city!==S.city)return false;
  if(S.prof!=='all'&&p.prof!==S.prof)return false;
  if(skip!=='type'&&!S.types.includes(p.kind))return false;
  if(skip!=='km'&&d>S.km)return false;
  if(d>p.travelKm)return false;
  if(skip!=='max'&&total(p)>S.max)return false;
  if(skip!=='free'&&S.free&&!isFree(p))return false;
  if(S.instant&&!p.instant)return false;
  if(p.rating<S.rating)return false;
  if(S.lang&&!p.langs.includes(S.lang))return false;
  return true;
}
/* ---------- sample analytics and recommendations (all invented) ---------- */
const STATS={};
function stats(p){
  if(STATS[p.id])return STATS[p.id];
  const h=hash('stats'+p.id), roll=n=>((h>>>n)%100)/100;
  const jobs=Math.round(p.reviews*(1.4+roll(3)*.9))+2;
  const repeat=Math.round(12+(p.rating-4)*28+Math.min(p.years,12)+roll(7)*14);
  const onTime=Math.min(99,Math.round(78+(p.rating-4)*12+(p.accept-60)*.12+roll(11)*6));
  const recent=Math.round(jobs*(.3+roll(5)*.2)), w=[0,1,2,3,4,5].map(i=>.6+(hash(p.id+'m'+i)%100)/100), sum=w.reduce((a,b)=>a+b);
  const months=w.map((x,i)=>({date:new Date(today.getFullYear(),today.getMonth()-6+i,1),n:Math.round(recent*x/sum)}));
  return STATS[p.id]={jobs,repeat,onTime,months};
}
const PEERS={};
function peers(p){
  const k=p.city+p.prof; if(PEERS[k])return PEERS[k];
  const a=P.filter(x=>x.city===p.city&&x.prof===p.prof), avg=f=>Math.round(a.reduce((t,x)=>t+f(x),0)/a.length);
  const mid=f=>a.map(f).sort((x,y)=>x-y)[Math.floor(a.length/2)];
  return PEERS[k]={n:a.length,all:a,jobs:mid(x=>stats(x).jobs),repeat:avg(x=>stats(x).repeat),onTime:avg(x=>stats(x).onTime),reply:mid(x=>x.responds)};
}
const cheaperThan=p=>{const a=peers(p).all;return a.filter(x=>rate(x)>rate(p)).length/a.length;};
function score(p){ // people free on the date come first, then a weighted mix
  const rating=((p.rating*p.reviews+4.6*20)/(p.reviews+20)-4.1)/.9; // few ratings count for less
  const reliable=((p.accept-60)/40+(stats(p).onTime-78)/21)/2;
  const quick=1-Math.log(p.responds/15)/Math.log(48), near=1-Math.min(1,dist(p)/S.km);
  return (isFree(p)?1:0)+.4*rating+.2*reliable+.2*near+.1*quick+.1*cheaperThan(p);
}
const SORT={near:(a,b)=>dist(a)-dist(b),price:(a,b)=>total(a)-total(b),rating:(a,b)=>b.rating-a.rating||b.reviews-a.reviews,reply:(a,b)=>a.responds-b.responds||b.accept-a.accept};
const reply=m=>m<60?`${m} min`:`${m/60} hr`;
const initials=n=>n.split(' ').filter(w=>/^[A-Z]/.test(w)).slice(0,2).map(w=>w[0]).join('');

/* ---------- map ---------- */
const map=L.map('map',{preferCanvas:true,minZoom:10,maxZoom:18,zoomControl:false,attributionControl:true}).setView(S.venue,12);
L.control.zoom({position:'bottomright'}).addTo(map);
map.attributionControl.setPrefix('');
const OSM='© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
const canDraw=()=>{const c=document.createElement('canvas');return !!(L.maplibreGL&&window.maplibregl&&(c.getContext('webgl2')||c.getContext('webgl')));};
if(canDraw()){
  L.maplibreGL({style:window.FL_STYLE,attributionControl:false}).addTo(map);
  map.attributionControl.addAttribution('<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> '+OSM);
} // no WebGL: the map stays plain light grey, and the pins still work
let drawn=null;
function drawCity(){
  AREAS=ALL[S.city];
  if(drawn===S.city)return; drawn=S.city;
  $('iArea').innerHTML=Object.keys(AREAS).sort().map(a=>`<option>${a}</option>`).join('');
  const langs=[...new Set(P.filter(p=>p.city===S.city).flatMap(p=>p.langs))].filter(l=>l!=='English').sort();
  $('fLang').innerHTML='<option value="">Any</option>'+langs.map(l=>`<option>${l}</option>`).join('');
}

const ring=L.circle(S.venue,{radius:S.km*1000,color:'#b9bdc4',weight:1.2,dashArray:'4 7',fill:false,interactive:false}).addTo(map);
const reach=L.circle(S.venue,{radius:1,color:'#8d9097',weight:1.2,fill:false,interactive:false});
const you=L.marker(S.venue,{draggable:true,zIndexOffset:2000,title:'Your venue. Drag to move.',icon:L.divIcon({className:'pinbox',iconSize:[20,20],html:'<div class="you"></div>'})}).addTo(map);
you.on('dragend',()=>{const ll=you.getLatLng();S.venue=[ll.lat,ll.lng];S.area='Dropped pin';render();});

const layer=L.layerGroup().addTo(map), marks={};
const GAP=4; // clear space around each pin
function drawPins(){
  layer.clearLayers();for(const k in marks)delete marks[k];
  const c=cuts(), boxes=[];
  const v=map.latLngToContainerPoint(S.venue);boxes.push([v.x-14,v.y-14,v.x+14,v.y+14]);
  const rank=p=>(p.id===sel?0:p.id===hover?3:isFree(p)?1:2); // hovered last, so it never pushes others away
  drawCafes();
  shown.filter(p=>mode!=='meet'||p.id===sel).sort((a,b)=>rank(a)-rank(b)).forEach(p=>{
    const pt=map.latLngToContainerPoint([p.lat,p.lng]), text=short(rate(p)), w=text.length*7.6+54;
    const full=[pt.x-w/2-GAP,pt.y-19-GAP,pt.x+w/2+GAP,pt.y+19+GAP];
    const hits=a=>boxes.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]);
    const forced=p.id===sel||p.id===hover;
    if(!forced&&hits(full))return; // no room yet: this pin appears once you zoom in
    if(p.id!==hover||p.id===sel)boxes.push(full);
    const cls=['pin','b'+band(p,c),isFree(p)?'':'booked',forced?'sel':'',pt.y<56?'low':''].join(' ');
    const m=L.marker([p.lat,p.lng],{zIndexOffset:forced?2500:500,riseOnHover:true,riseOffset:3000,
      icon:L.divIcon({className:'pinbox',iconSize:[0,0],html:`<div class="${cls}"><img src="${avatar(p)}" alt=""><span>${text}</span><em class="name">${p.name}${isFree(p)?'':' · booked'}</em></div>`})}).addTo(layer);
    m.on('click',()=>open(p.id));marks[p.id]=m;
  });
  const rows=[['b0','Lower',`under ${short(c[0])}`],['b1','Middle',`${short(c[0])} to under ${short(c[1])}`],['b2','Higher',`${short(c[1])} or more`],['off','Booked','not free that day']];
  $('legendBody').innerHTML=rows.map(r=>`<div><span class="sw ${r[0]}"></span><b>${r[1]}</b><span>${r[2]}</span></div>`).join('');
  $('legendTitle').textContent=S.dur==='half'?'Price for a half day':'Price for a full day';
}

/* ---------- list ---------- */
function drawList(){
  drawTray();
  const c=cuts();
  const view=map.getBounds(), seen=shown.filter(p=>view.contains([p.lat,p.lng]));
  $('count').textContent=`${seen.length} on the map`;
  let note='';
  if(seen.length<shown.length)note+=`<p class="fine pad">${seen.length?'':'No one in this part of the map. '}${shown.length}${S.rec?' recommended':''} within ${S.km} km in total. <button class="all" data-act="fit">Show all</button></p>`;
  if(shown.length<4){
    const now=P.filter(p=>passes(p)).length, wider=P.filter(p=>passes(p,'km')).length-now, rich=P.filter(p=>passes(p,'max')).length-now, booked=P.filter(p=>passes(p,'free')).length-now;
    const b=[];
    if(wider>0&&S.km<40)b.push(`<button class="chip" data-act="widen">${wider} more farther than ${S.km} km</button>`);
    if(rich>0)b.push(`<button class="chip" data-act="budget">${rich} more above your budget</button>`);
    if(booked>0)b.push(`<button class="chip" data-act="booked">${booked} more booked that day</button>`);
    note+=`<div class="note">${shown.length?'Not many matches here.':'No one matches all of these filters.'}${b.length?'<br>'+b.join(''):' Try clearing a filter.'}</div>`;
  }
  $('why').hidden=S.sort!=='best';
  $('notice').innerHTML=note;
  $('list').innerHTML=seen.slice(0,limit).map(p=>`<li data-of="${p.id}"><button class="row-p${p.id===hover?' hi':''}${p.id===sel?' on':''}"${p.id===sel?' aria-current="true"':''} data-id="${p.id}">
    ${face(p)}
    <span>${S.sort==='best'&&shown.indexOf(p)<3&&isFree(p)?'<em class="top3">Recommended</em>':''}<strong>${p.name}</strong><small>${S.prof==='all'?PROF[p.prof]+' · ':''}${KIND[p.kind]}${p.team>1?', '+p.team+' people':''}</small>
    <small>★ ${p.rating} (${p.reviews}) · ${p.area} · about ${mins(dist(p))} min</small>
    <span class="tag ${isFree(p)?'free':'busy'}">${isFree(p)?'Free '+fmt(addDays(S.offset)):'Next free '+fmt(nextFree(p))}</span>${p.instant?' <span class="tag free">Instant book</span>':''}${(CHATS[p.id]||[]).some(m=>m.me)?' <span class="tag chatted">Chat started</span>':''}${MEETS[p.id]?` <span class="tag chatted">Meeting ${fmt(addDays(MEETS[p.id].day))}</span>`:PREF[pref(p)].tag?` <span class="tag meets">${PREF[pref(p)].tag}</span>`:''}</span>
    <span class="price"><strong><i class="key b${band(p,c)}"></i>${money(rate(p))}</strong><small>${S.dur==='half'?'half day':'per day'}</small><small>${travel(p)?'+ '+money(travel(p))+' travel':'travel included'}</small></span></button><button class="cmp${inCmp(p)?' on':''}" data-cmp="${p.id}" aria-pressed="${inCmp(p)}" aria-label="Compare ${p.name}" ${cmpFull(p)?'disabled title="You can compare up to three"':''}>${inCmp(p)?'✓ Comparing':'+ Compare'}</button></li>`).join('')+
    (seen.length>limit?`<li class="more"><button class="secondary" data-act="more">Show more (${seen.length-limit} left)</button></li>`:'');
}

/* ---------- sample chat: replies are written here from the listing's own data, nothing is sent ---------- */
const CHATS={}, DRAFTS={}, typing=new Set();
let mode=''; // what the details panel shows: '' profile, 'chat' or 'meet'
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const callName=p=>p.kind==='solo'?p.name.split(' ')[0]:p.name;
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function questions(p){return [`Are you free on ${fmt(addDays(S.offset))}?`,'What is the total price?',...(MEETS[p.id]?[]:['Can we meet first?']),'Can you travel to my venue?','How much experience do you have?','Which languages do you speak?'];}
function answer(p,text){
  const t=text.toLowerCase(), solo=p.kind==='solo', I=solo?'I':'We', my=solo?'my':'our', am=solo?"I'm":"We're", day=fmt(addDays(S.offset)), len=S.dur==='half'?'half day':'full day';
  const free=isFree(p), trip=travel(p), out=[];
  if(/discount|cheaper|negotia|lower|too (much|expensive|high)|best price/.test(t))
    out.push(S.dur==='half'?`${money(p.halfRate)} for a half day is ${my} lowest rate.`:`If you need less time, a half day is ${money(p.halfRate)} instead of ${money(p.dayRate)} for a full day.`);
  else if(/price|cost|\brates?\b|charge|how much (is|are|do|would|will|for)|quote|total|budget|\bfees?\b/.test(t))
    out.push(trip?`A ${len} on ${day} is ${money(rate(p))}, plus ${money(trip)} for travel. That makes ${money(total(p))} in total.`:`A ${len} on ${day} is ${money(total(p))} in total, with travel included.`);
  if(/\bbook\b|\bhold\b|confirm|reserve|hire/.test(t))
    out.push(free?`To book ${day}, go back to ${my} profile and choose the hold button. ${p.instant?'You can confirm it straight away.':`${I} would then reply to your request.`}`:`${am} already booked on ${day}. The next free day is ${fmt(nextFree(p))}.`);
  else if(/\bfree\b|availab|\bdates?\b|\bbusy\b/.test(t))
    out.push(free?`Yes, ${am==="I'm"?am:"we're"} free on ${day}.`:`Sorry, ${am==="I'm"?am:"we're"} booked on ${day}. The next free day is ${fmt(nextFree(p))}.`);
  const wantsMeet=/\bmeet|caf[eé]|coffee/.test(t);
  if(wantsMeet)out.push(MEETS[p.id]?`Our café meeting is on ${fmt(addDays(MEETS[p.id].day))} at ${MEETS[p.id].time.name}, at ${MEETS[p.id].cafe.name}. You can change it from ${my} profile.`:`${PREF[pref(p)].say(I,my)} ${free?'Choose Meet first to pick a café halfway between us.':`${am} booked on ${day}, so pick another booking date first.`}`);
  if(!wantsMeet&&/travel|venue|\bcome\b|\bfar\b|where|locat|based|distance|address/.test(t))
    out.push(`${dist(p)>p.travelKm?`Sorry, your venue is too far for ${solo?'me':'us'}.`:`Yes, your venue is about ${mins(dist(p))} minutes away.`} ${am} based around ${p.area} and ${solo?'I':'we'} travel up to ${p.travelKm} km.`);
  if(/experience|years|portfolio|past work|previous|review|rating|how good/.test(t))
    out.push(`${I} have ${p.years} ${p.years===1?'year':'years'} of experience and ${stats(p).jobs} jobs done, with a rating of ${p.rating} from ${p.reviews} people.`);
  if(/language|speak|hindi|english|kannada|tamil|telugu|marathi|bengali|gujarati|malayalam|punjabi|urdu/.test(t))
    out.push(`${I} speak ${list(p.langs)}.`);
  if(/\bteam\b|how many (people|of you)|members/.test(t))
    out.push(p.team>1?`There are ${p.team} of us.`:'I work alone.');
  if(out.length)return out.slice(0,3).join(' ');
  if(/thank|great|perfect|^ok(ay)?\b/.test(t))return `You're welcome. Ask ${solo?'me':'us'} anything else about the day.`;
  if(/^(hi|hello|hey|namaste)\b/.test(t))return `Hello! Would you like to know about ${my} dates, price or travel?`;
  return 'This is a sample chat, so it only has answers about dates, price, travel, experience, languages, meeting first and booking.';
}
function startChat(p){
  if(!CHATS[p.id])CHATS[p.id]=[{text:p.kind==='solo'?`Hi, I'm ${callName(p)}. What are you planning?`:`Hi, this is the team at ${p.name}. What are you planning?`}];}
function openChat(){
  startChat(P.find(x=>x.id===sel));mode='chat';drawDetail();drawPins();if(!phone())$('chatText').focus({preventScroll:true});else $('detail').focus({preventScroll:true});}
function closeMode(){const was=mode;mode='';drawDetail();drawList();drawPins();$('detail').scrollTop=0;const b=$('detail').querySelector(`[data-act=${was}]`);if(b)b.focus({preventScroll:true});}
function say(text){
  const p=P.find(x=>x.id===sel);text=text.trim();
  if(!p||!text||typing.has(p.id))return false;
  const back=answer(p,text);
  CHATS[p.id].push({me:true,text});answerLater(p,back);
  return true;}
function answerLater(p,back){
  typing.add(p.id);drawLog(p);
  setTimeout(()=>{typing.delete(p.id);CHATS[p.id].push({text:back});if(mode==='chat'&&sel===p.id)drawLog(p);},900);}
function drawLog(p){
  const log=$('chatLog'), msgs=CHATS[p.id], asked=msgs.filter(m=>m.me).map(m=>m.text);
  log.innerHTML=msgs.map(m=>`<p class="msg${m.me?' me':''}"><span class="sr">${m.me?'You':esc(callName(p))}: </span>${esc(m.text)}</p>`).join('')+(typing.has(p.id)?`<p class="msg dots" aria-label="${callName(p)} is typing"><i></i><i></i><i></i></p>`:'');
  $('chatAsk').innerHTML=questions(p).filter(q=>!asked.includes(q)).slice(0,3).map(q=>`<button class="chip" type="button" data-ask="${q}">${q}</button>`).join('')+(isFree(p)&&!MEETS[p.id]?'<button class="chip green" type="button" data-act="meet">Meet first</button>':'');
  $('chatSend').disabled=typing.has(p.id);
  log.scrollTop=log.scrollHeight;}
function drawChat(p){
  const typingHere=document.activeElement===$('chatText');
  $('detail').innerHTML=`<div class="chathead"><button class="close" data-act="unmode" aria-label="Back to profile">‹</button>${face(p)}<div><h2>${p.name}</h2><span class="fine">${fmt(addDays(S.offset))} · ${S.dur} day · ${money(total(p))}</span></div><button class="close" data-act="back" aria-label="Close details">×</button></div>
   <p class="fine chatnote">Sample chat with automatic replies. Nothing is sent to anyone.${p.kind==='solo'&&portrait(p)?' Stock photo.':''}</p>
   <div id="chatLog" role="log" tabindex="0" aria-label="Chat with ${p.name}"></div>
   <div id="chatAsk"></div>
   <form id="chatForm"><input id="chatText" type="text" maxlength="300" autocomplete="off" placeholder="Write a message" aria-label="Write a message"><button id="chatSend" type="submit">Send</button></form>`;
  const box=$('chatText');box.value=DRAFTS[p.id]||'';box.oninput=()=>{DRAFTS[p.id]=box.value;};
  $('chatForm').onsubmit=e=>{e.preventDefault();if(say(box.value)){box.value='';DRAFTS[p.id]='';}};
  drawLog(p);if(typingHere)box.focus({preventScroll:true});}

/* ---------- compare: two or three people side by side ---------- */
const MOST=3;
let picked=[];
const inCmp=p=>picked.includes(p.id);
const cmpFull=p=>picked.length>=MOST&&!inCmp(p);
function toggleCmp(id){
  picked=picked.includes(id)?picked.filter(x=>x!==id):picked.length<MOST?picked.concat(id):picked;
  const from=document.activeElement&&document.activeElement.closest('#detail,#list,#tray');
  drawList();if(sel&&!mode){const top=$('detail').scrollTop;drawDetail();$('detail').scrollTop=top;}
  const b=(from&&from.querySelector(`[data-cmp="${id}"]`))||$('tray').querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true});}
function drawTray(){
  const n=picked.length;$('tray').hidden=!n;if(!n)return;
  $('tray').innerHTML=`<span class="faces">${picked.map(id=>{const p=P.find(x=>x.id===id);return `<button data-cmp="${id}" aria-label="Remove ${p.name} from compare" title="Remove ${p.name}">${face(p)}<i aria-hidden="true">×</i></button>`;}).join('')}</span>
   <button class="go" data-act="compare" ${n<2?'disabled':''}>${n<2?'Add one more to compare':`Compare ${n}`}</button><button class="link" data-act="uncompare">Clear</button>`;}
function drawCmp(){
  const a=picked.map(id=>P.find(p=>p.id===id)), mixed=new Set(a.map(p=>p.prof)).size>1;
  // [label, what to show, number to rank by (or none), true when higher is better]
  const rows=[
   [`Free on ${fmt(addDays(S.offset))}`,p=>isFree(p)?'Yes':`Booked. Next free ${fmt(nextFree(p))}`],
   ['Total price',p=>money(total(p)),total,false,p=>travel(p)?`includes ${money(travel(p))} travel`:'travel included'],
   ['Rating',p=>`★ ${p.rating}`,p=>p.rating,true,p=>`${p.reviews} sample ratings`],
   ['On time',p=>stats(p).onTime+'%',p=>stats(p).onTime,true],
   ['Travel time',p=>`${mins(dist(p))} min`,p=>mins(dist(p)),false,p=>`from ${p.area}`],
   ['Requests accepted',p=>p.accept+'%',p=>p.accept,true],
   ['Reply time',p=>reply(p.responds),p=>p.responds,false],
   ['Jobs done',p=>stats(p).jobs,p=>stats(p).jobs,true],
   ['Meeting first',p=>PREF[pref(p)].title],
   ['Speaks',p=>p.langs.join(', ')]];
  $('cmpSub').textContent=`${fmt(addDays(S.offset))} · ${S.dur==='half'?'half':'full'} day · venue in ${S.area==='Dropped pin'?CITY[S.city].name:S.area}. Sample data.`;
  $('cmpTable').style.setProperty('--n',a.length);
  $('cmpTable').innerHTML=`<thead><tr><td></td>${a.map(p=>`<th scope="col">${face(p)}<strong>${p.name}</strong><small>${mixed?PROF[p.prof]+' · ':''}${KIND[p.kind]}${p.team>1?', '+p.team+' people':''}</small></th>`).join('')}</tr></thead><tbody>${
   rows.map(([label,show,by,up,extra])=>{
    const v=by&&a.map(by), best=v&&(up?Math.max(...v):Math.min(...v)), tell=v&&v.some(x=>x!==best);
    return `<tr><th scope="row">${label}</th>${a.map((p,i)=>`<td${tell&&v[i]===best?' class="best"':''}><b>${show(p)}</b>${tell&&v[i]===best?'<em>Best</em>':''}${extra?`<small>${extra(p)}</small>`:''}</td>`).join('')}</tr>`;}).join('')}
   <tr class="acts"><td></td>${a.map(p=>`<td><button class="secondary" data-see="${p.id}" aria-label="View ${p.name}">View profile</button></td>`).join('')}</tr></tbody>`;}
function openCmp(){if(picked.length<2)return;drawCmp();$('cmp').hidden=false;$('cmp').scrollTop=0;$('cmpTitle').focus({preventScroll:true});}
function closeCmp(){$('cmp').hidden=true;const b=$('tray').querySelector('.go');if(b)b.focus({preventScroll:true});}

/* ---------- meet first: a café roughly halfway, before the booking (cafés and preferences are invented) ---------- */
const CUP='<svg class="cup" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7h11v5a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" fill="currentColor"/><path d="M14 8.5h1.2a2 2 0 0 1 0 4H14M6.5 2.5v2M10.5 2.5v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const PREF={
 first:{title:'Prefers to meet first',tag:'Prefers to meet first',say:I=>`${I} prefer to meet at a café before a booking.`},
 open:{title:'Happy to meet first',say:I=>`${I==='I'?"I'm":"We're"} happy to meet at a café before a booking.`},
 skip:{title:'Usually books without meeting',say:I=>`${I} usually go straight to booking, but ${I==='I'?'I':'we'} can meet if you'd like to.`}};
const TIMES=[{at:9.5,name:'9:30 am',when:'in the morning'},{at:13,name:'1:00 pm',when:'around lunch'},{at:18.5,name:'6:30 pm',when:'in the evening'}];
const FIRST={design:60,consult:60,arch:60,coord:55,photo:30,video:30,dj:20,print:10}; // % who prefer to meet first
function pref(p){const n=hash('meet'+p.id)%100, f=FIRST[p.prof];return n<f?'first':n<f+(100-f)*.65?'open':'skip';}
const likes=p=>hash('time'+p.id)%3;
const NAME_A=['Copper','Monsoon','Banyan','Paper','Cardamom','Verandah','Marigold','Slow'], NAME_B=['Filter','Cup','Kettle','Lantern','Saucer','Tumbler','Roast','Corner'];
const CAFES={}, MEETS={};
let pick={};
function cafes(){ // three invented cafés in each neighbourhood, each with its own name
  if(CAFES[S.city])return CAFES[S.city];
  const names=Object.keys(ALL[S.city]).sort(), from=hash(S.city)%64;
  return CAFES[S.city]=names.flatMap((area,i)=>[0,1,2].map(k=>{const h=hash('cafe'+S.city+area+k), turn=(k*120+h%90)*Math.PI/180, far=.004+(h>>>9)%6/1000, c=ALL[S.city][area], n=(from+(i*3+k)*11)%64;
    return {id:S.city+i+k,area,name:NAME_A[n%8]+' '+NAME_B[n>>3],lat:c[0]+Math.sin(turn)*far,lng:c[1]+Math.cos(turn)*far};}));
}
function halfway(p){ // a short trip for whoever travels further, close to even for both, and not far off the route; one café per neighbourhood
  const used=new Set(), direct=dist(p);
  return cafes().map(c=>{const you=km(S.venue,[c.lat,c.lng]), them=km([p.lat,p.lng],[c.lat,c.lng]);return {c,you,them,cost:Math.max(you,them)+.5*Math.abs(you-them)+.4*(you+them-direct)};})
    .sort((a,b)=>a.cost-b.cost).filter(x=>!used.has(x.c.area)&&used.add(x.c.area)).slice(0,3);}
function meetDays(p){ // up to five days before the booking; on a day with a job, only the evening works
  const days=[], now=new Date().getHours()+2;
  for(let o=Math.max(0,S.offset-5);o<S.offset;o++){const times=TIMES.filter(t=>(isFree(p,o)||t.at>18)&&(o>0||t.at>now));if(times.length)days.push({o,times});}
  return days;}
function choices(p){ // the current options, with what is picked kept valid
  const spots=halfway(p), days=meetDays(p);
  const spot=spots.find(x=>x.c.id===pick.cafe)||spots[0], day=days.find(d=>d.o===pick.day)||days.find(d=>d.times.includes(TIMES[likes(p)]))||days[0];
  const time=day&&(day.times.find(t=>t.at===pick.time)||day.times.find(t=>t===TIMES[likes(p)])||day.times[0]);
  return {spots,days,spot,day,time};}
function openMeet(){
  const p=P.find(x=>x.id===sel), m=MEETS[p.id];
  pick=m?{cafe:m.cafe.id,day:m.day,time:m.time.at}:{};
  mode='meet';drawDetail();drawPins();$('detail').focus({preventScroll:true});fitMeet(p);}
function fitMeet(p){
  const panel=$('detail').getBoundingClientRect(), box=map.getContainer().getBoundingClientRect(), small=phone();
  map.fitBounds([S.venue,[p.lat,p.lng],...halfway(p).map(x=>[x.c.lat,x.c.lng])],{maxZoom:15,paddingTopLeft:small?[40,30]:[panel.right-box.left+60,70],paddingBottomRight:small?[40,Math.max(0,box.bottom-panel.top)+30]:[60,50]});}
function invite(){
  const p=P.find(x=>x.id===sel), {spot,day,time}=choices(p), solo=p.kind==='solo', moved=MEETS[p.id];
  if(!day)return;
  MEETS[p.id]={cafe:spot.c,day:day.o,time,you:spot.you,them:spot.them};
  startChat(p);
  const where=`${spot.c.name}, ${spot.c.area}`, when=`${fmt(addDays(day.o))} at ${time.name}`;
  CHATS[p.id].push({me:true,text:`${moved?'Can we change our meeting to':'Can we meet before the booking? I suggest'} ${where}, on ${when}.`});
  mode='chat';drawDetail();drawPins();drawList();
  answerLater(p,`Yes, ${where} on ${when} works. ${solo?"I'm":"We're"} about ${mins(spot.them)} minutes away. See you there!`);}
function cancelMeet(){
  const p=P.find(x=>x.id===sel);delete MEETS[p.id];
  CHATS[p.id].push({me:true,text:'I need to cancel our café meeting.'},{text:'No problem, the meeting is cancelled. You can still book the day.'});
  drawDetail();drawPins();drawList();}
function drawMeet(p){
  const {spots,days,spot,day,time}=choices(p), who=callName(p), old=$('meetBody'), top=old?old.scrollTop:0;
  const was=document.activeElement&&document.activeElement.dataset.pick;
  const opt=(k,v,on,html,cls)=>`<button type="button" class="${cls}${on?' on':''}" aria-pressed="${on}" data-pick="${k}:${v}">${html}</button>`;
  const body=!isFree(p)?`<div class="note">${p.name} is booked on ${fmt(addDays(S.offset))}. Go back to the profile and pick a day they are free.</div>`
   :!days.length?`<div class="note">There is no time to meet before ${fmt(addDays(S.offset))}. Pick a later booking date to meet first.</div>`
   :`<h3>Cafés roughly halfway</h3>${spots.map((x,i)=>opt('cafe',x.c.id,x===spot,`${CUP}<span>${i?'':'<em class="top3">Best halfway</em>'}<strong>${x.c.name}</strong><small>${x.c.area}</small><small>From your venue ${mins(x.you)} min · ${who} ${mins(x.them)} min</small></span>`,'cafe')).join('')}
     <h3>Day, before your booking on ${fmt(addDays(S.offset))}</h3><div class="opts">${days.map(d=>opt('day',d.o,d===day,fmt(addDays(d.o)),'chip')).join('')}</div>
     <h3>Time</h3><div class="opts">${day.times.map(t=>opt('time',t.at,t===time,t.name,'chip')).join('')}</div>
     <p class="fine">${who} likes to meet ${TIMES[likes(p)].when}.</p>`;
  $('detail').innerHTML=`<div class="chathead"><button class="close" data-act="unmode" aria-label="Back to profile">‹</button>${face(p)}<div><h2>Meet ${who} first</h2><span class="fine">${PREF[pref(p)].title}</span></div><button class="close" data-act="back" aria-label="Close details">×</button></div>
   <p class="fine chatnote">Invented cafés and estimated travel times. Nothing is sent to anyone.</p>
   <div id="meetBody">${body}</div>
   ${isFree(p)&&days.length?`<div class="meetfoot"><button class="primary" data-act="invite">Invite ${who} (demo)</button></div>`:''}`;
  $('meetBody').scrollTop=top;
  if(was){const b=$('detail').querySelector(`[data-pick="${was}"]`);if(b)b.focus({preventScroll:true});}}
const cafeLayer=L.layerGroup().addTo(map);
function drawCafes(){ // cafés show on the map while choosing one, and the chosen one stays while that profile is open
  cafeLayer.clearLayers();
  const p=P.find(x=>x.id===sel), m=p&&MEETS[p.id]; if(!p||(mode!=='meet'&&!m))return;
  const c=mode==='meet'?choices(p):{spots:[{c:m.cafe}],spot:{c:m.cafe}}; if(mode==='meet'&&(!isFree(p)||!c.day))return;
  const to=[c.spot.c.lat,c.spot.c.lng];
  [S.venue,[p.lat,p.lng]].forEach(a=>L.polyline([a,to],{color:'#222325',weight:1.6,dashArray:'3 6',interactive:false}).addTo(cafeLayer));
  c.spots.forEach(x=>{const on=x.c.id===c.spot.c.id;
    const k=L.marker([x.c.lat,x.c.lng],{zIndexOffset:on?2400:1500,title:'',alt:`${x.c.name}, ${x.c.area}`,icon:L.divIcon({className:'pinbox',iconSize:[0,0],html:`<div class="cafepin${on?' on':''}">${CUP}<em class="name">${x.c.name}</em></div>`})}).addTo(cafeLayer);
    if(mode==='meet')k.on('click',()=>{pick.cafe=x.c.id;drawDetail();drawCafes();});});}
function meetBox(p){
  const m=MEETS[p.id];
  if(!m)return `<div class="pref">${CUP}<div><strong>${PREF[pref(p)].title}</strong><span class="fine">${pref(p)==='skip'?'You can still ask to meet at a café.':`At a café, best ${TIMES[likes(p)].when}.`}</span></div></div>`;
  const late=m.day>=S.offset;
  return `<div class="pref set">${CUP}<div><strong>Meeting first: ${fmt(addDays(m.day))}, ${m.time.name}</strong><span class="fine">${m.cafe.name}, ${m.cafe.area}. Sample meeting, nothing was sent.${late?' <b>This is not before your booking date, so please change it.</b>':''}</span><button class="link" data-act="meet">Change</button><button class="link" data-act="unmeet">Cancel meeting</button></div></div>`;}

/* ---------- detail ---------- */
function drawDetail(){
  const p=P.find(x=>x.id===sel);if(!p)mode='';
  document.querySelector('.mapwrap').classList.toggle('meeting',!!p&&mode==='meet');
  $('detail').classList.toggle('chat',!!p&&!!mode);
  $('detail').hidden=!p;document.querySelector('.mapwrap').classList.toggle('open',!!p);
  if(!p){map.removeLayer(reach);return;}
  reach.setLatLng([p.lat,p.lng]).setRadius(p.travelKm*1000).addTo(map);
  if(mode==='meet'){drawMeet(p);return;}
  if(mode==='chat'){drawChat(p);return;}
  const free=isFree(p), start=Math.max(0,S.offset-3);
  let cal='';for(let o=start;o<start+14;o++){const d=addDays(o);cal+=`<button data-day="${o}" class="${isFree(p,o)?'':'off'} ${o===S.offset?'cur':''}" aria-label="${fmt(d)}, ${isFree(p,o)?'free':'booked'}">${fmt(d,{weekday:'narrow'})}<b>${d.getDate()}</b></button>`;}
  let action;
  if(held&&held.id===p.id&&held.done)action=`<div class="hold"><strong>Demo request recorded.</strong><br>Nothing was sent or charged. In the real product, ${p.name} would reply within about ${reply(p.responds)} and you would then get the exact meeting point.</div>`;
  else if(held&&held.id===p.id)action=`<div class="hold">${fmt(addDays(S.offset))} is held for you<div class="t" id="clock"></div><button class="primary" data-act="confirm">${p.instant?'Confirm booking':'Send request'} (demo)</button><button class="secondary" data-act="release">Release the hold</button></div>`;
  else if(free)action=`<button class="primary" data-act="hold">Hold ${fmt(addDays(S.offset))} for 10 minutes</button>`;
  else action=`<button class="primary" data-day="${Math.round((nextFree(p)-today)/DAY)}">Booked that day. Switch to ${fmt(nextFree(p))}</button>`;
  $('detail').innerHTML=`<button class="close" data-act="back" aria-label="Close details">×</button>
   <div class="head">${face(p)}<div><h2>${p.name}</h2><span class="fine">${PROF[p.prof]} · ${KIND[p.kind]}${p.team>1?' of '+p.team:''} · ${p.years} ${p.years===1?'year':'years'}</span></div></div>
   ${p.kind==='solo'&&portrait(p)?`<p class="fine stock">Stock photo. The person shown is not this freelancer. <a href="${portrait(p).url}" target="_blank" rel="noopener">Photo by ${portrait(p).by}</a> on Unsplash.</p>`:p.kind==='solo'?'':'<p class="fine stock">Invented logo, not a real company.</p>'}
   <div class="signals"><div><span class="fine">Are they good?</span><strong>★ ${p.rating}</strong><span class="fine">${p.reviews} sample ratings</span></div>
   <div><span class="fine">Will it happen?</span><strong>${p.accept}% accepted</strong><span class="fine">replies in about ${reply(p.responds)}</span></div></div>
   ${meetBox(p)}
   <dl><dt>${S.dur==='half'?'Half day, 4 hours':'Full day, 8 hours'}</dt><dd>${money(rate(p))}</dd>
   <dt>Travel, about ${mins(dist(p))} min each way</dt><dd>${travel(p)?money(travel(p)):'Included'}</dd>
   <dt class="total">Total for ${fmt(addDays(S.offset))}</dt><dd class="total">${money(total(p))}</dd></dl>
   ${action}
   <div class="pair">${free&&!MEETS[p.id]?'<button class="secondary" data-act="meet">Meet first</button>':''}<button class="chatbtn" data-act="chat">${(CHATS[p.id]||[]).some(m=>m.me)?'Open chat':'Chat'}</button><button class="secondary" data-cmp="${p.id}" aria-pressed="${inCmp(p)}" ${cmpFull(p)?'disabled title="You can compare up to three"':''}>${inCmp(p)?'✓ Comparing':'Compare'}</button></div>
   ${analytics(p)}
   <h3>Availability (tap a day)</h3><div class="cal">${cal}</div>
   <h3>Good to know</h3><dl><dt>Based around</dt><dd>${p.area}</dd><dt>Travels up to</dt><dd>${p.travelKm} km</dd><dt>Minimum booking</dt><dd>${p.minHours} hours</dd><dt>Speaks</dt><dd>${p.langs.join(', ')}</dd></dl>
   <p class="fine">Pins show the neighbourhood only. The exact address is shared after booking.</p>`;
  tick();
}
function analytics(p){
  const s=stats(p), c=peers(p), who=PROF[p.prof].split(',')[0].toLowerCase()+' listings in '+CITY[p.city].name;
  const tile=(n,v,cmp)=>`<div><span class="fine">${n}</span><strong>${v}</strong><span class="fine">${cmp}</span></div>`;
  const top=Math.max(1,...s.months.map(m=>m.n)), peak=s.months.findIndex(m=>m.n===top);
  const mon=m=>m.date.toLocaleDateString('en-IN',{month:'short'}), jobs=n=>`${n} ${n===1?'job':'jobs'}`;
  const bars=s.months.map((m,i)=>`<li tabindex="0" aria-label="${mon(m)}: ${jobs(m.n)}"><span class="tip" aria-hidden="true">${mon(m)}: ${jobs(m.n)}</span><b class="${i===peak||i===5?'':'quiet'}" aria-hidden="true">${m.n}</b><i style="height:${m.n/top*64}px"></i><small aria-hidden="true">${mon(m)}</small></li>`).join('');
  const rates=c.all.map(rate).sort((a,b)=>a-b), lo=rates[0], hi=rates[rates.length-1], x=v=>(v-lo)/(hi-lo)*100;
  const q1=rates[Math.floor(rates.length*.25)], q3=rates[Math.floor(rates.length*.75)], pct=Math.round(cheaperThan(p)*100);
  return `<h3>Analytics <span class="fine">sample data</span></h3>
   <div class="signals four">${tile('Jobs done',s.jobs,'typical: '+c.jobs)}${tile('Repeat clients',s.repeat+'%','average: '+c.repeat+'%')}${tile('On time',s.onTime+'%','average: '+c.onTime+'%')}${tile('Reply time',reply(p.responds),'typical: '+reply(c.reply))}</div>
   <p class="fine">Compared with ${c.n} ${who}.</p>
   <h4>Jobs per month, last 6 months</h4><ul class="bars">${bars}</ul>
   <h4>${S.dur==='half'?'Half-day':'Day'} rate compared</h4>
   <div class="ratebar" role="img" aria-label="${money(rate(p))}, on a range from ${money(lo)} to ${money(hi)}"><span class="mid" style="left:${x(q1)}%;width:${x(q3)-x(q1)}%"></span><span class="me" style="left:${x(rate(p))}%"></span></div>
   <div class="ends fine"><span>${short(lo)}</span><span>${short(hi)}</span></div>
   <p class="fine">${money(rate(p))} is lower than ${pct}% of them. The darker band is the middle half of rates.</p>`;
}
function tick(){const el=$('clock');if(!el||!held)return;const s=Math.max(0,Math.round((held.until-Date.now())/1000));
  el.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(!s){held=null;drawDetail();}}
timer=setInterval(tick,1000);

/* ---------- render ---------- */
function controls(){
  $('fCity').value=S.city;$('fProf').value=S.prof;$('fDate').value=iso(addDays(S.offset));
  $('fMax').value=S.max;$('oMax').textContent=S.max>=80000?'Any':short(S.max);
  $('fKm').value=S.km;$('oKm').textContent=S.km+' km';
  $('fRating').value=S.rating;$('fLang').value=S.lang;$('sort').value=S.sort;
  for(const [id,on] of [['fBest',!!S.rec],['fTop',S.rating>=HIGH],['fFree',S.free],['fInstant',S.instant]]){$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',on);}
  const all=pool();
  document.querySelectorAll('.chip.type').forEach(b=>{const on=S.types.includes(b.dataset.type);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    b.querySelector('b').textContent=all.filter(p=>p.kind===b.dataset.type).length;});
  $('editSearch').innerHTML=`<span>${CITY[S.city].name} · ${S.prof==='all'?'Anyone':PROF[S.prof]} · ${fmt(addDays(S.offset))} · ${S.area} · ${S.dur} day</span><em>Change</em>`;
}
const PICKS=20, HIGH=4.8; // quick filters: the 20 most recommended, and ratings of 4.8 and up
function pool(){ // everyone who matches, before the solo, agency and network buttons
  const a=P.filter(p=>passes(p,'type')); if(!S.rec)return a;
  return a.map(p=>[score(p),p]).sort((x,y)=>y[0]-x[0]).slice(0,PICKS).map(x=>x[1]);}
function render(){
  drawCity();
  shown=pool().filter(p=>S.types.includes(p.kind));
  if(S.sort==='best'){const v=new Map(shown.map(p=>[p,score(p)]));shown.sort((a,b)=>v.get(b)-v.get(a));}
  else shown.sort(SORT[S.sort]);
  if(sel&&!P.some(p=>p.id===sel&&(S.prof==='all'||p.prof===S.prof)))sel=null;
  if(sel&&!shown.some(p=>p.id===sel))shown.push(P.find(p=>p.id===sel));
  ring.setLatLng(S.venue).setRadius(S.km*1000);you.setLatLng(S.venue);
  controls();drawList();drawDetail();drawPins();
}
function open(id){if(id!==sel)mode='';sel=id;hover=null;if(held&&held.id!==id)held=null;drawDetail();drawList();drawPins();
  if(!mode){$('detail').scrollTop=0;$('detail').focus({preventScroll:true});}
  const row=$('list').querySelector('.on');if(row&&!phone())row.scrollIntoView({block:'nearest'});
  showPin(P.find(p=>p.id===id));}
const phone=()=>matchMedia('(max-width:820px)').matches;
function showPin(p){ // move the map only if the panel or an edge hides the pin
  const at=map.latLngToContainerPoint([p.lat,p.lng]), size=map.getSize(), panel=$('detail').getBoundingClientRect(), box=map.getContainer().getBoundingClientRect();
  const left=phone()?0:panel.right-box.left+12, bottom=phone()?panel.top-box.top:size.y, edge=phone()?25:50;
  if(at.x<left+60||at.x>size.x-60||at.y<edge||at.y>bottom-edge)map.panBy([at.x-(left+size.x)/2,at.y-bottom/2]);}
function closePanel(){const id=sel;sel=null;mode='';held=null;render();const b=$('list').querySelector(`[data-id="${id}"]`);if(b)b.focus({preventScroll:true});}
function change(patch){Object.assign(S,patch);limit=60;if('offset' in patch||'dur' in patch)held=null;render();}

/* ---------- events ---------- */
const opts=Object.entries(PROF);
$('fProf').innerHTML=opts.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'<option value="all">All professions</option>';
$('iProf').innerHTML=opts.map(([k,v])=>`<label><input type="radio" name="prof" id="ip-${k}" value="${k}"><span>${v}</span></label>`).join('');
$('fDate').min=$('iDate').min=iso(today);
const offsetOf=v=>{const [y,m,d]=v.split('-').map(Number);return Math.min(365,Math.max(0,Math.round((new Date(y,m-1,d)-today)/DAY)));};
document.querySelectorAll('.chip.type').forEach(b=>b.onclick=()=>{const t=b.dataset.type;
  const next=S.types.length===3?[t]:S.types.includes(t)?S.types.filter(x=>x!==t):S.types.concat(t);
  change({types:next.length?next:['solo','agency','network']});});
$('fProf').onchange=e=>{sel=null;change({prof:e.target.value});};
$('fDate').onchange=e=>{if(e.target.value)change({offset:offsetOf(e.target.value)});};
$('fMax').oninput=e=>change({max:+e.target.value});
$('fKm').oninput=e=>change({km:+e.target.value});
$('fKm').onchange=()=>fitRing();
$('fBest').onclick=()=>change({rec:!S.rec,sort:S.rec&&S.rating>=HIGH?'rating':'best'});
$('fTop').onclick=()=>S.rating>=HIGH?change({rating:0,sort:'best'}):change({rating:HIGH,sort:'rating'});
$('fFree').onclick=()=>change({free:!S.free});
$('fInstant').onclick=()=>change({instant:!S.instant});
$('fRating').onchange=e=>change({rating:+e.target.value});
$('fLang').onchange=e=>change({lang:e.target.value});
$('sort').onchange=e=>change({sort:e.target.value});
$('reset').onclick=()=>change({types:['solo','agency','network'],max:80000,km:15,free:false,instant:false,rating:0,lang:'',rec:false});
$('list').onclick=e=>{const b=e.target.closest('[data-id]');if(b)open(b.dataset.id);};
const setHover=id=>{if(id===hover)return;hover=id;drawPins();};
$('list').onmouseover=e=>{const b=e.target.closest('[data-of]');setHover(b?b.dataset.of:null);};
$('list').onmouseleave=()=>setHover(null);
const act=e=>{const b=e.target.closest('[data-act],[data-day],[data-ask],[data-pick],[data-cmp],[data-see]');if(!b)return;
  if(b.dataset.cmp){toggleCmp(b.dataset.cmp);return;}
  if(b.dataset.see){$('cmp').hidden=true;open(b.dataset.see);return;}
  if(b.dataset.pick){const [k,v]=b.dataset.pick.split(':');pick[k]=k==='cafe'?v:+v;drawDetail();drawCafes();return;}
  if(b.dataset.ask){say(b.dataset.ask);if(!phone())$('chatText').focus({preventScroll:true});return;}
  if(b.dataset.day!==undefined){change({offset:+b.dataset.day});return;}
  const a=b.dataset.act;
  if(a==='back')closePanel();
  if(a==='chat')openChat();
  if(a==='unmode')closeMode();
  if(a==='compare')openCmp();
  if(a==='uncompare'){picked=[];drawList();if(sel&&!mode)drawDetail();}
  if(a==='uncmp')closeCmp();
  if(a==='meet')openMeet();
  if(a==='invite')invite();
  if(a==='unmeet')cancelMeet();
  if(a==='hold'){held={id:sel,until:Date.now()+600000};drawDetail();}
  if(a==='confirm'){held.done=true;drawDetail();}
  if(a==='release'){held=null;drawDetail();}
  if(a==='more'){limit+=60;drawList();}
  if(a==='widen'){change({km:40});fitRing();}
  if(a==='budget')change({max:80000});
  if(a==='booked')change({free:false});
  if(a==='fit')fitRing();
};
$('side').addEventListener('click',act);$('detail').addEventListener('click',act);$('cmp').addEventListener('click',e=>{if(e.target===$('cmp'))closeCmp();else act(e);});
map.on('moveend',()=>{limit=60;drawPins();drawList();if(!sel)$('side').scrollTop=0;}); // the list follows the map
function fitRing(){map.fitBounds(L.latLng(S.venue).toBounds(S.km*2000));}

const intake=$('intake'), cityStep=$('cityStep');
$('cityList').innerHTML=Object.values(CITY).map(c=>`<option value="${c.name}">`).join('');
$('cityChips').innerHTML=Object.entries(CITY).map(([k,c])=>`<button type="button" data-city="${k}">${c.name}</button>`).join('');
function findCity(text){const t=text.trim().toLowerCase();if(!t)return null;
  const names=([k,c])=>[c.name.toLowerCase(),...c.also];
  const all=Object.entries(CITY);
  const hit=all.find(e=>names(e).includes(t))||(t.length>2&&all.find(e=>names(e).some(n=>n.startsWith(t))));
  return hit?hit[0]:null;}
function askCity(){intake.hidden=true;cityStep.hidden=false;$('cityErr').hidden=true;$('iCity').value='';$('iCity').focus();}
function setCity(k){
  limit=60;
  if(k!==S.city){S.city=k;S.area=CITY[k].start;S.venue=ALL[k][S.area].slice();S.lang='';sel=null;held=null;picked=[];}
  drawCity();map.setView(S.venue,12);render();}
function pickCity(k){cityStep.hidden=true;setCity(k);showIntake();}
$('fCity').innerHTML=Object.entries(CITY).map(([k,c])=>`<option value="${k}">${c.name}</option>`).join('');
$('fCity').onchange=e=>setCity(e.target.value);
$('cityForm').onsubmit=e=>{e.preventDefault();const t=$('iCity').value, k=findCity(t);
  if(k){pickCity(k);return;}
  $('cityErr').textContent=t.trim()?`We don't cover ${t.trim()} in this prototype. Pick one of the cities below.`:'Type a city to continue.';$('cityErr').hidden=false;};
$('cityChips').onclick=e=>{const b=e.target.closest('[data-city]');if(b)pickCity(b.dataset.city);};
$('changeCity').onclick=askCity;
function showIntake(){$('ip-'+(S.prof==='all'?'photo':S.prof)).checked=true;$('iDate').value=iso(addDays(S.offset));
  $('intakeTitle').textContent=`Book someone in person in ${CITY[S.city].name}`;
  $('iArea').value=AREAS[S.area]?S.area:CITY[S.city].start;$(S.dur==='half'?'durHalf':'durFull').checked=true;intake.hidden=false;}
$('editSearch').onclick=showIntake;
$('intakeForm').onsubmit=e=>{e.preventDefault();
  const area=$('iArea').value, keep=S.area==='Dropped pin'&&area===CITY[S.city].start;
  intake.hidden=true;sel=null;held=null;
  if(!keep){S.area=area;S.venue=AREAS[area].slice();}
  map.invalidateSize();map.setView(S.venue,12);
  change({prof:document.querySelector('input[name=prof]:checked').value,offset:offsetOf($('iDate').value),dur:$('durHalf').checked?'half':'full'});};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('cmp').hidden){closeCmp();return;}if(sel&&intake.hidden&&cityStep.hidden){mode?closeMode():closePanel();return;}intake.hidden=true;}});

/* keep the search when the page is updated */
function boot(data){
  if(data&&data.S){Object.assign(S,data.S);intake.hidden=true;cityStep.hidden=true;render();map.setView(S.venue,12);}
  else{render();askCity();}
}
window.claude?.hot?.snapshot?.(()=>intake.hidden&&cityStep.hidden?{S:Object.assign({},S)}:{});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
})();
