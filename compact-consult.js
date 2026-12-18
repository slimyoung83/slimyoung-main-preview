/* Reuse the preview controls and consent gate, including the admin sandbox's read-only fields. */
(() => {
  'use strict';
  const body=document.body;
  const bar=document.querySelector('.consult-bar-02');
  const rail=document.querySelector('.hero-quick');
  const quick=rail?.querySelector('.quick-items');
  const phone=rail?.querySelector('.quick-phone');
  if(!body||!bar||!quick||!phone||!window.HTMLDialogElement?.prototype.showModal||
      body.matches('.booking-page,.ba-page,.ev-page,.sy-compact'))return;

  const small=matchMedia('(max-width: 1199px), (max-height: 630px)');
  const lang=window.SYMarket?.current||document.documentElement.lang.split('-')[0];
  const label=(ko,ja,zh,en)=>({ko,ja,zh,en}[lang]||ko);
  const consult=label('상담예약','相談予約','预约咨询','Consult');
  const menu=label('빠른 메뉴','メニュー','快捷菜单','Quick links');
  const close=label('닫기','閉じる','关闭','Close');
  const icon={
    chat:'M20.5 10.8c0 4.5-3.9 7.8-8.5 7.8-1.1 0-2.2-.2-3.1-.5L4 20l1.3-4.5A7.4 7.4 0 0 1 3.5 11c0-4.4 3.8-7.8 8.5-7.8s8.5 3.3 8.5 7.6ZM8.3 11h.3m3.3 0h.3m3.3 0h.3',
    menu:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    up:'m6 15 6-6 6 6',close:'M6 6l12 12M18 6 6 18'
  };
  function glyph(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path=document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',icon[key]);
    svg.append(path);
    return svg;
  }
  function node(tag,cls,...content){
    const out=document.createElement(tag);
    out.className=cls;
    if(tag==='button')out.type='button';
    out.append(...content);
    return out;
  }

  function mount(){
    const listeners=new AbortController();
    const {signal}=listeners;
    const anchors=[];
    const sheets=[];
    const dock=node('div','sy-contact-dock');
    // Move, never copy. No duplicate IDs, input reads, new submissions or extra session state.
    function place(original,target){
      const marker=document.createComment('compact contact');
      original.replaceWith(marker);
      target.append(original);
      anchors.push(()=>marker.replaceWith(original));
    }

    function sheet(id,title,symbol,controls){
      const button=node('button','sy-contact-trigger sy-contact-'+id,glyph(symbol),title);
      if(symbol==='chat')button.append(glyph('up'));
      const heading=node('h2','sy-sheet-title',title);
      const x=node('button','sy-sheet-close',glyph('close'));
      x.setAttribute('aria-label',close);
      x.autofocus=true;
      const panel=node('div','sy-sheet-scroll');
      const dialog=node('dialog','sy-contact-sheet shared-ui',node('div','sy-sheet-head',heading,x),panel);
      dialog.id='sy-contact-'+id;
      heading.id=dialog.id+'-title';
      dialog.setAttribute('aria-labelledby',heading.id);
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-controls',dialog.id);
      button.setAttribute('aria-expanded','false');
      sheets.push(dialog);
      dock.append(button);
      body.append(dialog);

      for(const original of controls)place(original,panel);
      // The bar's capture listener stops invalid requests before they reach the
      // button. On valid clicks let the existing preview dialog take over.
      for(const action of panel.querySelectorAll('[data-consult]')){
        action.addEventListener('click',()=>{if(dialog.open)dialog.close()},{capture:true,signal});
      }
      function fit(){
        if(!dialog.open||!window.visualViewport)return;
        const v=window.visualViewport;
        dialog.style.setProperty('--sy-available',Math.round(v.height)+'px');
        dialog.style.setProperty('--sy-keyboard',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px');
      }
      window.visualViewport?.addEventListener('resize',fit,{signal});
      window.visualViewport?.addEventListener('scroll',fit,{signal});
      button.addEventListener('click',()=>{
        if(dialog.open)return;
        dialog.showModal();
        fit();
        panel.scrollTop=0;
        button.setAttribute('aria-expanded','true');
      });
      x.addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',event=>{
        if(event.target!==dialog)return;
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
      });
      dialog.addEventListener('close',()=>{
        if(dialog.open)return;
        button.setAttribute('aria-expanded','false');
        if(button.isConnected&&!document.querySelector('dialog[open]'))button.focus({preventScroll:true});
      });
      window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close()},{signal});
    }

    const admin=document.querySelector('.trial-back');
    if(admin)place(admin,dock);
    sheet('form',consult,'chat',[bar]);
    // Use the actual links outside the desktop rail's "first tap expands" handler.
    sheet('quick',menu,'menu',[quick,phone]);
    body.append(dock);
    body.classList.add('sy-compact');
    return ()=>{
      listeners.abort();
      for(const dialog of sheets)if(dialog.open)dialog.close();
      for(const restore of anchors)restore();
      for(const dialog of sheets)dialog.remove();
      dock.remove();
      body.classList.remove('sy-compact');
    };
  }

  let restore;
  function resize(){
    if(small.matches&&!restore&&getComputedStyle(bar).display!=='none')restore=mount();
    else if(!small.matches&&restore){restore();restore=null}
  }
  small.addEventListener('change',resize);
  resize();
})();

