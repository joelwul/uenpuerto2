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
  
  // V56 horizontal project story cards; autoplay only while visible, with user controls.
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const carousels=[];
  document.querySelectorAll('[data-carousel]').forEach(box=>{
    const rail=box.querySelector('.bp-rail'),controls=box.querySelector('.bp-slide-controls');
    if(!rail||!controls)return;
    const slides=Array.from(rail.children),prev=controls.querySelector('.bp-prev'),next=controls.querySelector('.bp-next'),play=controls.querySelector('.bp-play'),dots=controls.querySelector('.bp-dots');
    const auto=box.dataset.autoplay==='true';
    let visible=false,paused=reduce.matches,hovered=false,lastManual=0,index=0,animationUntil=0;
    const scrollMax=()=>Math.max(0,rail.scrollWidth-rail.clientWidth);
    const offsets=()=>slides.map(s=>Math.max(0,Math.min(scrollMax(),s.offsetLeft-slides[0].offsetLeft)));
    function label(key){return BP_TRANSLATIONS[lang()]?.[key]||BP_TRANSLATIONS.es[key]}
    function localizeControls(){
      prev.setAttribute('aria-label',label('slidePrev'));next.setAttribute('aria-label',label('slideNext'));
      controls.setAttribute('aria-label',label('slideNav'));
      rail.setAttribute('aria-label',label(auto?'carouselProject':'ecoSlideLabel'));
      if(play){play.setAttribute('aria-label',label(paused?'slidePlay':'slidePause'));play.setAttribute('aria-pressed',String(paused));play.firstElementChild.textContent=paused?'▶':'Ⅱ'}
      Array.from(dots.children).forEach((b,i)=>b.setAttribute('aria-label',slides[i].querySelector('h4')?.textContent||String(i+1)));
    }
    function sync(){
      const points=offsets();
      index=points.reduce((best,v,i)=>Math.abs(v-rail.scrollLeft)<Math.abs(points[best]-rail.scrollLeft)?i:best,0);
      if(auto){Array.from(dots.children).forEach((d,i)=>d.setAttribute('aria-current',String(index===i)))}
      else{prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft>=scrollMax()-2}
    }
    function go(i,manual=false){
      if(auto)i=(i+slides.length)%slides.length;else i=Math.min(slides.length-1,Math.max(0,i));
      if(manual){lastManual=Date.now();if(auto)document.dispatchEvent(new CustomEvent('bp-slide-manual',{detail:slides[i].dataset.track||box.dataset.carousel}));}
      animationUntil=Date.now()+550;
      rail.scrollTo({left:offsets()[i],behavior:reduce.matches?'auto':'smooth'});
    }
    function move(delta,manual=false){
      if(auto){go(index+delta,manual);return}
      const width=slides[0]?.getBoundingClientRect().width||280;
      rail.scrollBy({left:delta*(width+12),behavior:reduce.matches?'auto':'smooth'});if(manual)lastManual=Date.now();
    }
    if(auto){
      slides.forEach((_,i)=>{let b=document.createElement('button');b.type='button';b.className='bp-dot';b.dataset.track=box.dataset.carousel+'-slide-'+i;b.addEventListener('click',()=>go(i,true));dots.append(b)});
    }
    prev.addEventListener('click',()=>move(-1,true));next.addEventListener('click',()=>move(1,true));
    play?.addEventListener('click',()=>{paused=!paused;lastManual=0;localizeControls()});
    rail.addEventListener('scroll',()=>{sync()},{passive:true});
    rail.addEventListener('pointerdown',()=>{lastManual=Date.now()},{passive:true});
    rail.addEventListener('wheel',()=>{lastManual=Date.now()},{passive:true});
    rail.addEventListener('keydown',e=>{if(e.target===rail&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1,true)}});
    box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovered=true});
    box.addEventListener('pointerleave',()=>{hovered=false});
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting)},{threshold:.25}).observe(box);
    if(auto)setInterval(()=>{if(visible&&!document.hidden&&!paused&&!hovered&&!box.contains(document.activeElement)&&Date.now()-lastManual>10000&&Date.now()>animationUntil)move(1)},6000);
    reduce.addEventListener?.('change',()=>{if(reduce.matches){paused=true;localizeControls()}});
    new ResizeObserver(sync).observe(rail);
    carousels.push(localizeControls);localizeControls();sync();
  });
  new MutationObserver(()=>carousels.forEach(f=>f())).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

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
  emit('visit');document.addEventListener('bp-slide-manual',e=>emit('detail',e.detail||'carousel'));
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
  document.querySelectorAll('main section[id],#inicio,#diferencia,#story,#ecosistema,#proyectos,#experiencias,#instagram,#contacto').forEach(s=>obs.observe(s));
  function depth(){const max=document.documentElement.scrollHeight-innerHeight;if(max<=0)return;for(const n of [25,50,75,95])if(scrollY/max>=n/100&&!seen.has(n)){seen.add(n);emit('depth',String(n))}}
  addEventListener('scroll',depth,{passive:true});depth();
})();
