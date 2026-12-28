/* Optional, site-level usage only. Never loads Google Analytics before an explicit opt-in. */
(() => {
  'use strict';
  const origin = 'https://avivmatsa-code.github.io';
  const streams = {
    '/wagowski-family-archive-public/': ['G-076NV4KEX2','Family Research Archive - Poland','wag_ga'],
    '/matsa-negrin-family-archive-public/': ['G-GH0J0BHQT3','Family Research Archive - Greece','mn_ga']
  };
  const rootPath = location.pathname.replace(/index\.html$/, '');
  const stream = streams[rootPath];
  // Copies, local previews and private mirrors are never measured.
  if (location.origin !== origin || !stream) return;
  const [id, pageTitle, prefix] = stream;
  const key = 'archive-analytics-consent-v1:' + id;
  const disabled = 'ga-disable-' + id;
  window[disabled] = true;
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  let choice = read();
  let active = false;
  let tag;
  let opened = choice !== 'yes' && choice !== 'no';
  const write = value => {
    choice = value;
    try { localStorage.setItem(key, value); } catch { /* Choice stays local to this page. */ }
  };
  const rootURL = origin + rootPath;
  const safeReferrer = () => {
    try {
      const r = new URL(document.referrer);
      return ['http:', 'https:'].includes(r.protocol) && r.origin !== origin ? r.origin + '/' : '';
    } catch { return ''; }
  };
  function enable() {
    if (active || choice !== 'yes') return;
    // Do not initialize the tag on query-bearing URLs or on direct content links.
    // A clean root visit with consent is measured once; routes and searches are not.
    if (location.search || location.hash && !['#people','#'].includes(location.hash)) return;
    active = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    const gtag = function() { window.dataLayer.push(arguments); };
    window.gtag = gtag;
    const settings = {
      page_location: rootURL,
      page_title: pageTitle,
      page_referrer: safeReferrer(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ads_data_redaction: true,
      url_passthrough: false,
      cookie_prefix: prefix,
      cookie_path: rootPath,
      cookie_expires: 7776000,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure'
    };
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('set',settings);
    gtag('js',new Date());
    gtag('config',id,settings);
    gtag('event','page_view',{page_location:rootURL,page_title:pageTitle,page_referrer:settings.page_referrer,send_to:id});
    tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }
  function purgeCookies() {
    try {
      document.cookie.split(';').forEach(item => {
        const name = item.split('=')[0].trim();
        if (name.startsWith(prefix + '_')) {
          const expiry = name + '=; Max-Age=0; path=' + rootPath + '; Secure; SameSite=Lax';
          document.cookie = expiry;
          document.cookie = expiry + '; domain=' + location.hostname;
        }
      });
    } catch {}
  }
  function disable() {
    window[disabled] = true;
    purgeCookies();
    if (tag) tag.remove();
    if (active) location.reload(); // Unload previously accepted code; subsequent loads remain opted out.
  }
  const panel = document.createElement('section');
  panel.id = 'archive-analytics';
  panel.setAttribute('aria-label','Privacy and measurement');
  document.querySelector('header').after(panel);
  function render() {
    const he = document.documentElement.lang !== 'en';
    const copy = he ? {
      heading:'פרטיות ומדידת שימוש', text:'Google Analytics הוא אופציונלי. רק באישורכם נמדוד ביקורים כלליים באתר באמצעות עוגיות. לא נשלח שמות, חיפושים, תעודות או דפי אנשים. מדידת Cloudflare הקיימת ללא עוגיות אינה משתנה.',
      link:'מדיניות Google', yes:'אישור מדידת Google', no:'ללא מדידת Google', settings:'הגדרות פרטיות ומדידה', status:'מדידת Google: ' + (choice==='yes'?'מאושרת':'כבויה')
    } : {
      heading:'Privacy & usage measurement', text:'Google Analytics is optional. Only with your consent, cookies help measure general site visits. No names, searches, certificates or individual profile pages are sent. Existing cookieless Cloudflare measurement is unchanged.',
      link:'Google privacy information', yes:'Allow Google measurement', no:'Continue without Google measurement', settings:'Privacy & measurement settings', status:'Google measurement: ' + (choice==='yes'?'allowed':'off')
    };
    panel.replaceChildren();
    panel.setAttribute('aria-label',copy.heading);
    const bar=document.createElement('div'); bar.className='ga-prefs-bar';
    const disclosure=document.createElement('button'); disclosure.type='button'; disclosure.className='ga-prefs-link';
    disclosure.textContent=copy.settings; disclosure.setAttribute('aria-expanded',String(opened)); disclosure.setAttribute('aria-controls','ga-details');
    disclosure.addEventListener('click',()=>{ opened=!opened; render(); panel.querySelector('.ga-prefs-link').focus(); });
    bar.append(disclosure);
    const status=document.createElement('span'); status.textContent=copy.status; status.className='ga-prefs-state'; bar.append(status);
    panel.append(bar);
    const details=document.createElement('div'); details.id='ga-details'; details.className='ga-prefs-details'; details.hidden=!opened;
    const text=document.createElement('p');text.textContent=copy.text+' ';
    const link=document.createElement('a');link.href='https://policies.google.com/technologies/partner-sites?hl='+(he?'he':'en');link.target='_blank';link.rel='noopener noreferrer';link.textContent=copy.link;text.append(link);
    details.append(text);
    const actions=document.createElement('div');actions.className='ga-prefs-actions';
    for (const [value,label] of [['yes',copy.yes],['no',copy.no]]) {
      const button=document.createElement('button'); button.type='button';button.textContent=label;
      button.setAttribute('aria-pressed',String(choice===value));
      button.addEventListener('click',()=>{
        write(value);
        opened=false;
        if(value==='yes')enable();else disable();
        render(); panel.querySelector('.ga-prefs-link').focus();
      }); actions.append(button);
    }
    details.append(actions);panel.append(details);
  }
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.addEventListener('storage',event=>{
    if (event.key !== key) return;
    choice=read();
    if(choice!=='yes')disable();
    opened=choice!=='yes'&&choice!=='no';
    render();
  });
  enable();
})();
