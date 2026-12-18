(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const labels={
    ko:['더 보기','닫기','오늘 하루 보지 않기','자세히 보기','공지사항','이벤트','주의사항','자주 묻는 질문','슬림영 유튜브','일시정지','재생','이전','다음','커뮤니티'],
    en:['View all','Close','Hide for today','View details','News','Events','Precautions','FAQ','Slimyoung TV','Pause','Play','Previous','Next','Community'],
    ja:['もっと見る','閉じる','今日は表示しない','詳細を見る','お知らせ','イベント','注意事項','よくある質問','Slimyoung TV','停止','再生','前へ','次へ','コミュニティ'],
    zh:['查看更多','关闭','今日不再显示','查看详情','公告','活动','注意事项','常见问题','Slimyoung TV','暂停','播放','上一张','下一张','社区']
  };
  function read(key){try{return sessionStorage.getItem(key)}catch{return null}}
  function remember(key,value){try{sessionStorage.setItem(key,value)}catch{}}
  let lang=window.SYMarket.current;
  if(!Object.hasOwn(labels,lang))lang='ko';
  remember('sy.site.lang',lang);
  const words=labels[lang];
  const slug=location.pathname.split('/').pop().replace(/\.html$/,'');
  const home=!slug||slug==='index'||slug==='home';
  const node=(tag,style='',text='')=>{
    const n=document.createElement(tag);
    n.className=style?'sc-'+style:'';
    n.textContent=text;
    return n;
  };
  function btn(label,act,style='btn'){
    const b=node('button',style,label);
    b.type='button';b.onclick=act;
    return b;
  }
  function link(href,title,style='link'){
    const a=node('a',style,title);
    if(/^https:\/\//i.test(href)){a.target='_blank';a.rel='noopener noreferrer'}
    if(a.target||/^\/(?![\/\\])/.test(href))a.href=window.demoPath(href);
    return a;
  }
  function selfiePath(id) {
    const params=new URLSearchParams({lang,slug});
    if(id)params.set('review',id);
    return '/slimyoung-main-preview/admin/selfie-review.html?'+params;
  }
  function all(kind) {
    if(kind==='selfie')return link(selfiePath(),words[0]+' ↗');
    return link(kind==='beforeafter'?'/slimyoung-main-preview/admin/before-after.html?lang='+lang:
      '/showcase.html?lang='+lang+'#'+kind,words[0]+' ↗');
  }
  function photo(item,index=0){
    const img=node('img');
    img.alt=item.title;
    if(item.kind!=='hero')img.loading='lazy';
    if(/^\/media\/[a-f\d-]+$/i.test(item.images[index]))img.src=window.SYMarket.image(item.images[index]);
    return img;
  }
  function images(item){
    const pair=item.kind==='beforeafter';
    const row=node('div',pair?'pair':'image');
    item.images.forEach((src,i)=>{
      const figure=node('figure');
      figure.append(photo(item,i));
      if(pair)figure.append(node('figcaption','',i?'AFTER':'BEFORE'));
      row.append(figure);
    });
    return row;
  }
  function modal(item,day,done){
    const dialog=node('dialog','modal');
    const controls=node('div','tools');
    const close=btn(words[1]+' ×',()=>dialog.close());
    const title=node('h2','',item.title);
    dialog.setAttribute('aria-label',item.title);
    if(day)controls.append(btn(words[2],()=>{remember('sy.demo.popup.'+lang+'.'+item.id,day);dialog.close()}));
    controls.append(close);
    dialog.append(controls);
    if(item.images.length)dialog.append(images(item));
    dialog.append(title);
    if(item.body)dialog.append(node('p','body',item.body));
    if(item.link)dialog.append(link(item.link,words[3]+' ↗'));
    dialog.onclose=()=>{dialog.remove();done?.()};
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
    };
    document.body.append(dialog);dialog.showModal();
  }
  function heading(text,kind){
    const head=node('div','head');
    head.append(node('h2','',text));
    if(kind)head.append(all(kind));
    return head;
  }
  function hero(items){
    const parent=$('.sy-hero');
    if(!parent||!items.length)return;
    if(!parent.classList.contains('is-paused'))parent.querySelector('[data-motion]')?.click();
    parent.classList.add('sc-custom');
    const stage=node('div','stage');
    let index=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slides=items.map(item=>{
      const slide=node('div','slide');
      const copy=node('div','caption');
      if(item.category)copy.append(node('small','',item.category));
      copy.append(node('h2','',item.title));
      if(item.body)copy.append(node('p','body',item.body));
      if(item.link)copy.append(link(item.link,words[3]+' ↗'));
      slide.append(photo(item),copy);
      stage.append(slide);
      return slide;
    });
    const count=node('span','');
    function show(next){
      index=(next+slides.length)%slides.length;
      slides.forEach((s,i)=>{s.inert=i!==index;s.classList.toggle('sc-current',i===index)});
      count.textContent=(index+1)+' / '+slides.length;
    }
    show(0);
    if(items.length>1){
      const bar=node('div','controls');
      const pause=btn('',()=>{paused=!paused;update()});
      function update(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',words[paused?10:9])}
      update();
      for(const delta of [-1,1]){
        const b=btn(delta>0?'›':'‹',()=>{show(index+delta);paused=true;update()});
        b.setAttribute('aria-label',words[delta>0?12:11]);bar.append(b);
        if(delta<0)bar.append(count);
      }
      bar.append(pause);stage.append(bar);
      setInterval(()=>{if(!paused&&!document.hidden&&!stage.matches(':focus-within'))show(index+1)},7000);
    }
    parent.append(stage);
  }
  function youtube(items){
    const parent=$('.sy-youtube');
    if(!parent||!items.length)return;
    parent.classList.add('sc-custom');
    const wrap=node('div','youtube');
    const head=heading(words[8],'youtube');
    head.querySelector('h2').id='sc-youtube-title';
    parent.setAttribute('aria-labelledby','sc-youtube-title');
    const videos=node('div',items.length>1?'videos':'solo');
    const rest=node('div','rest');
    items.slice(0,4).forEach((item,i)=>{
      const entry=link(item.youtube,'','video');
      const frame=node('div','frame');
      if(item.images.length)frame.append(photo(item));
      else frame.append(node('span','','YouTube'));
      frame.append(node('b','','▶'));
      entry.append(frame,node('strong','',item.title));
      (i?rest:videos).append(entry);
    });
    if(rest.childElementCount)videos.append(rest);
    wrap.append(head,videos);parent.append(wrap);
  }
  function gallery(items,kind){
    if(!items.length)return;
    const pair=kind==='beforeafter';
    const section=node('section','block');
    section.id=pair?(home?'before-after':'cases'):'reviews';
    section.append(heading(pair?'Before & After':'Real Selfie Review',kind));
    const list=node('div',pair?'comparisons':'masonry');
    for(const item of items){
      const entry=pair?btn('',()=>modal(item),'tile'):link(selfiePath(item.id),'','tile');
      if(pair)entry.append(images(item));
      else {
        const img=node('img');
        img.alt=item.alt||item.title;
        img.loading='lazy';
        img.decoding='async';
        img.width=item.width;img.height=item.height;
        img.src=item.thumb||item.src;
        entry.append(img);
      }
      entry.append(node('strong','',item.title));list.append(entry);
    }
    section.append(list);
    const old=$('#'+section.id);
    if(old)old.replaceWith(section);
    else if(!pair && $('#stories'))$('#stories').after(section);
    else if(!pair && $('.shared-closing'))$('.shared-closing').before(section);
    else $('main').append(section);
  }
  function news(notices,events){
    if(!notices.length&&!events.length)return;
    const section=node('section','block');
    for(const [kind,items,title] of [['event',events,words[5]],['notice',notices,words[4]]]){
      if(!items.length)continue;
      section.append(heading(title,kind));
      const list=node('div','news');
      for(const item of items.slice(0,3)){
        const card=btn('',()=>modal(item),'tile');
        if(item.images.length)card.append(photo(item));
        card.append(node('strong','',item.title),node('small','',item.start||item.updatedAt.slice(0,10)));
        list.append(card);
      }
      section.append(list);
    }
    section.append(link('/community.html',words[13]+' ↗'));
    const anchor=$('.shared-closing,#visit');
    if(anchor)anchor.before(section);else $('main').append(section);
  }
  function detail(items){
    if(!items.length)return;
    const title=$('#page-title, main h1');
    if(title)title.textContent=items[0].title;
    document.title=items[0].title+' · Slimyoung';
    const section=node('section','block');
    for(const item of items){
      const article=node('article','detail');
      const copy=node('div','article');
      copy.append(heading(item.title));
      if(item.body)copy.append(node('p','body',item.body));
      if(item.cautions)copy.append(node('h3','',words[6]),node('p','body',item.cautions));
      if(item.faq){
        copy.append(node('h3','',words[7]));
        for(const pair of item.faq.split(/\n\s*\n/)){
          const [q,...a]=pair.trim().split('\n');
          const details=node('details');
          details.append(node('summary','',q),node('p','body',a.join('\n')));
          copy.append(details);
        }
      }
      if(item.images.length)article.append(photo(item));
      article.append(copy);section.append(article);
    }
    const intro=title?.closest('section')||$('main > section');
    if(intro)intro.after(section);else $('main').prepend(section);
  }
  function clinicPhone(phone){
    const digits=phone.replace(/[()\s-]/g,'');
    const valid=/^\+?\d{7,15}$/.test(digits);
    const oldNumber=/02[ -]?318[ -]?2350/g;
    function replaceNumber(el){
      // Keep the call icon, button labels, and any decorative markup intact.
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      for(let text=walker.nextNode();text;text=walker.nextNode()){
        text.data=text.data.replace(oldNumber,()=>phone);
      }
    }
    const marked=new Set();
    for(const el of document.querySelectorAll('[data-clinic-phone]')){
      el.textContent=phone;
      const a=el.closest('a');
      if(a)marked.add(a);
    }
    for(const el of document.querySelectorAll('main details p'))replaceNumber(el);
    for(const a of new Set([...marked,...document.querySelectorAll('a[href^="tel:"],a.location-phone')])){
      const original=a.getAttribute('href')?.replace(/[()\s-]/g,'')==='tel:023182350';
      if(!original&&!marked.has(a)&&!a.matches('.location-phone'))continue;
      if(valid)a.href='tel:'+digits;
      else a.removeAttribute('href');
      const label=a.getAttribute('aria-label');
      if(label)a.setAttribute('aria-label',label.replace(oldNumber,()=>phone));
      const number=a.querySelector('.phone-number');
      if(number){
        let parts=phone.split(/[\s-]+/).filter(Boolean);
        if(parts.length===1)parts=digits.match(/^(02|\+?\d{2,3})(\d{3,4})(\d{4})$/)?.slice(1)||parts;
        number.replaceChildren(...parts.map(n=>node('span','',n)));
      }else if(!marked.has(a))replaceNumber(a);
    }
  }
  function clinic(item){
    if(!item)return;
    const address=item.address.trim();
    const original=/명동\s*8\s*나길\s*9(?!\d|\s*-\s*\d)/.test(address);
    const query=encodeURIComponent(address);
    const urls={
      naver:'https://map.naver.com/p/search/'+query,
      kakao:'https://map.kakao.com/?q='+query,
      google:'https://www.google.com/maps/search/?api=1&query='+query
    };
    const providers=Object.keys(urls);
    const names={
      ko:['네이버 지도','카카오 지도','구글 지도'],ja:['NAVERマップ','カカオマップ','Google マップ'],
      zh:['NAVER地图','Kakao地图','谷歌地图'],en:['Naver Map','Kakao Map','Google Maps']
    }[lang];
    for(const info of document.querySelectorAll('#visit .location-info,.clinic-information-copy')){
      const title=info.querySelector('h3'),place=info.querySelector('address');
      if(title)title.textContent=item.title;
      if(place)place.textContent=address;
      // Keep the structured, translated schedule when a draft still uses the clinic defaults.
      const schedule=info.querySelector('.location-hours');
      if(schedule){
        const defaultHours='평일 AM 10:00 ~ PM 08:00\n토요일 AM 10:00 ~ PM 04:00\n일요일·공휴일 휴무';
        const keep=info.closest('#clinic-hours,#visit.sy-directions')&&item.hours.trim().replace(/\r\n/g,'\n')===defaultHours;
        const hours=keep?schedule:node('p','hours',item.hours);
        hours.classList.add('location-hours');
        if(!keep)schedule.replaceWith(hours);
        if(item.body)hours.after(node('p','hours',item.body));
      }
      const nav=info.querySelector('.location-links');
      if(!nav)continue;
      const buttons=Array.from(nav.querySelectorAll('a'));
      const providerOf=b=>providers.find(key=>b.dataset.map===key||b.hostname.includes(key+'.'));
      for(const [i,key] of providers.entries()){
        const a=buttons.find(b=>providerOf(b)===key)||buttons.find(b=>!providerOf(b))||node('a','',names[i]);
        a.href=urls[key];a.target='_blank';a.rel='noopener noreferrer';
        if(!a.parentElement)nav.append(a);
      }
      if(item.link)nav.after(link(item.link,words[3]+' ↗'));
    }
    for(const map of document.querySelectorAll('#visit .location-map-open')){
      map.href=urls.naver;map.target='_blank';map.rel='noopener noreferrer';
      map.setAttribute('aria-label',names[0]+' · '+address);
      const replacement=item.images?.length?photo(item):!original?node('strong','map',address):null;
      if(replacement){
        const previous=map.querySelector('picture,img,.sc-map');
        if(previous)previous.replaceWith(replacement);else map.prepend(replacement);
      }
    }
    for(const el of document.querySelectorAll('[data-clinic-address]'))el.textContent=address;
    for(const el of document.querySelectorAll('[data-clinic-hours]')){
      el.textContent=item.hours;el.style.whiteSpace='pre-line';
    }
    if(!original)for(const el of document.querySelectorAll('[data-original-directions]'))el.hidden=true;
    for(const p of document.querySelectorAll('.location-business p')){
      for(const text of p.childNodes)if(text.nodeType===3&&/^\s*주소\s*[:：]/.test(text.data)){
        text.data=text.data.match(/^\s*주소\s*[:：]\s*/)[0]+address+' ';
      }
    }
    clinicPhone(item.phone.trim());
    for(const data of document.querySelectorAll('script[type="application/ld+json"]')){
      try{
        const record=JSON.parse(data.textContent);
        let changed=false;
        for(const row of record['@graph']||[record]){
          if(row.telephone!=='02-318-2350')continue;
          row.name=item.title;row.telephone=item.phone;row.address=item.address;changed=true;
        }
        if(changed)data.textContent=JSON.stringify(record).replaceAll('<','\\u003c');
      }catch{/* Leave unrelated structured data as written. */}
    }
  }
  async function run(){
    if(!$('main'))return;
    const res=await window.demoFetch('/api/showcase?lang='+lang,{cache:'no-store'});
    if(!res.ok)return;
    const {items,today}=await res.json();
    const forKind=kind=>items.filter(item=>item.kind===kind);
    const featured=kind=>forKind(kind).filter(item=>item.main);
    const forPage=kind=>forKind(kind).filter(item=>item.slug===slug);
    if(home){
      hero(forKind('hero'));youtube(featured('youtube'));news(featured('notice'),featured('event'));
      const queue=forKind('popup').filter(item=>read('sy.demo.popup.'+lang+'.'+item.id)!==today);
      function showNext(){if(queue.length)modal(queue.shift(),today,showNext)}
      showNext();
    }else detail(forPage('detail'));
    // Home owns its interactive masonry and lightbox. Only add related
    // reviews to the matching article, using the same localized selection.
    if(!home && window.SYSelfie && window.getDemoSelfies){
      gallery(window.SYSelfie.getItems().filter(item=>item.slug===slug),'selfie');
    }
    // The shared carousel already consumes the current market's saved mannequin cases.
    if(!window.SYBoard||!$('[data-case-page]'))gallery(home?featured('beforeafter'):forPage('beforeafter'),'beforeafter');
    clinic(forKind('clinic')[0]);
    if($('#visit .location-info')&&!document.body.classList.contains('cv-page')){
      const select=node('select','lang');
      select.setAttribute('aria-label','Language');
      for(const [key,name] of Object.entries({ko:'한국어',en:'English',ja:'日本語',zh:'中文'}))
        select.add(new Option(name,key,false,key===lang));
      select.onchange=()=>{
        const target=new URL(location.href);
        target.searchParams.set('lang',select.value);location.assign(target);
      };
      $('#visit .location-info').append(select);
    }
    window.dispatchEvent(new Event('resize'));
  }
  run().catch(error=>console.warn('CMS preview',error));
})();
