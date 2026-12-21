(()=> {
  'use strict';
  const root=document.getElementById('member-main');
  if(!root)return;
  // Keep the initial posts identical in the public preview and the admin seed.
  const examples=/* NOTICE_SEED_START */
[
  {
    "title": "처음 방문하시는 분을 위한 예약 안내",
    "body": "방문 목적에 따라 예약 방법을 선택해 주세요.\n\n시술과 가격을 먼저 확인하려면 ‘시술예약’에서 원하는 옵션을 장바구니에 담고 희망 일정을 선택해 주세요. 어떤 시술을 받을지 먼저 상담하고 싶다면 ‘내원상담예약’에서 날짜를 선택한 뒤 비공개 글을 작성해 주세요.\n\n희망 일정을 신청한 뒤에는 병원의 개별 안내를 받아야 예약이 확정됩니다.",
    "category": "예약·상담",
    "main": true,
    "rank": 801,
    "link": "/visit-booking.html"
  },
  {
    "title": "휴진일과 상담 가능한 날짜를 확인하는 방법",
    "body": "내원상담예약 달력에서는 선택한 달의 휴진일과 상담 신청이 가능한 날짜를 확인할 수 있습니다.\n\n원하는 날짜가 보이지 않으면 달력 위의 화살표를 눌러 다음 달 일정을 확인해 주세요. 표시된 일정은 예약 신청용이며, 최종 예약 시간은 병원에서 별도로 안내합니다.",
    "category": "진료 안내",
    "main": false,
    "rank": 802,
    "link": "/visit-booking.html"
  },
  {
    "title": "이달의 이벤트와 시술별 가격 확인하기",
    "body": "이벤트 게시판에서 첫 방문, 재진, 패키지 구성을 한눈에 확인할 수 있습니다. 원하는 항목의 옵션을 선택하면 시술예약 장바구니에서 예상 금액을 비교할 수 있습니다.\n\n프로모션은 예약을 신청한 달을 기준으로 적용됩니다. 항목별 적용 기간과 조건을 확인해 주세요.",
    "category": "병원 소식",
    "main": false,
    "rank": 803,
    "link": "/events.html"
  },
  {
    "title": "온라인상담 게시판 이용 안내",
    "body": "시술 방법과 비용에 관한 질문을 온라인상담에 함께 남길 수 있습니다. 상담 항목을 고르고 궁금한 내용을 적어 주세요.\n\n게시글은 비공개로 작성됩니다. 제목과 본문에 전화번호, 주민등록번호 등 개인을 식별할 수 있는 정보는 입력하지 마세요.",
    "category": "예약·상담",
    "main": false,
    "rank": 804,
    "link": "/online-consultation.html"
  },
  {
    "title": "시술예약 장바구니와 내원 결제 안내",
    "body": "원하는 시술의 옵션을 선택해 장바구니에 담으면 합산된 예상 금액을 확인할 수 있습니다. 장바구니에서 항목과 수량을 확인한 후 방문 일정을 선택해 주세요.\n\n홈페이지에서는 희망 일정을 접수합니다. 결제는 병원 방문 후 진행됩니다.",
    "category": "예약·상담",
    "main": false,
    "rank": 805,
    "link": "/procedure-booking.html"
  },
  {
    "title": "내원 전 자주 묻는 질문 모음",
    "body": "예약 절차나 방문 준비에 관해 궁금한 점은 ‘자주 묻는 질문’에서 확인해 주세요.\n\n목록에서 원하는 질문을 선택하면 해당 답변이 펼쳐집니다. 추가로 상담이 필요할 때는 온라인상담을 이용해 주세요.",
    "category": "진료 안내",
    "main": false,
    "rank": 806,
    "link": "/faq.html"
  },
  {
    "title": "슬림영 셀피후기와 리얼스토리 게시판 소개",
    "body": "‘전후사진·후기’ 메뉴에서 전후사진, 셀피후기, 리얼스토리를 확인할 수 있습니다.\n\n셀피후기에서 사진을 선택하면 크게 볼 수 있고, 리얼스토리에서는 글과 사진을 함께 볼 수 있습니다. 테스트 화면의 사진과 글은 게시판 구성 예시입니다.",
    "category": "병원 소식",
    "main": false,
    "rank": 807,
    "link": "/selfie-review.html?view=story"
  }
]
  /* NOTICE_SEED_END */;
  // A previous country selection in the admin preview must not override the public Korean page.
  const selected=new URL(location.href).searchParams.get('lang')||(window.SYMember.admin?window.SYMarket?.current:'ko');
  const lang=['ko','ja','zh','en'].includes(selected)?selected:'ko';
  const t=(ko,ja,zh,en)=>({ko,ja,zh,en})[lang];
  const L={
    title:t('공지사항','お知らせ','公告','News & notices'),
    intro:t('진료 일정과 예약 안내, 슬림영의 새 소식을 확인하세요.','診療日程やご予約など、クリニックからのお知らせです。','查看诊疗日程、预约须知和诊所动态。','Clinic news, opening hours and appointment information.'),
    all:t('전체','すべて','全部','All'),
    pin:t('중요','重要','重要','Pinned'),
    types:t('공지 분류','カテゴリー','公告分类','Category'),
    search:t('검색','検索','搜索','Search'),
    placeholder:t('제목 또는 내용 검색','タイトル・本文で検索','搜索标题或内容','Search by title or content'),
    clear:t('검색 초기화','検索をクリア','清除搜索','Clear search'),
    reset:t('전체 공지 보기','すべてのお知らせ','查看全部公告','All notices'),
    noMatches:t('일치하는 공지사항이 없습니다.','該当するお知らせはありません。','没有找到相关公告。','No matching notices.'),
    empty:t('현재 게시 중인 공지사항이 없습니다.','現在、お知らせはありません。','暂无公告。','There are no notices at this time.'),
    missing:t('게시 기간이 지났거나 공개되지 않은 공지입니다.','このお知らせは公開されていません。','此公告已过期或未公开。','This notice is no longer available.'),
    error:t('공지사항을 불러오지 못했습니다.','お知らせを取得できませんでした。','未能加载公告。','Unable to load notices.'),
    retry:t('다시 시도','再試行','重试','Try again'),
    demo:t('체험용 게시판입니다. 실제 진료 일정은 병원에 확인해 주세요.','デモ用の掲示板です。診療日程はクリニックにご確認ください。','本页面为演示。实际诊疗日程请向诊所确认。','Preview only. Please confirm appointments with the clinic.'),
    prev:t('이전 페이지','前のページ','上一页','Previous page'),
    next:t('다음 페이지','次のページ','下一页','Next page'),
    newer:t('이전 글','前の記事','上一篇','Previous'),
    older:t('다음 글','次の記事','下一篇','Next'),
    list:t('목록으로','一覧へ','返回列表','Back to list'),
    pagetitle:t('공지사항 페이지','ページ選択','页码','Pagination'),
    attached:t('첨부 이미지','添付画像','附件图片','Attached image'),
    link:t('관련 페이지 보기','関連ページへ','相关页面','Related page'),
    updated:t('게시일','掲載日','发布日期','Published')
  };
  const icons={
    pin:'M9 4h6M10 4l-2 8-3 2v1h14v-1l-3-2-2-8M12 15v6',
    search:'M17 10.5A6.5 6.5 0 1 1 4 10.5 6.5 6.5 0 1 1 17 10.5M15.5 15.5 21 21',
    left:'m14.5 6-6 6 6 6',right:'m9 6 6 6-6 6',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
    arrow:'M4 12h16m-7-7 7 7-7 7',list:'M4 6h16M4 12h16M4 18h16',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7.7v.2'
  };
  const el=(tag,cls='',txt='')=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(txt)node.textContent=txt;
    return node;
  };
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path=document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',icons[key]);svg.append(path);return svg;
  }
  const notice=el('section','sy-notices');
  notice.setAttribute('aria-labelledby','sn-heading');
  notice.lang=lang;
  const head=el('header','sn-intro');
  const heading=el('h1','',L.title);
  heading.id='sn-heading';
  head.append(el('span','sn-eyebrow','NOTICE'),heading,el('p','',L.intro));
  const body=el('div','sn-content');
  const sample=el('p','sn-sample');
  sample.append(icon('info'),el('span','',L.demo));
  const view=el('div','sn-view');
  body.append(view,sample);
  notice.append(head,body);
  root.replaceChildren(notice);
  const pageSize=5;
  let posts=[],rollover,request=0,asOf;
  const clean=value=>String(value??'').trim();
  const token=value=>clean(value).normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
  function state(){
    const u=new URL(location.href);
    // Search terms are kept in the fragment, outside the HTTP request.
    const p=new URLSearchParams(u.hash.slice(1));
    return {id:u.searchParams.get('id')||'',category:p.get('type')||'',query:clean(p.get('q')).slice(0,100),page:Math.max(1,parseInt(p.get('page'),10)||1)};
  }
  function href({id='',query='',category='',page=1}={}){
    const u=new URL(location.href);
    const p=new URLSearchParams();
    if(id)u.searchParams.set('id',id);else u.searchParams.delete('id');
    if(category)p.set('type',category);
    if(query)p.set('q',query);
    if(page>1)p.set('page',String(page));
    u.hash=p.toString();
    return u.href;
  }
  function go(url,focus=true){
    if(url!==location.href)history.pushState(null,'',url);
    render();
    if(focus){
      const dest=view.querySelector('h2, .sn-filter, .sn-blank')||view;
      dest.tabIndex=-1;dest.focus({preventScroll:true});
      if(dest.getBoundingClientRect().top<105)dest.scrollIntoView({block:'start'});
    }
  }
  function nav(cls,label,next,text=''){
    const a=el('a',cls,text);
    a.href=href(next);
    if(label)a.setAttribute('aria-label',label);
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();go(a.href);
    });
    return a;
  }
  function stamp(item){
    const iso=clean(item.updatedAt).slice(0,10);
    const date=el('time','sn-date',iso.replaceAll('-','.'));
    date.dateTime=iso;
    date.setAttribute('aria-label',L.updated+' '+iso);
    return date;
  }
  function label(item){
    if(!item.main)return el('span','sn-category',item.category||L.title);
    const pin=el('span','sn-pin');pin.append(icon('pin'),L.pin);return pin;
  }
  function blank(message,action=null){
    const pane=el('div','sn-blank');
    const text=el('p','',message);text.setAttribute('role','status');
    pane.append(text);
    if(action)pane.append(action);
    view.append(pane);
  }
  function filters(s,count){
    const form=el('form','sn-filter');
    form.setAttribute('role','search');
    form.setAttribute('aria-label',L.title+' '+L.search);
    const section=el('div','sn-categories');
    section.setAttribute('role','group');section.setAttribute('aria-label',L.types);
    const names=[...new Set(posts.map(row=>row.category).filter(Boolean))];
    if(s.category&&!names.includes(s.category))names.push(s.category);
    for(const name of ['',...names]){
      const a=nav('sn-tab',null,{category:name,query:s.query},name||L.all);
      if(s.category===name)a.setAttribute('aria-current','true');
      section.append(a);
    }
    const box=el('div','sn-search');
    const input=el('input');
    input.type='search';input.maxLength=100;input.autocomplete='off';input.placeholder=L.placeholder;
    input.value=s.query;input.setAttribute('aria-label',L.placeholder);
    const submit=el('button');
    submit.type='submit';submit.setAttribute('aria-label',L.search);submit.append(icon('search'));
    box.append(input,submit);
    form.append(section,box);
    form.addEventListener('submit',e=>{e.preventDefault();go(href({query:input.value.trim(),category:s.category}))});
    input.addEventListener('search',()=>{if(!input.value&&s.query)go(href({category:s.category}))});
    view.append(form);
    const meta=el('div','sn-meta');
    const num=el('span','sn-total',t('총 ','全 ','共 ',''));
    num.append(el('b','',String(count)),t('건','件','条',count===1?' notice':' notices'));
    num.setAttribute('role','status');
    meta.append(num);
    if(s.query)meta.append(nav('sn-clear',L.clear,{category:s.category},L.clear+' ×'));
    view.append(meta);
  }
  function pager(s,pages){
    if(pages<2)return;
    const pagesNav=el('nav','sn-pages');
    pagesNav.setAttribute('aria-label',L.pagetitle);
    const arrow=(page,direction,title)=>{
      const enabled=page>0&&page<=pages;
      const a=enabled?nav('sn-step',title,{...s,page}):el('span','sn-step');
      if(!enabled)a.setAttribute('aria-hidden','true');
      a.append(icon(direction));return a;
    };
    pagesNav.append(arrow(s.page-1,'left',L.prev));
    const start=Math.max(1,Math.min(s.page-2,pages-4));
    for(let page=start;page<=Math.min(pages,start+4);page++){
      const a=nav('sn-step',null,{...s,page},String(page));
      if(page===s.page)a.setAttribute('aria-current','page');
      pagesNav.append(a);
    }
    pagesNav.append(arrow(s.page+1,'right',L.next));
    view.append(pagesNav);
  }
  function list(s,results){
    filters(s,results.length);
    if(!results.length){
      const filtered=s.query||s.category;
      blank(filtered?L.noMatches:L.empty,filtered?nav('sn-cta',null,{},L.reset):null);
      return;
    }
    const entries=el('ul','sn-entries');
    const start=(s.page-1)*pageSize;
    for(const row of results.slice(start,start+pageSize)){
      const li=el('li');
      const a=nav(row.main?'sn-item sn-fixed':'sn-item',null,{...s,id:row.id});
      a.append(label(row),el('span','sn-name',row.title),stamp(row),icon('right'));
      li.append(a);entries.append(li);
    }
    view.append(entries);pager(s,Math.ceil(results.length/pageSize));
  }
  function actionFor(link){
    if(!link)return null;
    const aliases={'/showcase.html':'notice.html','/home/':'index.html','/showcase.html#notice':'notice.html','/showcase.html#beforeafter':'before-after.html','/showcase.html#selfie':'selfie-review.html','/showcase.html#event':'events.html','/showcase.html#youtube':'index.html#philosophy'};
    let page=Object.hasOwn(aliases,link)?aliases[link]:null;
    if(!page&&/^\/(?:home\/)?[a-z0-9-]+\.html(?:[?#][a-z0-9=&_-]+)?$/.test(link))page=link.replace(/^\/(home\/)?/,'');
    if(!page)return null;
    if(window.SYMember.admin)page=page.replace(/^index\.html/,'home.html');
    const names={'terms.html':'이용약관','fees.html':'비급여수가안내','notice.html':'공지사항','visit-booking.html':'내원상담예약','procedure-booking.html':'시술예약','online-consultation.html':'온라인상담','faq.html':'자주 묻는 질문','events.html':'이달의 이벤트','selfie-review.html?view=story':'리얼스토리'};
    const a=el('a','sn-cta',lang==='ko'&&Object.hasOwn(names,page)?names[page]:L.link);
    if(page.startsWith('community.html'))a.href=window.demoPath(link);
    else a.href=window.SYMember.url(page);
    a.append(icon('arrow'));return a;
  }
  function detail(s,results){
    const idx=results.findIndex(post=>post.id===s.id);
    if(idx<0){
      blank(L.missing,nav('sn-cta',null,{},L.reset));return;
    }
    const row=results[idx];
    document.title=row.title+' | '+L.title+' | 슬림영의원';
    const article=el('article','sn-article');
    const top=el('header','sn-info');
    const tags=el('div','sn-tags');
    tags.append(label(row));
    if(row.main&&row.category)tags.append(el('span','sn-category',row.category));
    tags.append(stamp(row));
    top.append(tags,el('h2','',row.title));
    const content=el('div','sn-text');
    if(row.body)content.append(el('p','',row.body));
    for(const src of row.images||[]){
      if(!/^\/media\/[a-f0-9-]{36}$/.test(src))continue;
      const data=window.demoSrc?.(src,lang);
      if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(data))continue;
      const img=el('img');
      img.src=data;img.alt=row.title+' '+L.attached;content.append(img);
    }
    const action=actionFor(row.link);
    if(action)content.append(action);
    article.append(top,content);
    const adjacent=el('nav','sn-neighbors');
    for(const [n,text,arrow] of [[idx-1,L.newer,'up'],[idx+1,L.older,'down']]){
      if(!results[n])continue;
      const a=nav('sn-neighbor',null,{...s,id:results[n].id,page:1+Math.floor(n/pageSize)});
      a.append(icon(arrow),el('span','',text),el('strong','',results[n].title));adjacent.append(a);
    }
    const back=nav('sn-cta sn-back',null,{...s,id:'',page:1+Math.floor(idx/pageSize)});
    back.append(icon('list'),L.list);
    view.append(article,adjacent,back);
  }
  function render(){
    view.replaceChildren();
    const s=state(),needle=token(s.query);
    const results=posts.filter(row=>(!s.category||row.category===s.category)&&(!needle||[row.title,row.body].some(value=>token(value).includes(needle))));
    s.page=Math.min(s.page,Math.max(1,Math.ceil(results.length/pageSize)));
    document.title=L.title+' | 슬림영의원';
    if(s.id)detail(s,results);else list(s,results);
  }
  async function load(){
    const seq=++request;
    clearTimeout(rollover);
    try{
      const res=await window.demoFetch('/api/showcase?lang='+lang,{cache:'no-store'});
      if(!res.ok)throw Error();
      const {today,items}=await res.json();
      if(seq!==request)return;
      asOf=today;
      posts=items.filter(row=>row.kind==='notice').sort((a,b)=>Number(b.main)-Number(a.main)||a.rank-b.rank);
      render();
      const untilMidnight=Date.parse(today+'T00:00:00+09:00')+86400000-Date.now();
      rollover=setTimeout(load,Math.min(86400000,Math.max(60000,untilMidnight+500)));
    }catch{
      if(seq!==request)return;
      posts=[];
      view.replaceChildren();
      const retry=el('button','sn-cta',L.retry);
      retry.type='button';retry.addEventListener('click',load);
      blank(L.error,retry);
    }
  }
  window.addEventListener('popstate',render);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&asOf!==new Date(Date.now()+9*3600000).toISOString().slice(0,10))load();
  });
  load();
})();
