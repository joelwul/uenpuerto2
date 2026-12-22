(() => {
  document.documentElement.classList.add('has-js');
  const lang=()=>document.documentElement.lang.slice(0,2);
  const labels={es:'Hola Buen Puerto. Me gustaría consultar por mi proyecto.',pt:'Olá Buen Puerto. Gostaria de conversar sobre meu projeto.',en:'Hello Buen Puerto. I’d like to discuss my project.'};
  const wa=document.querySelector('#bp-whatsapp');
  const update=()=>{if(wa){wa.href='https://wa.me/5491131923742?text='+encodeURIComponent(labels[lang()]||labels.es);wa.setAttribute('aria-label',lang()==='pt'?'Conversar pelo WhatsApp':lang()==='en'?'Chat on WhatsApp':'Conversar por WhatsApp')}};
  const localized=()=>{update();const l=lang();let a=l==='pt'?['Anterior','Próximo','Abrir detalhe']:l==='en'?['Previous','Next','Open details']:['Anterior','Siguiente','Abrir detalle'];
    document.querySelector('[data-review-prev]')?.setAttribute('aria-label',a[0]);document.querySelector('[data-review-next]')?.setAttribute('aria-label',a[1]);
    document.querySelectorAll('[role="button"][aria-label^="Abrir detalle"],[role="button"][aria-label^="Open details"],[role="button"][aria-label^="Abrir detalhe"]').forEach((n,i)=>n.setAttribute('aria-label',a[2]+' '+(i+1)));
  };
  localized();new MutationObserver(localized).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // Preserve each project URL, keep the disclosure controls keyboard-accessible.
  document.querySelectorAll('.case-details').forEach(group=>group.addEventListener('toggle',e=>{if(e.target.open)group.querySelectorAll('details[open]').forEach(d=>{if(d!==e.target)d.open=false})},true));
  // Analytics: one ephemeral visit identifier per document load; no analytics cookies,
  // no form contents, raw IP addresses, or persistent visitor identifiers.
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
  const visit=globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2);
  let source='direct';try{if(document.referrer)source=new URL(document.referrer).hostname.slice(0,100)}catch{}
  if(source===location.hostname)source='internal';
  const device=matchMedia('(max-width: 767px)').matches?'mobile':'desktop';
  function emit(event,label=''){
    const data=JSON.stringify({visit,event,label:String(label).slice(0,100),path:location.pathname,lang:lang(),device,source});
    if(!navigator.sendBeacon?.('/api/analytics',new Blob([data],{type:'application/json'})))fetch('/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true}).catch(()=>{});
  }
  emit('visit');
  document.addEventListener('click',e=>{
    const el=e.target.closest('a,button,summary,[role=button]');if(!el)return;
    if(el.tagName==='SUMMARY')return;
    const href=el.getAttribute('href')||'';
    if(href.includes('wa.me/'))emit('whatsapp',el.dataset.track||el.id||el.getAttribute('data-i18n')||'whatsapp');
    else emit('click',el.dataset.track||el.id||el.getAttribute('data-i18n')||el.getAttribute('aria-label')||el.textContent.trim().slice(0,80));
  },{capture:true});
  document.addEventListener('toggle',e=>{if(e.target.matches('details[open]'))emit('detail',e.target.dataset.track||'detail')},true);
  document.addEventListener('submit',e=>{if(e.target.id==='leadForm'&&e.target.checkValidity())emit('form_submit','leadForm')},true);
  const seen=new Set();
  const obs=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting&&!seen.has(x.target.id)){seen.add(x.target.id);emit('section',x.target.id)}}),{threshold:.12});
  document.querySelectorAll('main section[id],#inicio,#story,#ecosistema,#proyectos,#experiencias,#instagram,#contacto').forEach(s=>obs.observe(s));
  function depth(){const max=document.documentElement.scrollHeight-innerHeight;if(max<=0)return;for(const n of [25,50,75,95])if(scrollY/max>=n/100&&!seen.has(n)){seen.add(n);emit('depth',String(n))}}
  addEventListener('scroll',depth,{passive:true});depth();
})();
