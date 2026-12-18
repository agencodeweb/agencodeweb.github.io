/* Visual layer for fancy.css: hero backdrop, scroll progress, nav scroll-spy,
   scroll-reveal and counters. Presentation only; content and app.js are untouched. */
(()=>{
'use strict';
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];

function init(){
  // Scroll progress bar.
  const bar=document.createElement('div');bar.className='fx-progress';bar.setAttribute('aria-hidden','true');document.body.prepend(bar);

  // Hero backdrop: aurora blobs, grid and floating code glyphs (decorative).
  const hero=$('.hero');
  if(hero){
    const bg=document.createElement('div');bg.className='fx-hero-bg';bg.setAttribute('aria-hidden','true');
    bg.innerHTML='<span class="fx-blob b1"></span><span class="fx-blob b2"></span><span class="fx-blob b3"></span><span class="fx-blob b4"></span>'+
      [['<b>def</b> act(self, obs):','6%','150px','0s'],['action = policy(<i>obs</i>)','78%','120px','-2s'],
       ['<b>while not</b> done:','4%','420px','-4s'],['grasp = plan(points)','80%','400px','-6s'],
       ['frozen = <b>True</b>','10%','640px','-1s'],['<i>held_out</i> → success','76%','650px','-3s']]
      .map(([t,l,top,d])=>`<span class="fx-glyph" style="left:${l};top:${top};animation-delay:${d}">${t}</span>`).join('');
    hero.prepend(bg);
    requestAnimationFrame(()=>root.classList.add('fx-ready'));

    // Call-to-action row under the hero subtitle (links to existing anchors only).
    const intro=$('.hero-intro');
    if(intro&&!$('.fx-cta',intro)){
      const cta=document.createElement('div');cta.className='fx-cta';
      cta.innerHTML='<a class="fx-btn primary" href="assets/AGenCode.pdf?v=20261216a" target="_blank" rel="noopener">Read the paper <span aria-hidden="true">↗</span></a>'+
        '<a class="fx-btn ghost" href="https://arxiv.org/abs/2612.20951" target="_blank" rel="noopener">arXiv <span aria-hidden="true">↗</span></a>'+
        '<a class="fx-btn ghost" href="https://github.com/Panda-Shawn/AGenCode" target="_blank" rel="noopener">Code <span aria-hidden="true">↗</span></a>'+
        '<a class="fx-btn ghost" href="#policies">See the code policies <span aria-hidden="true">↓</span></a>';
      intro.append(cta);
    }
  }

  // Outline numerals behind takeaway cards.
  $$('.takeaway').forEach(t=>{const n=$('.takeaway-number',t);if(n)t.dataset.num=n.textContent.trim();});

  // Footer: back-to-top link.
  const foot=$('footer');
  if(foot&&!$('.fx-top',foot)){const a=document.createElement('a');a.className='fx-top';a.href='#overview';a.innerHTML='Back to top <span aria-hidden="true">↑</span>';foot.append(a);}

  // Sticky bar state, progress and scroll-spy.
  const topbar=$('.topbar');
  const links=$$('.topbar nav a[href^="#"]');
  const targets=links.map(a=>document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  let ticking=false;
  const onScroll=()=>{ticking=false;
    const y=scrollY,max=root.scrollHeight-innerHeight;
    bar.style.setProperty('--fx-p',max>0?Math.min(1,y/max):0);
    topbar&&topbar.classList.toggle('fx-scrolled',y>8);
    let cur=null;for(const t of targets){if(t.getBoundingClientRect().top<innerHeight*.35)cur=t.id;}
    links.forEach(a=>a.classList.toggle('fx-active',a.getAttribute('href')==='#'+cur));
  };
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
  addEventListener('resize',onScroll,{passive:true});onScroll();

  // Real-world headline counter (animates to the number already in the page).
  const score=$('#real-world .real-score-main strong');
  let countTo=null;
  if(score&&score.firstChild&&score.firstChild.nodeType===3){
    const node=score.firstChild,final=parseInt(node.nodeValue,10);
    if(!isNaN(final)&&!reduce){countTo=()=>{const t0=performance.now(),dur=1400;
      const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);node.nodeValue=String(Math.round(final*e));if(p<1)requestAnimationFrame(step);};
      node.nodeValue='0';requestAnimationFrame(step);};}
  }

  // Scroll reveal. Only arm when IntersectionObserver exists and motion is allowed.
  if(reduce||!('IntersectionObserver' in window))return;
  const groups=[['.hero-intro'],['.takeaway',.09],['.quadrant',.08],['.intro-rule'],['.section-head'],['.case',.05],
    ['.task-tabs'],['.walkthrough'],['.timeline'],['.gallery-key'],['.generalization-task'],['.benchmark-card',.08],
    ['.real-task-title'],['.real-summary'],['.real-carousel'],['.real-failures']];
  const els=[];
  groups.forEach(([sel,stagger])=>$$(sel).forEach((el,i)=>{el.classList.add('fx-reveal');if(stagger)el.style.setProperty('--fx-delay',((i%4)*stagger)+'s');els.push(el);}));
  // Anything already on screen appears immediately (no flash of hidden content above the fold).
  root.classList.add('fx-armed');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target);
      if(countTo&&e.target.classList.contains('real-summary')){countTo();countTo=null;}}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(el=>io.observe(el));
  // Safety net: never leave content hidden (e.g. print, anchor jumps in odd layouts).
  addEventListener('beforeprint',()=>els.forEach(el=>el.classList.add('fx-in')));
}
// Citation: copy BibTeX.
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.cite-copy');if(!b)return;
  const t=document.getElementById('bibtex').textContent;
  const ok=()=>{b.textContent='Copied';b.classList.add('done');setTimeout(()=>{b.textContent='Copy';b.classList.remove('done');},1800);};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,()=>{});
  else{const r=document.createRange();r.selectNodeContents(document.getElementById('bibtex'));const s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok();}catch(_){}}
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0));else setTimeout(init,0);
})();
