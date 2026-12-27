/* Interactive geography, derived only from records available in this edition. */
(() => {
'use strict';
const G=window.GEO_DATA;
const S={person:'',family:'',type:'',from:'',to:'',undated:true,evidence:'all',place:'',zoom:1,center:null,lastSlug:null};
const periods=[['','כל התקופות|All periods','',''],['19','המאה ה־19|19th century',1800,1899],['pre','ראשית המאה ה־20|Before WWI',1900,1913],['ww1','מלחמת העולם הראשונה|World War I',1914,1918],['inter','בין המלחמות|Interwar',1919,1938],['shoah','השואה|Holocaust',1939,1945],['after','אחרי 1945|After 1945',1946,'']];
const country={'Israel':'ישראל','Poland':'פולין','Belgium':'בלגיה','Greece':'יוון','Germany':'גרמניה'};
const pname=k=>lang?k:(G.places[k]?.[2]||country[k]||city(k));
const loc=k=>G.places[k]?pname(k):pname(k)+' · '+t(Object.hasOwn(country,k)?'מדינה בלבד|Country only':'מיקום לא הוכרע|Location unresolved');
const asYear=d=>String(d||'').match(/^\d{4}/)?.[0]||'';
const eventDate=r=>r.event||r.publication?.date||'';
const fmt=d=>!d?t('ללא תאריך אירוע|Event date unknown'):esc(d)+(String(d).length===4?' · '+t('שנה בלבד|Year only'):String(d).includes('?')?' · '+t('משוער|Approximate'):String(d).length===7?' · '+t('חודש בלבד|Month only'):'');
const subject=(r,p)=>r.type==='B'?['child','k'].includes(p.role):r.type==='D'?p.role==='deceased':r.type==='M'?['g','b','groom','bride'].includes(p.role):false;
function build(){
 const all=[];
 for(const r of RECORDS){
  const override=G.events[r.id], eventPlace=Array.isArray(override)?override[0]:override;
  const subjects=Array.isArray(override)?override[1]:(r.people||[]).filter(p=>!p.probable&&subject(r,p)).map(p=>p.person);
  const trans=G.transports[r.id], places=[...new Set([...(r.places||[]),...(eventPlace?[eventPlace]:[]),...(trans?trans.slice(0,2):[])])];
  if(!places.length)places.push('');
  for(const p of places){
   const isTransport=trans&&trans.slice(0,2).includes(p);
   // A single place alone does not establish presence: only label explicit reviewed civil events or index place.
   const indexed=!eventPlace&&places.length===1&&['B','M','D'].includes(r.type)&&['primary','excerpt','index'].includes(r.kind)&&subjects.length&&p;
   const direct=!!p&&(p===eventPlace||isTransport||indexed);
   const persons=isTransport?trans[2]:direct?subjects:[];
   all.push({r,p,date:eventDate(r),direct,persons,confidence:isTransport?'transport':direct?(indexed?'indexed':'explicit'):'context'});
  }
  for(const m of r.milestones||[]){
   if(!m.date||!m.person||!Object.hasOwn(PEOPLE,m.person))continue;
   const l=m.label?.[1]||'';const eventType=/\bbirth\b/i.test(l)?'B':/\bdeath\b/i.test(l)?'D':/\bmarriage\b/i.test(l)?'M':/\bresidence\b/i.test(l)?'R':null;
   if(!eventType)continue;
   const choices=[...new Set([...places.filter(Boolean),...Object.keys(country)])].filter(p=>l.toLowerCase().includes(p.toLowerCase())).sort((a,b)=>b.length-a.length);
   const valid=choices.filter(p=>!choices.some(q=>q!==p&&q.includes(p)));
   const p=valid.length===1?valid[0]:'';
   if(p&&p===eventPlace&&m.date===eventDate(r)&&subjects.includes(m.person))continue;
   if(p&&places.length===1&&p===places[0]&&m.date===eventDate(r)&&subjects.includes(m.person))continue;
   const tentative=/tentative|uncertain|approximate|conflict|estimated|not yet verified/i.test(l)||String(m.date).includes('?');
   all.push({r,p,date:m.date,direct:!!p&&!tentative,persons:p&&!tentative?[m.person]:[],confidence:p?(tentative?'tentative':'milestone'):'context',milestone:m,eventType});
  }
 }
 return all;
}
const label=e=>t(e.confidence==='tentative'?'מיקום או זיהוי מסויג|Tentative location or identification':e.confidence==='milestone'?'מקום ותאריך לפי אירוע במקור|Place and date specified by source':e.confidence==='transport'?'שילוח מתועד|Documented transport':e.confidence==='indexed'?'מקום האירוע לפי קטלוג התעודה|Event place according to record catalogue':e.direct?'מקום אירוע שצוין במקור|Event place stated in source':'אזכור מקום / הקשר בלבד|Place mention / context only');
function matchEvent(e,skipPeriod=false){
 const r=e.r, ps=r.people||[];
 if(S.person&&(e.milestone?e.milestone.person!==S.person:!ps.some(p=>p.person===S.person)))return false;
 if(S.family&&!(r.families||[]).includes(S.family))return false;
 if(S.type&&(e.eventType||r.type)!==S.type)return false;
 if(S.evidence==='direct'&&(!e.direct||(S.person&&!e.persons.includes(S.person))))return false;
 if(!skipPeriod){const y=asYear(e.date);if(!y){if(!S.undated)return false}else if((S.from&&+y<+S.from)||(S.to&&+y>+S.to))return false;}
 return true;
}
function options(items,fn,val){return '<option value="">'+t('הכול|All')+'</option>'+items.map(k=>'<option value="'+esc(k)+'"'+(k===val?' selected':'')+'>'+esc(fn(k))+'</option>').join('')}
function field(id,lb,items,fn,val){return '<label>'+t(lb)+'<select id="'+id+'">'+options(items,fn,val)+'</select></label>'}
const xy=(p)=>[p[1]*.69,-p[0]];
const byPlace=es=>{
 const m=new Map();
 for(const e of es){if(!m.has(e.p))m.set(e.p,[]);m.get(e.p).push(e);}
 return [...m.entries()].map(([p,items])=>{
  const related=new Set(items.flatMap(e=>e.r.people.filter(q=>!q.probable&&personCategory[q.person]==='family').map(q=>q.person)));
  const here=new Set(items.flatMap(e=>e.persons.filter(k=>personCategory[k]==='family')));
  return {p,items,related,here,n:new Set(items.map(e=>e.r.id)).size,point:G.places[p]};
 }).sort((a,b)=>b.n-a.n||a.p.localeCompare(b.p));
};
const borderPaths=G.borders.map(poly=>poly.map(r=>r.map(([lon,lat],i)=>(i?'L':'M')+(lon*.69).toFixed(3)+' '+(-lat).toFixed(3)).join(' ')+' Z').join(' ')).join('" /><path d="');
function fit(groups){
 const points=groups.filter(g=>g.point).map(g=>xy(g.point));
 if(!points.length)return {cx:14,cy:-46,w:32,h:21};
 const xx=points.map(x=>x[0]),yy=points.map(x=>x[1]);
 const west=Math.min(...xx),east=Math.max(...xx),north=Math.min(...yy),south=Math.max(...yy);
 const w=Math.max((east-west)*1.22,(south-north)*1.22*1.8,3.1);
 return {cx:(east+west)/2,cy:(north+south)/2,w,h:w/1.8}
}
function paintMap(groups,es){
 const svg=document.querySelector('#geo-map');if(!svg)return;
 const base=fit(groups), w=base.w/S.zoom,h=base.h/S.zoom,c=S.center||[base.cx,base.cy];
 const left=c[0]-w/2,top=c[1]-h/2;
 svg.setAttribute('viewBox',[left,top,w,h].join(' '));
 const unit=w/760,radius=18*unit;
 const selected=S.place&&groups.find(g=>g.p===S.place&&g.point);
 const located=groups.filter(g=>g.point);
 const lines=[];
 for(const [id,[from,to,people]] of Object.entries(G.transports)){
  if(S.person&&!people.includes(S.person))continue;
  if(!es.some(e=>e.r.id===id&&e.p===from)||!es.some(e=>e.r.id===id&&e.p===to))continue;
  const a=xy(G.places[from]),b=xy(G.places[to]);if(!lines.some(x=>x.key===from+to))lines.push({key:from+to,a,b});
 }
 const clusters=[];
 for(const g of located){
  let [x,y]=xy(g.point);
  let cl=clusters.find(z=>Math.hypot(x-z.x,y-z.y)<radius*2.8);
  if(cl){cl.groups.push(g);}else clusters.push({x,y,groups:[g]});
 }
 const pins=clusters.map(cl=>{
  const p=cl.groups[0],n=new Set(cl.groups.flatMap(g=>g.items.map(e=>e.r.id))).size,famN=new Set(cl.groups.flatMap(g=>[...g.here])).size,mixed=cl.groups.length>1;
  const isSelected=cl.groups.some(g=>g.p===S.place);
  return '<g class="geo-pin '+(isSelected?'chosen ':'')+(cl.groups.some(g=>g.here.size)?'':'context')+'" role="button" tabindex="0" data-pins="'+esc(cl.groups.map(g=>g.p).join('||'))+'" aria-label="'+esc(cl.groups.map(g=>pname(g.p)).join(', ')+' · '+n+' '+t('תעודות|records')+' · '+famN+' '+t('בני משפחה באירוע|family event subjects'))+'"><title>'+esc(cl.groups.map(g=>pname(g.p)+' ('+g.n+' '+t('תעודות|records')+' / '+g.here.size+' '+t('בני משפחה|family')+')').join(', '))+'</title><circle cx="'+cl.x+'" cy="'+cl.y+'" r="'+radius+'"/><text x="'+cl.x+'" y="'+(cl.y-unit*1)+'" font-size="'+unit*11+'" class="geo-pin-num">'+n+'</text><text x="'+cl.x+'" y="'+(cl.y+unit*10)+'" font-size="'+unit*9+'" class="geo-pin-num">'+famN+'</text>'+(mixed?'<text class="geo-pin-label" x="'+(cl.x+radius*1.2)+'" y="'+cl.y+'" font-size="'+unit*10+'" stroke-width="'+unit*2+'">'+cl.groups.length+' '+t('מקומות|places')+'</text>':(isSelected||located.length<6?'<text class="geo-pin-label" x="'+(cl.x+radius*1.2)+'" y="'+cl.y+'" font-size="'+unit*12+'" stroke-width="'+unit*2+'">'+esc(pname(p.p))+'</text>':''))+'</g>'
 }).join('');
 svg.innerHTML='<defs><marker id="geo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#8d423c"/></marker></defs><g class="geo-borders"><path d="'+borderPaths+'"/></g>'+lines.map(l=>'<line class="geo-transport" x1="'+l.a[0]+'" y1="'+l.a[1]+'" x2="'+l.b[0]+'" y2="'+l.b[1]+'" marker-end="url(#geo-arrow)"/>').join('')+pins;
 const choose=ev=>{const el=ev.currentTarget,ks=el.dataset.pins.split('||');if(ks.length>1){const f=fit(groups.filter(g=>ks.includes(g.p)));S.center=[f.cx,f.cy];S.zoom=Math.min(100,base.w/Math.max(f.w/2,.45));if(S.zoom<1)S.zoom=1;paintMap(groups,es);return}S.place=ks[0];update()};
 svg.querySelectorAll('.geo-pin').forEach(el=>{el.onclick=choose;el.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(ev)}}});
 document.querySelector('#geo-fit').onclick=()=>{S.zoom=1;S.center=null;paintMap(groups,es)};
 document.querySelector('#geo-plus').onclick=()=>{S.zoom=Math.min(100,S.zoom*1.6);paintMap(groups,es)};
 document.querySelector('#geo-minus').onclick=()=>{S.zoom=Math.max(.5,S.zoom/1.6);paintMap(groups,es)};
 let start=null,moved=false;
 svg.onpointerdown=ev=>{if(ev.target.closest('.geo-pin'))return;start=[ev.clientX,ev.clientY,...c];moved=false;svg.setPointerCapture(ev.pointerId)};
 svg.onpointermove=ev=>{if(!start)return;const f=w/svg.getBoundingClientRect().width;S.center=[start[2]-(ev.clientX-start[0])*f,start[3]-(ev.clientY-start[1])*f];moved=true;svg.setAttribute('viewBox',[S.center[0]-w/2,S.center[1]-h/2,w,h].join(' '))};
 svg.onpointerup=()=>{if(moved)paintMap(groups,es);start=null};svg.onpointercancel=()=>{start=null};
}
function update(){
 const all=build(), es=all.filter(e=>matchEvent(e)), groups=byPlace(es);
 if(S.place&&!groups.some(g=>g.p===S.place))S.place='';
 const selected=S.place&&groups.find(g=>g.p===S.place);
 document.querySelector('#geo-summary').textContent=groups.filter(g=>g.point).length+' '+t('מקומות במפה|mapped places')+' · '+new Set(es.map(e=>e.r.id)).size+' '+t('תעודות|records')+' · '+groups.filter(g=>!g.point).length+' '+t('מקומות ללא נקודה מדויקת|unmapped locations');
 document.querySelector('#geo-period-chart').innerHTML=periods.map(([id,lab,a,b])=>{let n=new Set(all.filter(e=>matchEvent(e,true)&&(!id||(asYear(e.date)&&+asYear(e.date)>=a&&(!b||+asYear(e.date)<=b)))).map(e=>e.r.id)).size;return '<button type="button" data-period="'+id+'" class="'+(String(S.from)===String(a)&&String(S.to)===String(b)?'chosen':'')+'"><strong>'+n+'</strong><span>'+t(lab)+'</span><small>'+a+(b?'–'+b:id?'＋':'')+'</small></button>'}).join('');
 document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{const p=periods.find(x=>x[0]===b.dataset.period);S.from=p[2];S.to=p[3];S.undated=!p[0];S.zoom=1;S.center=null;sync();update()});
 document.querySelector('#geo-places').innerHTML='<button type="button" data-place="" class="'+(!S.place?'chosen':'')+'">'+t('כל המקומות|All places')+'</button>'+groups.filter(g=>g.p).map(g=>'<button type="button" class="'+(S.place===g.p?'chosen':'')+'" data-place="'+esc(g.p)+'"><span>'+esc(loc(g.p))+'</span><small>'+g.n+' '+t('תעודות|records')+' · '+g.here.size+' '+t('בני משפחה באירוע|family event subjects')+'</small></button>').join('');
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{S.place=b.dataset.place;update()});
 if(selected?.point){
  const p=selected.point;document.querySelector('#geo-source').innerHTML='<strong>'+esc(pname(selected.p))+'</strong> <bdi>'+esc(p[3])+'</bdi> · '+ext(p[4],t('מקור למיקום הגיאוגרפי|Geographic reference'))+'<br><small>'+selected.here.size+' '+t('בני משפחה במפורש באירוע; |family members explicitly tied to events; ')+selected.related.size+' '+t('בני משפחה מוזכרים בתעודות (לא בהכרח נכחו).|family members named in linked records (not necessarily present).')+'</small>'
 }else document.querySelector('#geo-source').innerHTML=selected?esc(loc(selected.p)):'';
 let items=es.filter(e=>!S.place||e.p===S.place);
 items.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.r.id.localeCompare(b.r.id)||a.p.localeCompare(b.p));
 // Group record places on same chronological row to avoid implying several events.
 const rows=new Map();for(const e of items){const key=e.r.id+(e.milestone?'|'+e.milestone.person+'|'+e.date+'|'+e.eventType:'');if(!rows.has(key))rows.set(key,[]);rows.get(key).push(e)}
 document.querySelector('#geo-timeline').innerHTML=rows.size?[...rows.values()].map(rows=>{
  const e=rows[0],r=e.r,persons=e.milestone?[e.milestone.person]:S.person?[S.person]:[...new Set(r.people.filter(p=>!p.probable&&personCategory[p.person]==='family').map(p=>p.person))];
  return '<article class="geo-event"><div class="geo-date">'+fmt(e.date)+'</div><div><a href="#doc/'+esc(r.id)+'"><strong>'+esc(e.milestone?t(e.milestone.label):t(r.title))+'</strong></a><small class="geo-event-type">'+esc(t(types[e.eventType||r.type]||r.type))+' · '+esc(t(kind[r.kind]||r.kind||''))+' · <bdi>'+esc(r.id)+'</bdi></small><div class="geo-place-tags">'+rows.map(x=>'<span class="'+(x.direct&&(!S.person||x.persons.includes(S.person))?'direct':'context')+'">'+esc(x.p?loc(x.p):t('מקום לא צוין|Place not specified'))+' · '+esc(S.person&&x.direct&&!x.persons.includes(S.person)?t('האדם מוזכר בתעודה בלבד|Person named in record only'):label(x))+'</span>').join('')+'</div>'+(persons.length?'<small>'+persons.slice(0,8).map(k=>person(k)).join(' · ')+(persons.length>8?' …':'')+'</small>':'')+'</div></article>'
 }).join(''):'<p>'+t('אין תעודות המתאימות למסננים.|No records match these filters.')+'</p>';
 paintMap(groups,es);
}
function sync(){document.querySelector('#geo-from').value=S.from;document.querySelector('#geo-to').value=S.to;document.querySelector('#geo-undated').checked=S.undated}
window.renderGeography=function(slug){
 if(slug!==S.lastSlug){S.person=slug&&Object.hasOwn(PEOPLE,slug)?slug:'';S.place='';S.zoom=1;S.center=null;S.lastSlug=slug}
 const keys=Object.keys(PEOPLE).filter(k=>personCategory[k]==='family'||k===S.person).sort((a,b)=>name(a).localeCompare(name(b)));
 const branches=[...new Set(RECORDS.flatMap(r=>r.families||[]))].sort();
 main.innerHTML='<section class="geo-heading"><h1>'+t('מפת המשפחה וציר הזמן|Family map & timeline')+'</h1><p>'+t('חקירת המקומות והתקופות שבהם נזכרים בני המשפחה. לחצו על עיר להצגת התעודות; לחצו על תקופה לסינון המפה.|Explore the places and periods in family records. Select a city for its records or a period to filter the map.')+'</p></section><section class="geo-filters">'+field('geo-person','אדם|Person',keys,name,S.person)+field('geo-family','ענף משפחתי|Family branch',branches,family,S.family)+field('geo-type','סוג אירוע / תעודה|Event / record type',Object.keys(types),k=>t(types[k]),S.type)+'<label>'+t('משנה|From year')+'<input type="number" min="1500" max="2100" id="geo-from" placeholder="1800"></label><label>'+t('עד שנה|To year')+'<input type="number" min="1500" max="2100" id="geo-to" placeholder="2000"></label><label>'+t('אופן התיעוד|Evidence')+'<select id="geo-evidence"><option value="all">'+t('כולל אזכורים|Include mentions')+'</option><option value="direct" '+(S.evidence==='direct'?'selected':'')+'>'+t('מקום אירוע שצוין בלבד|Event places only')+'</option></select></label><label class="geo-check"><input type="checkbox" id="geo-undated">'+t('כלול ללא תאריך|Include undated')+'</label><button type="button" id="geo-reset">'+t('ניקוי מסננים|Reset filters')+'</button></section><div id="geo-period-chart" class="geo-period-chart" aria-label="'+t('סינון לפי תקופה|Filter by period')+'"></div><p id="geo-summary" aria-live="polite"></p><div class="geo-layout"><section class="geo-map-card"><div class="geo-map-actions"><button id="geo-plus" aria-label="'+t('הגדלה|Zoom in')+'">＋</button><button id="geo-minus" aria-label="'+t('הקטנה|Zoom out')+'">−</button><button id="geo-fit">'+t('כל המפה|Fit map')+'</button></div><svg id="geo-map" role="img" aria-label="'+t('מפה אינטראקטיבית של המקומות בתעודות|Interactive map of record places')+'" xmlns="http://www.w3.org/2000/svg"></svg><div class="geo-legend"><span><i class="solid"></i>'+t('אירועים עם בני משפחה (מספר תעודות / מספר אנשים)|Family event subjects (records / people)')+'</span><span><i class="outline"></i>'+t('אזכור / מקור בלבד|Mention / source only')+'</span><span><i class="route"></i>'+t('שילוח מתועד, לא מסלול מדויק|Recorded transport, not exact route')+'</span></div><small>'+t('הגבולות בני זמננו, להמחשה בלבד; לא גבולות היסטוריים. המקומות מוצגים ברמת יישוב ולא כתובות.|Modern borders for orientation only, not historical borders. Town-level locations, not addresses.')+' '+ext('https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth')+'</small></section><aside class="geo-place-list"><h2>'+t('מקומות|Places')+'</h2><div id="geo-places"></div></aside></div><div id="geo-source" class="geo-source"></div><h2>'+t('ציר הזמן ותעודות המקור|Timeline & source records')+'</h2><p class="geo-method">'+t('התאריכים הם תאריכי אירוע או פרסום, לא תאריך הדיווח. מקום יכול להיות אזכור בלבד, ואינו מוכיח שהאדם היה שם. מקומות שאי אפשר לזהות בוודאות מופיעים ברשימה בלבד. תעודה אחת עשויה לתעד יותר מאירוע אחד. קו תנועה מופיע רק כאשר המקור מציין שילוח במפורש.|Dates are event or publication dates, not registration dates. A place mention does not establish a person was there. Unresolved places are listed without a pin. One record may document multiple events. Movement lines appear only for explicitly recorded transport.')+'</p><section id="results" class="timeline"><div id="geo-timeline"></div></section>';
 sync();
 ['person','family','type','evidence'].forEach(k=>document.querySelector('#geo-'+k).onchange=ev=>{S[k]=ev.target.value;S.place='';S.zoom=1;S.center=null;update()});
 ['from','to'].forEach(k=>document.querySelector('#geo-'+k).onchange=ev=>{S[k]=ev.target.value;S.undated=false;S.zoom=1;S.center=null;sync();update()});
 document.querySelector('#geo-undated').onchange=ev=>{S.undated=ev.target.checked;update()};
 document.querySelector('#geo-reset').onclick=()=>{Object.assign(S,{person:'',family:'',type:'',from:'',to:'',undated:true,evidence:'all',place:'',zoom:1,center:null});renderGeography(slug)};
 update();
};
})();