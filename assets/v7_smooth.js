/* =========================================================
   Electronics Final V7 - Smooth interaction layer
   Lighter than V6: no particles, no cursor glow, no loader.
   ========================================================= */
(function(){
  const $=(s,p=document)=>p.querySelector(s);
  const $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const prefersReduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let latestScrollY=0, ticking=false;
  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn,{once:true}); }
  ready(()=>{
    if(localStorage.getItem('v7_ultra_lite')==='1') document.documentElement.classList.add('v7-ultra');
    enhanceOrdering();
    addTopbar();
    addFabs();
    addRevealObserver();
    addSpotlight();
    addReadingProgress();
    addSpeedNoteToEveryPage();
    enhanceDoneButtonsLite();
    optimizeAppScrollSpy();
  });
  function enhanceOrdering(){
    $$('.week,.lecture,.card,.box,.hero,.deep-hero,.bonus-hero,.lesson-deep,.print-card').forEach((el,i)=>el.style.setProperty('--v7-order', Math.min(i,18)));
  }
  function addTopbar(){
    if($('.v7-topbar')) return;
    const top=document.createElement('div'); top.className='v7-topbar';
    const links=[
      ['index.html','الرئيسية'],['detailed_notes.html','الشرح التفصيلي'],['bonus_tools.html','الأدوات'],['question_bank.html','بنك الأسئلة'],['printable_cheatsheet.html','Cheat Sheet']
    ];
    top.innerHTML=links.map(([href,t])=>`<a href="${href}">${t}</a>`).join('')+
      '<button type="button" data-v7="spotlight">بحث</button><button type="button" data-v7-lite>Lite</button>';
    document.body.appendChild(top);
    $('[data-v7="spotlight"]',top)?.addEventListener('click',()=>window.v7OpenSpotlight && window.v7OpenSpotlight());
    const lite=$('[data-v7-lite]',top);
    function paint(){lite.classList.toggle('on',document.documentElement.classList.contains('v7-ultra'));}
    lite?.addEventListener('click',()=>{document.documentElement.classList.toggle('v7-ultra'); localStorage.setItem('v7_ultra_lite',document.documentElement.classList.contains('v7-ultra')?'1':'0'); paint();});
    paint();
  }
  function addFabs(){
    const bar=document.createElement('div'); bar.className='v7-modebar';
    bar.innerHTML='<button class="v7-fab" title="طلع فوق">↑</button><button class="v7-fab" title="بحث">⌕</button>';
    document.body.appendChild(bar);
    const [up,search]=bar.querySelectorAll('button');
    up.addEventListener('click',()=>window.scrollTo({top:0,behavior:document.documentElement.classList.contains('v7-ultra')?'auto':'smooth'}));
    search.addEventListener('click',()=>window.v7OpenSpotlight && window.v7OpenSpotlight());
  }
  function addRevealObserver(){
    if(prefersReduced || document.documentElement.classList.contains('v7-ultra')) return;
    const els=$$('.week,.lecture,.card,.box,.lesson-deep,.print-card,.q,.decision,.deep-link');
    els.forEach(e=>e.classList.add('v7-reveal'));
    const io=new IntersectionObserver(entries=>{
      for(const en of entries){ if(en.isIntersecting){en.target.classList.add('visible'); io.unobserve(en.target);} }
    },{threshold:.03,rootMargin:'100px 0px'});
    els.forEach(e=>io.observe(e));
  }
  function addSpotlight(){
    const sp=document.createElement('div'); sp.className='v7-spotlight';
    sp.innerHTML='<div class="v7-spotlight-box"><input placeholder="اكتب: diode, BJT, كارنوه, op-amp, flip flop..."/><div class="v7-spotlight-results"></div><div class="muted" style="padding:8px 4px">Esc للإغلاق • Enter يفتح أول نتيجة</div></div>';
    document.body.appendChild(sp);
    const input=$('input',sp), results=$('.v7-spotlight-results',sp);
    const targets=$$('h1,h2,h3,h4').map((h,idx)=>({text:(h.innerText||'').trim(),el:h,idx})).filter(x=>x.text.length>2);
    let last='';
    function render(q=''){
      q=q.trim().toLowerCase(); if(q===last && results.innerHTML) return; last=q;
      const list=(q?targets.filter(t=>t.text.toLowerCase().includes(q)):targets.slice(0,12)).slice(0,16);
      results.innerHTML=list.map(t=>`<a class="v7-result" href="#" data-i="${t.idx}">${t.text}</a>`).join('') || '<div class="v7-result">مفيش نتيجة مباشرة. جرب كلمة أبسط.</div>';
    }
    window.v7OpenSpotlight=()=>{sp.classList.add('show'); input.value=''; last=''; render(); setTimeout(()=>input.focus(),30);};
    function close(){sp.classList.remove('show');}
    input.addEventListener('input',()=>render(input.value));
    sp.addEventListener('click',e=>{
      if(e.target===sp) close();
      const a=e.target.closest('.v7-result[data-i]');
      if(a){e.preventDefault(); const t=targets.find(x=>x.idx===+a.dataset.i); if(t){close(); t.el.scrollIntoView({behavior:document.documentElement.classList.contains('v7-ultra')?'auto':'smooth',block:'start'});} }
    });
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();window.v7OpenSpotlight();}
      if(e.key==='Escape') close();
      if(e.key==='Enter' && sp.classList.contains('show')){const first=$('.v7-result[data-i]',sp); if(first) first.click();}
    });
  }
  function addReadingProgress(){
    const m=document.createElement('div'); m.className='v7-section-meter'; m.innerHTML='<span></span>'; document.body.appendChild(m);
    const span=$('span',m);
    function update(){const max=document.documentElement.scrollHeight-innerHeight; const p=max>0?latestScrollY/max:0; span.style.height=(p*100)+'%';}
    function onScroll(){latestScrollY=scrollY; if(!ticking){requestAnimationFrame(()=>{update(); ticking=false;}); ticking=true;}}
    latestScrollY=scrollY; update(); addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',()=>{latestScrollY=scrollY; update();});
  }
  function addSpeedNoteToEveryPage(){
    const hero=$('.hero,.deep-hero,.bonus-hero');
    if(!hero || hero.querySelector('.v7-note-added') || $('.speed-note')) return;
    const d=document.createElement('div'); d.className='speed-note v7-note-added';
    d.innerHTML='<b>⚡ V7 Smooth:</b> نسخة أخف للسلاسة. زر <b>Lite</b> يقفل أغلب الحركات لو الموبايل بيهنج.';
    hero.appendChild(d);
  }
  function enhanceDoneButtonsLite(){
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-done]'); if(!b) return;
      b.animate?.([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});
    },true);
  }
  function optimizeAppScrollSpy(){
    // Replaces the heavy legacy scroll-spy effects visually by throttling active nav updates here.
    const links=$$('.nav a').filter(a=>a.getAttribute('href')?.startsWith('#'));
    const secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if(!links.length || !secs.length) return;
    let active=null, navTick=false;
    function update(){
      let current=null;
      for(const s of secs){ if(s.getBoundingClientRect().top<170) current=s.id; }
      if(current!==active){ active=current; links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+current)); }
      navTick=false;
    }
    addEventListener('scroll',()=>{ if(!navTick){requestAnimationFrame(update); navTick=true;} },{passive:true});
  }
})();
