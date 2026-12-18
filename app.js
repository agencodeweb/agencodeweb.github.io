'use strict';
const tasks=window.SITE_DATA||[], $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bindTask(element,task){element.dataset.taskColor=typeof task==='string'?task:task.id;}
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=reduced, currentTask=null, currentPhase=-1;
function media(v,attrs=''){return v?`<video ${attrs} playsinline muted preload="none" poster="${esc(v.poster)}" data-src="${esc(v.video)}"></video>`:'';}
// Teaser: four task cards (as in the paper teaser, without code boxes), six looping close-ups each (teaser6.js).
const T6=window.TEASER6||{};
const groups=[['Dexterous grasping','grasp','grasp','<b>98.95%</b> held-out SR'],['Bimanual lifting','bimanual','bimanual','<b>97.19%</b> held-out SR'],
 ['In-hand manipulation','inhand','inhand','<b>94.4%</b> held-out SR (avg.)'],['Humanoid control','humanoid','locomotion','<b>100%</b> / <b>71%</b> held-out SR']];
groups.forEach(([title,key,color,badge])=>{
 const list=T6[key]||[];if(!list.length)return;
 const q=document.createElement('article');q.className='quadrant';bindTask(q,color);
 q.innerHTML=`<div class="quad-head"><h3>${esc(title)}</h3><span class="quad-badge">${badge}</span></div><div class="teaser-grid">${list.map(v=>{const pick=key==='humanoid'?(v.id.startsWith('carry')?'carry':'locomotion'):key;return `<a href="#policies" data-pick="${pick}" aria-label="${esc(title+': '+v.label)}">${media(v,'loop data-hero')}${key==='inhand'||key==='humanoid'?`<span>${esc(v.label)}</span>`:''}</a>`;}).join('')}</div>`;
 $('#teaser').append(q);
});
const loops=[];
tasks.forEach((t,i)=>{
 const card=document.createElement('article');card.className='case';bindTask(card,t);
 card.innerHTML=`<div class="case-title"><span class="case-no">CASE 0${i+1}</span><h3>${esc(t.title)}</h3><p>${esc(t.variant)}</p></div><div class="cycle"><svg class="cycle-svg" viewBox="0 0 500 220" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="arrow-${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--accent);stroke:none"/></marker></defs>${['M234 55 H262','M395 98 V124','M266 165 H238','M105 124 V98'].map((d,j)=>`<path data-edge="${j}" d="${d}" marker-end="url(#arrow-${i})"/>`).join('')}</svg><div class="cycle-nodes">${t.loop.map((n,j)=>`<button class="cycle-node" data-step="${j}" aria-pressed="false"><b>0${j+1}</b><span>${esc(n[0])}</span></button>`).join('')}</div></div><div class="cycle-note"><strong></strong><p class="reason"></p></div>`;
 $('#case-list').append(card);
 const state={el:card,task:t,index:0,visible:false,next:performance.now()+3200+i*180};loops.push(state);
 function set(j){state.index=j;card.querySelectorAll('.cycle-node').forEach((b,k)=>{b.classList.toggle('active',k===j);b.setAttribute('aria-pressed',String(k===j));});card.querySelectorAll('[data-edge]').forEach((p,k)=>p.classList.toggle('active',k===j));card.querySelector('.cycle-note strong').textContent=t.loop[j][0];card.querySelector('.reason').textContent=t.loop[j][1];}
 state.set=set;set(0);card.querySelectorAll('.cycle-node').forEach((b,j)=>b.addEventListener('click',()=>{set(j);state.next=performance.now()+9000;}));
});
const loopObserver=new IntersectionObserver(entries=>entries.forEach(e=>{const s=loops.find(x=>x.el===e.target);if(s)s.visible=e.isIntersecting;}),{threshold:.1});loops.forEach(s=>loopObserver.observe(s.el));
setInterval(()=>{if(paused||document.hidden)return;const now=performance.now();loops.forEach(s=>{if(s.visible&&now>=s.next){s.set((s.index+1)%4);s.next=now+3800;}});},250);
function updateMotion(){$$('[data-hero]').forEach(v=>{if(paused)v.pause();else if(v.dataset.visible==='true')v.play().catch(()=>{});});}
updateMotion();
const tabs=$('#policy-tabs');tasks.forEach(t=>{const b=document.createElement('button');b.className='task-tab';b.role='tab';b.dataset.key=t.id;bindTask(b,t);b.textContent=t.short;b.setAttribute('aria-controls','walkthrough');b.addEventListener('click',()=>selectTask(t.id));tabs.append(b);});
function setPhase(i,scroll=true){if(!currentTask||i===currentPhase)return;currentPhase=i;const s=currentTask.stages[i];$('#phase-title').textContent=s.title;$('#phase-why').textContent=s.why;$$('.source-block').forEach((b,j)=>b.classList.toggle('active',j===i));$$('.chapter').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-current',j===i?'step':'false');});if(scroll){const panel=$('#source-blocks'),block=panel.children[i];panel.scrollTo({top:block.offsetTop-panel.firstElementChild.offsetTop,behavior:reduced?'instant':'smooth'});}}
function selectTask(key,focus=false){
 const t=tasks.find(x=>x.id===key);if(!t||!t.demo)return;const v=$('#policy-video');v.pause();currentTask=t;currentPhase=-1;
 $$('.task-tab').forEach(b=>{const active=b.dataset.key===key;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;if(active&&focus)b.focus();});
 bindTask($('#walkthrough'),t);bindTask($('#chapter-list'),t);$('#execution-label').textContent=t.demo.label+' · '+t.demo.split;
 v.src=t.demo.video;v.poster=t.demo.poster;v.setAttribute('aria-label',t.title+' recorded trajectory');v.load();$('#source-label').textContent=t.sourceLabel;
 $('#source-blocks').innerHTML=t.stages.map((s,i)=>`<section class="source-block" data-phase="${i}"><h4>0${i+1} · ${esc(s.title)}</h4><pre>${s.html}</pre></section>`).join('');$('#source-blocks').scrollTop=0;
 $('#chapter-list').innerHTML=t.stages.map((s,i)=>`<button class="chapter" data-chapter="${i}"><small>${s.time.toFixed(2)} s</small>${esc(s.title)}</button>`).join('');$$('.chapter').forEach((b,i)=>b.addEventListener('click',()=>{v.currentTime=t.stages[i].time;setPhase(i);}));setPhase(0,false);
}
$('#policy-video').addEventListener('timeupdate',()=>{if(!currentTask)return;let i=0;currentTask.stages.forEach((s,j)=>{if($('#policy-video').currentTime+.025>=s.time)i=j;});setPhase(i);});
tabs.addEventListener('keydown',e=>{const keys=tasks.map(t=>t.id),i=keys.indexOf(currentTask.id);let n;if(e.key==='ArrowRight')n=(i+1)%keys.length;if(e.key==='ArrowLeft')n=(i+keys.length-1)%keys.length;if(e.key==='Home')n=0;if(e.key==='End')n=keys.length-1;if(n!==undefined){e.preventDefault();selectTask(keys[n],true);}});
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>selectTask(a.dataset.pick)));
// Gallery captions follow the teaser: grasping / bimanual show no instance id; in-hand shows the object family; humanoid the motion type.
const FAMILY={sph:'Sphere',box:'Box',cyl:'Cylinder',pyr:'Pyramid'};
function galleryLabel(t,v){
 if(!t||t.id==='grasp'||t.id==='bimanual')return '';
 if(t.id==='inhand')return FAMILY[v.family]||FAMILY[(String(v.label).match(/_(sph|box|cyl|pyr)_/)||[])[1]]||'';
 if(t.id==='carry')return 'Box carrying';
 const m=String(v.label).match(/^(run|sprint|walk)/);return m?'Tracking · '+m[1]:'Motion tracking';
}
function galleryCard(v,t){return `<article class="gallery-card">${media(v,'controls')}<div class="caption"><span>${esc(galleryLabel(t,v))}</span><span class="result ${v.success?'':'fail'}">${v.success?'Success':'Unsuccessful'}</span></div></article>`;}
function videoCarousel(t,split){
 const items=t[split], title=split==='dev'?'Training / development':'Held-out test', label=t.title+' · '+title;
 const el=document.createElement('section');el.className='video-carousel';el.dataset.split=split;el.dataset.task=t.id;bindTask(el,t);
 el.setAttribute('role','region');el.setAttribute('aria-roledescription','carousel');el.setAttribute('aria-label',label);
 const viewId='carousel-'+t.id+'-'+split;
 el.innerHTML=`<div class="carousel-heading"><h4><b class="dot ${split==='dev'?'dev-dot':'held-dot'}"></b>${title}</h4></div><div class="carousel-frame"><div class="carousel-viewport" id="${viewId}" tabindex="0" aria-label="${esc(label)} videos; use left and right arrow keys">${items.map((v,i)=>`<div class="carousel-slide" role="group" aria-roledescription="slide" aria-label="${i+1} of ${items.length}: ${esc(v.label)}" ${i?'inert aria-hidden="true"':''}>${galleryCard(v,t)}</div>`).join('')}</div></div><div class="carousel-controls"><button class="carousel-prev" aria-label="Previous ${esc(label)} video" aria-controls="${viewId}"><span aria-hidden="true">←</span></button><div class="carousel-position"><div class="carousel-dots" role="group" aria-label="Choose ${esc(label)} video">${items.map((v,i)=>`<button data-index="${i}" aria-label="Video ${i+1}: ${esc(v.label)}" aria-pressed="${i===0}"><span></span></button>`).join('')}</div><span class="carousel-counter" aria-live="polite" aria-atomic="true">1 / ${items.length}</span></div><button class="carousel-next" aria-label="Next ${esc(label)} video" aria-controls="${viewId}"><span aria-hidden="true">→</span></button></div>`;
 const viewport=el.querySelector('.carousel-viewport'),slides=[...el.querySelectorAll('.carousel-slide')],dots=[...el.querySelectorAll('[data-index]')],prev=el.querySelector('.carousel-prev'),next=el.querySelector('.carousel-next');
 let index=0,frame=0,lastWidth=0,lastCount=0;
 function visibleCount(){return Math.min(items.length,Number(getComputedStyle(el).getPropertyValue('--per-view'))||2);}
 function stride(){return slides[0].getBoundingClientRect().width;}
 function sync(n){
  const count=visibleCount();index=Math.max(0,Math.min(items.length-count,n));el.dataset.index=String(index);el.dataset.visible=String(count);
  prev.disabled=index===0;next.disabled=index===items.length-count;
  el.querySelector('.carousel-counter').textContent=(index+1)+(count>1?'–'+(index+count):'')+' / '+items.length;
  dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i>=index&&i<index+count)));
  slides.forEach((slide,i)=>{const active=i>=index&&i<index+count;slide.inert=!active;slide.setAttribute('aria-hidden',String(!active));if(!active)slide.querySelector('video').pause();});
 }
 function go(n){const target=Math.max(0,Math.min(items.length-visibleCount(),n));viewport.scrollTo({left:target*stride(),behavior:reduced?'instant':'smooth'});}
 prev.addEventListener('click',()=>go(index-visibleCount()));next.addEventListener('click',()=>go(index+visibleCount()));dots.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.index))));
 viewport.addEventListener('scroll',()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const step=stride();if(step)sync(Math.round(viewport.scrollLeft/step));});},{passive:true});
 viewport.addEventListener('keydown',e=>{if(e.target!==viewport)return;const targets={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:items.length-visibleCount()};if(e.key in targets){e.preventDefault();go(targets[e.key]);}});
 new ResizeObserver(()=>{const width=viewport.clientWidth,count=visibleCount();if(width&&(width!==lastWidth||count!==lastCount)){lastWidth=width;lastCount=count;sync(index);viewport.scrollTo({left:index*stride(),behavior:'instant'});}}).observe(viewport);
 sync(0);return el;
}
tasks.forEach(t=>{
 const section=document.createElement('article');section.className='generalization-task';bindTask(section,t);
 section.innerHTML=`<div class="generalization-title"><h3>${esc(t.title)}</h3></div><p class="set-note">${esc(t.setNote)}</p><div class="transfer transfer-carousels"></div>`;
 const transfer=section.querySelector('.transfer');transfer.append(videoCarousel(t,'dev'));
 const arrow=document.createElement('div');arrow.className='transfer-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';transfer.append(arrow,videoCarousel(t,'held'));
 if(t.executionNote){const note=document.createElement('p');note.className='execution-note';note.textContent=t.executionNote;section.append(note);}
 $('#generalization-list').append(section);
});
function realWorldCarousel(items,success,opt={}){
 const title=opt.title||(success?'Successful lifts':'Unsuccessful cases'), key=opt.key||(success?'success':'failure'), noun=opt.noun||'objects', what=opt.what||'real-world grasping';
 const el=document.createElement('section');el.className='real-carousel '+key;el.dataset.group=key;bindTask(el,opt.task||'grasp');
 el.setAttribute('role','region');el.setAttribute('aria-roledescription','carousel');el.setAttribute('aria-label','Real-world '+title);
 const viewId='real-viewport-'+key;
 el.innerHTML=`<div class="real-window-head"><div><span class="real-window-mark">${opt.mark||(success?'01':'02')}</span><h3>${title}</h3></div></div><div class="real-window-frame"><div class="real-viewport" id="${viewId}" tabindex="0" aria-label="${title}; use arrow keys to browse">${items.map((v,i)=>`<article class="real-slide" data-object="${v.id}" role="group" aria-roledescription="slide" aria-label="${i+1} of ${items.length}: ${esc(v.name)}">${v.video?media(v,`controls aria-label="${esc(v.name)} ${what}"`):`<div class="real-pending"><span>${v.id}</span><strong>Recording pending</strong><small>Awaiting external-camera footage</small></div>`}<div class="real-caption"><div><span></span>${opt.noResult?'':`<span class="real-result ${success?'':'unsuccessful'}">${success?'Success':'Unsuccessful'}</span>`}</div><h4>${esc(v.name)}</h4><div class="real-trial"><span></span>${v.video?`<button class="real-expand" data-object="${v.id}" aria-label="Watch ${esc(v.name)} in a larger window">Watch ↗</button>`:'<span>Video pending</span>'}</div></div></article>`).join('')}</div></div><div class="carousel-controls"><button class="carousel-prev" aria-label="Previous ${title.toLowerCase()}" aria-controls="${viewId}">←</button><div class="carousel-position"><span class="real-browse-hint">SWIPE TO EXPLORE</span><span class="carousel-counter" aria-live="polite" aria-atomic="true"></span></div><button class="carousel-next" aria-label="Next ${title.toLowerCase()}" aria-controls="${viewId}">→</button></div>`;
 const view=el.querySelector('.real-viewport'),slides=[...el.querySelectorAll('.real-slide')],prev=el.querySelector('.carousel-prev'),next=el.querySelector('.carousel-next');
 let index=0,frame=0,lastWidth=0;
 function count(){return Math.min(items.length,Number(getComputedStyle(el).getPropertyValue('--visible'))||5);}
 function stride(){return slides[0].getBoundingClientRect().width+12;}
 function sync(){
  const n=count();index=Math.max(0,Math.min(items.length-n,Math.round(view.scrollLeft/stride())));
  el.dataset.index=String(index);el.dataset.visible=String(n);prev.disabled=index===0;next.disabled=index>=items.length-n;
  el.querySelector('.carousel-counter').textContent=`${index+1}–${Math.min(index+n,items.length)} / ${items.length} ${noun}`;
  slides.forEach((s,i)=>{const active=i>=index&&i<index+n;s.inert=!active;s.setAttribute('aria-hidden',String(!active));if(!active)s.querySelector('video')?.pause();});
 }
 function go(n){view.scrollTo({left:Math.max(0,Math.min(items.length-count(),n))*stride(),behavior:reduced?'instant':'smooth'});}
 prev.addEventListener('click',()=>go(index-count()));next.addEventListener('click',()=>go(index+count()));
 view.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});},{passive:true});
 view.addEventListener('keydown',e=>{if(e.target!==view)return;const targets={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:items.length-count()};if(e.key in targets){e.preventDefault();go(targets[e.key]);}});
 new ResizeObserver(()=>{if(view.clientWidth&&view.clientWidth!==lastWidth){lastWidth=view.clientWidth;view.scrollTo({left:Math.min(index,items.length-count())*stride(),behavior:'instant'});sync();}}).observe(view);
 el.querySelectorAll('.real-expand').forEach(b=>b.addEventListener('click',()=>openRealVideo(items.find(v=>v.id===b.dataset.object))));
 el.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>$$('.real-carousel video').forEach(other=>{if(other!==v)other.pause();})));
 return el;
}
const realDialog=$('#real-video-dialog'),realDialogVideo=realDialog.querySelector('video');
function openRealVideo(v){
 $$('video').forEach(x=>x.pause());$('#real-dialog-title').textContent=v.name;
 $('#real-dialog-caption').textContent=v.caption||`${v.success?'Success under the displayed hold criterion.':'Unsuccessful audited trial.'}`;
 realDialogVideo.poster=v.poster;realDialogVideo.src=v.video;realDialogVideo.muted=true;realDialogVideo.load();realDialog.showModal();realDialogVideo.play().catch(()=>{});
}
realDialog.querySelector('.real-dialog-close').addEventListener('click',()=>realDialog.close());
realDialog.addEventListener('click',e=>{if(e.target===realDialog){const r=realDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)realDialog.close();}});
realDialog.addEventListener('close',()=>{realDialogVideo.pause();realDialogVideo.removeAttribute('src');realDialogVideo.load();});
const realObjects=(window.REAL_WORLD_DATA?.objects||[]).filter(v=>v.source_kind==='external_camera' && v.video);
if(realObjects.length){
 $('#real-world-list').append(realWorldCarousel(realObjects.filter(v=>v.success),true));
}
// Real-world in-hand manipulation (LEAP Hand, rotation about -Z): 20 s excerpts, no quantitative metrics.
const INHAND_REAL=[['H07','Cylinder (57 mm)'],['H17','Light bulb'],['H03','Cylinder (72 mm)'],['H12','Peanut'],['H14','Tennis ball'],['H16','Hard ball (58 mm)']]
 .map(([id,name])=>({id,name,success:true,caption:'Rotation about the negative z-axis; 20 s excerpt.',video:`assets/media/real_inhand/${id}.mp4?v=20261213c`,poster:`assets/media/real_inhand/${id}.jpg?v=20261213c`}));
$('#real-world-inhand-list')?.append(realWorldCarousel(INHAND_REAL,true,{title:'Rotation about −z',key:'inhand',mark:'01',task:'inhand',noun:'objects',what:'real-world in-hand manipulation',noResult:true}));
// Real-world bimanual lifting (dual-arm robot with two XHands): short excerpts of successful lifts, no quantitative metrics.
const BIMANUAL_REAL=[['basket','Storage basket','real_bimanual/basket','20261213a'],['colander','Colander','real_bimanual/colander','20261213a'],['storage','Transparent storage box','real_bimanual/storage','20261213a'],['pillow','Foam pillow','real_bimanual/pillow','20261213a'],['box','Cardboard box','real_extra/bimanual_box','20261213b']]
 .map(([id,name,path,ver])=>({id,name,success:true,caption:'Successful bimanual lift; short excerpt at real-time speed.',video:`assets/media/${path}.mp4?v=${ver}`,poster:`assets/media/${path}.jpg?v=${ver}`}));
$('#real-world-bimanual-list')?.append(realWorldCarousel(BIMANUAL_REAL,true,{title:'Successful lifts',key:'bimanual',mark:'01',task:'bimanual',noun:'objects',what:'real-world bimanual lifting',noResult:true}));
const mediaObserver=new IntersectionObserver(entries=>entries.forEach(e=>{const v=e.target;v.dataset.visible=String(e.isIntersecting);if(e.isIntersecting){if(!v.getAttribute('src')){v.src=v.dataset.src;v.preload=v.hasAttribute('data-hero')?'auto':'metadata';v.load();}if(v.hasAttribute('data-hero')&&!paused)v.play().catch(()=>{});}else v.pause();}),{rootMargin:'100px 0px',threshold:0.05});$$('video[data-src]').forEach(v=>mediaObserver.observe(v));
document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video').forEach(v=>v.pause());else updateMotion();});
selectTask('grasp');

// Section 04: switch humanoid success rate / tracking error, including keyboard navigation.
(() => {
  const tabs = [...document.querySelectorAll('[data-comparison-metric]')];
  const select = tab => {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[next]); tabs[next].focus();
    });
  });
})();
