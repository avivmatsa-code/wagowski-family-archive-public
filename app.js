'use strict';
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const byId=Object.fromEntries(RECORDS.map(r=>[r.id,r]));
const kind={testimony:'עדות משפחתית|Family testimony',pressSummary:'עיתונות · סיכום|Press · summary',primary:'תעודה מקורית|Original record',secondary:'מחקר משני|Secondary study',book:'ספר היסטורי · סיכום|Historical book · summary',excerpt:'קטע נבחר|Selected extract',press:'עיתונות · קטע מתורגם|Press · translated excerpt',ocr:'אינדקס / OCR · סיכום|Index / OCR · summary',summary:'פענוח חלקי · סיכום|Partial reading · summary',index:'אינדקס או תמצית בלבד|Index or abstract only'};
const types={B:'לידה|Birth',D:'פטירה|Death',M:'נישואין|Marriage',R:'מרשם תושבים|Population register',C:'מפקד|Census',T:'שילוח|Transport',L:'ספרות|Book',A:'מסמך רשמי|Official document',P:'עיתונות ומדריכים|Press and directories'};
const roles={a:'ברשימה|Listed',child:'ילד/ה|Child',deceased:'נפטר/ת|Deceased',k:'ילד/ה|Child',f:'אב|Father',m:'אם|Mother',w:'עד|Witness',r:'מצהיר|Declarant',son:'בן|Son',n:'אזכור|Mention',g:'חתן|Groom',groom:'חתן|Groom',b:'כלה|Bride',bride:'כלה|Bride',h:'בעל|Husband',widower:'אלמן|Widower',spouse:'בן/בת זוג|Spouse',v:'בן/בת זוג שנפטרו|Late spouse',t:'רב|Rabbi',motherDeclarant:'אם ומצהירה|Mother and declarant',fBride:'אבי הכלה|Bride’s father',mBride:'אם הכלה|Bride’s mother',fGroom:'אבי החתן|Groom’s father',mGroom:'אם החתן|Groom’s mother'};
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
const role=p=>t(Object.hasOwn(roles,p.role)?roles[p.role]:roles.n)+(p.probable?' · '+t('זיהוי משוער|Tentative match'):'');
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

const navIcons={"records":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M9 8h6m-6 4h6m-6 4h4\"/></svg>","people":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"3\"/><path d=\"M5 20v-2a7 7 0 0 1 14 0v2\"/></svg>","tree":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"3\" y=\"15\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"15\" y=\"15\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M12 9v3H6v3m6-3h6v3\"/></svg>","map":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></svg>","press":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 8h8m-8 4h8m-8 4h3m3 0h2\"/></svg>","research":"<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 4h6a3 3 0 0 1 2 2 3 3 0 0 1 2-2h6v16h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4Zm8 2v15\"/></svg>"};
let globalQuery='',catalogueOrder=[];
function globalSearch(){
 const old=$('#global-search');if(old)old.remove();
 const box=document.createElement('dialog');box.id='global-search';box.className='utility-dialog search-dialog';document.body.append(box);
 box.innerHTML='<div class="utility-head"><h2>'+t('חיפוש בארכיון|Search the archive')+'</h2><button type="button" aria-label="'+t('סגירה|Close')+'">×</button></div><input aria-label="'+t('חיפוש|Search')+'" type="search" value="'+esc(globalQuery)+'" placeholder="'+t('שם, מקום או תעודה…|Person, place or record…')+'"><div class="global-results" aria-live="polite"></div>';
 box.querySelector('button').onclick=()=>box.close();
 const input=box.querySelector('input'),output=box.querySelector('.global-results');
 const results=()=>{
  globalQuery=input.value;const q=globalQuery.trim();if(!q){output.innerHTML='<p>'+t('הקלידו כדי לחפש בארכיון כולו.|Type to search the entire archive.')+'</p>';return}
  const persons=listNames(Object.keys(PEOPLE).filter(k=>match(PEOPLE[k].name.join(' ')+' '+(PEOPLE[k].aliases||''),q)));
  const places=uniq(RECORDS.flatMap(r=>r.places)).filter(p=>match(p+' '+city(p)+' '+(cities[p]||''),q));
  const records=RECORDS.filter(r=>match([r.id,r.number,r.source,...r.title,...r.places,...r.places.map(city),...r.families,...r.people.flatMap(p=>PEOPLE[p.person].name)].join(' '),q));
  const section=(label,items,html)=>items.length?'<h3>'+t(label)+' · '+items.length+'</h3>'+items.slice(0,30).map(html).join(''):'';
  output.innerHTML=section('אנשים|People',persons,k=>'<a href="#person/'+esc(k)+'"><strong>'+esc(name(k))+'</strong>'+categoryTag(k)+'</a>')+section('מקומות|Places',places,p=>'<button data-place="'+esc(p)+'">'+esc(city(p))+' <small>'+RECORDS.filter(r=>r.places.includes(p)).length+' '+t('תעודות|records')+'</small></button>')+section('תעודות|Records',records,r=>'<a href="#doc/'+esc(r.id)+'"><strong>'+esc(title(r))+'</strong><small>'+esc(r.id)+'</small></a>')||'<p>'+t('אין התאמות.|No matches.')+'</p>';
  if(persons.length>30||places.length>30||records.length>30)output.insertAdjacentHTML('beforeend','<p><small>'+t('עד 30 התאמות בכל קבוצה. נסו חיפוש ממוקד יותר.|Up to 30 matches per group. Try a more specific query.')+'</small></p>');
  output.querySelectorAll('a').forEach(a=>a.onclick=()=>box.close());
  output.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{filters.records={place:b.dataset.place};box.close();if(route==='records'){catalog();scrollTo(0,0)}else location.hash='records'});
 };
 input.oninput=results;results();box.showModal();input.focus();input.select();box.addEventListener('click',e=>{if(e.target===box)box.close()});
}
/* Keep relationships separate in a person's dossier, with evidence at the
   individual link level. Siblings are inferred only via a shared parent
   already represented by a structured relationship (including half-siblings
   where the other parent is different or unknown). No new graph edges. */
function dossierRelations(k,records=RECORDS,people=PEOPLE){
 const groups={parents:new Map(),siblings:new Map(),partners:new Map(),children:new Map()};
 const valid=id=>id!==k&&Object.hasOwn(people,id);
 const links=records.flatMap(r=>(r.relations||[]).map(rel=>({id:r.id,pair:rel.pair,children:rel.children,probable:!!rel.probable})));
 const put=(group,id,probable,ids)=>{
  if(!valid(id))return;
  let entry=groups[group].get(id);
  if(!entry){entry={id,documented:new Set(),tentative:new Set()};groups[group].set(id,entry)}
  const bucket=probable?entry.tentative:entry.documented;
  ids.forEach(source=>bucket.add(source));
 };
 const origins=links.filter(rel=>rel.children.includes(k));
 for(const rel of origins){
  rel.pair.forEach(parent=>put('parents',parent,rel.probable,[rel.id]));
  for(const other of links){
   if(!rel.pair.some(parent=>Object.hasOwn(people,parent)&&other.pair.includes(parent)))continue;
   other.children.forEach(sibling=>put('siblings',sibling,rel.probable||other.probable,[rel.id,other.id]));
  }
 }
 for(const rel of links.filter(rel=>rel.pair.includes(k))){
  rel.pair.forEach(partner=>put('partners',partner,rel.probable,[rel.id]));
  rel.children.forEach(child=>put('children',child,rel.probable,[rel.id]));
 }
 return groups;
}
function relationDossier(k){
 const groups=dossierRelations(k);
 const sourceLinks=ids=>Array.from(ids).filter(id=>byId[id]).map(id=>'<a href="#doc/'+esc(id)+'">'+esc(id)+'</a>').join(' · ');
 const groupSpecs=[
  ['parents','הורים|Parents',''],
  ['siblings','אחים ואחיות|Siblings','לפי הורים משותפים בעץ, גם במשפחות עם הורה משותף אחד.|Based on shared parents in the tree, including one shared parent.'],
  ['partners','בני ובנות זוג / הורות משותפת|Partners / co-parents','הורות משותפת אינה בהכרח עדות לנישואין.|Shared parentage does not necessarily establish marriage.'],
  ['children','ילדים|Children','']
 ];
 const renderEntry=entry=>{
  const confirmed=sourceLinks(entry.documented),tentative=sourceLinks(entry.tentative);
  const total=new Set([...entry.documented,...entry.tentative]).size;
  return '<li class="relation-line"><div class="relation-name">'+person(entry.id)+
   (!entry.documented.size?'<small class="person-category category-pending">'+t('קשר משוער|Tentative link')+'</small>':'')+'</div>'+
   (total?'<details class="relation-evidence"><summary>'+t('מקורות|Sources')+' · '+total+'</summary>'+
    (confirmed?'<div>'+confirmed+'</div>':'')+
    (tentative?'<div class="relation-tentative">'+t('מקורות לקשר משוער:|Tentative evidence:')+' '+tentative+'</div>':'')+'</details>':'')+'</li>';
 };
 const renderGroup=([key,label,hint])=>{
  const group=groups[key],ids=listNames([...group.keys()]);
  return '<section class="dossier-rel"><h3>'+t(label)+' <small class="relation-count">'+ids.length+'</small></h3>'+
   (hint&&ids.length?'<p class="relation-hint">'+t(hint)+'</p>':'')+
   (ids.length?'<ul class="relation-list">'+ids.map(id=>renderEntry(group.get(id))).join('')+'</ul>':'<p class="relation-empty">'+t('טרם תועדו בעץ.|Not yet recorded in the tree.')+'</p>')+'</section>';
 };
 return '<div class="dossier"><h2>'+t('קשרים משפחתיים|Family relationships')+'</h2><div class="dossier-grid">'+groupSpecs.map(renderGroup).join('')+'</div></div>';
}
function registerTranslation(r){
 const raw=String(t(r.text)??'');
 // Paragraph boundaries must come from the supplied translation: no invented
 // separators, summaries, or changes to names and family associations.
 return raw.split(/\r?\n(?:[ \t]*\r?\n)+/).map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('');
}
function noteParagraphs(value){
 return String(value??'').split(/\r?\n(?:[ \t]*\r?\n)+/);
}
function renderNoteParagraphs(value){
 return noteParagraphs(value).map(p=>'<p>'+esc(p)+'</p>').join('');
}
function renderEvidenceParagraphs(evidence,notes){
 const noteSet=new Set(noteParagraphs(notes).filter(p=>p.trim()));
 let repeated=false;
 return noteParagraphs(evidence).map(p=>{
  if(!noteSet.has(p))return '<p>'+esc(p)+'</p>';
  if(repeated)return '';
  repeated=true;
  return '<p class="identical-evidence">'+t('הפרטים הזהים מופיעים בהערת המחקר שלעיל|Identical details appear in the research notes above')+'</p>';
 }).join('');
}
function sequentialReader(r,origin){
 if(!origin?.order?.includes(r.id))return;
 const order=origin.order.filter(id=>byId[id]),i=order.indexOf(r.id);
 const link=(id,label)=>id?'<a class="reader-step" href="#doc/'+esc(id)+'">'+t(label)+'</a>':'<span class="reader-step disabled" aria-disabled="true">'+t(label)+'</span>';
 const controls='<div class="reader-controls">'+link(order[i-1],'הקודמת|Previous')+'<span>'+ (i+1)+' / '+order.length+'</span>'+link(order[i+1],'הבאה|Next')+'</div>';
 const holder=document.createElement('div');holder.className='reader-detail';while(main.firstChild)holder.append(main.firstChild);holder.insertAdjacentHTML('afterbegin',controls);
 const shell=document.createElement('div');shell.className='reader-shell';
 const list=document.createElement('section');list.className='reader-list';list.setAttribute('aria-label',t('תעודות בקטלוג|Records in catalogue'));list.innerHTML='<h2>'+t('רשימת תעודות|Record list')+' · '+order.length+'</h2>'+order.map(id=>'<a '+(id===r.id?'aria-current="page" ':'')+'href="#doc/'+esc(id)+'"><small>'+date(keyDate(byId[id]))+'</small><strong>'+esc(title(byId[id]))+'</strong></a>').join('');
 shell.append(list,holder);main.append(shell);
 requestAnimationFrame(()=>{const active=list.querySelector('[aria-current]');if(active&&list.clientHeight)list.scrollTop=Math.max(0,active.offsetTop-list.offsetTop-list.clientHeight/2)});
}


/* Keep native selects as the source of truth; enhance them with a keyboard-accessible searchable list. */
function enhanceSelects(){
 for(const sel of main.querySelectorAll('select:not([data-search-combo], [data-native-select])')){
  // A place/person/year list benefits from typing even when only a few entries exist.
  sel.dataset.searchCombo='1';
  const label=sel.closest('label'),labelText=Array.from(label?.childNodes||[]).filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ')||sel.id;
  const wrap=document.createElement('span');wrap.className='search-combo';sel.insertAdjacentElement('afterend',wrap);sel.hidden=true;
  const field=document.createElement('input');field.type='text';field.autocomplete='off';field.className='combo-input';field.setAttribute('role','combobox');field.setAttribute('aria-label',labelText);field.setAttribute('aria-autocomplete','list');field.setAttribute('aria-expanded','false');field.setAttribute('aria-controls',sel.id+'-options');field.placeholder=t('הקלידו או בחרו מהרשימה…|Type or choose from list…');
  const toggle=document.createElement('button');toggle.type='button';toggle.className='combo-toggle';toggle.textContent='⌄';toggle.setAttribute('aria-label',t('פתיחת רשימה|Open list')+' '+labelText);toggle.tabIndex=-1;
  const list=document.createElement('div');list.className='combo-list';list.id=sel.id+'-options';list.setAttribute('role','listbox');list.hidden=true;wrap.append(field,toggle,list);
  let shown=[],active=-1;
  const options=()=>Array.from(sel.options).filter(o=>!o.disabled);
  const display=()=>{field.value=sel.selectedOptions[0]?.textContent||''};
  const close=()=>{list.hidden=true;field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant');active=-1;display()};
  const setActive=i=>{active=i;Array.from(list.querySelectorAll('[role=option]')).forEach((item,n)=>{item.classList.toggle('combo-active',n===active)});const el=list.querySelectorAll('[role=option]')[active];if(el){field.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'})}else field.removeAttribute('aria-activedescendant')};
  const commit=o=>{if(!o)return;sel.value=o.value;close();sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));if(field.isConnected)display()};
  const refresh=q=>{shown=options().filter(o=>!q||match([o.textContent,o.value,PEOPLE[o.value]?.name?.join(' '),PEOPLE[o.value]?.aliases].filter(Boolean).join(' '),q));list.replaceChildren();active=-1;field.removeAttribute('aria-activedescendant');
   for(const [i,o] of shown.entries()){const item=document.createElement('div');item.id=list.id+'-'+i;item.setAttribute('role','option');item.setAttribute('aria-selected',String(o.value===sel.value));item.textContent=o.textContent;item.addEventListener('pointerdown',e=>e.preventDefault());item.addEventListener('click',()=>commit(o));list.append(item)}
   if(!shown.length){const empty=document.createElement('p');empty.textContent=t('אין התאמות|No matches');list.append(empty)}
  };
  const open=(q='')=>{list.hidden=false;field.setAttribute('aria-expanded','true');refresh(q)};
  field.addEventListener('focus',()=>{if(list.hidden){open();field.select()}});
  field.addEventListener('input',()=>open(field.value));
  field.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden)open();setActive(Math.max(0,Math.min(shown.length-1,active+(e.key==='ArrowDown'?1:-1))))}
   else if(e.key==='Enter'&&!list.hidden){
    e.preventDefault();const q=norm(field.value);
    const exact=shown.filter(o=>[o.textContent,...(PEOPLE[o.value]?.name||[])].some(v=>norm(v)===q));
    const choice=shown[active]||(exact.length===1?exact[0]:shown.length===1?shown[0]:null);
    if(choice)commit(choice);
    else if(shown.length&&!list.querySelector('.combo-choose-hint')){const hint=document.createElement('p');hint.className='combo-choose-hint';hint.setAttribute('role','status');hint.textContent=t('בחרו התאמה מהרשימה|Choose a match from the list');list.prepend(hint)}
   }
   else if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close()}
   else if(e.key==='Tab')close();
  });
  toggle.addEventListener('pointerdown',e=>e.preventDefault());
  toggle.onclick=()=>{if(list.hidden){open();field.focus();field.select()}else close()};
  wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget))close()});
  sel.comboSync=()=>{if(list.hidden)display()};display();
 }
 main.querySelectorAll('select[data-search-combo]').forEach(sel=>sel.comboSync?.());
}
const comboObserver=new MutationObserver(()=>enhanceSelects());
comboObserver.observe(main,{childList:true,subtree:true});

function render(){
 [route,slug]=location.hash.slice(1).split('/');route=route||'people';if(!Object.hasOwn(nav,route)&&!(route==='doc'&&Object.hasOwn(byId,slug))&&!(route==='person'&&Object.hasOwn(PEOPLE,slug))){route='people';slug=undefined}main.dataset.route=route;
 document.documentElement.lang=lang?'en':'he';document.documentElement.dir=lang?'ltr':'rtl';
 $('header').innerHTML='<div class="bar"><a class="brand" href="#people"><span class="brand-mark" aria-hidden="true">✧</span><span class="brand-names">'+t('וגובסקי · פרל<br>צימרמן · גולדברג|Wagowski · Perel<br>Cymerman · Goldberg')+'</span></a><nav>'+Object.entries(nav).map(([k,v])=>'<a '+((route===k||route==='person'&&k==='people'||route==='doc'&&k===(byId[slug]?.type==='P'?'press':'records'))?'aria-current="page"':'')+' href="#'+(k==='tree'&&route==='person'&&Object.hasOwn(PEOPLE,slug)?'tree/'+esc(slug):k)+'"><span class="nav-icon" aria-hidden="true">'+navIcons[k]+'</span><span>'+t(v)+'</span></a>').join('')+'<a class="stories-link" href="stories/"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h5a3 3 0 0 1 3 3 3 3 0 0 1 3-3h5v15h-5a3 3 0 0 0-3 2 3 3 0 0 0-3-2H4Z M12 8v14 M7 10h2m6 0h2m-10 4h2m6 0h2"/></svg></span><span>'+t('סיפורים|Stories')+'</span></a></nav><div class="header-actions"><button id="open-search" aria-label="'+t('חיפוש בכל הארכיון|Search archive')+'">⌕ <span>'+t('חיפוש|Search')+'</span></button><button id="lang">'+t('English|עברית')+'</button></div></div>';
 $('#open-search').onclick=globalSearch;
 $('#lang').onclick=()=>{lang=1-lang;try{localStorage.setItem('wagLang',lang)}catch{}render()};
 $('footer').innerHTML=''+t('וגובסקי · פרל · צימרמן · גולדברג|Wagowski · Perel · Cymerman · Goldberg')+' &nbsp; '+t('מהדורה ציבורית|Public edition')+' · <a href="#research">'+t('מקורות ושימוש|Sources and use')+'</a>';
 if(route==='doc'&&Object.hasOwn(byId,slug))documentPage(byId[slug]);
 else if(route==='person'&&Object.hasOwn(PEOPLE,slug))profile(slug);
 else if(route==='research')research();
 else if(route==='tree'&&location.hash.split('/')[2]==='archive')tree();
 else if(route==='tree'){
  const mode=location.hash.split('/')[2]||'continuous',root=Object.hasOwn(PEOPLE,slug)?slug:'sl';
  const show=(id,view)=>{location.hash='tree/'+encodeURIComponent(id)+'/'+view};
  ArchiveFanChart.mount(main,{data:archiveTreeData,root,mode,english:!!lang,depth:archiveTreeDepth,
   showSiblings:archiveTreeShowSiblings,
   changeDepth:value=>{archiveTreeDepth=value},
   changeSiblings:value=>{archiveTreeShowSiblings=value},
   treeHref:id=>'#tree/'+encodeURIComponent(id)+'/archive',
   personHref:id=>'#person/'+encodeURIComponent(id),
   recordHref:id=>'#doc/'+encodeURIComponent(id),
   selectMode:(view,id)=>show(id,view),
   selectRoot:show});
 }
 else if(route==='map')renderGeography(slug);
 else {if(!Object.hasOwn(filters,route)){route='people';main.dataset.route=route}catalog()}
 enhanceSelects();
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
 const hero=route==='records'||people, defaultSort=route==='records'?'old':'featured', order=f.sort||defaultSort;if(people&&!Object.hasOwn(categoryLabels,f.category||''))f.category='family';
 main.innerHTML=(hero?'<section class="hero"><div><small>'+t('אוספים משפחתיים  /  פולין ובלגיה|FAMILY COLLECTIONS  /  POLAND & BELGIUM')+'</small><h1>'+t('<span class="hero-label">ארכיון שורשים למשפחות</span>וגובסקי · פרל<br>צימרמן · גולדברג|<span class="hero-label">Family Roots Archive</span>Wagowski · Perel<br>Cymerman · Goldberg')+'</h1><p>'+RECORDS.length+t(' פריטים · | records · ')+categoryCounts.family+t(' בני משפחה · | family members · ')+Object.keys(PEOPLE).length+t(' אנשים מתועדים| people documented')+'</p></div><a href="#tree/p"><span>'+t('לעץ המשפחה|Explore the family tree')+' ↗</span></a></section>':'<h1>'+t(nav[route])+'</h1><p>'+t(press?'מודעות, מדריכי עסקים ועיתונות היסטורית. הכותרות תיאוריות. תאריך הפרסום מופיע לצד שם המקור.|Notices, directories and historical press. Titles are editorial. Publication dates appear beside each source.':'בחרו שם כדי לעיין בציר הזמן ובתעודות.|Select a name to explore the timeline and records.')+'</p>')+
 (people?'':'<div class="filter-bar"><button id="filter-button" type="button">☷ '+t('חיפוש וסינון|Search and filter')+' <span id="filter-active"></span></button><div id="active-filters"></div></div><dialog id="filter-panel" class="utility-dialog filter-drawer"><div class="utility-head"><h2>'+t('חיפוש וסינון|Search and filter')+'</h2><button id="close-filters" type="button" aria-label="'+t('סגירה|Close')+'">×</button></div>')+'<section class="filters"><label>'+t(people?'חיפוש אנשים|People search':'חיפוש חופשי|Search')+'<input type="search" id="q" value="'+esc(f.q||'')+'" placeholder="'+t(people?'שם או כינוי…|Name or alias…':'שם, מקום, מספר תעודה…|Name, place, record number…')+'"></label>'+
 (people?'':select('person',t('אדם|Person'),listNames(uniq(all.flatMap(a=>a.people.map(x=>x.person)))),name,f.person)+select('family',t('משפחה|Family'),uniq(all.flatMap(a=>a.families)),family,f.family)+select('place',t('מקום|Place'),uniq(all.flatMap(a=>a.places)),city,f.place)+select('year',t('שנה|Year'),uniq(all.flatMap(years)).reverse(),x=>x,f.year)+(press?select('journal',t('פרסום|Publication'),uniq(all.map(a=>a.publication.journal)),x=>x,f.journal):select('type',t('סוג|Type'),Object.keys(types),x=>t(types[x]),f.type)))+'</section>'+(people?categoryButtons(f.category):'<div class="drawer-actions"><button id="clear-filters" type="button">'+t('ניקוי מסננים|Clear filters')+'</button><button id="apply-filters" type="button">'+t('הצגת תוצאות|Show results')+'</button></div></dialog>')+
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
 catalogueOrder=items.map(r=>r.id);html=items.map(r=>row(r)).join('')
 }
 const active=Object.entries(f).filter(([k,v])=>k!=='sort'&&k!=='open'&&v).length;
 if(!people){
 const labels={q:t('חיפוש|Search'),person:t('אדם|Person'),family:t('משפחה|Family'),place:t('מקום|Place'),year:t('שנה|Year'),type:t('סוג|Type'),journal:t('פרסום|Publication')};
 const fmt=(k,v)=>k==='person'?name(v):k==='family'?family(v):k==='place'?city(v):k==='type'?t(types[v]):v;
 $('#filter-active').textContent=active?' · '+active:'';
 $('#active-filters').innerHTML=Object.entries(f).filter(([k,v])=>labels[k]&&v).map(([k,v])=>'<button class="filter-chip" data-clear="'+k+'" aria-label="'+esc(t('הסרת מסנן|Remove filter')+' '+labels[k])+'">'+esc(labels[k]+': '+fmt(k,v))+' ×</button>').join('');
 $('#active-filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{delete f[b.dataset.clear];const el=$('#'+b.dataset.clear);if(el)el.value='';results()});
 $('#apply-filters').textContent=t('הצגת |Show ')+n+t(' תוצאות| results');
 }
 $('#reset').hidden=people?!f.q:!active;
 $('#count').textContent=people?(f.q?n+t(' מתוך | of ')+categoryCounts[f.category]:n)+ ' · '+t(categoryLabels[f.category]):n+t(' תוצאות| results');
 $('#results').innerHTML=n?html:'<p>'+t('אין התאמה. נסו כתיב אחר או הסירו מסנן.|No matches. Try another spelling or clear a filter.')+'</p>';
 if(people)fitPeopleDocs();
 enhanceSelects();
 }
 main.querySelectorAll('input:not(.combo-input),select').forEach(el=>el.oninput=()=>{f[el.id]=el.value;results()});
 if(people)main.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{f.category=b.dataset.category;results()});
 else {
 const panel=$('#filter-panel');
 $('#filter-button').onclick=()=>panel.showModal();
 $('#close-filters').onclick=$('#apply-filters').onclick=()=>panel.close();
 $('#clear-filters').onclick=()=>{for(const k of Object.keys(f))if(k!=='sort')delete f[k];panel.querySelectorAll('input:not(.combo-input),select').forEach(el=>el.value='');results()};
 panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
 }
 $('#reset').onclick=()=>{filters[route]=people?{category:f.category}:{open:f.open};catalog()};results();
}
function row(r,p){
 return '<a class="row" href="#doc/'+r.id+'"><span class="type">'+t(types[r.type])+(r.number?' <bdi>№ '+esc(r.number)+'</bdi>':'')+'</span><div><strong>'+esc(title(r))+'</strong><small>'+(p?esc(role(p))+' · ':'')+esc(r.publication?r.source:r.places.map(city).slice(0,2).join(' · '))+'</small></div><div>'+date(r.publication?.date||keyDate(r))+'<small>'+t(kind[r.kind])+'</small></div><span class="arrow">'+t('←|→')+'</span></a>';
}
function info(k,v){return '<div><small>'+t(k)+'</small>'+v+'</div>'}
function documentPage(r){
 const pub=r.publication, origin=returnOrigins.get('#doc/'+r.id), back=origin?.from||'#'+(pub?'press':'records'), backLabel=back.startsWith('#person/')?t('חזרה לאדם|Back to person'):t('חזרה לקטלוג|Back to catalogue');
 main.innerHTML='<div class="line"><a class="return-link" href="'+esc(back)+'">'+backLabel+'</a>'+code(r)+btnPrint()+'</div><div class="kicker">'+t(types[r.type])+(r.number?' · <bdi>№ '+esc(r.number)+'</bdi>':'')+' · '+t(kind[r.kind])+'</div><h1>'+esc(title(r))+'</h1>'+
 '<div class="facts">'+info(r.planned?'מועד מתוכנן|Planned date':'מועד האירוע|Event date',date(r.event))+info('כתיבה או רישום|Written or registered',date(r.written))+ (pub?info('פרסום|Published',date(pub.date)):'')+(r.year?info('שנת האינדקס|Index year',date(r.year)):'')+info('ודאות ומקור|Evidence',t(({testimony:'עדות משפחתית, ללא תעודה מקורית|Family testimony, no original act',pressSummary:'תקריב ואינדקס|Clipping and index',primary:r.scan?'מקור מצולם|Scanned original':'על פי המקור|Based on original',ocr:'טעון אימות בצילום|Image check pending',index:'מקור עקיף|Indirect source',summary:'פענוח חלקי|Partial reading',book:'עדות משנית|Secondary account',secondary:'מקור משני|Secondary source',press:'קטע מאונדקס ותקריב|Index and clipping',excerpt:'קטע נבחר|Extract'})[r.kind]))+info('מקומות|Places',esc(r.places.map(city).join(' · ')||'—'))+info('מקור|Source','<bdi>'+esc(r.source)+'</bdi>')+'</div>'+
 '<div class="compare '+(r.scan?'':'noimg')+'">'+(r.scan?'<aside><div class="line"><b>'+t(r.kind==='book'?'צילום הספר|Book scan':'צילום המקור|Source scan')+'</b><button id="expand">'+t('הגדלה ⤢|Enlarge ⤢')+'</button></div><button class="sheet" aria-label="'+t('הגדלת צילום|Enlarge scan')+'"><img src="'+r.scan+'" alt="'+esc(title(r))+'"></button><small class="credit">'+(r.scanCredit?esc(t(r.scanCredit))+'<br>'+ext(r.scanCreditUrl,t(r.scanCreditLabel)):'<bdi>Archiwum Państwowe w Łodzi · Polskie Towarzystwo Genealogiczne</bdi><br>'+ext(r.links.Metryki,'Metryki · '+r.source)+' · '+t('קטע מן הסריקה|Scan detail'))+'</small></aside>':'')+
 '<article><h2>'+t(({testimony:'עדות המשפחה|Family testimony',pressSummary:'סיכום ההודעה|Notice summary',secondary:'תמצית מחקרית|Secondary study summary',summary:'סיכום הממצא|Record summary',index:'פרטי ההפניה|Index details',ocr:'סיכום לפי טקסט מאונדקס|Summary from indexed text',book:'תמצית היסטורית|Historical summary',press:'תרגום הקטע הרלוונטי|Relevant excerpt',excerpt:'תקציר נבחר|Selected summary'})[r.kind]||'תרגום לעברית|English translation')+'</h2>'+
 (!r.scan?'<p class="hint">'+t(r.kind==='secondary'?'אין כאן צילום מקור. ראו את המקור המקושר והערכת הראיה.|No scan displayed. See linked source and evidence assessment.':r.kind==='ocr'?'לפי טקסט מאונדקס. לא אומתה כאן תמונת העמוד המלאה.|Based on indexed text. Full page image has not been verified here.':r.withheld?'צילום אינו מוצג כאן. ראו קישורי המקור; ניתן לפנות גם לאביב מצא לבירור אפשרות צפייה בכפוף לזכויות המקור.|No scan is displayed here. See source links; contact Aviv Matsa to enquire about viewing subject to source rights.':'הפריט מוצג ללא צילום. ראו את פרטי המקור בהמשך.|No image is reproduced. See source details below.')+'</p>':'')+
 '<div class="translation'+(['R','C'].includes(r.type)?' register-translation':'')+'">'+(['R','C'].includes(r.type)?registerTranslation(r):esc(t(r.text)))+'</div></article></div>'+
 '<section class="notes"><h2>'+t('הערת מחקר והצלבה|Research and comparison')+'</h2>'+renderNoteParagraphs(t(r.notes))+(r.researchAssessment?'<div class="research-assessment"><h3>'+t('פער הזמן עד לדיווח|Time to reporting')+'</h3>'+renderNoteParagraphs(t(r.researchAssessment.delay))+'<h3>'+t('הצלבת ראיות ומשקל המקורות|Corroboration and evidentiary weight')+'</h3>'+renderEvidenceParagraphs(t(r.researchAssessment.evidence),t(r.notes))+'</div>':'')+'</section>'+
 '<div class="meta"><section><h2>'+t('אנשים ותפקידים|People and roles')+'</h2>'+r.people.map(p=>'<div class="pair">'+person(p.person)+'<small>'+role(p)+'</small></div>').join('')+(r.people.length?'':t('ללא זיהוי אישי|No individual identified'))+'</section><section><h2>'+t('מקורות וחתימות|Sources and signatures')+'</h2><div class="links">'+Object.entries(r.links).map(([n,url])=>ext(url,n)).join('')+'</div><p>'+t('חתימות או שמות מודפסים|Signatures or printed credits')+'<br><bdi>'+esc(r.signatures||'—').replace('✒',t('פקיד הרישום או הרשות|Registrar or authority'))+'</bdi></p>'+
 '<small>'+t(r.transcript?'תמלול חלקי|Partial transcription':'אין תמלול זמין בשפת המקור|No source-language transcript available')+'</small>'+(r.transcript?'<p dir="auto">'+esc(r.transcript)+'</p>':'')+'</section></div>'+
 '<h2>'+t('לקריאה משווה|Compare records')+'</h2>'+r.related.map(k=>row(byId[k])).join('');
 if(r.kind==='secondary')$('.translation').insertAdjacentHTML('afterend','<small>'+t('החתימות מתוארות בתרגום בלבד.|Signatures reported in translation only.')+'</small>');
 sequentialReader(r,origin);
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

let archiveTreeDepth=3,archiveTreeShowSiblings=false;
const archiveTreeData=ArchiveFanData.build(PEOPLE,RECORDS,wagowskiFanRoles,wagowskiFanReviews);
const families=archiveTreeData.families;
const treeKeys=()=>listNames(uniq(families.flatMap(f=>f.pair.concat(f.children.map(child=>child.id)))));
function profile(k){
 const a=PEOPLE[k],origin=returnOrigins.get('#person/'+k),back=origin?.from||'#people',docs=entries(k).sort((a,b)=>(keyDate(a)||'z').localeCompare(keyDate(b)||'z'));
 const timeline=docs.flatMap(d=>[{date:keyDate(d),html:row(d,d.people.find(p=>p.person===k))},...(d.milestones||[]).filter(m=>m.person===k).map(m=>({date:m.date,html:'<a class="milestone" href="#doc/'+d.id+'">'+date(m.date)+' <span>'+esc(t(m.label))+'</span> '+code(d)+'</a>'}))]).sort((x,y)=>(x.date||'z').localeCompare(y.date||'z'));
 main.innerHTML='<div class="line"><a class="return-link" href="'+esc(back)+'">'+t('מפתח האנשים|People index')+'</a>'+btnPrint()+'</div><h1>'+esc(name(k))+'</h1><p><bdi>'+esc(a.name[1-lang])+'</bdi></p><div class="profile-category">'+categoryTag(k)+'</div><div class="links">'+(a.geni?ext(a.geni,'GENI'):'')+'<a class="ext" href="#tree/'+esc(k)+'">'+t('מיקום בעץ|View in tree')+'</a><a class="ext" href="#map/'+esc(k)+'">'+t('מפה וציר זמן|Map & timeline')+'</a>'+'</div>'+relationDossier(k)+
 '<h2>'+t('ציר זמן ותעודות|Timeline and records')+' · '+docs.length+'</h2><small>'+t('לפי תאריך אירוע, פרסום או רישום. פנקסים מתמשכים בסוף.|Ordered by event, publication or entry date. Ongoing registers appear last.')+'</small><div class="timeline">'+timeline.map(x=>x.html).join('')+'</div><section class="dossier-notes"><h2>'+t('הערות מחקר|Research notes')+'</h2>'+docs.filter(d=>d.notes&&t(d.notes)).map(d=>'<details><summary>'+esc(title(d))+'</summary>'+renderNoteParagraphs(t(d.notes))+'<a href="#doc/'+esc(d.id)+'">'+t('לתעודה ולהצלבות|Open record and comparisons')+' ↗</a></details>').join('')+'</section>';
}

function tree(){
 const linked=treeKeys(),focused=!!slug&&Object.hasOwn(PEOPLE,slug),k=focused?slug:linked.includes('p')?'p':linked[0]||Object.keys(PEOPLE)[0];
 const keys=listNames(uniq([...linked,...(focused?[k]:[]),...(!linked.length?Object.keys(PEOPLE):[])]));
 const node=(id,rel)=>'<div class="node '+(k===id?'active':'')+'"><span class="node-icon" aria-hidden="true">♙</span><small class="node-role">'+t(rel)+'</small>'+person(id)+(id!==k?'<a class="branch" href="#tree/'+esc(id)+'">'+t('לענף|Explore branch')+' ↗</a>':'<small class="node-focus">'+t('במוקד|In focus')+'</small>')+'</div>';
 const branch=(f,ancestor)=>{
  const focusChild=f.children.find(child=>child.id===k);
  const status=ancestor?focusChild?.status:f.status;
  const relSources=ancestor?focusChild?.sources||[]:f.sources;
  return '<section class="unit '+(status==='tentative'?'doubt':'')+'"><div class="tree-unit-head"><span class="tree-relation-status">'+(status==='tentative'?t('קבוצה משוערת|Tentative family group'):t('קבוצת משפחה|Family group'))+'</span><details class="tree-sources"><summary>'+t('מקורות לקבוצה|Group sources')+' · '+relSources.length+'</summary><div class="evidence">'+relSources.filter(id=>byId[id]).map(id=>'<a href="#doc/'+esc(id)+'">'+code(byId[id])+'</a>').join(' ')+'</div></details></div><div class="tree-diagram"><div class="tree-canvas"><div class="couple">'+f.pair.map(id=>node(id,ancestor?'הורה|Parent':id===k?'אדם במוקד|Focused person':'בן/בת זוג או הורה משותף|Partner or co-parent')).join('<i aria-hidden="true"></i>')+'</div>'+
   (f.children.length?'<div class="down" aria-hidden="true"></div><div class="kids">'+f.children.map(child=>'<div>'+node(child.id, ancestor?(child.id===k?'אדם במוקד|Focused person':'אח/אחות|Sibling'):'ילד/ה|Child')+(child.status==='tentative'?'<small class="person-category category-pending">'+t('קשר משוער|Tentative link')+'</small>':'')+'</div>').join('')+'</div>':'')+'</div></div></section>';
 };
 const ancestors=families.filter(f=>f.children.some(child=>child.id===k)),unions=families.filter(f=>f.pair.includes(k));
 main.innerHTML='<h1>'+t('עץ המשפחה|Family tree')+'</h1><p class="tree-intro">'+t('בחרו אדם או הקלידו את שמו כדי לעבור בין ענפי המשפחה. לחיצה על שם פותחת את תיק האדם.|Choose a person or type a name to explore family branches. Selecting a name opens their dossier.')+'</p>'+
 '<div class="tree-toolbar"><div class="line controls">'+select('focus',t('ענף משפחה|Family branch'),keys,name,k,false)+'<div class="tree-zoom"><button id="less" aria-label="'+t('הקטנה|Zoom out')+'">−</button><button id="actual"></button><button id="more" aria-label="'+t('הגדלה|Zoom in')+'">+</button></div>'+btnPrint()+'</div><div class="tree-legend"><span><i></i>'+t('קשר מתועד|Documented')+'</span><span><i class="tentative"></i>'+t('קשר משוער|Tentative')+'</span></div></div>'+
 (k?'<div class="tree-focus-banner"><span class="tree-emblem" aria-hidden="true">♧</span><div><small>'+t('האדם במוקד|Focused person')+'</small><h2>'+person(k)+'</h2><small>'+esc(PEOPLE[k].name[1-lang])+'</small></div><a class="ext" href="#person/'+esc(k)+'">'+t('לתיק האדם|View dossier')+' ↗</a></div>':'')+
 '<div class="tree">'+(ancestors.length?'<h2 class="generation-heading">'+t('משפחת המוצא|Family of origin')+'</h2>'+ancestors.map(f=>branch(f,true)).join(''):'')+
 (unions.length?'<h2 class="generation-heading">'+t('זוגות וילדים|Partners and children')+'</h2>'+unions.map(f=>branch(f,false)).join(''):'')+
 (!ancestors.length&&!unions.length?'<section class="unit tree-isolated"><p>'+t('טרם תועד קשר משפחתי לאדם זה. אין להסיק מכך שלא היו קרובים.|No family relationships have been documented for this person yet. This does not mean they had no relatives.')+'</p>'+(k?node(k,'אדם במוקד|Focused person'):'')+'</section>':'')+'</div>';
 $('#focus').onchange=e=>location.hash='tree/'+e.target.value+'/archive';
 const scale=n=>{zoom=Math.max(.65,Math.min(1.5,n));$('#actual').textContent=Math.round(zoom*100)+'%';main.querySelectorAll('.tree-canvas').forEach(c=>c.style.zoom=zoom)};
 $('#more').onclick=()=>scale(zoom+.1);$('#less').onclick=()=>scale(zoom-.1);$('#actual').onclick=()=>scale(1);scale(zoom);
 requestAnimationFrame(()=>{if(route!=='tree')return;for(const box of main.querySelectorAll('.tree-diagram')){const active=box.querySelector('.node.active');if(!active)continue;const b=box.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.left<b.left||a.right>b.right)box.scrollLeft+=a.left+a.width/2-b.left-b.width/2}});
}

function research(){
 main.innerHTML='<h1>'+t('מחברת המחקר ומקורות|Research notebook')+'</h1><article><h2>'+t('אופן הקריאה|Reading the collection')+'</h2><p>'+t('התרגומים משמרים את הנוסח שנקרא, כולל סוגריים וספקות. רוב התרגומים לאנגלית נערכו מהעברית. בתאריכים כפולים מוצג בקטלוג התאריך הגרגוריאני. ≈ מציין תיארוך משוער, מקף מציין מידע חסר. כל דף פנקס מרכז עדכונים מתקופות שונות.|Translations preserve uncertain readings and brackets. Most English versions derive from the Hebrew. Catalogue dates use the Gregorian part of dual dates. ≈ indicates an estimate and a dash marks missing information. Registers span multiple updates.')+'</p><p>'+t('הערות המחקר מבוססות על השוואה בין הפריטים. זיהוי משוער בתפקיד אינו קביעה של זהות. קישורי GENI עוזרים בניווט ואינם תחליף למסמך. סינון שנה כולל גם שנים המוזכרות בפנקסים.|Research notes compare sources. A tentative role match does not establish identity. GENI links aid navigation. The year filter also includes selected register years.')+'</p><section class="terms"><h2>'+t('מקורות ושימוש|Sources and use')+'</h2><p>'+t('עשר התעודות המצולמות מלודז׳ הן קטעים מסריקות באדיבות החברה הגנאלוגית הפולנית וארכיון המדינה בלודז׳. הן מוצגות ללימוד ולחקר המשפחה. בכל דף יש ייחוס וקישור לסריקה המלאה. יש לבדוק את תנאי המקור לפני שימוש נוסף.|Ten Łódź records are shown as details from scans provided by the Polish Genealogical Society and the State Archive in Łódź for family research and education. Each record credits and links to the full source. Check the provider’s terms before further use.')+'</p><div class="links">'+ext('https://geneteka.genealodzy.pl/inscription/data/ogenetece.php','PTG · Metryki')+ext('https://www.szukajwarchiwach.gov.pl/ponowne-wykorzystanie','Archiwa Państwowe')+ext('https://articles.familysearch.org/hc/en-us/articles/41672056350235-Do-I-have-a-legal-right-to-use-images-I-find-on-FamilySearch','FamilySearch')+'</div><p>'+t('צילומי מיקרופילם, כרטיסי מפקד ומרשמים שהיתר פרסומם טרם אומת נשמרים באוסף הפרטי. שלושה עמודים מן הספר Stary cmentarz żydowski w Łodzi (1938) מוצגים כאן לאחר אימות סימון נחלת הכלל בקטלוגי הספריות. התרגומים, התמציות וההפניות מוצגים לפי סוג המקור. לרשימת קזרנה דוסין מובא קישור בלבד. תמציות מהעיתונות מבוססות על תקריבים או טקסט מאונדקס, כמסומן בכל פריט.|Microfilm, census and register images whose publication rights have not been verified remain in the private collection. Three pages of Stary cmentarz żydowski w Łodzi (1938) are reproduced following verification of the public-domain designation in library catalogues. Each entry identifies whether it presents a translation, a summary or a reference. The Kazerne Dossin list is linked only. Press summaries distinguish supplied clippings from indexed text.')+'</p></section><h2>'+t('תיקונים והצלבות|Revisions and comparisons')+'</h2>'+
 ['WA-1915-B151','WA-1912-M440','WA-1911-M443','WA-1921-M247','WA-1921-M646','WA-78-R664','WA-9893-R353','WA-1838-B5','WA-1855-B63','WA-1944-T23'].filter(id=>byId[id]).map(id=>'<p><a href="#doc/'+id+'">'+code(byId[id])+'</a> · '+esc(t(byId[id].notes))+'</p>').join('')+
 '<h2>'+t('מסמכים שטרם אותרו|Still to locate')+'</h2><ul>'+MISSING.map(m=>'<li>'+esc(t(m))+'</li>').join('')+'</ul></article>';
}
try{lang=localStorage.getItem('wagLang')==='1'?1:0}catch{}
// Keep the originating list, filters and exact row position on return.
const returnOrigins=new Map();
const viewHash=()=> route==='tree'?(location.hash||'#tree'):'#'+route+(slug?'/'+slug:'');
const rowLinks=href=>Array.from(main.querySelectorAll('#results a[href],.timeline a[href]')).filter(a=>a.getAttribute('href')===href);
try{history.scrollRestoration='manual'}catch{}
document.addEventListener('click',e=>{
 if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest?.('a[href^="#"]');
 if(!a)return;
 const to=a.getAttribute('href'),from=viewHash(),previous=returnOrigins.get(from);
 if(a.closest('.global-results')){returnOrigins.delete(to);return}
 if(previous?.from===to)return;
 if(route==='person'&&to==='#tree/'+slug){
  returnOrigins.set(to,{from,href:to,index:0,offset:0,y:scrollY});
 }else if(a.closest('#results,.timeline,.ancestor-fan')&&(/^#(?:doc|person)\//).test(to)){
  returnOrigins.set(to,{from,href:to,index:rowLinks(to).indexOf(a),offset:a.getBoundingClientRect().top,y:scrollY,...((route==='records'||route==='press')&&to.startsWith('#doc/')?{order:[...catalogueOrder]}:{})});
 }else if(route==='doc'&&to.startsWith('#doc/')&&previous){
  returnOrigins.set(to,previous);
 }else if(to!==from&&(/^#(?:doc|person)\//).test(to)){
  returnOrigins.delete(to);
 }
});
window.addEventListener('hashchange',()=>{
 const dest=location.hash||'#people',previous=returnOrigins.get(viewHash());
 const restore=previous?.from===dest?previous:null;
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 render();
 if(!restore){scrollTo(0,0);return}
 requestAnimationFrame(()=>{
  if((location.hash||'#people')!==dest)return;
  const row=rowLinks(restore.href)[Math.max(0,restore.index)];
  scrollTo(0,row?Math.max(0,scrollY+row.getBoundingClientRect().top-restore.offset):restore.y);
 });
});
render();
