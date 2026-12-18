'use strict';
(() => {
  const copy=document.querySelector('.cv-copy');
  if(copy){
    let reset;
    copy.addEventListener('click',async()=>{
      const address=document.querySelector('#visit address');
      const label=copy.querySelector('span');
      clearTimeout(reset);
      try{
        await navigator.clipboard.writeText(address.textContent.trim());
        label.textContent='복사 완료';
      }catch{
        const selection=getSelection(),range=document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent='직접 복사해 주세요';
      }
      reset=setTimeout(()=>{label.textContent='주소 복사';},2300);
    });
  }
  const dialog=document.getElementById('cv-lightbox');
  if(!dialog)return;
  const grid=document.querySelector('.cv-photos');
  const photos=[...document.querySelectorAll('[data-photo]')];
  const filters=[...document.querySelectorAll('[data-filter]')];
  const image=dialog.querySelector('img');
  const caption=dialog.querySelector('strong');
  const count=dialog.querySelector('figcaption span');
  const controls=dialog.querySelectorAll('[data-step]');
  let current,series=[],opener;
  for(const chip of filters)chip.addEventListener('click',()=>{
    filters.forEach(item=>item.setAttribute('aria-pressed',String(item===chip)));
    for(const item of grid.children)item.hidden=chip.dataset.filter!=='all'&&item.dataset.photo!==chip.dataset.filter;
  });

  function display(step){
    current=(current+step+series.length)%series.length;
    const item=series[current];
    image.src=item.querySelector('img').src;
    caption.textContent=item.querySelector('span').textContent.trim();
    count.textContent=(current+1)+' / '+series.length;
    for(const control of controls)control.hidden=series.length===1;
  }
  photos.forEach(item=>item.addEventListener('click',()=>{
    opener=item;
    const all=filters[0].getAttribute('aria-pressed')==='true';
    series=all||item.dataset.photo==='reception'?photos:photos.filter(photo=>photo.closest('.cv-photos')&&!photo.hidden);
    current=series.indexOf(item);
    display(0);
    window.SLIMYOUNG_UI.show(dialog);
  }));
  dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  controls.forEach(button=>button.addEventListener('click',()=>display(Number(button.dataset.step))));
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;
    event.preventDefault();
    display(event.key==='ArrowRight'?1:-1);
  });
  let swipe;
  image.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null;},{passive:true});
  image.addEventListener('touchcancel',()=>{swipe=null;});
  image.addEventListener('touchend',e=>{
    if(!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)display(dx<0?1:-1);
    swipe=null;
  },{passive:true});
})();
