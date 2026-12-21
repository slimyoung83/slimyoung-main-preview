(() => {
 'use strict';
 const $=s=>document.querySelector(s), grid=$('#grid'),dialog=$('dialog'),hint=$('#hint');
 const tabs=[...document.querySelectorAll('nav a')];
 const labels={beforeafter:'Before & After',selfie:'Real Selfie Review',youtube:'Slimyoung TV',notice:'Notice',event:'Event'};
 const strings={
   ko:['전후사진','셀피 후기','유튜브','공지사항','이벤트','홈페이지','현재 게시 중인 콘텐츠가 없습니다.','자세히 보기','닫기'],
   en:['Before & after','Selfies','YouTube','Notice','Events','Home','No posts yet.','View details','Close'],
   ja:['症例写真','レビュー','YouTube','お知らせ','イベント','ホーム','公開中の投稿はありません。','詳細を見る','閉じる'],
   zh:['前后对比','自拍评价','YouTube','公告','活动','首页','暂无内容。','查看详情','关闭']
 };
 const selector=$('#lang');
 let code=window.SYMarket.current;
 if(!Object.hasOwn(strings,code))code='ko';
 selector.value=code;
 selector.onchange=()=>{
   const url=new URL(location.href);
   url.searchParams.set('lang',selector.value); location.assign(url);
 };
 try{sessionStorage.setItem('sy.site.lang',code)}catch{}
 const words=strings[code];
 document.documentElement.lang=code;
 tabs.forEach((tab,i)=>tab.textContent=words[i]);
 const cases=window.SYMarket.url('/slimyoung-main-preview/admin/before-after.html',code);
 const notice=window.SYMarket.url('/slimyoung-main-preview/admin/notice.html',code);
 const newsTab=tabs.find(t=>t.hash==='#notice');
 newsTab.href=notice;
 tabs[0].href=cases;
 tabs[1].href=window.demoSelfieSpec.url(code);
 $('.head button').setAttribute('aria-label',words[8]);
 $('#manage').textContent=words[5]+' ↗';$('#manage').href='/slimyoung-main-preview/admin/home.html?lang='+code;
 const node=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
 const when=e=>e.start||e.end?e.start+' ~ '+e.end:e.updatedAt.slice(0,10);
 function media(item){
   const pair=item.kind==='beforeafter';
   const box=node('div',pair?'pair visual':item.kind+' visual');
   for(const [i,source] of item.images.entries()){
     if(!/^\/media\/[a-f\d-]+$/i.test(source))continue;
     const part=node('figure'),pic=node('img');
     pic.alt=pair?(i?'After':'Before'):item.title;
     pic.loading='lazy';pic.src=window.SYMarket.image(source);part.append(pic);
     if(pair)part.append(node('figcaption','',i?'AFTER':'BEFORE'));
     box.append(part);
   }
   if(!box.childElementCount)box.append(node('div','fallback',labels[item.kind]));
   if(item.kind==='youtube')box.append(node('span','play','▶'));
   return box;
 }
 function show(item){
   $('#detailTitle').textContent=item.title;
   const detail=$('#detail');detail.replaceChildren(node('p','meta',[item.category,when(item)].filter(Boolean).join('   ·   ')));
   if(item.images.length)detail.append(media(item));
   if(item.body)detail.append(node('p','body',item.body));
   if(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(item.youtube)){
     const a=node('a','cta','YouTube ↗');a.target='_blank';a.rel='noopener noreferrer';a.href=item.youtube;detail.append(a);
   }else if(/^(https:\/\/|\/(?![\/\\]))/.test(item.link)){
     const a=node('a','cta',words[7]+' ↗');a.href=window.demoPath(item.link);detail.append(a);
   }
   dialog.showModal();dialog.scrollTop=0;
 }
 $('.head button').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   const r=dialog.getBoundingClientRect();
   if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
 });
 function card(item){
   const b=node('button','entry '+item.kind);
   if(item.kind!=='notice')b.append(media(item));
   const t=node('div','copy');
   t.append(node('small','',item.category||labels[item.kind]),node('strong','',item.title),node('time','',when(item)));
   b.append(t);
   if(item.kind==='notice')b.append(node('span','arrow','↗'));
   b.onclick=()=>{
     if(item.kind!=='notice')return show(item);
     const url=new URL(notice);
     url.searchParams.set('id',item.id);
     location.assign(url);
   };
   return b;
 }
 let sequence=0,rollover;
 async function refresh(){
   const n=++sequence;
   if(location.hash==='#beforeafter'){location.replace(cases);return}
   if(location.hash==='#selfie'){location.replace(tabs[1].href);return}
   if(!location.hash||location.hash==='#notice'){location.replace(notice);return}
   const current=tabs.slice(2).find(t=>t.hash===location.hash)||newsTab;
   const kind=current===newsTab?'notice':current.hash.slice(1);
   for(const t of tabs)if(t===current)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
   document.title=current.textContent+' · Slimyoung';
   $('#tagline').textContent=labels[kind];
   $('#title').textContent=current.textContent;
   grid.className=kind==='notice'?'notices':'cards';
   try{
     const res=await window.demoFetch('/api/showcase?lang='+code,{cache:'no-store'});
     if(!res.ok)throw Error();
     const {today,items}=await res.json();
     if(n!==sequence)return;
     const list=items.filter(e=>e.kind===kind);
     if(dialog.open)dialog.close();
     grid.replaceChildren(...list.map(card));
     if(!list.length){
       const empty=node('div','empty');
       empty.append(node('strong','',words[6]));grid.append(empty);
     }
     hint.textContent=today.replaceAll('-','.')+' KST · DEMO';
     clearTimeout(rollover);
     const next=Date.parse(today+'T00:00:00+09:00')+86400000-Date.now();
     rollover=setTimeout(refresh,Math.min(86400000,Math.max(60000,next+500)));
   }catch{
     if(n!==sequence)return;
     grid.replaceChildren();hint.textContent='목록을 불러오지 못했습니다. 체험 페이지를 다시 열어 주세요.';
     const b=node('button','cta','다시 불러오기');b.onclick=refresh;grid.append(b);
   }
 }
 window.addEventListener('hashchange',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh();
})();
