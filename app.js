'use strict';
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const byId=Object.fromEntries(RECORDS.map(r=>[r.id,r]));
const kind={testimony:'עדות משפחתית|Family testimony',pressSummary:'עיתונות · סיכום|Press · summary',primary:'תעודה מקורית|Original record',secondary:'תקציר תרגום משני|Secondary translation digest',book:'ספר היסטורי · סיכום|Historical book · summary',excerpt:'קטע נבחר|Selected extract',press:'עיתונות · קטע מתורגם|Press · translated excerpt',ocr:'אינדקס / OCR · סיכום|Index / OCR · summary',summary:'פענוח חלקי · סיכום|Partial reading · summary',index:'אינדקס או תמצית בלבד|Index or abstract only'};
const types={B:'לידה|Birth',D:'פטירה|Death',M:'נישואין|Marriage',R:'מרשם תושבים|Population register',C:'מפקד|Census',T:'שילוח|Transport',L:'ספרות|Book',A:'מסמך רשמי|Official document',P:'עיתונות ומדריכים|Press and directories'};
const roles={a:'ברשימה|Listed',child:'ילד/ה|Child',deceased:'נפטר/ת|Deceased',k:'ילד/ה|Child',f:'אב|Father',m:'אם|Mother',w:'עד|Witness',r:'מצהיר|Declarant',son:'בן|Son',n:'אזכור|Mention',g:'חתן|Groom',b:'כלה|Bride',h:'בעל|Husband',v:'בן/בת זוג שנפטרו|Late spouse',t:'רב|Rabbi',motherDeclarant:'אם ומצהירה|Mother and declarant',fBride:'אבי הכלה|Bride’s father',mBride:'אם הכלה|Bride’s mother',fGroom:'אבי החתן|Groom’s father',mGroom:'אם החתן|Groom’s mother'};
const cities={'Ozorków':'אוזורקוב',Poland:'פולין',Garwolin:'גרבולין',Gniewoszów:'גנייבושוב',Lublin:'לובלין',Israel:'ישראל','Łódź':'לודז׳',Lutomiersk:'לוטומיירסק',Stryków:'סטריקוב',Przedbórz:'פשדבוז׳',Koziegłowy:'קוז׳יגלובי',Tomaszów:'טומשוב','Rudnik Wielki':'רודניק ויילקי','Rawa Mazowiecka':'ראווה מזובייצקה',Żarki:'ז׳ארקי',Poznań:'פוזנן',Ujazd:'אויאזד',Bruxelles:'בריסל',Auschwitz:'אושוויץ',Köln:'קלן',Mogielnica:'מוגיילניצה',Błaszki:'בלאשקי',Bałuty:'באלוטי',Łuków:'לוקוב',Grodziec:'גרודז׳ייץ',Kłodawa:'קלודבה',Piotrków:'פיוטרקוב'};
const fam={Szumiraj:'שומיראי',Gutman:'גוטמן',Jakubowicz:'יעקובוביץ׳',Bankier:'בנקייר',Liebhaber:'ליבהבר',Cymerman:'צימרמן',Turner:'טורנר',Wagowski:'וגובסקי',Perel:'פרל',Tobiasz:'טוביאש',Poznerson:'פוזנרסון',Auerbach:'אורבך',Wajsman:'וייסמן',Blumenstein:'בלומנשטיין',Izraelewicz:'איזראליביץ׳',Szulmeister:'שולמייסטר',Zilberszatz:'זילברשץ',Hofman:'הופמן',Breuer:'ברויאר',Kantorowicz:'קנטורוביץ׳',Weksler:'וקסלר',Engel:'אנגל',Liberman:'ליברמן',Wołkowicz:'וולקוביץ׳',Frenkel:'פרנקל',Goldberg:'גולדברג',Korek:'קורק',Szpiro:'שפירו'};
let lang=0,zoom=1,route,slug;
const filters={records:{},press:{},people:{category:'family'}};
const t=s=>Array.isArray(s)?s[lang]:s.split('|')[lang]||s;
const name=k=>t(PEOPLE[k].name);
const city=k=>lang?k:cities[k]||k;
const family=k=>lang?k:fam[k]||k;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05bd׳״'’"]/g,'').replaceAll('ł','l').replace(/[-־.·,#]/g,' ').replace(/\s+/g,' ').trim();
const ext=(href,str)=>'<a class="ext" target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+esc(str)+' ↗</a>';
const person=k=>'<a href="#person/'+k+'">'+esc(name(k))+'</a>';
const role=p=>t(roles[p.role])+(p.probable?' · '+t('זיהוי משוער|Tentative match'):'');
const pin=RECORDS.filter(r=>r.scan);
const uniq=xs=>[...new Set(xs)].sort((x,y)=>x.localeCompare(y,lang?'en':'he'));
const entries=k=>RECORDS.filter(a=>a.people.some(p=>p.person===k));
const keyDate=r=>r.event||r.publication?.date||r.written||r.year||'';
const years=r=>uniq([r.event,r.written,r.publication?.date,...(r.years||[]),...(r.milestones||[]).map(x=>x.date)].filter(Boolean).map(x=>x.slice(0,4)));
const date=x=>x?'<bdi>'+(x.endsWith('?')?'≈ ':'')+x.replace('?','').split('-').reverse().join('.')+'</bdi>':'—';
const code=r=>'<bdi class="mono">'+r.id+'</bdi>';
const nav={records:'תעודות|Records',people:'אנשים|People',tree:'עץ משפחה|Family tree',map:'מפה וציר זמן|Map & timeline',press:'עיתונות|Press',research:'מחקר ומקורות|Research'};
const title=r=>t(r.title);
const btnPrint=()=>'<button class="print">'+t('הדפסה / PDF|Print / PDF')+'</button>';
const match=(s,q)=>norm(q||'').split(' ').every(w=>norm(s).includes(w));
function select(id,label,list,format,selected,all=true){
 return '<label>'+label+'<select id="'+id+'">'+(all?'<option value="">'+t('הכול|All')+'</option>':'')+list.map(k=>'<option value="'+esc(k)+'" '+(selected===k?'selected':'')+'>'+esc(format(k))+'</option>').join('')+'</select></label>';
}
const listNames=keys=>keys.sort((a,b)=>name(a).localeCompare(name(b),lang?'en':'he'));
function render(){
 [route,slug]=location.hash.slice(1).split('/');route=route||'records';
 document.documentElement.lang=lang?'en':'he';document.documentElement.dir=lang?'ltr':'rtl';
 $('header').innerHTML='<div class="bar"><a class="brand" href="#records"><span class="brand-mark" aria-hidden="true">✧</span><span class="brand-names">'+t('וגובסקי · פרל<br>צימרמן · גולדברג|Wagowski · Perel<br>Cymerman · Goldberg')+'</span></a><nav>'+Object.entries(nav).map(([k,v])=>'<a '+((route===k||route==='person'&&k==='people'||route==='doc'&&k===(byId[slug]?.type==='P'?'press':'records'))?'aria-current="page"':'')+' href="#'+(k==='tree'&&route==='person'&&Object.hasOwn(PEOPLE,slug)?'tree/'+esc(slug):k)+'">'+t(v)+'</a>').join('')+'</nav><button id="lang">'+t('English|עברית')+'</button></div>';
 $('#lang').onclick=()=>{lang=1-lang;try{localStorage.setItem('wagLang',lang)}catch{}render()};
 $('footer').innerHTML=''+t('וגובסקי · פרל · צימרמן · גולדברג|Wagowski · Perel · Cymerman · Goldberg')+' &nbsp; '+t('מהדורה ציבורית|Public edition')+' · <a href="#research">'+t('מקורות ושימוש|Sources and use')+'</a>';
 if(route==='doc'&&Object.hasOwn(byId,slug))documentPage(byId[slug]);
 else if(route==='person'&&Object.hasOwn(PEOPLE,slug))profile(slug);
 else if(route==='research')research();
 else if(route==='tree')tree();
 else if(route==='map')renderGeography(slug);
 else {if(!Object.hasOwn(filters,route))route='records';catalog()}
 document.title=$('h1').innerText.replaceAll('\n',' ')+' · '+t('ארכיון משפחתי|Family archive');
 document.querySelectorAll('.print').forEach(b=>b.onclick=()=>window.print());
}
const docLabels={B:'תעודת לידה|Birth certificate',D:'תעודת פטירה|Death certificate',M:'תעודת נישואין|Marriage certificate',R:'מרשם תושבים|Population register',C:'מפקד אוכלוסין|Census',L:'ספר היסטורי|Historical book',P:'עיתונות|Press record',A:'מסמך רשמי|Official document',T:'רשימת שילוח|Transport list'};
function documentLabel(r){
 if(r.kind==='testimony')return t('עדות משפחתית|Family testimony');
 if(r.kind==='index'&&['B','D','M'].includes(r.type))return t({B:'רישום לידה|Birth index',D:'רישום פטירה|Death index',M:'רישום נישואין|Marriage index'}[r.type]);
 return t(docLabels[r.type]||'תעודה|Record');
}
function fitPeopleDocs(){
 for(const el of main.querySelectorAll('.person-docs')){
  const labels=entries(el.dataset.person).map(documentLabel), distinct=[...new Set(labels)], more=t('ותעודות נוספות|and more records');
  if(!labels.length){el.textContent='';continue}
  const full=labels.join(' · ');
  el.title=full;
  const base=labels.length===2&&distinct.length===1?[distinct[0]+' ×2']:distinct.slice(0,2);
  const limit=labels.length>2;
  function show(n){const shown=base.slice(0,n);const truncated=limit||n<base.length; el.textContent=shown.join(' · ')+(truncated?(shown.length?' · ':'')+more:'')}
  show(base.length);
  if(el.scrollWidth>el.clientWidth&&base.length>1)show(1);
  if(el.scrollWidth>el.clientWidth&&labels.length>1)show(0);
 }
}
window.addEventListener('resize',()=>{if(route==='people')fitPeopleDocs()});

/* Catalogue classification is derived from evidence, not surname spelling.
   Anchors are family members identified by the researcher; these are IDs,
   not additional family-tree relationships. A probable path is never promoted
   to a confirmed path. Direct unambiguous roles in original civil records
   supplement the structured graph for the catalogue only. */
const familyAnchors=['j','p','cd','mp','dp','sl','motel-cymerman','frida-goldberg','moshe-cymerman','szyja-salek-bankier','dvora-perel-szulmajster','rt','ft','sofi','avraham','albert'];
function classifyPeople(people,records){
 const keys=Object.keys(people),confirmed=new Set(familyAnchors.filter(k=>Object.hasOwn(people,k)));
 const graph=new Map(keys.map(k=>[k,new Set()])),related=new Set(),roles=new Map(keys.map(k=>[k,new Set()]));
 const link=(a,b)=>{if(a!==b&&graph.has(a)&&graph.has(b)){graph.get(a).add(b);graph.get(b).add(a)}};
 for(const record of records){
  for(const p of record.people||[])if(roles.has(p.person))roles.get(p.person).add(p.role);
  for(const rel of record.relations||[]){
   const ids=[...rel.pair,...rel.children].filter(k=>graph.has(k));ids.forEach(k=>related.add(k));
   if(rel.probable===false)for(let i=1;i<ids.length;i++)link(ids[0],ids[i]);
  }
  if(record.kind!=='primary')continue;
  const byRole=(...r)=>record.people.filter(p=>p.probable===false&&r.includes(p.role)).map(p=>p.person);
  const only=(...r)=>{const a=byRole(...r);return a.length===1?a[0]:null};
  const direct=(a,b)=>{
   if(!a||!b)return;
   const ambiguous=(record.relations||[]).some(rel=>rel.probable&&[...rel.pair,...rel.children].includes(a)&&[...rel.pair,...rel.children].includes(b));
   if(!ambiguous)link(a,b);
  };
  if(record.type==='B'){
   const child=only('child','k','son');for(const k of byRole('f','m','motherDeclarant'))direct(child,k);
  }else if(record.type==='M'){
   const groom=only('g','groom'),bride=only('b','bride');direct(groom,bride);
   for(const k of byRole('fGroom','mGroom'))direct(groom,k);
   for(const k of byRole('fBride','mBride'))direct(bride,k);
  }else if(record.type==='D'){
   const subject=only('deceased');for(const k of byRole('f','m','h','v','widower','child','k','son'))direct(subject,k);
  }
 }
 const queue=[...confirmed];
 for(let i=0;i<queue.length;i++)for(const k of graph.get(queue[i]))if(!confirmed.has(k)){confirmed.add(k);queue.push(k)}
 return Object.fromEntries(keys.map(k=>{
  if(confirmed.has(k))return [k,'family'];
  const r=[...roles.get(k)];
  // A declarant alone can be a relative. Only witness/official-only roles,
  // with at least an explicit witness or rabbi role, enter the third list.
  return [k,!related.has(k)&&r.some(x=>x==='w'||x==='t')&&r.every(x=>['w','t','r'].includes(x))?'document':'pending'];
 }));
}
const personCategory=classifyPeople(PEOPLE,RECORDS);
const categoryLabels={family:'בני משפחה|Family members',pending:'קשר משפחתי בבדיקה|Family link under review',document:'דמויות בתעודות|People in records'};
const categoryCounts=Object.fromEntries(Object.keys(categoryLabels).map(c=>[c,Object.values(personCategory).filter(x=>x===c).length]));
const categoryTag=k=>'<small class="person-category category-'+personCategory[k]+'">'+t(categoryLabels[personCategory[k]])+'</small>';
function categoryButtons(current){
 return '<div class="people-categories" role="group" aria-label="'+t('סוג דמות|Person category')+'">'+Object.entries(categoryLabels).map(([k,label])=>'<button type="button" data-category="'+k+'" aria-pressed="'+(k===current)+'">'+t(label)+' <span class="category-count">'+categoryCounts[k]+'</span></button>').join('')+'</div><p class="category-explanation" id="category-explanation"></p>';
}
const categoryDescriptions={family:'קרובים ובני זוג שקשרם נתמך במקורות או בזיהוי משפחתי מפורש.|Relatives and spouses linked by evidence or explicit family identification.',pending:'דמויות שקשרן לענף המשפחה עדיין לא אומת. אין להסיק מקריאת שם המשפחה בלבד.|People whose connection to this family remains unverified. A shared surname alone is not proof.',document:'עדים, רבנים ודמויות בתעודות שאין להן קשר משפחתי מתועד בשלב זה.|Witnesses, rabbis and other document participants with no documented family link at present.'};

function catalog(){
 const f=filters[route], people=route==='people',press=route==='press',all=press?RECORDS.filter(a=>a.type==='P'):RECORDS;
 const hero=route==='records', defaultSort=hero?'old':'featured', order=f.sort||defaultSort;if(people&&!Object.hasOwn(categoryLabels,f.category||''))f.category='family';
 main.innerHTML=(hero?'<section class="hero"><div><small>'+t('אוספים משפחתיים  /  פולין ובלגיה|FAMILY COLLECTIONS  /  POLAND & BELGIUM')+'</small><h1>'+t('<span class="hero-label">ארכיון שורשים למשפחות</span>וגובסקי · פרל<br>צימרמן · גולדברג|<span class="hero-label">Family Roots Archive</span>Wagowski · Perel<br>Cymerman · Goldberg')+'</h1><p>'+RECORDS.length+t(' פריטים · | records · ')+categoryCounts.family+t(' בני משפחה · | family members · ')+Object.keys(PEOPLE).length+t(' אנשים מתועדים| people documented')+'</p></div><a href="#tree/p"><span>'+t('לעץ המשפחה|Explore the family tree')+' ↗</span></a></section>':'<h1>'+t(nav[route])+'</h1><p>'+t(press?'מודעות, מדריכי עסקים ועיתונות היסטורית. הכותרות תיאוריות. תאריך הפרסום מופיע לצד שם המקור.|Notices, directories and historical press. Titles are editorial. Publication dates appear beside each source.':'בחרו שם כדי לעיין בציר הזמן ובתעודות.|Select a name to explore the timeline and records.')+'</p>')+
 (people?'':'<details class="filter-panel" id="filter-panel" '+(f.open?'open':'')+'><summary><span>'+t('חיפוש וסינון|Search and filters')+'</span><small id="filter-active"></small><span class="filter-toggle" aria-hidden="true"></span></summary>')+'<section class="filters"><label>'+t(people?'חיפוש אנשים|People search':'חיפוש חופשי|Search')+'<input type="search" id="q" value="'+esc(f.q||'')+'" placeholder="'+t(people?'שם או כינוי…|Name or alias…':'שם, מקום, מספר תעודה…|Name, place, record number…')+'"></label>'+
 (people?'':select('person',t('אדם|Person'),listNames(uniq(all.flatMap(a=>a.people.map(x=>x.person)))),name,f.person)+select('family',t('משפחה|Family'),uniq(all.flatMap(a=>a.families)),family,f.family)+select('place',t('מקום|Place'),uniq(all.flatMap(a=>a.places)),city,f.place)+select('year',t('שנה|Year'),uniq(all.flatMap(years)).reverse(),x=>x,f.year)+(press?select('journal',t('פרסום|Publication'),uniq(all.map(a=>a.publication.journal)),x=>x,f.journal):select('type',t('סוג|Type'),Object.keys(types),x=>t(types[x]),f.type)))+'</section>'+(people?categoryButtons(f.category):'</details>')+
 '<div class="line"><h2 id="count" aria-live="polite"></h2><button id="reset">'+t(people?'ניקוי חיפוש|Clear search':'ניקוי סינון|Reset filters')+'</button>'+(people?'':select('sort',t('מיון|Order'),(hero?['old','new','featured']:['featured','old','new']),x=>t({featured:'נבחרים תחילה|Featured first',old:'מהישן לחדש|Oldest first',new:'מהחדש לישן|Newest first'}[x]),order,false))+'</div><section id="results"></section>';
 function results(){
 let html='',n=0;
 if(people){
 const matching=Object.keys(PEOPLE).filter(k=>match(PEOPLE[k].name.join(' ')+' '+(PEOPLE[k].aliases||''),f.q)),ids=listNames(matching.filter(k=>personCategory[k]===f.category));
 main.querySelectorAll('[data-category]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.category===f.category));b.querySelector('.category-count').textContent=matching.filter(k=>personCategory[k]===b.dataset.category).length});
 $('#category-explanation').textContent=t(categoryDescriptions[f.category])+(f.q?' '+t('המספרים בכפתורים מציינים התאמות לחיפוש בכל קטגוריה.|The category buttons show matching results in each category.'): '');
 n=ids.length;html='<div class="grid">'+ids.map(k=>'<a href="#person/'+k+'"><strong>'+esc(name(k))+'</strong><small>'+esc(PEOPLE[k].name[1-lang])+'</small>'+categoryTag(k)+'<small class="person-docs" data-person="'+esc(k)+'"></small><b>'+entries(k).length+'</b></a>').join('')+'</div>'
 }else{
 const items=all.filter(a=>(!f.person||a.people.some(p=>p.person===f.person))&&(!f.family||a.families.includes(f.family))&&(!f.place||a.places.includes(f.place))&&(!f.year||years(a).includes(f.year))&&(!f.type||a.type===f.type)&&(!f.journal||a.publication.journal===f.journal)&&(!f.q||match([a.id,a.number,a.source,...a.title,...a.places,...a.places.map(c=>cities[c]),...a.families,...a.families.map(c=>fam[c]),...a.text,...years(a),...a.people.flatMap(p=>[...PEOPLE[p.person].name,PEOPLE[p.person].aliases])].join(' '),f.q)));
 n=items.length;
 const featured=['WA-1915-B151','WA-1915-B152','WA-1912-M440','WA-78-R664','WA-1921-M247','WA-1911-M443','WA-lodz-C224'];
 const weight=a=>featured.includes(a.id)?featured.indexOf(a.id):100;
 items.sort((a,b)=>(f.sort||defaultSort)==='new'?keyDate(b).localeCompare(keyDate(a)):(f.sort||defaultSort)==='old'?(keyDate(a)||'z').localeCompare(keyDate(b)||'z'):weight(a)-weight(b));
 html=items.map(r=>row(r)).join('')
 }
 const active=Object.entries(f).filter(([k,v])=>k!=='sort'&&k!=='open'&&v).length;
 if(!people)$('#filter-active').textContent=active?active+t(' מסננים פעילים| active filters'):'';
 $('#count').textContent=people?(f.q?n+t(' מתוך | of ')+categoryCounts[f.category]:n)+ ' · '+t(categoryLabels[f.category]):n+t(' תוצאות| results');
 $('#results').innerHTML=n?html:'<p>'+t('אין התאמה. נסו כתיב אחר או הסירו מסנן.|No matches. Try another spelling or clear a filter.')+'</p>';
 if(people)fitPeopleDocs();
 }
 main.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{f[el.id]=el.value;results()});
 if(people)main.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{f.category=b.dataset.category;results()});
 else $('#filter-panel').ontoggle=e=>{f.open=e.target.open};
 $('#reset').onclick=()=>{filters[route]=people?{category:f.category}:{open:f.open};catalog()};results();
}
function row(r,p){
 return '<a class="row" href="#doc/'+r.id+'"><span class="type">'+t(types[r.type])+(r.number?' <bdi>№ '+esc(r.number)+'</bdi>':'')+'</span><div><strong>'+esc(title(r))+'</strong><small>'+(p?esc(role(p))+' · ':'')+esc(r.publication?r.source:r.places.map(city).slice(0,2).join(' · '))+'</small></div><div>'+date(r.publication?.date||keyDate(r))+'<small>'+t(kind[r.kind])+'</small></div><span class="arrow">'+t('←|→')+'</span></a>';
}
function info(k,v){return '<div><small>'+t(k)+'</small>'+v+'</div>'}
function documentPage(r){
 const pub=r.publication, origin=returnOrigins.get('#doc/'+r.id), back=origin?.from||'#'+(pub?'press':'records'), backLabel=back.startsWith('#person/')?t('חזרה לאדם|Back to person'):t('חזרה לקטלוג|Back to catalogue');
 main.innerHTML='<div class="line"><a class="return-link" href="'+esc(back)+'">'+backLabel+'</a>'+code(r)+btnPrint()+'</div><div class="kicker">'+t(types[r.type])+(r.number?' · <bdi>№ '+esc(r.number)+'</bdi>':'')+' · '+t(kind[r.kind])+'</div><h1>'+esc(title(r))+'</h1>'+
 '<div class="facts">'+info(r.planned?'מועד מתוכנן|Planned date':'מועד האירוע|Event date',date(r.event))+info('כתיבה או רישום|Written or registered',date(r.written))+ (pub?info('פרסום|Published',date(pub.date)):'')+(r.year?info('שנת האינדקס|Index year',date(r.year)):'')+info('ודאות ומקור|Evidence',t(({testimony:'עדות משפחתית, ללא תעודה מקורית|Family testimony, no original act',pressSummary:'תקריב ואינדקס|Clipping and index',primary:r.scan?'מקור מצולם|Scanned original':'על פי המקור|Based on original',ocr:'טעון אימות בצילום|Image check pending',index:'מקור עקיף|Indirect source',summary:'פענוח חלקי|Partial reading',book:'עדות משנית|Secondary account',secondary:'תרגום עקיף|Indirect translation',press:'קטע מאונדקס ותקריב|Index and clipping',excerpt:'קטע נבחר|Extract'})[r.kind]))+info('מקומות|Places',esc(r.places.map(city).join(' · ')||'—'))+info('מקור|Source','<bdi>'+esc(r.source)+'</bdi>')+'</div>'+
 '<div class="compare '+(r.scan?'':'noimg')+'">'+(r.scan?'<aside><div class="line"><b>'+t(r.kind==='book'?'צילום הספר|Book scan':'צילום המקור|Source scan')+'</b><button id="expand">'+t('הגדלה ⤢|Enlarge ⤢')+'</button></div><button class="sheet" aria-label="'+t('הגדלת צילום|Enlarge scan')+'"><img src="'+r.scan+'" alt="'+esc(title(r))+'"></button><small class="credit">'+(r.scanCredit?esc(t(r.scanCredit))+'<br>'+ext(r.scanCreditUrl,t(r.scanCreditLabel)):'<bdi>Archiwum Państwowe w Łodzi · Polskie Towarzystwo Genealogiczne</bdi><br>'+ext(r.links.Metryki,'Metryki · '+r.source)+' · '+t('קטע מן הסריקה|Scan detail'))+'</small></aside>':'')+
 '<article><h2>'+t(({testimony:'עדות המשפחה|Family testimony',pressSummary:'סיכום ההודעה|Notice summary',secondary:'תמצית מתרגום אנגלי|Summary of an English translation',summary:'סיכום הממצא|Record summary',index:'פרטי ההפניה|Index details',ocr:'סיכום לפי טקסט מאונדקס|Summary from indexed text',book:'תמצית היסטורית|Historical summary',press:'תרגום הקטע הרלוונטי|Relevant excerpt',excerpt:'תקציר נבחר|Selected summary'})[r.kind]||'תרגום לעברית|English translation')+'</h2>'+
 (!r.scan?'<p class="hint">'+t(r.kind==='secondary'?'המקור אינו מצורף. התמצית מבוססת על תרגום קודם.|The original is unavailable. This summary draws on an earlier translation.':r.kind==='ocr'?'לפי טקסט מאונדקס. לא אומתה כאן תמונת העמוד המלאה.|Based on indexed text. Full page image has not been verified here.':r.withheld?'צילום המקור נשמר באוסף הפרטי. כאן מובא הטקסט בלבד. ניתן לפנות גם לאביב מצא לצפייה בתעודה, בכפוף לזכויות המקור.|The scan remains in the private collection. This edition provides the text only. Aviv Matsa may also be contacted to view the document, subject to source rights.':'הפריט מוצג ללא צילום. ראו את פרטי המקור בהמשך.|No image is reproduced. See source details below.')+'</p>':'')+
 '<div class="translation">'+esc(t(r.text))+'</div></article></div>'+
 '<section class="notes"><h2>'+t('הערת מחקר והצלבה|Research and comparison')+'</h2><p>'+esc(t(r.notes))+'</p>'+(r.researchAssessment?'<div class="research-assessment"><h3>'+t('פער הזמן עד לדיווח|Time to reporting')+'</h3><p>'+esc(t(r.researchAssessment.delay))+'</p><h3>'+t('הצלבת ראיות ומשקל המקורות|Corroboration and evidentiary weight')+'</h3><p>'+esc(t(r.researchAssessment.evidence))+'</p></div>':'')+'</section>'+
 '<div class="meta"><section><h2>'+t('אנשים ותפקידים|People and roles')+'</h2>'+r.people.map(p=>'<div class="pair">'+person(p.person)+'<small>'+role(p)+'</small></div>').join('')+(r.people.length?'':t('ללא זיהוי אישי|No individual identified'))+'</section><section><h2>'+t('מקורות וחתימות|Sources and signatures')+'</h2><div class="links">'+Object.entries(r.links).map(([n,url])=>ext(url,n)).join('')+'</div><p>'+t('חתימות או שמות מודפסים|Signatures or printed credits')+'<br><bdi>'+esc(r.signatures||'—').replace('✒',t('פקיד הרישום או הרשות|Registrar or authority'))+'</bdi></p>'+
 '<small>'+t(r.transcript?'תמלול חלקי|Partial transcription':'אין תמלול זמין בשפת המקור|No source-language transcript available')+'</small>'+(r.transcript?'<p dir="auto">'+esc(r.transcript)+'</p>':'')+'</section></div>'+
 '<h2>'+t('לקריאה משווה|Compare records')+'</h2>'+r.related.map(k=>row(byId[k])).join('');
 if(r.kind==='secondary')$('.translation').insertAdjacentHTML('afterend','<small>'+t('החתימות מתוארות בתרגום בלבד.|Signatures reported in translation only.')+'</small>');
 if(r.scan)$('#expand').onclick=$('.sheet').onclick=()=>openScan(r);
}
function openScan(r){
 modal.onclose=()=>{if(!modal.open)modal.replaceChildren()};
 modal.innerHTML='<div class="line"><button id="close">'+t('סגירה ×|Close ×')+'</button><button id="minus">−</button><button id="fit">100%</button><button id="plus">+</button><a href="'+r.scan+'" download>'+t('הורדה|Download')+'</a></div><div class="pan" tabindex="0"><img src="'+r.scan+'" alt="'+esc(title(r))+'"></div>';
 modal.showModal();let n=1;const box=$('.pan'),img=$('.pan img');
 const resize=x=>{const k=x/n;n=x;const l=box.scrollLeft+box.clientWidth/2,h=box.scrollTop+box.clientHeight/2;img.style.width=100*n+'%';box.scrollLeft=l*k-box.clientWidth/2;box.scrollTop=h*k-box.clientHeight/2;$('#fit').textContent=Math.round(n*100)+'%'};
 $('#close').onclick=()=>modal.close();$('#plus').onclick=()=>resize(Math.min(8,n*1.5));$('#minus').onclick=()=>resize(Math.max(1,n/1.5));$('#fit').onclick=()=>resize(1);
 img.ondragstart=()=>false;box.onpointerdown=e=>{if(e.pointerType==='mouse'){box.setPointerCapture(e.pointerId);box.onpointermove=ev=>{box.scrollLeft-=ev.movementX;box.scrollTop-=ev.movementY}}};box.onlostpointercapture=()=>box.onpointermove=null;
}

const families=[];
for(const a of RECORDS)for(const rel of a.relations||[]){
 let f=families.find(x=>x.pair.join()==rel.pair.join()&&x.probable===rel.probable);
 if(!f){f={pair:rel.pair,children:[],sources:[],probable:rel.probable};families.push(f)}
 f.children.push(...rel.children.filter(k=>!f.children.includes(k)));
 f.sources.push(a.id);
}
const treeKeys=()=>listNames(uniq(families.flatMap(f=>f.pair.concat(f.children))));
function profile(k){
 const a=PEOPLE[k],origin=returnOrigins.get('#person/'+k),back=origin?.from||'#people',docs=entries(k).sort((a,b)=>(keyDate(a)||'z').localeCompare(keyDate(b)||'z'));
 const timeline=docs.flatMap(d=>[{date:keyDate(d),html:row(d,d.people.find(p=>p.person===k))},...(d.milestones||[]).filter(m=>m.person===k).map(m=>({date:m.date,html:'<a class="milestone" href="#doc/'+d.id+'">'+date(m.date)+' <span>'+esc(t(m.label))+'</span> '+code(d)+'</a>'}))]).sort((x,y)=>(x.date||'z').localeCompare(y.date||'z'));
 main.innerHTML='<div class="line"><a class="return-link" href="'+esc(back)+'">'+t('מפתח האנשים|People index')+'</a>'+btnPrint()+'</div><h1>'+esc(name(k))+'</h1><p><bdi>'+esc(a.name[1-lang])+'</bdi></p><div class="profile-category">'+categoryTag(k)+'</div><div class="links">'+(a.geni?ext(a.geni,'GENI'):'')+'<a class="ext" href="#tree/'+esc(k)+'">'+t('מיקום בעץ|View in tree')+'</a><a class="ext" href="#map/'+esc(k)+'">'+t('מפה וציר זמן|Map & timeline')+'</a>'+'</div>'+
 '<h2>'+t('ציר זמן ותעודות|Timeline and records')+' · '+docs.length+'</h2><small>'+t('לפי תאריך אירוע, פרסום או רישום. פנקסים מתמשכים בסוף.|Ordered by event, publication or entry date. Ongoing registers appear last.')+'</small><div class="timeline">'+timeline.map(x=>x.html).join('')+'</div>';
}
function tree(){
 const linked=treeKeys(),focused=!!slug&&Object.hasOwn(PEOPLE,slug),k=focused?slug:linked.includes('p')?'p':linked[0];
 const keys=focused&&!linked.includes(k)?listNames([...linked,k]):linked;
 const node=id=>'<div class="node '+(k===id?'active':'')+'">'+person(id)+(id!==k?'<a class="branch" href="#tree/'+id+'">'+t('לענף|Explore')+' ↗</a>':'<small>'+t('במוקד|In focus')+'</small>')+'</div>';
 const branch=f=>'<section class="unit '+(f.probable?'doubt':'')+'"><div class="evidence">'+(f.probable?t('קשר משוער|Tentative link'):t('תימוכין|Evidence'))+' '+f.sources.map(id=>'<a href="#doc/'+id+'">'+code(byId[id])+'</a>').join(' ')+'</div><div class="couple">'+node(f.pair[0])+(f.pair[1]?'<i></i>'+node(f.pair[1]):'')+'</div>'+(f.children.length?'<div class="down"></div><div class="kids">'+f.children.map(id=>'<div>'+node(id)+'</div>').join('')+'</div>':'')+'</section>';
 const ancestors=families.filter(f=>f.children.includes(k)),unions=families.filter(f=>f.pair.includes(k));
 main.innerHTML='<h1>'+t('עץ המשפחה|Family tree')+(focused?' · '+esc(name(k)):'')+'</h1>'+(focused?'<div class="line tree-return"><a class="return-link" href="#person/'+esc(k)+'">'+t('חזרה לאדם|Back to person')+'</a><a href="#tree">'+t('עץ המשפחה – מבט כללי|Family tree – overview')+'</a></div>':'')+'<p>'+t('לחיצה על שם פותחת את דף האדם. בחרו ״לענף״ כדי לעבור דור. קו מקווקו מציין זיהוי משוער.|Select a name for records or Explore to change generations. Dashed lines mark tentative identifications.')+'</p>'+
 '<div class="line controls">'+select('focus',t('ענף|Branch'),keys,name,k,false)+'<button id="less" aria-label="−">−</button><button id="actual"></button><button id="more">+</button>'+btnPrint()+'</div><div class="tree">'+
 (ancestors.length?'<h2>'+t('משפחת המוצא|Family of origin')+'</h2>'+ancestors.map(branch).join(''):'')+
 (unions.length?'<h2>'+t('זוגות וילדים|Couples and children')+'</h2>'+unions.map(branch).join(''):'')+
 (!ancestors.length&&!unions.length&&focused?'<section class="unit tree-isolated"><p>'+t('טרם תועד קשר משפחתי לאדם זה. אין להסיק מכך שלא היו קרובים.|No family relationships have been documented for this person yet. This does not mean they had no relatives.')+'</p>'+node(k)+'</section>':'')+'</div>';
 $('#focus').onchange=e=>location.hash='tree/'+e.target.value;
 const scale=n=>{zoom=Math.max(.55,Math.min(1.8,n));$('#actual').textContent=Math.round(zoom*100)+'%';$('.tree').style.zoom=zoom};
 $('#more').onclick=()=>scale(zoom+.15);$('#less').onclick=()=>scale(zoom-.15);$('#actual').onclick=()=>scale(1);scale(zoom);
 if(focused)requestAnimationFrame(()=>{
  if(route!=='tree'||slug!==k)return;
  const box=$('.tree'),active=box?.querySelector('.node.active');
  if(!active)return;
  const bounds=box.getBoundingClientRect(),target=active.getBoundingClientRect();
  if(target.left<bounds.left||target.right>bounds.right)box.scrollLeft+=(target.left+target.width/2-bounds.left-bounds.width/2)/zoom;
 });
}
function research(){
 main.innerHTML='<h1>'+t('מחברת המחקר ומקורות|Research notebook')+'</h1><article><h2>'+t('אופן הקריאה|Reading the collection')+'</h2><p>'+t('התרגומים משמרים את הנוסח שנקרא, כולל סוגריים וספקות. רוב התרגומים לאנגלית נערכו מהעברית. בתאריכים כפולים מוצג בקטלוג התאריך הגרגוריאני. ≈ מציין תיארוך משוער, מקף מציין מידע חסר. כל דף פנקס מרכז עדכונים מתקופות שונות.|Translations preserve uncertain readings and brackets. Most English versions derive from the Hebrew. Catalogue dates use the Gregorian part of dual dates. ≈ indicates an estimate and a dash marks missing information. Registers span multiple updates.')+'</p><p>'+t('הערות המחקר מבוססות על השוואה בין הפריטים. זיהוי משוער בתפקיד אינו קביעה של זהות. קישורי GENI עוזרים בניווט ואינם תחליף למסמך. סינון שנה כולל גם שנים המוזכרות בפנקסים.|Research notes compare sources. A tentative role match does not establish identity. GENI links aid navigation. The year filter also includes selected register years.')+'</p><section class="terms"><h2>'+t('מקורות ושימוש|Sources and use')+'</h2><p>'+t('עשר התעודות המצולמות מלודז׳ הן קטעים מסריקות באדיבות החברה הגנאלוגית הפולנית וארכיון המדינה בלודז׳. הן מוצגות ללימוד ולחקר המשפחה. בכל דף יש ייחוס וקישור לסריקה המלאה. יש לבדוק את תנאי המקור לפני שימוש נוסף.|Ten Łódź records are shown as details from scans provided by the Polish Genealogical Society and the State Archive in Łódź for family research and education. Each record credits and links to the full source. Check the provider’s terms before further use.')+'</p><div class="links">'+ext('https://geneteka.genealodzy.pl/inscription/data/ogenetece.php','PTG · Metryki')+ext('https://www.szukajwarchiwach.gov.pl/ponowne-wykorzystanie','Archiwa Państwowe')+ext('https://articles.familysearch.org/hc/en-us/articles/41672056350235-Do-I-have-a-legal-right-to-use-images-I-find-on-FamilySearch','FamilySearch')+'</div><p>'+t('צילומי מיקרופילם, כרטיסי מפקד ומרשמים שהיתר פרסומם טרם אומת נשמרים באוסף הפרטי. שלושה עמודים מן הספר Stary cmentarz żydowski w Łodzi (1938) מוצגים כאן לאחר אימות סימון נחלת הכלל בקטלוגי הספריות. התרגומים, התמציות וההפניות מוצגים לפי סוג המקור. לרשימת קזרנה דוסין מובא קישור בלבד. תמציות מהעיתונות מבוססות על תקריבים או טקסט מאונדקס, כמסומן בכל פריט.|Microfilm, census and register images whose publication rights have not been verified remain in the private collection. Three pages of Stary cmentarz żydowski w Łodzi (1938) are reproduced following verification of the public-domain designation in library catalogues. Each entry identifies whether it presents a translation, a summary or a reference. The Kazerne Dossin list is linked only. Press summaries distinguish supplied clippings from indexed text.')+'</p></section><h2>'+t('תיקונים והצלבות|Revisions and comparisons')+'</h2>'+
 ['WA-1915-B151','WA-1912-M440','WA-1911-M443','WA-1921-M247','WA-1921-M646','WA-78-R664','WA-9893-R353','WA-1838-B5','WA-1855-B63','WA-1944-T23'].filter(id=>byId[id]).map(id=>'<p><a href="#doc/'+id+'">'+code(byId[id])+'</a> · '+esc(t(byId[id].notes))+'</p>').join('')+
 '<h2>'+t('מסמכים שטרם אותרו|Still to locate')+'</h2><ul>'+MISSING.map(m=>'<li>'+esc(t(m))+'</li>').join('')+'</ul></article>';
}
try{lang=localStorage.getItem('wagLang')==='1'?1:0}catch{}
// Keep the originating list, filters and exact row position on return.
const returnOrigins=new Map();
const viewHash=()=> '#'+route+(slug?'/'+slug:'');
const rowLinks=href=>Array.from(main.querySelectorAll('#results a[href],.timeline a[href]')).filter(a=>a.getAttribute('href')===href);
try{history.scrollRestoration='manual'}catch{}
document.addEventListener('click',e=>{
 if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest?.('a[href^="#"]');
 if(!a)return;
 const to=a.getAttribute('href'),from=viewHash(),previous=returnOrigins.get(from);
 if(previous?.from===to)return;
 if(route==='person'&&to==='#tree/'+slug){
  returnOrigins.set(to,{from,href:to,index:0,offset:0,y:scrollY});
 }else if(a.closest('#results,.timeline')&&(/^#(?:doc|person)\//).test(to)){
  returnOrigins.set(to,{from,href:to,index:rowLinks(to).indexOf(a),offset:a.getBoundingClientRect().top,y:scrollY});
 }else if(route==='doc'&&to.startsWith('#doc/')&&previous){
  returnOrigins.set(to,previous);
 }else if(to!==from&&(/^#(?:doc|person)\//).test(to)){
  returnOrigins.delete(to);
 }
});
window.addEventListener('hashchange',()=>{
 const dest=location.hash||'#records',previous=returnOrigins.get(viewHash());
 const restore=previous?.from===dest?previous:null;
 if(modal.open)modal.close();
 render();
 if(!restore){scrollTo(0,0);return}
 requestAnimationFrame(()=>{
  if((location.hash||'#records')!==dest)return;
  const row=rowLinks(restore.href)[Math.max(0,restore.index)];
  scrollTo(0,row?Math.max(0,scrollY+row.getBoundingClientRect().top-restore.offset):restore.y);
 });
});
render();
