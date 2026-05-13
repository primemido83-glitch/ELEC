
function toggleAnswer(btn){const a=btn.nextElementSibling;a.style.display=a.style.display==='block'?'none':'block';}
function expandAll(){document.querySelectorAll('.answer').forEach(x=>x.style.display='block');}
function collapseAll(){document.querySelectorAll('.answer').forEach(x=>x.style.display='none');}
function printPage(){window.print();}
function searchSite(q){q=(q||'').trim().toLowerCase();document.querySelectorAll('.week,.lecture,.card,.q').forEach(el=>{if(!q){el.classList.remove('hidden-by-search');return;} const txt=el.innerText.toLowerCase(); el.classList.toggle('hidden-by-search', !txt.includes(q));});}
function markDone(id){localStorage.setItem('done_'+id,'1');renderDone();}
function renderDone(){document.querySelectorAll('[data-done]').forEach(b=>{let id=b.getAttribute('data-done'); if(localStorage.getItem('done_'+id)==='1'){b.textContent='✓ خلصت المحاضرة'; b.disabled=true; b.style.background='#eafff5';}});let total=document.querySelectorAll('[data-done]').length;let done=[...document.querySelectorAll('[data-done]')].filter(b=>localStorage.getItem('done_'+b.getAttribute('data-done'))==='1').length;let p=document.getElementById('prog'); if(p&&total){p.style.width=(done/total*100)+'%';} let t=document.getElementById('progText'); if(t){t.textContent=done+' / '+total+' محاضرات خلصانة';}}
window.addEventListener('DOMContentLoaded',renderDone);
const links=[...document.querySelectorAll('.nav a')];const secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);window.addEventListener('scroll',()=>{let current=null;for(const s of secs){if(s.getBoundingClientRect().top<160) current=s.id;}links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+current));});
