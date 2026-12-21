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
const api=window.SYBoard,lang=api.language(),ui=window.SLIMYOUNG_UI;
const $=id=>document.getElementById(id);
const text={
  title:['전후사진','症例写真','术前术后','Before & After'], all:['전체','すべて','全部','All'],
  liposuction:['지방흡입','脂肪吸引','吸脂','Liposuction'],graft:['지방이식','脂肪注入','脂肪移植','Fat grafting'],oneday:['원데이 지방추출주사','ワンデー脂肪抽出注射','一日抽脂注射','One-day fat extraction'],
  arm:['팔','二の腕','手臂','Arms'],abdomen:['복부','お腹','腹部','Abdomen'],thigh:['허벅지','太もも','大腿','Thighs'],calf:['종아리','ふくらはぎ','小腿','Calves'],face:['얼굴','顔','面部','Face'],breast:['가슴','バスト','胸部','Breasts'],hip:['힙업','ヒップ','臀部','Hips'],
  search:['시술명 검색','施術名で検索','搜索项目','Search treatments'],new:['최신순','新着順','最新','Latest'],rank:['추천순','おすすめ順','推荐','Featured'],period:['경과 기간순','経過期間順','间隔时间','Time since treatment'],
  notice:['화면 예시 · 실제 환자 사진이 아닙니다','画面例 · 実際の患者さんの写真ではありません','示例图 · 非真实患者照片','Layout preview · Mannequins only'],
  guest:['비회원 화면','ゲスト表示','游客预览','Guest view'],gate:['로그인 후 전후사진을 볼 수 있습니다.','ログイン後に症例写真を表示します。','请登录后查看照片。','Sign in to view photos.'],
  login:['체험 로그인','デモログイン','模拟登录','Demo sign-in'],empty:['조건에 맞는 사례가 없습니다.','該当する症例はありません。','暂无相关案例。','No matching cases.'],
  reset:['전체 보기','すべて表示','查看全部','View all'],more:['더 보기','もっと見る','查看更多','Show more'],consult:['상담 예약','相談予約','预约咨询','Consultation'],
  list:['목록으로','一覧に戻る','返回列表','Back to list'],side:['측면','側面','侧面','Side'],front:['정면','正面','正面','Front'],back:['후면','背面','背面','Back'],'45':['45°'],
  before:['수술 전','術前','术前','Before'],injection:['시술 전','施術前','治疗前','Before'],
  next:['다음 사례','次の症例','下一案例','Next case'],prev:['이전 사례','前の症例','上一案例','Previous case'],close:['닫기','閉じる','关闭','Close'],
  sort:['정렬 기준','並び替え','排序','Sort'],angle:['촬영 각도','撮影方向','拍摄角度','Camera angle'],areas:['시술 부위','部位','部位','Area'],types:['시술 분류','施術','项目','Treatment'],
  guide:['상담 희망 시술','ご希望の施術','咨询项目','Selected treatment']
};
const i=['ko','ja','zh','en'].indexOf(lang),tr=k=>text[k]?.[i]??text[k]?.[0]??k;
const iconSet={"Search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"ArrowUpRight":[["path",{"d":"M7 7h10v10"}],["path",{"d":"M7 17 17 7"}]],"Grid2X2":[["path",{"d":"M12 3v18"}],["path",{"d":"M3 12h18"}],["rect",{"x":"3","y":"3","width":"18","height":"18","rx":"2"}]],"ChevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"ChevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"Plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"LockKeyhole":[["circle",{"cx":"12","cy":"16","r":"1"}],["rect",{"x":"3","y":"10","width":"18","height":"12","rx":"2"}],["path",{"d":"M7 10V7a5 5 0 0 1 10 0v3"}]]};
function icon(name) {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
  for(const [tag,attrs] of iconSet[name]){
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    svg.append(node);
  }
  return svg;
}
function el(tag,cls,value){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(value!=null)n.textContent=value;
  return n;
}
function button(label,callback,cls){
  const b=el('button',cls,label);b.type='button';b.addEventListener('click',callback);return b;
}
const params=new URL(location.href).searchParams;
const dialog=$('case-viewer'),query=$('case-query'),sort=$('case-sort'),list=$('case-list');
document.querySelectorAll('.ba [data-t]').forEach(e=>e.textContent=tr(e.dataset.t));
document.querySelectorAll('.ba [data-icon]').forEach(e=>e.append(icon(e.dataset.icon)));
for(const [id,l] of Object.entries({'case-types':'types','case-areas':'areas','search-button':'search','case-query':'search','case-sort':'sort','case-angles':'angle','viewer-next':'next','viewer-prev':'prev','viewer-close':'close','viewer-strip':'list'}))$(id).setAttribute('aria-label',tr(l));
query.placeholder=tr('search');
document.title=tr('title')+' | Slimyoung Clinic';
const all=api.getCases().filter(r=>r.board);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replaceAll('팔뚝','팔').replaceAll('뱃살','복부').replaceAll('허벅지살','허벅지').replaceAll('엉덩이','힙업').replaceAll('지흡','지방흡입');
const types=Object.keys(api.parts);
let type=types.includes(params.get('type'))?params.get('type'):'all';
const areas=()=>api.parts[type]||[...new Set(Object.values(api.parts).flat())];
let area=areas().includes(params.get('area'))?params.get('area'):'all';
let count=6,results=[],active=0,angle='',guest=params.get('mode')==='guest'&&!window.SYMember?.current(),pending='',focusReturn=null;
if(['rank','period'].includes(params.get('sort')))sort.value=params.get('sort');
function writeURL(id='',push=false){
  const url=new URL(location.href);
  for(const [key,val] of Object.entries({type:type==='all'?'':type,area:area==='all'?'':area,sort:sort.value==='new'?'':sort.value,case:id,mode:guest?'guest':''})){
    if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
  }
  const state=id?{...history.state,caseViewer:true}:{...history.state,caseViewer:false};
  history[push?'pushState':'replaceState'](state,'',url);
}
function filters(name,values,current,choose) {
  const row=$(name),hadFocus=row.contains(document.activeElement);
  row.replaceChildren(...['all',...values].map(key=>{
    const b=button(tr(key),()=>choose(key));
    b.dataset.value=key;b.setAttribute('aria-pressed',String(current===key));
    return b;
  }));
  const selected=row.querySelector('[aria-pressed=true]');
  if(hadFocus)selected.focus({preventScroll:true});
  if(selected.offsetLeft<row.scrollLeft||selected.offsetLeft+selected.offsetWidth>row.scrollLeft+row.clientWidth)row.scrollLeft=selected.offsetLeft-12;
}
function controls(){
  filters('case-types',types,type,k=>{type=k;area='all';change()});
  filters('case-areas',areas(),area,k=>{area=k;change()});
}
function pair(row,a,big=false,thumb=false) {
  const box=el('span','ba-pair');
  const before=tr(row.type==='oneday'?'injection':'before');
  for(const label of [before,row.period]){
    const cell=el('span','ba-cell'),img=el('img');
    img.alt=thumb?'':row.title+' · '+tr(a)+' · '+label;
    img.width=414;img.height=414;img.loading=big?'eager':'lazy';
    img.src=api.pic(row.area,a);
    cell.append(img);
    if(!thumb)cell.append(el('span','ba-tag',label));
    box.append(cell);
  }
  return box;
}
function card(r,n){
  const b=button('',()=>open(n),'ba-card');
  b.dataset.id=r.id;b.setAttribute('aria-label',[r.title,r.period,tr(r.angles[0])].join(' · '));
  const caption=el('span','ba-caption');
  caption.append(el('strong','',r.title),el('span','',tr(r.angles[0])),icon('ArrowUpRight'));
  if(guest){
    const mask=el('span','ba-cover');mask.append(icon('LockKeyhole'),el('span','',r.period));b.append(mask);
  }else b.append(pair(r,r.angles[0]));
  b.append(caption);return b;
}
function draw(){
  const q=normalize(query.value);
  results=all.filter(r=>(type==='all'||type===r.type)&&(area==='all'||area===r.area)&&
    normalize([r.title,tr(r.area)+tr(r.type),tr(r.type)+tr(r.area),api.regions[r.area]+api.types[r.type]].join('|')).includes(q));
  if(sort.value==='period')results.sort((a,b)=>a.months-b.months);
  else if(sort.value==='rank')results.sort((a,b)=>a.order-b.order);
  else results.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
  $('case-count').textContent=['총 '+results.length+'건',results.length+'件','共 '+results.length+' 例',results.length+' cases'][i];
  $('case-more').hidden=count>=results.length;
  $('case-empty').hidden=results.length>0;
  $('case-login').hidden=!guest;$('guest-mode').hidden=guest;
  list.replaceChildren(...results.slice(0,count).map(card));
}
function change(){
  pending='';count=6;controls();draw();writeURL();
}
sort.onchange=query.oninput=change;
$('search-button').onclick=()=>{query.parentElement.classList.toggle('is-searching');if(!query.value&&query.parentElement.classList.contains('is-searching'))query.focus();else if(query.value)query.focus()};
$('case-empty').querySelector('button').onclick=()=>{type=area='all';query.value='';change();$('board-title').focus()};
$('case-more').onclick=()=>{
  const n=count;count+=6;
  list.append(...results.slice(n,count).map((r,i)=>card(r,n+i)));
  $('case-more').hidden=count>=results.length;
  list.children[n]?.focus({preventScroll:true});
};
$('guest-mode').onclick=()=>{guest=true;change();$('case-login').querySelector('button').focus()};
$('case-login').querySelector('button').onclick=()=>{
  if(!window.SYMember.current()){
    const dest=new URL(location.href);dest.searchParams.delete('mode');if(pending)dest.searchParams.set('case',pending);
    location.href=window.SYMember.url('login.html?next='+encodeURIComponent('before-after.html'+dest.search));
    return;
  }
  guest=false;draw();writeURL();const n=results.findIndex(r=>r.id===pending);
  if(n!==-1)open(n);else list.firstChild?.focus({preventScroll:true});
  pending='';
};
function display(){
  const r=results[active];
  $('viewer-title').textContent=r.title;
  $('viewer-when').textContent=(lang==='ko'?(r.type==='oneday'?'시술 ':'수술 '):'')+r.period;
  const angles=$('case-angles');
  function shot(a){
    angle=a;
    for(const b of angles.children)b.setAttribute('aria-pressed',String(b.dataset.angle===a));
    $('viewer-images').replaceChildren(pair(r,a,true));
  }
  angles.replaceChildren(...['front','45','side','back'].filter(a=>r.angles.includes(a)).map(a=>{
    const b=button(tr(a),()=>shot(a));b.dataset.angle=a;return b;
  }));
  shot(r.angles.includes(angle)?angle:r.angles[0]);
  $('viewer-prev').hidden=$('viewer-next').hidden=results.length<2;
  const strip=$('viewer-strip');
  strip.replaceChildren(...results.map((s,j)=>{
    const b=button('',()=>move(j));
    b.setAttribute('aria-label',s.title+' '+s.period);b.setAttribute('aria-current',String(j===active));
    b.append(pair(s,s.angles[0],false,true));return b;
  }));
  strip.hidden=results.length<2;
  const current=strip.children[active];
  strip.scrollLeft=current.offsetLeft-(strip.clientWidth-current.clientWidth)/2;
}
function open(n,fromHistory=false){
  if(!results[n])return;
  if(guest){pending=results[n].id;$('case-login').querySelector('button').focus();return}
  active=n;angle='';focusReturn=list.children[n]||$('board-title');
  if(!fromHistory)writeURL(results[n].id,true);
  ui.show(dialog);dialog.scrollTop=0;display();
}
function move(n){
  active=(n+results.length)%results.length;angle='';
  if(active>=count){count=Math.ceil((active+1)/6)*6;draw()}
  focusReturn=list.children[active];
  const hadFocus=$('viewer-strip').contains(document.activeElement);
  display();writeURL(results[active].id);
  if(hadFocus)$('viewer-strip').children[active].focus({preventScroll:true});
}
let consultCase=null;
function dismiss(){
  if(!dialog.open)return;
  if(history.state?.caseViewer)history.back();
  else ui.close(dialog);
}
function restore(){
  const id=new URL(location.href).searchParams.get('case');
  const n=results.findIndex(r=>r.id===id);
  if(n<0){if(dialog.open)ui.close(dialog);return}
  if(n>=count){count=Math.ceil((n+1)/6)*6;draw()}
  open(n,true);
}
window.addEventListener('popstate',restore);
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
dialog.addEventListener('close',()=>{
  if(consultCase){consult(consultCase);consultCase=null;return}
  if(focusReturn?.isConnected){
    focusReturn.focus({preventScroll:true});
    const box=focusReturn.getBoundingClientRect();
    if(box.bottom<40||box.top>innerHeight-40)focusReturn.scrollIntoView({block:'center'});
  }
});
$('viewer-close').onclick=$('viewer-list').onclick=dismiss;
$('viewer-prev').onclick=()=>move(active-1);
$('viewer-next').onclick=()=>move(active+1);
dialog.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(active+(e.key==='ArrowRight'?1:-1))}
};
let start;
$('viewer-images').addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
$('viewer-images').addEventListener('touchend',e=>{
  const end=e.changedTouches[0];
  if(!start||!end)return;
  const dx=end.clientX-start.clientX;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.4)move(active+(dx>0?-1:1));
  start=null;
},{passive:true});
const modal=$('consult-dialog');
const choice=el('label','ba-choice',tr('guide'));
const selector=el('select');choice.append(selector);
modal.querySelector('.dialog-head').after(choice);
selector.append(new Option(tr('all'),''));
for(const row of all)selector.append(new Option(row.title,row.id));
function consult(row){
  selector.value=row?.id||'';
  ui.show(modal);
}
$('board-consult').onclick=()=>consult(results.length===1?results[0]:null);
$('viewer-consult').onclick=()=>{consultCase=results[active];dismiss()};
controls();draw();
if(params.has('case')){
  const id=params.get('case'),n=results.findIndex(r=>r.id===id);
  writeURL();
  if(n>=0){if(n>=count){count=Math.ceil((n+1)/6)*6;draw()}open(n)}
}
})();
