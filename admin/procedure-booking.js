(async function booking(){
'use strict';
const $=s=>document.querySelector(s);
const app=$('#booking');
const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Keep the shared catalog immutable. Cart lines retain references to these local options.
const language=window.SYMarket?.current || new URLSearchParams(location.search).get('lang') || 'ko';
const market=['ko','ja','zh','en'].includes(language)?language:'ko';
const catalogMonth=window.SYEvents?.simulated;
const bookingCatalog=catalogMonth?window.demoEventCatalog(catalogMonth):window.SY_PROCEDURES;
const products=structuredClone(bookingCatalog.filter(p=>!p.sites||p.sites.includes(market)));
const find=id=>products.find(p=>p.id===id);
const money=n=>n.toLocaleString('ko-KR')+'원';
const {show,close}=window.SLIMYOUNG_UI;
const symbols={
 search:'<circle cx="10.4" cy="10.4" r="6.9"/><path d="m15.5 15.5 5 5"/>',
 heart:'<path d="M12 21C9 18 2.4 14 2.4 8.3 2.4 3 9 1.1 12 6c3-4.9 9.6-3 9.6 2.3C21.6 14 15 18 12 21Z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 5-7 7 7 7"/>',
 right:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',
 x:'<path d="m5 5 14 14M5 19 19 5"/>', check:'<path d="m4 12 5 5L20 6"/>',
 bag:'<path d="M4.5 7.5h15l1.4 12q0 1.5-1.8 1.5H4.9q-1.8 0-1.8-1.5zM8 10V6a4 4 0 1 1 8 0v4"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${symbols[k]}</svg>`;
app.querySelectorAll('[data-i]').forEach(s=>s.innerHTML=icon(s.dataset.i));
const categories=['전체','레이저 리프팅','스킨부스터','보톡스·필러','지방분해주사','실리프팅','실펌엑스','수액'].filter(name=>name==='전체'||products.some(p=>p.category===name));
const cart=new Map(), liked=new Set();
const memberBasket = window.SYMemberBasket;
const memberId = () => window.SYMember?.current()?.id;
const gate=window.SYGate;
let basketOwner, basketReady = false;
function keepBasket(){
  if (basketReady && basketOwner && memberId() === basketOwner) memberBasket?.save(cart, liked);
}
function restoreBasket(){
  basketReady = false;
  basketOwner = memberId();
  cart.clear();
  liked.clear();
  if (!basketOwner || !memberBasket) return;
  const saved = memberBasket.read(products);
  for (const id of saved.liked) liked.add(id);
  for (const row of saved.rows) cart.set(row.key, row);
  basketReady = true;
  if (saved.changed) notify('구성이나 가격이 바뀐 항목을 장바구니에서 뺐어요. 다시 선택해 주세요.');
}
function finishPreview(){
  if ($('#finished').open || !day || !time || (!cart.size && !consult)) return;
  if(!enter())return;
  const id=window.SYIntake.nextId();
  const snapshot=window.SYIntake.record({
    id,route:'procedure',mode:consult?'consult':'procedure',visitDate:dateKey(day),visitTime:time,
    items:consult?[]:[...cart.values()].map(({p,i,qty})=>({
      productId:p.id,optionIndex:i,name:p.name,option:p.options[i].name,qty,
      price:p.options[i].price,base:p.options[i].base??p.options[i].price
    })),amount:consult?null:total()
  });
  // Only the synthetic catalog choices and selected slot are recorded, never the contact form.
  if(!snapshot.ok&&!snapshot.skip){
    notify('신청 내역을 저장하지 못했어요. 브라우저 저장 설정을 확인하고 다시 시도해 주세요.');
    return;
  }
  if (basketOwner && memberId() === basketOwner && day && time && cart.size) {
    const lines = [...cart.values()];
    const title = lines[0].p.name + (lines.length > 1 ? ' 외 ' + (lines.length - 1) + '건' : '');
    const items = lines.map(({p, i, qty}) => p.name + ' · ' + p.options[i].name + ' × ' + qty);
    const recorded = window.SYMember.record({
      id, type:'booking',
      title, date:dateKey(day), time, items, amount:total()
    });
    cart.clear();
    keepBasket();
    const modal = $('#finished');
    modal.querySelector('.member-booking-link')?.remove();
    if (recorded !== false) {
      const view = document.createElement('a');
      view.className = 'bk-text member-booking-link';
      view.href = window.SYMember.url('mypage.html');
      view.textContent = window.SYEvents?.text('마이페이지에서 보기','マイページを見る','前往个人中心','View my page') || '마이페이지에서 보기';
      view.style.display = 'block';
      modal.append(view);
    }
  }
  resetContact();
  window.SYIntake.feedback($('#finished'),snapshot);
  show($('#finished'));
}

let category='전체',favorites=false,step=0,consult=false,position=0,active=null,draft,editKey,focusCard,toastHandle;
const keyOf=(p,i)=>p.id+':'+i;
const line=(p,i,qty=p.minimum||1)=>({p,i,qty,key:keyOf(p,i)});
const amount=it=>it.p.options[it.i].price*it.qty;
const total=(map=cart)=>[...map.values()].reduce((n,it)=>n+amount(it),0);
const previewMonth=new URLSearchParams(location.search).get('previewMonth');
const simulated=previewMonth!==null;
let quote,checking=false;
const validMonth=value=>/^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const priceLabel=()=>quote.month.slice(0,4)+'년 '+Number(quote.month.slice(5))+'월';
const promoBadge='<span class="bk-promo">프로모션</span>';
if(simulated){
 $('#price-mode').textContent='신청월 시뮬레이션';
 if(validMonth(previewMonth))$('#return-admin').href='./#prices?month='+previewMonth;
}
async function requestQuote(){
 if(simulated&&!validMonth(previewMonth))throw Error('Invalid preview month');
 const url='/api/quote?lang='+market;
 const response=simulated?null:await window.demoFetch(url,{mode:'same-origin',redirect:'error',cache:'no-store',signal:window.AbortSignal?.timeout?.(8000)});
 if(!simulated&&!response.ok)throw Error('Pricing unavailable');
 const {month,today,rows,lang}=simulated?await window.demoEventQuote(previewMonth,market):await response.json();
 if(!simulated&&lang!==market)throw Error('Incorrect market');
 if(!validMonth(month)||!/^\d{4}-\d\d-\d\d$/.test(today)||month!==(simulated?previewMonth:today.slice(0,7)))throw Error('Invalid quote date');
 const options=new Map(rows.map(row=>[row.id,row]));
 const validAmount=n=>Number.isSafeInteger(n)&&n>0;
 for(const p of products)p.options.forEach((o,i)=>{
   const row=options.get(keyOf(p,i));
   if(!row||row.productId!==p.id||row.name!==p.name||row.option!==o.name||!validAmount(row.base)||!validAmount(row.price)||row.price!==(row.promo??row.base))throw Error('Incomplete price list');
 });
 return {month,today,options};
}
function applyQuote(next){
 quote=next;
 for(const p of products){
   p.options.forEach((o,i)=>{
     const {base,promo,price}=next.options.get(keyOf(p,i));
     Object.assign(o,{base,promo,price});
   });
   if(p.minimum)p.note='1'+p.unit+' '+money(p.options[0].price)+'이며 '+p.minimum+p.unit+'부터 선택할 수 있습니다.';
 }
 $('#price-rule').textContent=priceLabel()+' · 예약 신청일 기준입니다. 방문일이 다음 달이어도 신청한 달의 가격이 적용됩니다.';
}
$('#reload-prices').onclick=()=>location.reload();
try{applyQuote(await requestQuote())}
catch{
 $('#price-rule').textContent='가격을 확인할 수 없습니다. 관리자에서 적용 월과 연결 상태를 확인해 주세요.';
 $('#reload-prices').hidden=false;
 return;
}
const notify=msg=>{const box=$('#toast');box.textContent=msg;box.classList.add('visible');clearTimeout(toastHandle);toastHandle=setTimeout(()=>box.classList.remove('visible'),2200)};
function normalize(str){return str.toLowerCase().replace(/[\s·/.,-]/g,'')}
// Offer cards use the same cart, totals, visit schedule and offline confirmation as regular treatments.
const offers=(()=>{
  const service=window.SYEvents;
  if(!service)return {render:()=>false,mode(){},pick(name){category=name},stale:()=>false,groups:()=>[],restore(){}};
  const t=(...labels)=>service.text(...labels);
  const tag='이벤트';
  const links=['all','first','return','package'];
  const requested=new URLSearchParams(location.search).get('event');
  const expanded=new Set();
  let deepLink=links.includes(requested)&&requested!=='all'?requested:null;
  if(deepLink)expanded.add(deepLink);
  categories.splice(1,0,tag);
  if(links.includes(requested))category=tag;

  function el(tagName,classes,...children){
    const node=document.createElement(tagName);
    if(classes)node.className=classes;
    if(tagName==='button')node.type='button';
    node.append(...children);
    return node;
  }
  function symbol(name){
    const span=el('span','evt-symbol');
    span.innerHTML=icon(name);
    return span;
  }
  const title=el('h1'),dates=el('p');
  const prices=el('a','evt-prices',t('전체 가격표 보기','料金表を見る','查看全部价格','Full price list'),symbol('arrow'));
  prices.href=service.link('events.html#prices');
  const sheet=$('#event-price-list');
  prices.setAttribute('aria-haspopup','dialog');
  prices.setAttribute('aria-controls',sheet.id);
  // Keep the active basket and search when comparing the full price list.
  prices.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(stale())return;
    const plan=service.current();
    if(!plan){renderCards();return}
    const dismiss=el('button','evt-dismiss',symbol('x'));
    dismiss.setAttribute('aria-label',t('가격표 닫기','閉じる','关闭','Close price list'));
    dismiss.onclick=()=>close(sheet);
    const heading=el('h2','',title.textContent+' '+t('가격표','料金表','价格表','· Prices'));
    heading.id='event-price-heading';
    const note=t('예약 신청일 기준','予約申込日基準','按预约申请日计算','Based on booking date');
    sheet.replaceChildren(el('div','evt-sheet-head',heading,dismiss),el('p','evt-sheet-dates',dates.textContent+' · '+note));
    for(const g of plan.groups){
      const select=el('button','evt-sheet-link',t('시술 보기','施術を見る','查看项目','View options'),symbol('arrow'));
      select.onclick=()=>{
        if(!enter({kind:'group',group:g.id,fromSheet:true}))return;
        close(sheet);
        pick(tag);setURL(g.id);expanded.add(g.id);renderCards();
        const head=$('#evt-choices-'+g.id)?.previousElementSibling;
        if(head){head.focus({preventScroll:true});head.scrollIntoView({block:'start'})}
      };
      sheet.append(el('div','evt-sheet-group',el('h3','',g.name),select));
      for(const item of g.items)sheet.append(el('div','evt-sheet-line',el('span','',item.name),el('strong','',money(item.price))));
    }
    show(sheet);
    sheet.scrollTop=0;
  };
  if(!service.simulated){
    let dayKey=service.today();
    const changeDate=()=>{
      if(dayKey===service.today())return;
      dayKey=service.today();
      if(sheet.open)close(sheet);
      if(!stale()&&category===tag)renderCards();
    };
    document.addEventListener('visibilitychange',changeDate);
    function midnight(){
      setTimeout(()=>{changeDate();midnight()},86400100-(Date.now()+9*3600000)%86400000);
    }
    midnight();
  }
  const header=el('div','evt-hero',el('div','bk-width',el('div','',title,dates),prices));
  $('.bk-hero').before(header);
  $('.bk-tools').prepend(el('h2','evt-heading',t('이벤트 시술','キャンペーン施術','优惠项目','Special offers')));
  const query=$('#query'),originalPlaceholder=query.placeholder;
  const searchLabel=t('시술명 검색','施術名で検索','搜索项目','Search treatments');
  function mode(){
    const show=!step&&category===tag;
    app.classList.toggle('event-mode',show);
    query.placeholder=show?searchLabel:originalPlaceholder;
    query.setAttribute('aria-label',query.placeholder);
  }
  function setURL(group){
    const url=new URL(location.href);
    if(group)url.searchParams.set('event',group);
    else url.searchParams.delete('event');
    if(url.href!==location.href)history.replaceState(history.state,'',url);
  }
  function pick(name){
    if(name===tag||category===tag){
      favorites=false;
      query.value='';
      $('#limit').value='0';
      $('#sort').value='default';
      expanded.clear();
      deepLink=null;
      setURL(name===tag?'all':null);
    }
    category=name;
  }
  function offerLine(campaign,group,item){
    if(memberBasket)return line(memberBasket.offerProduct(campaign,group,item),0);
    const stamp=JSON.stringify([campaign.month,campaign.start,campaign.end,group.name,item.name,item.price,item.keys]);
    const id='offer-'+group.id+'-'+encodeURIComponent(item.id).replace(/'/g,'%27');
    return line({id,name:group.name,offer:{group:group.id,id:item.id,stamp},options:[{name:item.name,price:item.price}]},0);
  }
  function current(offer,campaign){
    const group=campaign?.groups.find(g=>g.id===offer.group);
    const item=group?.items.find(i=>i.id===offer.id);
    return !!item&&offerLine(campaign,group,item).p.offer.stamp===offer.stamp;
  }
  // Never silently reprice an existing choice across a publication or month boundary.
  function stale(candidate){
    const lines=[...cart.values()].filter(it=>it.p.offer);
    if(!lines.length&&!candidate)return false;
    const active=service.current();
    const expired=lines.filter(it=>!current(it.p.offer,active));
    if(!expired.length&&(!candidate||current(candidate,active)))return false;
    for(const it of expired)cart.delete(it.key);
    resetVisit();
    if(step)go(0);
    renderCards();
    renderCart();
    notify(t('이벤트가 변경됐어요. 변경된 항목을 다시 선택해 주세요.','内容が変更されました。該当する項目を選び直してください。','活动有变，请重新选择变更的项目。','Offers changed. Please reselect the affected items.'));
    return true;
  }
  function addOffer(it){
    if(cart.has(it.key))return;
    const opposite={first:'return',return:'first'}[it.p.offer.group];
    if(opposite&&[...cart.values()].some(o=>o.p.offer?.group===opposite)){
      notify(t('첫방문과 재진 이벤트는 함께 담을 수 없어요.','初診・再診の特典は併用できません。','初诊和复诊优惠不能同时使用。','First and return visit offers cannot be combined.'));
      return;
    }
    cart.set(it.key,it);
    notify(t('장바구니에 담았어요','カートに追加しました','已加入购物车','Added to cart'));
  }
  function option(campaign,group,item){
    const it=offerLine(campaign,group,item);
    const add=t('담기','追加','加入','Add');
    const added=t('담았어요','追加済み','已加入','Added');
    const control=el('button','evt-add');
    function update(){
      const selected=cart.has(it.key);
      control.setAttribute('aria-pressed',String(selected));
      control.setAttribute('aria-label',item.name+' '+add);
      control.replaceChildren(symbol(selected?'check':'plus'),selected?added:add);
    }
    update();
    control.onclick=()=>{
      if(!enter({kind:'add',offer:it.p.offer}))return;
      if(stale(it.p.offer))return;
      if(cart.has(it.key)){
        cart.delete(it.key);
        notify(t('장바구니에서 뺐어요','カートから削除しました','已从购物车删除','Removed from cart'));
      }else{
        addOffer(it);
      }
      update();
      resetVisit();
      renderCart();
    };
    return el('div','evt-option',el('span','evt-name',item.name),el('b','',money(item.price)),control);
  }
  function render(){
    mode();
    const tab=$('#categories').querySelector('[data-cat="1"]');
    tab.classList.add('evt-tab');
    tab.textContent=t('이벤트','キャンペーン','优惠活动','Events');
    if(category!==tag)return false;
    const data=service.current();
    prices.hidden=!data;
    const month=Number(data?.month.slice(5));
    const monthEN=data?new Intl.DateTimeFormat('en',{month:'long',timeZone:'UTC'}).format(new Date(data.start)):'';
    title.textContent=data?t(month+'월 이벤트',month+'月のキャンペーン',month+'月优惠',monthEN+' offers'):tab.textContent;
    dates.textContent=data?(data.start+' – '+data.end.slice(5)).replaceAll('-','.'):'';
    const tokens=query.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const cards=$('#cards');
    cards.replaceChildren();
    for(const group of data?.groups||[]){
      const matches=group.items.filter(item=>{
        const label=normalize(group.name+' '+item.name);
        return tokens.every(token=>label.includes(token));
      });
      if(!matches.length)continue;
      const low=Math.min(...matches.map(i=>i.price));
      const cost=money(low)+(matches.some(i=>i.price!==low)?' ~':'');
      const photo=el('img','evt-thumb');
      photo.alt='';
      photo.src=/^assets\//.test(group.image)?'../'+group.image:group.image;
      const toggle=el('span','evt-select',t('옵션 선택','選択','选择项目','Options'),symbol('down'));
      const head=el('button','evt-row',photo,el('span','evt-caption',el('strong','',group.name),el('b','',cost)),toggle);
      const choices=el('div','evt-options',...matches.map(item=>option(data,group,item)));
      choices.id='evt-choices-'+group.id;
      head.setAttribute('aria-controls',choices.id);
      function unfold(open){
        choices.hidden=!open;
        head.setAttribute('aria-expanded',String(open));
      }
      unfold(!!tokens.length||expanded.has(group.id));
      head.onclick=()=>{
        if(!enter({kind:'group',group:group.id}))return;
        const open=choices.hidden;
        if(open)expanded.add(group.id);else expanded.delete(group.id);
        unfold(open);
        setURL(open?group.id:[...expanded].pop()||'all');
      };
      cards.append(el('div','evt-group',head,choices));
      if(deepLink===group.id)requestAnimationFrame(()=>{
        if(head.isConnected&&head.getBoundingClientRect().bottom>innerHeight*.78)
          head.scrollIntoView({block:'start'});
      });
    }
    deepLink=null;
    if(!cards.childElementCount){
      const none=t('진행 중인 이벤트가 없습니다.','現在キャンペーンはありません。','暂无活动。','There are no active offers.');
      const empty=t('검색 결과가 없습니다.','検索結果がありません。','没有找到相关项目。','No matching treatments.');
      const clear=el('button','bk-link',data?t('이벤트 전체 보기','すべて表示','查看全部活动','Show all offers'):t('전체 시술 보기','全施術を見る','查看全部项目','All treatments'));
      clear.onclick=()=>{pick(data?tag:'전체');renderCards();query.focus({preventScroll:true})};
      cards.append(el('div','bk-empty',symbol('search'),el('h3','',data?empty:none),clear));
    }else{
      cards.append(el('p','evt-note',t('예약 신청일 기준','予約申込日基準','按预约申请日计算','Based on booking request date')));
    }
    return true;
  }
  // A targeted event link is a treatment choice. The all-events list remains public.
  function restore(state){
    if(!memberId()){
      expanded.clear();
      if(deepLink){
        const group=deepLink;
        deepLink=null;
        if(!state){enter({kind:'group',group});return}
        // Back from login should stay on the list, even after a reload.
        setURL('all');
      }
      return;
    }
    if(!state||category!==tag)return;
    const action=state.action;
    expanded.clear();
    deepLink=null;
    if(Array.isArray(state.groups))for(const id of state.groups)if(links.includes(id))expanded.add(id);
    if(action?.kind==='group'&&links.includes(action.group)){
      if(action.fromSheet)pick(tag);
      expanded.add(action.group);
      setURL(action.group);
      deepLink=action.group;
    }else if(action?.kind==='add'){
      const plan=service.current();
      const group=plan?.groups.find(g=>g.id===action.offer?.group);
      const item=group?.items.find(i=>i.id===action.offer.id);
      if(!item||!current(action.offer,plan)){
        notify(t('이벤트가 변경됐어요. 다시 선택해 주세요.','内容が変更されました。もう一度選択してください。','活动有变，请重新选择。','Offers changed. Please reselect.'));
        return;
      }
      expanded.add(group.id);
      addOffer(offerLine(plan,group,item));
    }
  }
  return {mode,pick,render,stale,groups:()=>[...expanded],restore};
})();

function eligible(p){
 const tokens=$('#query').value.trim().split(/\s+/).map(normalize);
 const max=Number($('#limit').value);
 const group=p.category==='보톡스·필러'?'':p.category;
 const label=normalize(p.name),words=normalize(p.keywords),groupName=normalize(group);
 const direct=t=>label.includes(t)||groupName.includes(t);
 const matches=(i,t)=>{
   const single=normalize(p.options[i].name);
   return single.includes(t)||(label+single).includes(t)||(single+label).includes(t);
 };
 const matchers=tokens.map(t=>{
   if(direct(t))return ()=>true;
   if(p.options.some((_,i)=>matches(i,t)))return i=>matches(i,t);
   return ()=>words.includes(t);
 });
 return p.options.map((o,i)=>line(p,i)).filter(it=>
   (!max||amount(it)<=max)&&matchers.every(test=>test(it.i))
 ).sort((a,b)=>amount(a)-amount(b));
}
function renderCards(){
 $('#categories').innerHTML=categories.map((name,i)=>`<button data-cat="${i}" aria-pressed="${category===name}">${name}</button>`).join('');
 $('#saved').setAttribute('aria-pressed',favorites);
 $('#saved b').textContent=liked.size;
 if(offers.render())return;
 const results=products.filter(p=>(category==='전체'||p.category===category)&&(!favorites||liked.has(p.id))).map(p=>({p,list:eligible(p)})).filter(r=>r.list.length);
 const sort=$('#sort').value;
 if(sort!=='default')results.sort((a,b)=>sort==='name'?a.p.name.localeCompare(b.p.name,'ko'):(sort==='asc'?1:-1)*(amount(a.list[0])-amount(b.list[0])));
 $('#result-count').innerHTML=`${favorites?'찜한 시술':category==='전체'?'전체 시술':category} <b>${results.length}</b>`;
 $('#cards').innerHTML=results.map(({p,list})=>{
    const selected=p.options.some((o,i)=>cart.has(keyOf(p,i)));
    const first=list[0], last=list[list.length-1];
    const label=p.minimum?`${p.minimum}줄부터 · 1줄 ${money(p.options[0].price)}`:p.id==='dualcut'&&list.length===3?'이중턱 / 볼 / 턱선 중 1부위':p.options[first.i].name+(list.length>1?` 외 ${list.length-1}개 옵션`:'');
    return `<article class="bk-card ${selected?'is-in':''}" data-id="${p.id}">
    <button class="bk-open" data-open="${p.id}" aria-label="${html(p.name)} 옵션 보기">
      <span class="bk-photo"><img src="${html(p.photo)}" alt="" loading="lazy">${selected?`<span>${icon('check')} 담았어요</span>`:''}</span>
      <span class="bk-card-info"><small>${html(p.id==='sylfirm'&&p.category===p.name?'레이저':p.category)}${list.some(it=>p.options[it.i].promo!=null)?promoBadge:''}</small><strong>${html(p.name)}</strong>
      <span class="bk-caption">${html(label)}</span>
      <span class="bk-price">${money(amount(first))}${amount(first)<amount(last)?'~':''}<i>${icon(selected?'check':'plus')}</i></span></span>
    </button><button class="bk-like" data-like="${p.id}" aria-label="${html(p.name)} 찜" aria-pressed="${liked.has(p.id)}">${icon('heart')}</button></article>`;
 }).join('')||`<div class="bk-empty">${icon(favorites?'heart':'search')}<h3>${favorites&&!liked.size?'아직 찜한 시술이 없어요':'조건에 맞는 시술이 없어요'}</h3><button class="bk-link" data-action="clear">전체 시술 다시 보기</button></div>`;
}
function clearFilters(){
 offers.pick('전체');favorites=false;$('#query').value='';$('#limit').value='0';$('#sort').value='default';renderCards();
}
function stepper(it,target){
 return `<span class="bk-stepper"><button data-qty="-1" data-target="${target}" data-key="${it.key}" aria-label="${html(it.p.name)} 수량 줄이기" ${it.qty<=(it.p.minimum||1)?'disabled':''}>${icon('minus')}</button><b>${it.qty}${it.p.unit||''}</b><button data-qty="1" data-target="${target}" data-key="${it.key}" aria-label="${html(it.p.name)} 수량 늘리기" ${it.qty>=99?'disabled':''}>${icon('plus')}</button></span>`;
}
function change(map,key,delta){
 const it=map.get(key);if(!it)return;
 it.qty=Math.max(it.p.minimum||1,Math.min(it.qty+delta,99));
}
const cross=id=>`<button class="bk-cross" data-action="${id}" aria-label="닫기">${icon('x')}</button>`;
function openProduct(id,key=null){
 if(!enter({kind:'open',id}))return;
 hideNotice();
 active=find(id);editKey=key;focusCard=document.activeElement;
 draft=new Map([...cart].filter(([,it])=>it.p===active).map(([k,it])=>[k,{...it}]));
 const filtered=eligible(active);
 if(!draft.size&&filtered.length===1)draft.set(filtered[0].key,filtered[0]);
 $('#options').innerHTML=`<div class="bk-modal-head" data-id="${active.id}"><img src="${html(active.photo)}" alt=""><div><small>${html(active.category)}</small><h2 id="option-title">${html(active.name)}</h2></div>${cross('close-options')}</div>
   <p class="bk-option-help">원하는 옵션을 선택해 주세요 <span>부가세 포함</span></p>
   <div class="bk-option-list"></div>
   ${active.note?`<p class="bk-notice">${html(active.note)}</p>`:''}
   <div class="bk-modal-footer"><div>선택 금액 <strong id="option-sum"></strong></div><div class="bk-actions"><button class="bk-primary" data-action="apply"></button><button class="bk-primary" data-action="instant">바로 예약</button></div></div>`;
 renderOptions();
 show($('#options'));
}
function renderOptions(){
 const p=active;
 const available=eligible(p).map(it=>it.i);
 $('.bk-option-list').innerHTML=p.options.map((o,i)=>({o,i})).sort((a,b)=>Number(available.includes(b.i))-Number(available.includes(a.i))).map(({o,i})=>{
    const key=keyOf(p,i),it=draft.get(key);
    return `<div class="bk-choice ${it?'on':''}"><button data-opt="${i}" aria-pressed="${!!it}">
    <i>${it?icon('check'):''}</i><span>${html(o.name)}${o.promo!=null?promoBadge:''}${!available.includes(i)&&!editKey?'<small>검색 조건 외</small>':''}</span><b>${o.promo!=null?'<del>'+money(o.base)+'</del>':''}${money(o.price)}</b></button>
    ${it?`<div class="bk-qty-row">${stepper(it,'draft')}<strong>${money(amount(it))}</strong></div>`:''}</div>`;
 }).join('');
 $('#option-sum').textContent=money(total(draft));
 const b=$('[data-action="apply"]');
 const editing=!![...cart.values()].find(it=>it.p===p);
 b.disabled=!editing&&!draft.size;
 const quick=$('[data-action="instant"]');
 quick.hidden=editing||cart.size>0;
 quick.disabled=!draft.size;
 b.textContent=editing?(draft.size?'변경 적용':'이 시술 빼기'):(draft.size?`${draft.size}개 옵션 담기`:'옵션을 선택해 주세요');
}
function apply(){
 for(const [k,it] of cart)if(it.p===active)cart.delete(k);
 for(const [k,it] of draft)cart.set(k,it);
 close($('#options'));renderCards();renderCart();resetVisit();
 if(focusCard?.dataset?.open)$(`[data-open="${active.id}"]`)?.focus({preventScroll:true});
 if(editKey&&$('#basket').open)$('#basket').querySelector('.bk-cross').focus({preventScroll:true});
 else if(editKey)$('#summary h2').focus({preventScroll:true});
 notify(draft.size?`${active.name} · 장바구니에 반영했어요`:`${active.name}을 뺐어요`);
}
const emptyArt=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 92" class="bk-emptyart" aria-hidden="true">
 <ellipse cx="59" cy="80" rx="39" ry="5" fill="#eee9f5"/><path d="M34 30h45l9 47H27Z" fill="#eee4fa" stroke="#af92d4" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M78 30h7l10 43-7 4Z" fill="#d4beef" stroke="#af92d4" stroke-width="1.5"/><path d="M43 37v-9a13 13 0 1 1 26 0v9" fill="none" stroke="#9065bd" stroke-linecap="round" stroke-width="3.1"/>
 <path d="M56 64C37 54 49 42 56 51c7-9 19 3 0 13Z" fill="#aa82db"/>
 <path d="M21 17q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7M93 6q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9" fill="#a47ad3"/></svg>`;
function renderCart(){
 keepBasket();
 const selecting=step===0;
 const summary=consult?'상담 후 결정':money(total());
 const action=['예약일 선택','예약 내용 확인','모의 예약 신청'][step];
 const waiting=step===2&&!sms.ready();
 const items=[...cart.values()].map(it=>`<div class="bk-line"><div><b>${html(it.p.name)}</b>${selecting?`<button data-del="${it.key}" aria-label="${html(it.p.name)} ${html(it.p.options[it.i].name)} 삭제">${icon('x')}</button>`:''}</div>
 <div class="bk-variant"><span>${html(it.p.options[it.i].name)}${it.p.options[it.i].promo!=null?promoBadge:''}</span>${selecting&&!it.p.offer?`<button class="bk-link" data-edit="${it.key}">옵션 변경</button>`:''}</div>
 <div>${selecting?stepper(it,'cart'):`<small>수량 ${it.qty}${it.p.unit||''}</small>`}<strong>${money(amount(it))}</strong></div></div>`).join('');
 const body=`<div class="bk-bagtitle">${icon('bag')}<h2 tabindex="-1">${consult?'상담 예약':'담은 시술'}</h2>${consult?'':`<b>${cart.size}</b>`}${selecting&&cart.size?'<button class="bk-link" data-action="empty">전체 삭제</button>':''}</div>
 ${items?`<div class="bk-lines">${items}</div>`:consult?'<p class="bk-consult">시술은 내원하신 후 상담을 통해 결정합니다.</p>':`<div class="bk-nothing">${emptyArt}<strong>담은 시술이 없어요</strong><p>원하는 시술을 선택해 주세요.</p></div>`}
 ${[...cart.values()].some(it=>it.p.id==='sylfirm')?`<p class="bk-notice">${html(find('sylfirm').note)}</p>`:''}
 <div class="bk-bottom"><div class="bk-sum"><span>예상 금액${consult?'':'<small>'+priceLabel()+' 신청 · 부가세 포함</small>'}</span><strong>${summary}</strong></div>
 <p class="bk-payment">${icon('check')}결제는 내원 후 진행됩니다.</p>
 <button class="bk-primary" data-action="proceed" ${(selecting&&!cart.size)||waiting?'disabled':''}>${action}${icon('arrow')}</button>
 ${waiting?'<p class="bk-need">'+(sms.fresh()?'필수 항목을 모두 확인해 주세요.':'휴대폰을 다시 인증해 주세요.')+'</p>':''}
 ${selecting&&!cart.size?'<button class="bk-text" data-action="consult">시술을 정하지 않고 상담만 예약 '+icon('right')+'</button>':''}
 ${!selecting?'<button class="bk-text" data-action="browse">시술 다시 선택하기</button>':''}
 <p class="bk-caution">${simulated?'신청월 시뮬레이션':'미리보기'} · 실제 예약 접수 및 결제 없음</p></div>`;
 $('#summary').innerHTML=body;
 $('#basket').innerHTML=cross('close-basket')+body;
 $('#dock').innerHTML=`<span>${icon('bag')} ${consult?'상담':cart.size+'개'} ${!consult?money(total()):''}</span><b>${selecting?'장바구니':waiting?(sms.fresh()?'필수 항목 확인':'다시 인증하기'):action} ${icon('right')}</b>`;
}
function refreshMap(target,button){
 const zone=button.closest('aside,dialog');
 const list=zone?.querySelector('.bk-lines,.bk-option-list');
 const scroll=list?.scrollTop||0;
 if(target==='draft')renderOptions();else renderCart();
 if(!zone)return;
 const next=zone.querySelector('.bk-lines,.bk-option-list');if(next)next.scrollTop=scroll;
 const selector=button.dataset.opt!==undefined?`[data-opt="${button.dataset.opt}"]`:`[data-key="${button.dataset.key}"][data-qty="${button.dataset.qty}"]`;
 const focus=zone.querySelector(selector+':not(:disabled)')||zone.querySelector(`[data-key="${button.dataset.key}"]:not(:disabled)`)||zone.querySelector('.bk-bagtitle h2');
 focus?.focus({preventScroll:true});
}

// Calendar dates are floating Korean dates, independent of the browser timezone.
function today(){
 const date=simulated&&quote.month!==quote.today.slice(0,7)?quote.month+'-01':quote.today;
 return Date.parse(date+'T00:00:00Z');
}
const dayMS=86400000;
const dateKey=t=>new Date(t).toISOString().slice(0,10);
const dateName=t=>new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'UTC'}).format(new Date(t));
const daysOff=new Set(['2026-12-25','2027-01-01','2027-02-05','2027-02-06','2027-02-07','2027-02-08','2027-03-01']);
const monthStart=t=>new Date(t).setUTCDate(1);
let month=monthStart(today()),day=0,time='';
function availableDay(t){
 const now=today();
 return t>now&&t<=now+60*dayMS&&new Date(t).getUTCDay()!==0&&!daysOff.has(dateKey(t));
}
function renderDates(){
 const m=new Date(month);
 $('#month-title').textContent=`${m.getUTCFullYear()}년 ${m.getUTCMonth()+1}월`;
 $('[data-action="prev"]').disabled=month<=monthStart(today());
 $('[data-action="next"]').disabled=month>=monthStart(today()+60*dayMS);
 let cells='<span></span>'.repeat(m.getUTCDay());
 for(let t=month;monthStart(t)===month;t+=dayMS){
   const date=new Date(t);
   const closed=date.getUTCDay()===0||daysOff.has(dateKey(t));
   cells+=`<button data-day="${t}" aria-pressed="${day===t}" ${availableDay(t)?'':'disabled'} aria-label="${dateName(t)}${closed?' 휴진':''}">${date.getUTCDate()}${closed?'<small>휴진</small>':''}</button>`;
 }
 $('#days').innerHTML=cells;renderTimes();
}
function renderTimes(){
 $('#time-title').textContent=day?dateName(day)+' 희망 시간':'방문 희망 시간';
 let slots='';
 if(day){
    const end=new Date(day).getUTCDay()===6?16:20;
    for(let h=10;h<end;h++){
      const s=h+':00';
      slots+=`<button data-time="${s}" aria-pressed="${time===s}">${s}</button>`;
    }
 }
 $('#times').innerHTML=slots||`<div class="bk-wait">${icon('calendar')}먼저 날짜를 선택해 주세요.</div>`;
}
function resetVisit(){
 day=0;time='';month=monthStart(today());sms.clearReview();
}
function resetContact(){
 $('#guest').value='';$('#phone').value='';$('#review-info').replaceChildren();sms.reset(true);
}
function renderReview(){
 $('#review-total').textContent=consult?'상담 후 결정':money(total());
 const phone=$('#phone').value.replace(/\D/g,'');
 const name=$('#guest').value.trim();
 $('#review-info').innerHTML= `<div class="bk-detail"><h3>방문 일정</h3><b>${new Date(day).getUTCFullYear()}년 ${dateName(day)} ${time}</b>
 <p>슬림영의원 명동 · 서울 중구 명동8나길 9, 4층</p><button class="bk-link" data-action="schedule">변경</button></div>
 <div class="bk-detail"><h3>예약자</h3><b id="masked"></b><button class="bk-link" data-action="schedule">변경</button></div>
 <div class="bk-detail"><h3>${consult?'상담 예약':'선택한 시술 · '+priceLabel()+' 신청일 기준'}</h3>
 ${consult?'시술은 내원 상담 후 결정합니다.':[...cart.values()].map(it=>`<div class="bk-review-item"><span>${html(it.p.name)} · ${html(it.p.options[it.i].name)} × ${it.qty}${it.p.options[it.i].promo!=null?promoBadge:''}</span><b>${money(amount(it))}</b></div>`).join('')}
 <button class="bk-link" data-action="browse">변경</button></div>`;
 $('#masked').textContent=(name[0]+'*'.repeat(Math.min(5,name.length-1)))+' · 010-****-'+phone.slice(-4);
}
function hideNotice(){clearTimeout(toastHandle);$('#toast').classList.remove('visible')}
function go(next){
 hideNotice();
 $('#price-update').hidden=true;
 if($('#basket').open)close($('#basket'));
 if(!step&&next)position=scrollY;
 if(next===1&&!day&&month<monthStart(today()))resetVisit();
 if(next===0)consult=false;
 step=next;offers.mode();
 app.querySelectorAll('.bk-progress li').forEach((el,i)=>{
   if(i===next)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
   el.classList.toggle('past',i<next);
 });
 ['browse','schedule','review'].forEach((id,i)=>$('#'+id).hidden=i!==step);
 sms.clearReview();
 $('#error').textContent='';
 if(step===1){
        $('#guest').value='홍길동';$('#phone').value='010-0000-0000';
        if(day&&!availableDay(day))resetVisit();renderDates()}
 if(step===2)renderReview();else $('#review-info').replaceChildren();
 renderCart();
 window.scrollTo({top:step?0:position,behavior:'instant'});
 (step===0?$('#query'):step===1?$('#schedule-title'):$('#review-title')).focus({preventScroll:true});
}
// Only the booking page is bundled with the local editor. Preserve the basket here.
document.querySelectorAll('.shared-ui a[href]').forEach(link=>{
 if(link.origin===location.origin)return;
 link.href='#booking';
 link.addEventListener('click',event=>{
   event.preventDefault();
   notify('관리자 미리보기에서는 시술예약 화면만 확인할 수 있어요.');
 });
});
document.querySelectorAll('.shared-ui a[href="procedure-booking.html"]').forEach(link=>{
 link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
   event.preventDefault();
   if(step)go(0);
   hideNotice();
   window.scrollTo({top:0,behavior:'instant'});
   app.focus({preventScroll:true});
 });
});
function problem(msg,el){
 $('#error').textContent=msg;
 el.focus({preventScroll:true});el.scrollIntoView({block:'center'});
 notify(msg);
}
const sms=window.createBookingSms({app,show,close,render:renderCart,clearError(){
 $('#error').textContent='';hideNotice();
}});
$('#verify-again').addEventListener('click',()=>{
 go(1);$('#contact').scrollIntoView({block:'center',behavior:'instant'});
 $('#phone').focus({preventScroll:true});
});
function reviewWarning(message){
 const note=$('#price-update');
 note.textContent=message;
 note.hidden=false;
 note.focus({preventScroll:true});
 note.scrollIntoView({block:'center'});
}
async function checkAndFinish(){
 if(checking||!sms.ready())return;
 checking=true;
 const previous=quote;
 let next;
 try{next=await requestQuote()}
 catch{
   if(step===2)reviewWarning('신청일 가격을 확인할 수 없어 진행을 멈췄습니다. 잠시 후 다시 시도해 주세요.');
   return;
 }finally{checking=false}
 if(step!==2||!sms.ready()||offers.stale())return;
 const dateChanged=previous.month!==next.month||(!simulated&&previous.today!==next.today);
 const changed=[...cart.keys()].some(key=>{
   if(cart.get(key).p.offer)return false; // Campaign lines have already been checked against the current offer.
   const before=previous.options.get(key),after=next.options.get(key);
   return before.price!==after.price||before.promo!==after.promo||before.base!==after.base;
 });
 applyQuote(next);
 renderCards();
 if(!availableDay(day)){
   resetVisit();go(1);
   problem('신청일이 변경되었습니다. 방문 희망일을 다시 선택해 주세요.',$('#schedule-title'));
   return;
 }
 if(dateChanged||changed){
   sms.clearReview();renderCart();renderReview();
   reviewWarning('신청일 또는 시술 가격이 변경되었습니다. 변경된 예상 금액을 확인한 뒤 필수 항목에 다시 동의해 주세요.');
   return;
 }
 // data-booking-mode="offline" keeps the entire SMS and checkout simulation in memory.
 sms.submit(finishPreview);
}
function proceed(){
 if(!enter())return;
 if($('#basket').open)close($('#basket'));
 if(offers.stale())return;
 if(!step){if(cart.size)go(1);return}
 if(!availableDay(day)||!time){
   if(step!==1||(day&&!availableDay(day))){resetVisit();go(1)}
   return problem(!day?'방문 희망일을 선택해 주세요.':'희망 시간을 선택해 주세요.',document.querySelector(day?'[data-time]':'[data-day]:enabled')||$('[data-action="next"]'));
 }
 if(step===1){
   if(!/^[가-힣a-zA-Z][가-힣a-zA-Z .'-]+$/.test($('#guest').value.trim()))return problem('예시 이름을 두 글자 이상 입력해 주세요.',$('#guest'));
   if(!/^010-?\d{4}-?\d{4}$/.test($('#phone').value.trim()))return problem('010으로 시작하는 예시 번호 11자리를 입력해 주세요.',$('#phone'));
   if(!sms.guard())return;
   go(2);return;
 }
 checkAndFinish();
}
$('#guest').addEventListener('input',()=>{$('#error').textContent='';hideNotice()});
$('#phone').addEventListener('input',()=>{$('#error').textContent='';hideNotice()});
function resetAll(){
 restoreBasket();resetVisit();resetContact();clearFilters();position=0;go(0);
}
$('#finished').addEventListener('close',resetAll);
$('#query').addEventListener('input',()=>{hideNotice();renderCards()});
$('#sort').addEventListener('change',renderCards);
$('#limit').addEventListener('change',renderCards);
$('#saved').onclick=()=>{favorites=!favorites;renderCards()};
$('#dock').onclick=()=>{hideNotice();if(!step)show($('#basket'));else proceed()};
app.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.cat!==undefined){offers.pick(categories[+d.cat]);renderCards();$(`[data-cat="${d.cat}"]`).focus({preventScroll:true});return}
 if(d.like){
   if(!enter({kind:'like',id:d.like}))return;
   if(liked.has(d.like))liked.delete(d.like);else liked.add(d.like);
   keepBasket();
   renderCards();($(`[data-like="${d.like}"]`)||$('#saved')).focus({preventScroll:true});return;
 }
 if(d.open)return openProduct(d.open);
 if((d.edit||d.opt!==undefined||d.qty||d.del||d.day||d.time||
     ['apply','instant','empty','schedule','example'].includes(d.action))&&!enter())return;
 if(d.edit)return openProduct(cart.get(d.edit).p.id,d.edit);
 if(d.opt!==undefined){
   const i=+d.opt,k=keyOf(active,i);
   if(draft.has(k))draft.delete(k);else draft.set(k,line(active,i));
   refreshMap('draft',b);return;
 }
 if(d.qty){
   change(d.target==='draft'?draft:cart,d.key,+d.qty);
   if(d.target!=='draft')resetVisit();
   refreshMap(d.target,b);return;
 }
 if(d.del){
    cart.delete(d.del);resetVisit();renderCards();refreshMap('cart',b);notify('장바구니에서 뺐어요');return;
 }
 if(d.day){
   hideNotice();day=+d.day;time='';renderDates();$(`[data-day="${d.day}"]`).focus({preventScroll:true});$('#error').textContent='';return;
 }
 if(d.time){
   hideNotice();time=d.time;renderTimes();$(`[data-time="${d.time}"]`).focus({preventScroll:true});$('#error').textContent='';return;
 }
 switch(d.action){
   case 'prev': case 'next':{
     const m=new Date(month);month=m.setUTCMonth(m.getUTCMonth()+(d.action==='next'?1:-1));
     day=0;time='';renderDates();break;
   }
   case 'apply':apply();break;
   case 'instant':apply();go(1);break;
   case 'clear':clearFilters();break;
   case 'empty':{
     hideNotice();const pane=b.closest('dialog,aside');
     cart.clear();resetVisit();renderCards();renderCart();
     pane.querySelector('h2').focus({preventScroll:true});break;
   }
   case 'close-options':close($('#options'));break;
   case 'close-basket':close($('#basket'));break;
   case 'browse':go(0);break;
   case 'consult':location.assign(document.querySelector('.cc-nav a[data-route="1"]').href);break;
   case 'schedule':go(1);break;
   case 'example':hideNotice();$('#guest').value='홍길동';$('#phone').value='010-0000-0000';sms.reset();break;
   case 'proceed':proceed();break;
   case 'reset':close($('#finished'));break;
 }
});
window.addEventListener('pagehide',()=>{basketReady=false;resetContact();resetVisit();cart.clear();liked.clear()});
window.addEventListener('pageshow',e=>{if(e.persisted){for(const d of app.querySelectorAll('dialog[open]'))close(d);resetAll()}});
window.addEventListener('focus',async()=>{
 if(step!==0||app.querySelector('dialog[open]')||checking)return;
 const previous=quote;
 let next;
 try{next=await requestQuote()}catch{return}
 if(step!==0||app.querySelector('dialog[open]')||previous!==quote)return;
 const updated=previous.month!==next.month||[...next.options].some(([key,row])=>{
   const old=previous.options.get(key);
   return old?.base!==row.base||old?.promo!==row.promo;
 });
 applyQuote(next);
 if(updated){
   renderCards();renderCart();resetVisit();
   notify('신청일 기준으로 시술 가격을 업데이트했어요.');
 }
});
// Reconstruct prices, products and existing cart from the signed-in member's catalog.
// Never replay a final submission, a verification code, or consent on return.
function capture(action){
 const state={category,query:$('#query').value,limit:$('#limit').value,sort:$('#sort').value,
   favorites,groups:offers.groups(),scroll:scrollY,owner:basketOwner,action};
 if(basketOwner&&step){
   state.schedule={day,time,month,position,name:$('#guest').value,phone:$('#phone').value};
 }
 return state;
}
function enter(action){
 if(!gate?.require(()=>capture(action)))return false;
 if(memberId()!==basketOwner){resetAll();return false}
 return !!basketOwner;
}
function resume(){
 restoreBasket();
 const saved=gate?.consume();
 const state=saved&&(!saved.owner||saved.owner===basketOwner)?saved:null;
 const view=new URLSearchParams(location.search).get('view');
 if(state){
   if(categories.includes(state.category))category=state.category;
   $('#query').value=typeof state.query==='string'?state.query.slice(0,60):'';
   for(const key of ['sort','limit']){
     const input=$('#'+key);
     if([...input.options].some(o=>o.value===state[key]))input.value=state[key];
   }
   favorites=state.favorites===true;
 }else if(basketOwner&&view==='liked'&&category==='전체')favorites=true;
 offers.restore(state);
 const action=basketOwner&&state?.action;
 const product=action&&find(action.id);
 if(product&&action.kind==='like')liked.add(product.id);
 renderCards();renderCart();
 if(Number.isFinite(state?.scroll))window.scrollTo({top:state.scroll,behavior:'instant'});
 if(product&&action.kind==='open'){
   [...app.querySelectorAll('[data-open]')].find(b=>b.dataset.open===product.id)?.focus({preventScroll:true});
   openProduct(product.id);
 }else if(basketOwner&&state?.owner===basketOwner&&state.schedule&&cart.size){
   const s=state.schedule;
   if(Number.isInteger(s.month)&&s.month>=monthStart(today())&&s.month<=monthStart(today()+60*dayMS)&&s.month===monthStart(s.month))month=s.month;
   if(Number.isInteger(s.day)&&availableDay(s.day)){
     day=s.day;month=monthStart(day);
     const end=new Date(day).getUTCDay()===6?16:20;
     if(typeof s.time==='string'&&/^1\d:00$/.test(s.time)&&Number(s.time.slice(0,2))<end)time=s.time;
   }
   go(1);
   if(Number.isFinite(s.position))position=s.position;
   if(typeof s.name==='string')$('#guest').value=s.name.slice(0,35);
   if(typeof s.phone==='string')$('#phone').value=s.phone.slice(0,13);
   if(Number.isFinite(state.scroll))window.scrollTo({top:state.scroll,behavior:'instant'});
 }else if(basketOwner&&view==='cart'&&!action)show($('#basket'));
}
gate?.onLeave(()=>capture());
$('.bk-layout').hidden=$('#dock').hidden=false;
resume();
})();
