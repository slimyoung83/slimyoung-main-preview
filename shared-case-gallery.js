/* One carousel/media/modal implementation, with page-specific data and presentation. */
(() => {
  'use strict';
  const instances=new WeakMap();let modal,modalItems=[],modalIndex=0;
  const safeURL=value=>{if(!value)return null;try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch{return null;}};
  function visual(item){
    const m=item.media||{},c=m.composite;
    if(c){const img=new Image();img.src=c.src;img.alt=c.alt||item.title;img.decoding='async';img.width=c.width||1808;img.height=c.height||870;
      if(!c.crop)return img;
      const [x,y,w,h]=c.crop,box=document.createElement('span');box.className='sy-case-crop';box.style.aspectRatio=`${w}/${h}`;box.style.setProperty('--case-ratio',w/h);img.style.width=`${(c.width||3000)/w*100}%`;img.style.left=`${-x/w*100}%`;img.style.top=`${-y/h*100}%`;box.append(img);return box;
    }
    const pair=document.createElement('div');pair.className='sy-case-pair';for(const [key,label] of [['before','BEFORE'],['after','AFTER']]){const f=document.createElement('figure'),img=new Image(),cap=document.createElement('figcaption');img.src=m[key]?.src||'';img.alt=m[key]?.alt||`${item.title} ${label}`;cap.textContent=label;f.append(img,cap);pair.append(f);}return pair;
  }
  function ensureModal(){
    if(modal)return modal;modal=document.createElement('dialog');modal.className='sy-case-dialog';modal.setAttribute('aria-labelledby','sy-case-title');
    modal.innerHTML='<div class="sy-case-dialog-head"><h2 id="sy-case-title"></h2><button type="button" data-action="close" aria-label="전후사진 확대 닫기">닫기 ×</button></div><div class="sy-case-dialog-media"></div><div class="sy-case-dialog-foot"><div class="sy-case-dialog-nav"><button type="button" data-action="prev" aria-label="확대 이전 사례">←</button><span role="status" aria-live="polite"></span><button type="button" data-action="next" aria-label="확대 다음 사례">→</button></div><span class="sy-case-detail"></span></div><p class="sy-case-dialog-note"></p>';
    document.body.append(modal);modal.querySelector('[data-action=close]').addEventListener('click',()=>modal.close());
    modal.querySelector('[data-action=prev]').addEventListener('click',()=>changeModal(-1));modal.querySelector('[data-action=next]').addEventListener('click',()=>changeModal(1));
    modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeModal(e.key==='ArrowLeft'?-1:1);}});
    modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});return modal;
  }
  function paintModal(){const item=modalItems[modalIndex];modal.querySelector('h2').textContent=item.title;modal.querySelector('.sy-case-dialog-media').replaceChildren(visual(item));modal.querySelector('[role=status]').textContent=`${modalIndex+1} / ${modalItems.length}`;
    modal.querySelector('[data-action=prev]').disabled=modalItems.length<2;modal.querySelector('[data-action=next]').disabled=modalItems.length<2;
    modal.querySelector('.sy-case-dialog-note').textContent=(item.description||'')+' 수술 결과와 회복에는 개인차가 있습니다.';
    const url=safeURL(item.detailUrl),detail=document.createElement(url?'a':'button');detail.textContent=url?'사례 상세보기 ↗':'사례 상세보기 · 연결 준비 중';if(url)detail.href=url;else{detail.type='button';detail.disabled=true;}modal.querySelector('.sy-case-detail').replaceChildren(detail);
  }
  function changeModal(delta){modalIndex=(modalIndex+delta+modalItems.length)%modalItems.length;paintModal();}
  function open(items,index){ensureModal();modalItems=items;modalIndex=index;paintModal();modal.showModal();}
  function mount(section,{page}={}){
    if(!section||instances.has(section))return instances.get(section);const data=window.SLIMYOUNG_CASE_DATA,config=data.pages[page],items=data.getItems(page);if(!items.length)return;
    section.classList.add('sy-gallery');section.dataset.casePage=page;section.dataset.layout=config.layout;
    const anchor=config.layout==='pairs'?'calc(-2 * (var(--s5-card) + var(--s5-gap)))':'-50%';
    const track=section.querySelector('.s5-track'),carousel=section.querySelector('.s5-carousel'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let index=0,busy=false,hover=false,focus=false,timer,finishTimer;
    function render(){track.replaceChildren();for(let offset=-2;offset<=2;offset++){const itemIndex=((index+offset)%items.length+items.length)%items.length,item=items[itemIndex],card=document.createElement('figure');card.className='s5-card'+(offset===0?' is-center':'');card.dataset.caseId=item.id;card.dataset.privacy=item.privacyStatus||'approved';card.setAttribute('role','button');card.setAttribute('aria-label',`${item.title} 확대`);const exposed=offset===0||(config.layout==='pairs'&&offset===1);card.tabIndex=exposed?0:-1;if(!exposed)card.setAttribute('aria-hidden','true');card.append(visual(item));if(page!=='main'){const cap=document.createElement('figcaption');cap.textContent=['clinical-local','legacy-public'].includes(item.privacyStatus)?item.title:`${item.title} · 실제 환자 사례 아님`;card.append(cap);}card.addEventListener('click',()=>open(items,itemIndex));card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(items,itemIndex);}});track.append(card);}section.dataset.activeCase=items[index].id;section.dataset.caseOrder=items.map(x=>x.id).join(',');}
    function move(direction){if(busy)return;busy=true;const step=track.children[0].offsetWidth+parseFloat(getComputedStyle(track).gap);const complete=event=>{if(event&&event.target!==track)return;if(!busy)return;track.classList.remove('is-moving');busy=false;clearTimeout(finishTimer);track.removeEventListener('transitionend',complete);index=(index+direction+items.length)%items.length;track.style.transition='none';track.style.transform=`translateX(${anchor})`;render();section.dataset.moves=String(Number(section.dataset.moves||0)+1);};track.classList.toggle('is-moving',!reduced.matches);track.children[2].classList.remove('is-center');track.children[2+direction].classList.add('is-center');track.style.transition=reduced.matches?'none':'transform 650ms cubic-bezier(.22,.61,.36,1)';track.style.transform=`translateX(calc(${anchor} - ${direction*step}px))`;if(reduced.matches)complete();else{track.addEventListener('transitionend',complete);finishTimer=setTimeout(complete,850);}}
    function schedule(){clearInterval(timer);if(config.autoplayMs&&!reduced.matches&&!hover&&!focus&&!document.hidden)timer=setInterval(()=>{if(!modal?.open)move(1);},config.autoplayMs);}
    section.querySelector('.s5-prev').addEventListener('click',()=>move(-1));section.querySelector('.s5-next').addEventListener('click',()=>move(1));
    carousel.addEventListener('mouseenter',()=>{hover=true;schedule();});carousel.addEventListener('mouseleave',()=>{hover=false;schedule();});section.addEventListener('focusin',()=>{focus=true;schedule();});section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget)){focus=false;schedule();}});carousel.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
    const more=section.querySelector('.s5-more'),url=safeURL(config.boardUrl);if(more){more.disabled=!url;if(url)more.addEventListener('click',()=>location.assign(url));}
    const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname),reviewLink=section.querySelector('[data-clinical-review]');if(reviewLink)reviewLink.hidden=!local;
    const notice=section.querySelector('.sy-gallery-notice');if(notice&&items.some(x=>x.privacyStatus==='clinical-local'))notice.firstChild.textContent='기존 실제 사례의 로컬 검토입니다. 공개 사용 범위와 촬영 경과는 확인 전이며 원본은 배포 파일에 포함하지 않습니다.';
    render();schedule();const instance={move,getState:()=>({page,index,ids:items.map(x=>x.id)})};instances.set(section,instance);return instance;
  }
  window.SLIMYOUNG_CASE_GALLERY=Object.freeze({mount,visual});
})();
