(() => {
 'use strict';
 const $=s=>document.querySelector(s), grid=$('#grid'),dialog=$('dialog'),hint=$('#hint');
 const tabs=[...document.querySelectorAll('nav a')];
 const labels={beforeafter:'Before & After',youtube:'Slimyoung TV',notice:'Notice',event:'Event'};
 const node=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
 const when=e=>e.start&&e.end?e.start+' ~ '+e.end:e.start?e.start+'부터':e.end?e.end+'까지':e.updatedAt.slice(0,10);
 function media(item){
   const pair=item.kind==='beforeafter';
   const box=node('div',pair?'pair visual':item.kind+' visual');
   for(const [i,source] of item.images.entries()){
     if(!/^\/media\/[a-f\d-]+$/i.test(source))continue;
     const part=node('figure'),pic=node('img');
     pic.alt=pair?(i?'시술 후':'시술 전'):item.title;
     pic.loading='lazy';pic.src=window.demoSrc(source);part.append(pic);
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
     const a=node('a','cta','유튜브에서 재생 ↗');a.target='_blank';a.rel='noopener noreferrer';a.href=item.youtube;detail.append(a);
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
   b.onclick=()=>show(item);return b;
 }
 let sequence=0,rollover;
 async function refresh(){
   const n=++sequence;
   const current=tabs.find(t=>t.hash===location.hash)||tabs[0];
   const kind=current.hash.slice(1);
   for(const t of tabs)if(t===current)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
   $('#manage').href='./#'+kind;
   $('#tagline').textContent=labels[kind];
   $('#title').textContent=current.textContent;
   grid.className=kind==='notice'?'notices':'cards';
   try{
     const res=await window.demoFetch('/api/showcase',{cache:'no-store'});
     if(!res.ok)throw Error();
     const {today,items}=await res.json();
     if(n!==sequence)return;
     const list=items.filter(e=>e.kind===kind);
     if(dialog.open)dialog.close();
     grid.replaceChildren(...list.map(card));
     if(!list.length){
       const empty=node('div','empty'),a=node('a','cta','관리자에서 '+current.textContent+' 등록하기 ↗');
       a.href='./#'+kind;
       empty.append(node('strong','','현재 게시 중인 콘텐츠가 없습니다.'),a);grid.append(empty);
     }
     hint.textContent=today.replaceAll('-','.')+' 한국 시간 기준 · 공개로 설정하고 게시 기간에 해당하는 콘텐츠만 표시됩니다. 이 화면은 이 탭에서만 보입니다.';
     clearTimeout(rollover);
     const next=Date.parse(today+'T00:00:00+09:00')+86400000-Date.now();
     rollover=setTimeout(refresh,Math.min(86400000,Math.max(60000,next+500)));
   }catch{
     if(n!==sequence)return;
     grid.replaceChildren();hint.textContent='목록을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.';
     const b=node('button','cta','다시 불러오기');b.onclick=refresh;grid.append(b);
   }
 }
 window.addEventListener('hashchange',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh();
})();
