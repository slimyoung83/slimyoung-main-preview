(() => {
 'use strict';
 const filter=document.querySelector('.pi-filter');
 if (!filter) return;
 const input=filter.querySelector('input'),tabs=Array.from(filter.querySelectorAll('button'));
 const result=document.querySelector('.pi-meta strong'),empty=document.querySelector('.pi-empty');
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·/.(),-]/g,'');
 const sections=Array.from(document.querySelectorAll('.pi-group'),g=>({
  el:g, rows:Array.from(g.querySelectorAll('tr'),row=>[row,norm(g.querySelector('.pi-title>div').textContent+' '+row.textContent)])
 }));
 let choice=tabs[0];
 function refresh(){
  for (const b of tabs) b.setAttribute('aria-pressed',String(b===choice));
  const q=norm(input.value);
  let n=0;
  for (const {el,rows} of sections) {
   const skip=choice.dataset.kind && choice.dataset.kind!==el.dataset.kind;
   let shown=0;
   for (const [tr,text] of rows){
    tr.hidden=!!skip || !text.includes(q);
    if(!tr.hidden)shown++;
   }
   n+=shown;
   el.hidden=!shown;
  }
  result.textContent=(choice===tabs[0]&&!q?'전체 ':'검색 결과 ')+n+'개 옵션';
  empty.hidden=n!==0;
 }
 tabs.forEach(b=>b.addEventListener('click',()=>{choice=b;refresh()}));
 for(const action of ['input','search'])input.addEventListener(action,refresh);
 empty.querySelector('button').addEventListener('click',()=>{choice=tabs[0];input.value='';refresh();input.focus()});
 filter.hidden=false;refresh();
})();
