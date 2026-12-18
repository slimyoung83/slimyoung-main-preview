/* Lucide icons
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  'use strict';
  const api=window.SYEvents,t=api.text,main=document.querySelector('#ev-main');
  const icons={"ArrowRight":[["path",{"d":"M5 12h14"}],["path",{"d":"m12 5 7 7-7 7"}]],"ArrowUpRight":[["path",{"d":"M7 7h10v10"}],["path",{"d":"M7 17 17 7"}]],"ShoppingBag":[["path",{"d":"M16 10a4 4 0 0 1-8 0"}],["path",{"d":"M3.103 6.034h17.794"}],["path",{"d":"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"CalendarDays":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M16 14h.01"}],["path",{"d":"M8 18h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M16 18h.01"}]]};
  function el(tag,cl,...children){
    const n=document.createElement(tag);
    if(cl)n.className=cl;
    n.append(...children);
    return n;
  }
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 24 24');
    for(const [tag,attrs] of icons[key]){
      const child=document.createElementNS(svg.namespaceURI,tag);
      for(const [k,v] of Object.entries(attrs))child.setAttribute(k,v);
      svg.appendChild(child);
    }
    return svg;
  }
  function anchor(path,cl,...nodes){
    const a=el('a',cl,...nodes);
    a.href=api.link(path);
    return a;
  }
  const book=id=>'procedure-booking.html?event='+id;
  const money=n=>t('','','','₩')+n.toLocaleString('ko-KR')+t('원','ウォン','韩元','');
  const from=n=>t('','','','From ')+money(n)+t('~','〜','起','');
  const note=t('예약 신청일 기준','予約申込日が基準です','按提交预约的日期计算','Based on booking date');
  const example=t('테스트 사이트의 예시 가격입니다. 결제는 내원 후 진행됩니다.','デモ用の料金です。お支払いは来院時です。','演示价格，到院后付款。','Example prices for this preview. Pay at the clinic.');
  const see=t('시술 보기','施術を見る','查看项目','View options');
  const all=t('전체 가격표 보기','料金表を見る','查看全部价格','Full price list');
  const admin=location.pathname.includes('/admin/');
  function card(g){
    const pic=el('img');
    pic.src=(admin?'../':'')+g.image;
    pic.alt='';
    const cost=Math.min(...g.items.map(row=>row.price));
    return anchor(book(g.id),'ev-card',el('div','ev-pic',pic),el('h3','',g.name),
      el('div','ev-meta',el('strong','',g.items.length>1?from(cost):money(cost)),el('span','ev-cta',see,icon('ArrowRight'))));
  }
  function group(g){
    return el('section','ev-rate',
      el('div','ev-ratehead',el('h3','',g.name),anchor(book(g.id),'ev-cta',see,icon('ArrowRight'))),
      el('ul','',...g.items.map(row=>el('li','',el('span','',row.name),el('strong','',money(row.price))))));
  }
  function openRates(){
    const rates=document.getElementById('prices');
    if(!rates)return;
    rates.open=true;
    rates.querySelector('summary').focus({preventScroll:true});
    rates.scrollIntoView({block:'start'});
  }
  let day;
  function render(){
    day=api.today();
    const plan=api.current();
    main.replaceChildren();
    if(!plan){
      main.append(el('section','ev-empty',el('h1','',t('진행 중인 이벤트가 없습니다','現在開催中のイベントはありません','暂无活动','No active events')),
        anchor('procedure-booking.html','ev-action',t('시술예약','施術予約','项目预约','Book a treatment'),icon('ArrowRight'))));
      return;
    }
    const n=Number(plan.month.slice(-2));
    const title=t(n+'월 이벤트',n+'月のイベント',n+'月活动',new Date(plan.start).toLocaleString('en',{month:'long',timeZone:'UTC'})+' offers');
    const season=['WINTER','SPRING','SUMMER','AUTUMN'][Math.floor(n%12/3)];
    const period=plan.start.replaceAll('-','.')+' – '+plan.end.slice(5).replace('-','.');
    document.title=title+' | '+t('슬림영의원','スリムヨン','Slimyoung','Slimyoung Clinic');
    const priceLink=anchor('#prices','ev-cta',all,icon('ArrowUpRight'));
    priceLink.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(location.hash!=='#prices')history.pushState(null,'','#prices');
      openRates();
    });
    const hero=el('div','ev-hero',el('div','ev-copy',
      el('div','ev-edition',season+' EDITION'),el('h1','',title),el('p','',period),priceLink));
    const heading=el('div','ev-heading',el('h2','',t('나에게 맞는 이벤트','あなたに合うプラン','选择适合您的活动','Find your offer')),el('span','',note));
    const rates=el('details','ev-rates',el('summary','',el('span','',title+' '+t('가격표','料金表','价目表','· Prices')),icon('ChevronDown')),
      el('p','ev-disclaimer',period+' · '+note),...plan.groups.map(group));
    rates.id='prices';
    rates.addEventListener('toggle',()=>{
      if(rates.isConnected&&!rates.open&&location.hash==='#prices')history.replaceState(null,'',location.pathname+location.search);
    });
    const body=el('section','ev-body',heading,el('div','ev-cards',...plan.groups.map(card)),rates,
      el('div','ev-end',el('p','ev-disclaimer',example),
        anchor(book('all'),'ev-action',icon('ShoppingBag'),t('이벤트 시술 전체 보기','すべての施術を見る','查看全部活动项目','View all offers'),icon('ArrowRight'))));
    main.append(hero,body);
    if(api.simulated)hero.prepend(el('span','ev-preview',plan.published?'미리보기':'초안 미리보기'));
    if(location.hash==='#prices')openRates();
  }
  const community=Array.from(document.querySelectorAll('.desktop-nav>button')).find(b=>b.textContent.trim()==='커뮤니티');
  if(community)community.dataset.currentCategory='true';
  window.addEventListener('hashchange',()=>{if(location.hash==='#prices')openRates()});
  render();
  if(!api.simulated){
    const refresh=()=>{if(day!==api.today())render()};
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('pageshow',refresh);
    function midnight(){
      const ms=86400000-(Date.now()+9*3600000)%86400000;
      setTimeout(()=>{refresh();midnight()},ms+100);
    }
    midnight();
  }
})();
