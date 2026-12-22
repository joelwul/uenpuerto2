
(()=>{
 const story=document.querySelector('#story');
 if(!story)return;
 const pin=story.querySelector('.story-pin');
 const canvas=story.querySelector('#storyCanvas');
 if(!pin||!canvas)return;
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce)return;
 story.classList.add('story-v40-ready');
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('class','story-v40-route');svg.setAttribute('viewBox','0 0 1000 700');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 const d='M -40 520 C 120 520 135 330 280 365 S 445 535 540 355 S 710 135 825 270 S 940 410 1040 170';
 const halo=document.createElementNS(ns,'path');halo.setAttribute('d',d);halo.setAttribute('class','route-halo');
 const line=document.createElementNS(ns,'path');line.setAttribute('d',d);line.setAttribute('class','route-line');
 const dot=document.createElementNS(ns,'circle');dot.setAttribute('class','route-dot');dot.setAttribute('r','5');
 svg.append(halo,line,dot);pin.insertBefore(svg,pin.firstChild);
 const length=line.getTotalLength();line.style.strokeDasharray=String(length);line.style.strokeDashoffset=String(length);
 let raf=0, last=0;
 function update(){
  raf=0;
  const rect=story.getBoundingClientRect(), vh=window.innerHeight||700;
  const span=Math.max(1,rect.height-vh*.35);
  const p=Math.max(0,Math.min(1,(vh*.82-rect.top)/span));
  story.style.setProperty('--bp-story-progress',p.toFixed(3));
  line.style.strokeDashoffset=String(length*(1-p));
  const pt=line.getPointAtLength(length*p);dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y);
  if(p>0&&p<1)svg.style.opacity=String(.48+.48*Math.sin(Math.PI*p));else svg.style.opacity='.38';
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});update();
 // Reveal existing content gracefully; content remains visible if observer is unavailable.
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('bp-v40-visible');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.eco-head,.node,.project-card,.ig-post,.next-portal').forEach(el=>io.observe(el));
 }
 // Do not retain animation listeners after a user switches to reduced motion.
 if(window.matchMedia){const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const stop=()=>{if(mq.matches){window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);svg.remove();story.classList.remove('story-v40-ready');story.style.removeProperty('--bp-story-progress')}};if(mq.addEventListener)mq.addEventListener('change',stop);}
})();
