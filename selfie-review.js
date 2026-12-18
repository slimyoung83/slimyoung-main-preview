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
  const $=id=>document.getElementById(id);
  const isAdmin=location.pathname.includes('/admin/');
  const lang=isAdmin?(window.SYMarket?.current||'ko'):'ko';
  const idx=['ko','ja','zh','en'].indexOf(lang);
  const t=(ko,ja,zh,en)=>[ko,ja,zh,en][idx]??ko;
  const labels=[t('전후사진','症例写真','术前术后','Before & After'),t('셀피후기','自撮りレビュー','自拍评价','Selfie Reviews'),t('리얼스토리','リアルストーリー','真实故事','Real Stories')];
  const params=new URL(location.href).searchParams;
  const board=!!$('sr-list'),story=board&&params.get('view')==='story';
  const current=board?(story?2:1):0;
  const navigation=document.querySelector('.sr-sections');
  navigation.setAttribute('aria-label',labels.slice(0,2).join(' · '));
  [...navigation.children].forEach((a,j)=>{
    a.textContent=labels[j];
    if(j===current)a.setAttribute('aria-current','page');
  });
  if(!board)return;
  const data=window.SYSelfie,source=data.getItems().filter(r=>!story||r.story);
  const icons={"Search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"ArrowUpRight":[["path",{"d":"M7 7h10v10"}],["path",{"d":"M7 17 17 7"}]],"ChevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"ChevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"Plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"ArrowRight":[["path",{"d":"M5 12h14"}],["path",{"d":"m12 5 7 7-7 7"}]],"BookOpen":[["path",{"d":"M12 7v14"}],["path",{"d":"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]]};
  function icon(k){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    for(const [key,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,v);
    for(const [tag,attrs] of icons[k]){
      const e=document.createElementNS(ns,tag);for(const [key,v] of Object.entries(attrs))e.setAttribute(key,v);svg.append(e);
    }
    return svg;
  }
  const make=(tag,cls,txt)=>{
    const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;
  };
  const gallery=$('sr-list'),filters=$('sr-filter'),query=$('sr-query'),sort=$('sr-sort'),modal=$('sr-modal'),ui=window.SLIMYOUNG_UI;
  const button=(key,text,fn)=>{const b=make('button',key,text);b.type='button';b.onclick=fn;return b};
  document.body.classList.toggle('sr-story',story);
  document.title=labels[current]+' | Slimyoung Clinic';
  $('board-title').textContent=labels[current];
  const note=t('콘셉트 이미지와 예시 글입니다. 실제 환자 후기가 아닙니다.','掲載内容はレイアウト見本です。患者さんの体験談ではありません。','图片和文字均为示例，非真实患者评价。','Concept photos and sample copy. No patient testimonials.');
  document.querySelectorAll('[data-note]').forEach(e=>e.textContent=note);
  document.querySelectorAll('.ba [data-icon]').forEach(e=>e.append(icon(e.dataset.icon)));
  $('sr-more').firstElementChild.textContent=t('더 보기','もっと見る','查看更多','Load more');
  $('sr-detail').firstElementChild.textContent=t('시술 알아보기','施術の詳細','查看项目','View treatment');
  $('sr-back').textContent=t('목록으로','一覧へ','返回列表','Back to list');
  $('sr-empty').firstElementChild.textContent=t('조건에 맞는 글이 없습니다.','該当する投稿はありません。','没有符合条件的内容。','No matching posts.');
  $('sr-empty').lastElementChild.textContent=t('전체 보기','すべて表示','查看全部','View all');
  query.placeholder=t('시술명, 후기 검색','施術名・レビュー検索','搜索项目或评价','Search reviews');
  sort.options[0].textContent=t('추천순','おすすめ順','推荐','Featured');
  sort.options[1].textContent=t('최신순','新着順','最新','Newest');
  for(const [id,label] of Object.entries({
    'sr-filter':t('시술 부위','部位','部位','Area'),'sr-sort':t('정렬 기준','並び替え','排序','Sort by'),
    'sr-search-btn':query.placeholder,'sr-query':query.placeholder,
    'sr-clear':t('검색 닫기','検索を閉じる','关闭搜索','Close search'),
    'sr-prev':t('이전 후기','前の投稿','上一篇','Previous review'),'sr-next':t('다음 후기','次の投稿','下一篇','Next review'),
    'sr-close':t('닫기','閉じる','关闭','Close')
  }))$(id).setAttribute('aria-label',label);
  const areas={'':t('전체','すべて','全部','All'),팔:t('팔','二の腕','手臂','Arms'),복부:t('복부','腹部','腹部','Abdomen'),허벅지:t('허벅지','太もも','大腿','Thighs'),종아리:t('종아리','ふくらはぎ','小腿','Calves'),얼굴:t('얼굴','顔','面部','Face'),가슴:t('가슴','バスト','胸部','Breasts'),힙업:t('힙업','ヒップ','臀部','Hips'),기타:t('기타','その他','其他','Other')};
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replaceAll('팔뚝','팔').replaceAll('뱃살','복부').replaceAll('엉덩이','힙업').replaceAll('지흡','지방흡입');
  let slug=params.get('slug')||'';
  const slugRow=source.find(r=>r.slug===slug);
  if(!slugRow)slug='';
  let area=slug?slugRow.category:params.get('area')||'';
  if(!source.some(r=>r.category===area))area='';
  const batch=12;
  let count=batch,results=[],active=-1,returnTo;
  if(params.get('sort')==='latest')sort.value='latest';
  function updateURL(id='',push=false){
    const url=new URL(location.href);
    for(const [key,v] of Object.entries({area,slug,review:id,sort:sort.value==='latest'?'latest':''})){
      if(v)url.searchParams.set(key,v);else url.searchParams.delete(key);
    }
    history[push?'pushState':'replaceState']({...history.state,selfieViewer:!!id},'',url);
  }
  function filterBar(){
    const focused=filters.contains(document.activeElement);
    filters.replaceChildren();
    for(const key of Object.keys(areas)){
      if(key&&!source.some(r=>r.category===key))continue;
      const b=button('',areas[key],()=>{area=key;slug='';resetResults()});
      b.setAttribute('aria-pressed',String(area===key));
      filters.append(b);
      if(key===area&&focused)b.focus({preventScroll:true});
    }
    const on=filters.querySelector('[aria-pressed=true]');
    if(on)filters.scrollLeft=Math.max(0,on.offsetLeft-(filters.clientWidth-on.offsetWidth)/2);
  }
  function tile(item,n){
    const b=button('sr-tile',null,()=>open(n));
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label',item.topic+' · '+item.title);
    const wrap=make('span','sr-cover'),img=make('img');
    img.alt='';img.src=item.thumb||item.src;img.width=item.width||720;img.height=item.height||900;
    img.loading=n<4?'eager':'lazy';img.decoding='async';
    wrap.style.aspectRatio=String(Math.max(.67,Math.min(1.22,img.width/img.height)));
    wrap.append(img);
    const txt=make('span','sr-copy');
    const tag=make('span','sr-category',item.topic);
    const title=make('strong','sr-title',item.title);
    txt.append(tag,title);
    if(story) {
      txt.append(make('span','sr-excerpt',item.body));
      const read=make('span','sr-read',t('스토리 읽기','記事を読む','阅读故事','Read story'));
      read.append(icon('ArrowRight'));txt.append(read);
    } else txt.append(icon('ArrowUpRight'));
    b.append(wrap,txt);return b;
  }
  function position(){
    if(story||!gallery.children.length){gallery.style.height='';return}
    const css=getComputedStyle(gallery),cols=Number(css.getPropertyValue('--cols')),gap=parseFloat(css.columnGap),rowGap=parseFloat(css.rowGap);
    const w=(gallery.clientWidth-(cols-1)*gap)/cols,heights=Array(cols).fill(0);
    const cards=[...gallery.children];
    cards.forEach(b=>b.style.width=w+'px');
    const sizes=cards.map(b=>b.offsetHeight);
    cards.forEach((b,i)=>{
      const slot=heights.indexOf(Math.min(...heights));
      b.style.left=slot*(w+gap)+'px';b.style.top=heights[slot]+'px';
      heights[slot]+=sizes[i]+rowGap;
    });
    gallery.style.height=Math.max(...heights)-rowGap+'px';
  }
  let frame=0;
  const relayout=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(position)};
  new ResizeObserver(relayout).observe(gallery);
  document.fonts.ready.then(relayout);
  addEventListener('resize',relayout);
  function render(){
    const q=norm(query.value);
    results=source.filter(r=>(!area||area===r.category)&&(!slug||r.slug===slug)&&norm([r.title,r.body,r.topic,r.category].join('|')).includes(q));
    if(sort.value==='latest')results.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))||b.rank-a.rank);
    const n=results.length;
    $('sr-count').textContent=t('총 '+n+'건',n+'件','共 '+n+' 篇',n+' posts');
    $('sr-more').hidden=count>=n;
    $('sr-empty').hidden=n!==0;
    gallery.replaceChildren(...results.slice(0,count).map(tile));
    position();
  }
  function resetResults(){count=batch;filterBar();render();updateURL()}
  sort.onchange=resetResults;
  query.oninput=()=>{$('sr-clear').hidden=!query.value&&!query.closest('.sr-search').classList.contains('is-open');resetResults()};
  $('sr-more').onclick=()=>{const prev=count;count+=batch;render();gallery.children[prev]?.focus({preventScroll:true})};
  const searchBox=query.closest('.sr-search');
  $('sr-search-btn').onclick=()=>{searchBox.classList.add('is-open');$('sr-clear').hidden=false;query.focus()};
  function clearSearch(){query.value='';searchBox.classList.remove('is-open');$('sr-clear').hidden=true;resetResults();$('sr-search-btn').focus({preventScroll:true})}
  $('sr-clear').onclick=clearSearch;
  query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();clearSearch()}};
  $('sr-empty').lastElementChild.onclick=()=>{area=slug='';clearSearch()};
  const photo=$('sr-detail-photo');
  function draw(){
    const item=results[active];
    $('sr-heading').textContent=item.title;
    $('sr-topic').textContent=item.topic;
    $('sr-body').textContent=item.body||'';
    $('sr-index').textContent=String(active+1).padStart(2,'0')+' / '+String(results.length).padStart(2,'0');
    $('sr-prev').hidden=$('sr-next').hidden=results.length===1;
    const link=$('sr-detail');
    const canLink=/^[a-z]+(?:-[a-z]+)*$/.test(item.slug||'');
    link.hidden=!canLink;
    if(canLink){
      const url=new URL(item.slug+'.html',location.href);
      if(isAdmin)url.searchParams.set('lang',lang);
      link.href=url.href;
    }else link.removeAttribute('href');
    photo.alt=item.alt;
    photo.parentElement.style.setProperty('--sr-ratio',String((item.width||720)/(item.height||900)));
    photo.src=item.thumb||item.src;
    const full=new Image();
    full.onload=()=>{if(results[active]===item&&modal.open)photo.src=full.src};
    full.src=item.src;
    modal.scrollTop=0;
    modal.querySelector('.sr-info').scrollTop=0;
  }
  function open(n,restore=false){
    if(!results[n])return;
    if(n>=count){count=Math.ceil((n+1)/batch)*batch;render()}
    active=n;
    if(!restore)updateURL(results[active].id,true);
    returnTo=gallery.children[n];
    ui.show(modal);draw();
  }
  function step(amount){
    const n=(active+amount+results.length)%results.length;
    if(n>=count){count=Math.ceil((n+1)/batch)*batch;render()}
    active=n;returnTo=gallery.children[n];draw();updateURL(results[n].id);
  }
  function dismiss(){
    if(history.state?.selfieViewer)history.back();
    else ui.close(modal);
  }
  $('sr-close').onclick=$('sr-back').onclick=dismiss;
  $('sr-prev').onclick=()=>step(-1);
  $('sr-next').onclick=()=>step(1);
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  });
  let start;
  photo.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  photo.addEventListener('touchend',e=>{
    const p=e.changedTouches[0];if(!start||!p)return;
    const dx=p.clientX-start.clientX;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(p.clientY-start.clientY)*1.5)step(dx>0?-1:1);
    start=null;
  },{passive:true});
  modal.addEventListener('close',()=>{
    if(new URL(location.href).searchParams.has('review'))updateURL();
    if(!returnTo?.isConnected)return;
    returnTo.focus({preventScroll:true});
    const box=returnTo.getBoundingClientRect();
    if(box.bottom<90||box.top>innerHeight-50)returnTo.scrollIntoView({block:'center'});
  });
  modal.addEventListener('click',e=>{if(e.target===modal&&modal.open)dismiss()});
  addEventListener('popstate',()=>{
    const id=new URL(location.href).searchParams.get('review');
    const n=results.findIndex(r=>r.id===id);
    if(n>=0)open(n,true);else if(modal.open)ui.close(modal);
  });
  filterBar();render();
  const first=params.get('review');
  if(first){
    const n=results.findIndex(r=>r.id===first);
    if(!history.state?.selfieViewer)updateURL();
    if(n>=0)open(n,!!history.state?.selfieViewer);
    else updateURL();
  }
})();
