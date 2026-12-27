/* Interactive geography, derived only from records available in this edition. */
(() => {
'use strict';
const G=window.GEO_DATA;
const S={person:'',family:'',type:'',from:'',to:'',undated:true,evidence:'all',place:'',zoom:1,center:null,lastSlug:null,search:'',searchOpen:false,contextExpanded:false,periodOpen:null};
let mapResize=null;const qs=id=>document.querySelector('#'+id);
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
function fit(groups,aspect=1.8){
 const points=groups.filter(g=>g.point).map(g=>xy(g.point));
 if(!points.length){const w=Math.max(27,19*aspect);return {cx:14,cy:-46,w,h:w/aspect}}
 const xx=points.map(x=>x[0]),yy=points.map(x=>x[1]);
 const west=Math.min(...xx),east=Math.max(...xx),north=Math.min(...yy),south=Math.max(...yy);
 const w=Math.max((east-west)*1.22,(south-north)*1.22*aspect,3.1* Math.min(1,aspect));
 return {cx:(east+west)/2,cy:(north+south)/2,w,h:w/aspect}
}
function paintMap(groups,es){
 const svg=document.querySelector('#geo-map');if(!svg)return;
 const width=svg.clientWidth||760,height=svg.clientHeight||420,aspect=width/height; const base=fit(groups,aspect), w=base.w/S.zoom,h=base.h/S.zoom,c=S.center||[base.cx,base.cy];
 const left=c[0]-w/2,top=c[1]-h/2;
 svg.setAttribute('viewBox',[left,top,w,h].join(' '));
 const unit=w/width,radius=18*unit;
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
 const labels=[];const pins=clusters.map(cl=>{
  const p=cl.groups[0],n=new Set(cl.groups.flatMap(g=>g.items.map(e=>e.r.id))).size,famN=new Set(cl.groups.flatMap(g=>[...g.here])).size,mixed=cl.groups.length>1;
  const isSelected=cl.groups.some(g=>g.p===S.place);
  const labelText=(mixed?pname(p.p)+' +'+(cl.groups.length-1):pname(p.p));const labelW=labelText.length*unit*6, rightX=cl.x+radius*1.28,leftX=cl.x-radius*1.28-labelW;
  const candidates=[rightX,leftX].filter(x=>x>left&&x+labelW<left+w);const labelX=candidates.find(x=>!labels.some(o=>Math.abs(cl.y-o.y)<16*unit&&x<o.x+o.w&&x+labelW>o.x)&&!clusters.some(o=>o!==cl&&Math.abs(o.y-cl.y)<radius*1.2&&o.x+radius>x&&o.x-radius<x+labelW));
  const showLabel=labelX!==undefined||isSelected||located.length<6;const lx=labelX??candidates[0]??rightX;if(showLabel)labels.push({x:lx,y:cl.y,w:labelW});
  return '<g class="geo-pin '+(isSelected?'chosen ':'')+(cl.groups.some(g=>g.here.size)?'':'context')+'" role="button" tabindex="0" data-pins="'+esc(cl.groups.map(g=>g.p).join('||'))+'" aria-label="'+esc(cl.groups.map(g=>pname(g.p)).join(', ')+' · '+n+' '+t('תעודות|records')+' · '+famN+' '+t('בני משפחה באירוע|family event subjects'))+'"><title>'+esc(cl.groups.map(g=>pname(g.p)+' ('+g.n+' '+t('תעודות|records')+' / '+g.here.size+' '+t('בני משפחה|family')+')').join(', '))+'</title><circle cx="'+cl.x+'" cy="'+cl.y+'" r="'+radius+'"/><text x="'+cl.x+'" y="'+(cl.y-unit*1)+'" font-size="'+unit*11+'" class="geo-pin-num">'+n+'</text><text x="'+cl.x+'" y="'+(cl.y+unit*10)+'" font-size="'+unit*9+'" class="geo-pin-num">'+famN+'</text>'+(showLabel?'<text class="geo-pin-label" x="'+lx+'" y="'+cl.y+'" text-anchor="start" direction="ltr" font-size="'+unit*11+'" stroke-width="'+unit*2+'">'+esc(labelText)+'</text>':'')+'</g>'
 }).join('');
 svg.innerHTML='<defs><marker id="geo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#8d423c"/></marker></defs><g class="geo-borders"><path d="'+borderPaths+'"/></g>'+lines.map(l=>'<line class="geo-transport" x1="'+l.a[0]+'" y1="'+l.a[1]+'" x2="'+l.b[0]+'" y2="'+l.b[1]+'" marker-end="url(#geo-arrow)"/>').join('')+pins;
 const choose=ev=>{const el=ev.currentTarget,ks=el.dataset.pins.split('||');if(ks.length>1){const f=fit(groups.filter(g=>ks.includes(g.p)),aspect);S.center=[f.cx,f.cy];S.zoom=Math.min(100,base.w/Math.max(f.w/2,.45));if(S.zoom<1)S.zoom=1;paintMap(groups,es);return}S.place=ks[0];S.contextExpanded=false;S.searchOpen=false;update()};
 svg.querySelectorAll('.geo-pin').forEach(el=>{el.onclick=choose;el.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(ev)}}});
 document.querySelector('#geo-fit').onclick=()=>{S.zoom=1;S.center=null;paintMap(groups,es)};
 document.querySelector('#geo-plus').onclick=()=>{S.zoom=Math.min(100,S.zoom*1.6);paintMap(groups,es)};
 document.querySelector('#geo-minus').onclick=()=>{S.zoom=Math.max(.5,S.zoom/1.6);paintMap(groups,es)};
 let start=null,moved=false;
 svg.onpointerdown=ev=>{if(ev.target.closest('.geo-pin'))return;start=[ev.clientX,ev.clientY,...c];moved=false;svg.setPointerCapture(ev.pointerId)};
 svg.onpointermove=ev=>{if(!start)return;const f=w/svg.getBoundingClientRect().width;S.center=[start[2]-(ev.clientX-start[0])*f,start[3]-(ev.clientY-start[1])*f];moved=true;svg.setAttribute('viewBox',[S.center[0]-w/2,S.center[1]-h/2,w,h].join(' '))};
 svg.onpointerup=()=>{if(moved)paintMap(groups,es);start=null};svg.onpointercancel=()=>{start=null};
}
function activeFilters(){
 const rows=[];
 if(S.person)rows.push(['person',name(S.person)]);if(S.family)rows.push(['family',family(S.family)]);if(S.type)rows.push(['type',t(types[S.type]||S.type)]);
 if(S.from||S.to)rows.push(['years',(S.from||'…')+'–'+(S.to||'…')]);if(!S.undated&&!(S.from||S.to))rows.push(['undated',t('עם תאריך בלבד|Dated only')]);
 if(S.evidence==='direct')rows.push(['evidence',t('מקום אירוע בלבד|Event places only')]);
 return rows;
}
function resetViewport(){S.place='';S.contextExpanded=false;S.zoom=1;S.center=null;S.searchOpen=false}
function clearFilter(k){if(k==='years'){S.from='';S.to='';S.undated=true}else if(k==='undated'){S.undated=true}else if(k==='evidence'){S.evidence='all'}else S[k]='';resetViewport();sync();update()}
function selectPlace(p,groups,recenter=false){
 S.place=p;S.contextExpanded=false;S.searchOpen=false;S.search='';
 if(recenter&&G.places[p]){S.center=xy(G.places[p]);S.zoom=Math.max(1.1,S.zoom)}
 sync();update();
}
const searchNorm=x=>String(x||'').normalize('NFD').toLocaleLowerCase().replace(/[\u0300-\u036f׳’']/g,'').replace(/ł/g,'l').trim();
function placeChoices(groups){
 const q=searchNorm(S.search);
 return groups.filter(g=>g.p&&(!q||searchNorm([g.p,pname(g.p),G.places[g.p]?.[3]].join(' ')).includes(q)))
}
function renderPlaceSearch(groups){
 const choices=placeChoices(groups),box=qs('geo-place-pop'),input=qs('geo-place-search');
 if(!box||!input)return;
 input.value=S.search;
 box.hidden=!S.searchOpen;
 input.setAttribute('aria-expanded',String(S.searchOpen));
 qs('geo-place-browse').setAttribute('aria-expanded',String(S.searchOpen));
 qs('geo-places').innerHTML=(!S.search?'<button type="button" data-place="" class="'+(!S.place?'chosen':'')+'">'+t('כל המקומות|All places')+'</button>':'')+(choices.length?choices.map(g=>'<button type="button" class="'+(S.place===g.p?'chosen':'')+'" data-place="'+esc(g.p)+'"><span>'+esc(loc(g.p))+'</span><small>'+g.n+' '+t('תעודות|records')+' · '+g.here.size+' '+t('בני משפחה באירוע|family event subjects')+'</small></button>').join(''):'<p class="geo-no-places">'+t('לא נמצאו מקומות|No matching places')+'</p>');
 qs('geo-places').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>selectPlace(b.dataset.place,groups,true));
 input.oninput=ev=>{S.search=ev.target.value;S.searchOpen=true;renderPlaceSearch(groups)};
 input.onfocus=()=>{if(!S.searchOpen){S.searchOpen=true;renderPlaceSearch(groups)}};
 input.onkeydown=ev=>{if(ev.key==='Escape'){S.searchOpen=false;renderPlaceSearch(groups)}else if(ev.key==='Enter'){const c=placeChoices(groups);if(c.length){ev.preventDefault();selectPlace(c[0].p,groups,true)}}};
 qs('geo-place-browse').onclick=()=>{S.searchOpen=!S.searchOpen;renderPlaceSearch(groups)};
 qs('geo-place-pop-close').onclick=()=>{S.searchOpen=false;renderPlaceSearch(groups)};
 qs('geo-place-control').onfocusout=ev=>{if(!ev.currentTarget.contains(ev.relatedTarget)){S.searchOpen=false;renderPlaceSearch(groups)}};
}
function renderContext(selected){
 const panel=qs('geo-context');panel.hidden=!selected;
 if(!selected){qs('geo-source').innerHTML='';qs('geo-context-records').innerHTML='';return}
 panel.classList.toggle('expanded',S.contextExpanded);
 qs('geo-context-title').textContent=loc(selected.p);
 qs('geo-context-count').textContent=selected.n+' '+t('תעודות|records')+' · '+selected.here.size+' '+t('בני משפחה באירוע|family event subjects');
 qs('geo-context-toggle').setAttribute('aria-expanded',String(S.contextExpanded));
 qs('geo-context-toggle').textContent=S.contextExpanded?t('צמצום |Hide details'):t('פרטים |Details');
 const p=selected.point;
 qs('geo-source').innerHTML=(p?'<bdi>'+esc(p[3])+'</bdi> · '+ext(p[4],t('מקור גיאוגרפי|Geographic reference'))+'<br>':'')+'<small>'+selected.here.size+' '+t('בני משפחה במפורש באירוע; |family members explicitly tied to events; ')+selected.related.size+' '+t('מוזכרים בתעודות (לא בהכרח נכחו).|named in linked records (not necessarily present).')+'</small>';
 const preview=[...new Map(selected.items.map(e=>[e.r.id,e])).values()].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).slice(0,3);
 qs('geo-context-records').innerHTML=preview.map(e=>'<a href="#doc/'+esc(e.r.id)+'"><bdi>'+fmt(e.date)+'</bdi><span>'+esc(t(e.r.title))+'</span></a>').join('');
 qs('geo-context-toggle').onclick=()=>{S.contextExpanded=!S.contextExpanded;renderContext(selected)};
 qs('geo-context-close').onclick=()=>{S.place='';S.contextExpanded=false;update()};
 qs('geo-context-all').onclick=()=>qs('geo-timeline-heading').scrollIntoView({behavior:'smooth',block:'start'});
}
function update(){
 const all=build(), es=all.filter(e=>matchEvent(e)), groups=byPlace(es);
 if(S.place&&!groups.some(g=>g.p===S.place))S.place='';
 const selected=S.place&&groups.find(g=>g.p===S.place);
 qs('geo-summary').textContent=groups.filter(g=>g.point).length+' '+t('מקומות במפה|mapped places')+' · '+new Set(es.map(e=>e.r.id)).size+' '+t('תעודות|records')+' · '+groups.filter(g=>!g.point).length+' '+t('ללא נקודה מדויקת|without a precise pin');
 const chips=activeFilters();
 qs('geo-filter-count').textContent=chips.length?String(chips.length):'';
 qs('geo-chips').innerHTML=chips.map(([k,l])=>'<button type="button" data-geo-clear="'+k+'" aria-label="'+esc(t('הסר מסנן: |Remove filter: ')+l)+'">'+esc(l)+' <span aria-hidden="true">×</span></button>').join('');
 qs('geo-chips').hidden=!chips.length;
 qs('geo-chips').querySelectorAll('[data-geo-clear]').forEach(b=>b.onclick=()=>clearFilter(b.dataset.geoClear));
 const chosenPeriod=periods.find(([id,lab,a,b])=>String(S.from)===String(a)&&String(S.to)===String(b));
 qs('geo-period-current').textContent=chosenPeriod?t(chosenPeriod[1]):(S.from||'…')+'–'+(S.to||'…');
 qs('geo-period-chart').innerHTML=periods.map(([id,lab,a,b])=>{let n=new Set(all.filter(e=>matchEvent(e,true)&&(!id||(asYear(e.date)&&+asYear(e.date)>=a&&(!b||+asYear(e.date)<=b)))).map(e=>e.r.id)).size;return '<button type="button" data-period="'+id+'" aria-pressed="'+(chosenPeriod?.[0]===id)+'" class="'+(chosenPeriod?.[0]===id?'chosen':'')+'"><span>'+t(lab)+'</span><strong>'+n+'</strong><small>'+a+(b?'–'+b:id?'＋':'')+'</small></button>'}).join('');
 qs('geo-period-chart').querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{const p=periods.find(x=>x[0]===b.dataset.period);S.from=p[2];S.to=p[3];S.undated=!p[0];resetViewport();sync();update()});
 renderPlaceSearch(groups);renderContext(selected);
 qs('geo-timeline-heading').textContent=selected?t('ציר הזמן · |Timeline · ')+pname(selected.p):t('ציר הזמן ותעודות המקור|Timeline & source records');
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
function sync(){
 for(const k of ['person','family','type','evidence','from','to']){const el=qs('geo-'+k);if(el)el.value=S[k]}
 qs('geo-undated').checked=S.undated;
}
window.renderGeography=function(slug){
 if(mapResize){mapResize.disconnect();mapResize=null}
 if(slug!==S.lastSlug){S.person=slug&&Object.hasOwn(PEOPLE,slug)?slug:'';resetViewport();S.lastSlug=slug}
 S.searchOpen=false;
 const mobile=typeof matchMedia==='function'&&matchMedia('(max-width:700px)').matches;
 if(S.periodOpen===null)S.periodOpen=!mobile;
 const keys=Object.keys(PEOPLE).filter(k=>personCategory[k]==='family'||k===S.person).sort((a,b)=>name(a).localeCompare(name(b)));
 const branches=[...new Set(RECORDS.flatMap(r=>r.families||[]))].sort();
 main.innerHTML='<div class="geo-shell"><section class="geo-heading"><h1>'+t('מפת המשפחה וציר הזמן|Family map & timeline')+'</h1><p>'+t('מקומות, תקופות ותעודות המקור במבט אחד.|Places, periods and source records at a glance.')+'</p></section>'+
 '<div class="geo-toolbar"><div id="geo-place-control" class="geo-place-control"><div class="geo-search-box"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input type="search" id="geo-place-search" autocomplete="off" placeholder="'+t('חיפוש מקום במפה|Find a place on the map')+'" aria-label="'+t('חיפוש מקום|Find a place')+'" aria-expanded="false" aria-controls="geo-place-pop"><button id="geo-place-browse" type="button" aria-label="'+t('רשימת מקומות|Browse places')+'" aria-expanded="false" title="'+t('רשימת מקומות|Browse places')+'">⌄</button></div><div id="geo-place-pop" hidden><div class="geo-pop-heading"><strong>'+t('מקומות בתוצאות|Places in results')+'</strong><button type="button" id="geo-place-pop-close" aria-label="'+t('סגור חיפוש|Close search')+'">×</button></div><div id="geo-places"></div></div></div>'+
 '<button id="geo-filter-open" class="geo-filter-open" type="button"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>'+t('מסננים|Filters')+' <span id="geo-filter-count"></span></button><span id="geo-summary" aria-live="polite"></span></div><div id="geo-chips" class="geo-chips" hidden></div>'+
 '<dialog id="geo-filter-dialog" aria-labelledby="geo-filter-heading"><div class="geo-drawer"><div class="geo-drawer-heading"><h2 id="geo-filter-heading">'+t('סינון המפה|Map filters')+'</h2><button type="button" id="geo-filter-close" aria-label="'+t('סגירה|Close')+'">×</button></div><p>'+t('המסננים משפיעים על המפה, התקופות וציר הזמן.|Filters apply to the map, periods and timeline.')+'</p><section class="geo-filters">'+field('geo-person','אדם|Person',keys,name,S.person)+field('geo-family','ענף משפחתי|Family branch',branches,family,S.family)+field('geo-type','סוג אירוע / תעודה|Event / record type',Object.keys(types),k=>t(types[k]),S.type)+'<div class="geo-year-fields"><label>'+t('משנה|From year')+'<input type="number" min="1500" max="2100" id="geo-from" placeholder="1800"></label><label>'+t('עד שנה|To year')+'<input type="number" min="1500" max="2100" id="geo-to" placeholder="2000"></label></div><label>'+t('אופן התיעוד|Evidence')+'<select id="geo-evidence"><option value="all">'+t('כולל אזכורים|Include mentions')+'</option><option value="direct" '+(S.evidence==='direct'?'selected':'')+'>'+t('מקום אירוע שצוין בלבד|Event places only')+'</option></select></label><label class="geo-check"><input type="checkbox" id="geo-undated">'+t('כלול ללא תאריך|Include undated')+'</label></section><div class="geo-drawer-actions"><button type="button" id="geo-reset">'+t('ניקוי מסננים|Reset filters')+'</button><button type="button" id="geo-apply">'+t('הצגת המפה|Show map')+'</button></div></div></dialog>'+
 '<details id="geo-periods" class="geo-periods" '+(S.periodOpen?'open':'')+'><summary><span>'+t('תקופה|Period')+'</span><b id="geo-period-current"></b><span class="geo-period-caret" aria-hidden="true">⌄</span></summary><div id="geo-period-chart" class="geo-period-chart" aria-label="'+t('סינון לפי תקופה|Filter by period')+'"></div></details>'+
 '<div class="geo-map-card"><div class="geo-map-stage"><svg id="geo-map" role="group" aria-label="'+t('מפה אינטראקטיבית של המקומות בתעודות|Interactive map of record places')+'" xmlns="http://www.w3.org/2000/svg"></svg>'+
 '<div class="geo-map-actions"><button id="geo-plus" type="button" aria-label="'+t('הגדלה|Zoom in')+'">＋</button><button id="geo-minus" type="button" aria-label="'+t('הקטנה|Zoom out')+'">−</button><button id="geo-fit" type="button" title="'+t('כל המפה|Fit map')+'" aria-label="'+t('כל המפה|Fit map')+'">⌖</button></div>'+
 '<section id="geo-context" class="geo-context" hidden aria-label="'+t('פרטי מקום מסומן|Selected place details')+'"><div class="geo-context-head"><div><h2 id="geo-context-title"></h2><div id="geo-context-count"></div></div><button id="geo-context-close" type="button" aria-label="'+t('סגירת המקום|Clear selected place')+'">×</button></div><button id="geo-context-toggle" type="button" aria-expanded="false" aria-controls="geo-context-body"></button><div id="geo-context-body"><div id="geo-source"></div><div class="timeline geo-context-records" id="geo-context-records"></div><button type="button" id="geo-context-all">'+t('כל התעודות בציר הזמן ↓|All records on timeline ↓')+'</button></div></section></div>'+
 '<div class="geo-map-caption"><div class="geo-legend"><span><i class="solid"></i>'+t('אירועים עם בני משפחה (תעודות / אנשים)|Family events (records / people)')+'</span><span><i class="outline"></i>'+t('אזכור / מקור בלבד|Mention / source only')+'</span><span><i class="route"></i>'+t('שילוח מתועד, לא מסלול מדויק|Documented transport, not exact route')+'</span></div><small>'+t('גבולות בני זמננו, להמחשה; מיקום ברמת יישוב, לא כתובות.|Modern borders for orientation; town-level locations, not addresses.')+' '+ext('https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth')+'</small></div></div>'+
 '<div class="geo-timeline-head"><h2 id="geo-timeline-heading">'+t('ציר הזמן ותעודות המקור|Timeline & source records')+'</h2><details class="geo-method"><summary>'+t('איך לקרוא את ציר הזמן|How to read the timeline')+'</summary><p>'+t('התאריכים הם תאריכי אירוע או פרסום, לא תאריך הדיווח. מקום יכול להיות אזכור בלבד, ואינו מוכיח שהאדם היה שם. מקומות שאי אפשר לזהות בוודאות מופיעים ברשימה בלבד. תעודה אחת עשויה לתעד יותר מאירוע אחד. קו תנועה מופיע רק כאשר המקור מציין שילוח במפורש.|Dates are event or publication dates, not registration dates. A place mention does not establish a person was there. Unresolved places are listed without a pin. One record may document multiple events. Movement lines appear only for explicitly recorded transport.')+'</p></details></div><section id="results" class="timeline"><div id="geo-timeline"></div></section></div>';
 sync();
 const drawer=qs('geo-filter-dialog');
 qs('geo-filter-open').onclick=()=>{S.searchOpen=false;qs('geo-place-pop').hidden=true;drawer.showModal()};
 qs('geo-filter-close').onclick=qs('geo-apply').onclick=()=>drawer.close();
 drawer.onclick=ev=>{if(ev.target!==drawer)return;const r=drawer.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)drawer.close()};
 ['person','family','type','evidence'].forEach(k=>qs('geo-'+k).onchange=ev=>{S[k]=ev.target.value;resetViewport();update()});
 ['from','to'].forEach(k=>qs('geo-'+k).onchange=ev=>{S[k]=ev.target.value;S.undated=false;resetViewport();sync();update()});
 qs('geo-undated').onchange=ev=>{S.undated=ev.target.checked;update()};
 qs('geo-reset').onclick=()=>{Object.assign(S,{person:'',family:'',type:'',from:'',to:'',undated:true,evidence:'all',place:'',zoom:1,center:null,contextExpanded:false,search:'',searchOpen:false});sync();update()};
 qs('geo-periods').ontoggle=ev=>{S.periodOpen=ev.currentTarget.open};
 update();
 if(typeof ResizeObserver==='function'){
  const svg=qs('geo-map');mapResize=new ResizeObserver(()=>{if(!svg.isConnected){mapResize?.disconnect();return}const es=build().filter(e=>matchEvent(e));paintMap(byPlace(es),es)});
  mapResize.observe(svg);
 }
};
})();