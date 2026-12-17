/* Shared treatment interactions. Static HTML supplies content; no API/submission. */
(() => {
  'use strict';
  const root=document.querySelector('[data-treatment-page]'); if(!root||root.dataset.treatmentMounted)return; root.dataset.treatmentMounted='true';
  const settings=JSON.parse(document.querySelector('#treatment-settings').textContent);
  const $ = s => document.querySelector(s);
  if(settings.mountGallery){window.SLIMYOUNG_CASE_GALLERY.mount(document.querySelector('[data-case-page]'),{page:settings.page});}

  const regionData=settings.regions||{};
  const regionTabs=[...document.querySelectorAll('[data-region]')];
  const regionCaption=$('#region-caption');
  const defaultCaption=regionCaption?.textContent||'';
  function selectRegion(button,focus=false){
    const d=regionData[button.dataset.region];regionTabs.forEach(b=>{const on=b===button;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
    $('#region-panel').setAttribute('aria-labelledby',button.id);$('#region-title').textContent=d.title;$('#region-description').textContent=d.text;
    $('#region-image').src=`${settings.imageBase}${d.image}.webp`;$('#region-image').alt=d.alt||`${d.view}의 성인 여성 AI 모델, ${button.textContent}의 개념적 상담 위치`;
    if(regionCaption)regionCaption.textContent=d.caption||defaultCaption;
    $('#region-highlight').style.visibility=d.highlight===false?'hidden':'visible';
    document.querySelectorAll('[data-region-extra-highlight]').forEach(e=>e.remove());
    (d.shapes||[d.shape]).forEach((shape,i)=>{
      const mark=i?$('#region-highlight').cloneNode(false):$('#region-highlight');
      if(i){mark.removeAttribute('id');mark.setAttribute('data-region-extra-highlight','');const style=getComputedStyle($('#region-highlight'));for(const prop of ['fill','stroke','stroke-width','opacity','filter'])mark.style.setProperty(prop,style.getPropertyValue(prop));$('#region-highlight').parentNode.appendChild(mark);}
      const [cx,cy,rx,ry,rotation]=shape;for(const [attr,value] of Object.entries({cx,cy,rx,ry,transform:`rotate(${rotation} ${cx} ${cy})`}))mark.setAttribute(attr,value);
    });
    if(focus)button.focus();
  }
  regionTabs.forEach((b,i)=>{b.addEventListener('click',()=>selectRegion(b));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%regionTabs.length;else if(e.key==='ArrowLeft')next=(i-1+regionTabs.length)%regionTabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=regionTabs.length-1;else return;e.preventDefault();selectRegion(regionTabs[next],true);});});

  if(regionTabs.length&&regionData[regionTabs[0].dataset.region]?.shapes)selectRegion(regionTabs[0]);

  const allowedVideos=new Set(settings.videoIds||[]);
  document.querySelectorAll('[data-arm-video]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.armVideo;
    if(!allowedVideos.has(id)||! /^[A-Za-z0-9_-]{11}$/.test(id))return;
    const seconds=Number(b.dataset.start);
    const start=Number.isSafeInteger(seconds)&&seconds>0 ? seconds : 0;
    $('#arm-video-frame').src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'+(start?'&start='+start:'');
    $('#arm-video-source').href='https://www.youtube.com/watch?v='+id+(start?'&t='+start+'s':'');
    $('#arm-video-dialog').showModal();
  }));
  $('#arm-video-dialog')?.addEventListener('close',()=>$('#arm-video-frame').removeAttribute('src'));
  document.querySelectorAll('.arm-modal').forEach(d=>{d.querySelector('[data-close-dialog]').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
  // Native details preserves keyboard/summary/Escape-independent FAQ behavior.
  document.querySelectorAll('.arm-faq details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.arm-faq details').forEach(other=>{if(other!==d)other.open=false;});}));
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
    const targets=document.querySelectorAll('.arm-heading,.arm-anatomy,.arm-process,.arm-recovery-copy,.arm-video-card');document.body.classList.add('arm-motion');
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}}),{threshold:.08});targets.forEach(e=>{e.classList.add('arm-reveal');observer.observe(e);});
  }
})();
