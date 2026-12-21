(()=>{
  'use strict';
  const $=id=>document.getElementById('rm-'+id);
  const form=$('form'),main=document.querySelector('.rm-form'),store=window.SYModelStore;
  const make=(tag,label)=>{const el=document.createElement(tag);if(label)el.textContent=label;return el};
  const steps=[...form.querySelectorAll('[data-step]')],progress=[...main.querySelectorAll('.rm-steps li')];
  let step=0,busy=false,images=[],generation=0,alias='',last='';
  function options(id,values,multi=false){
    for(const value of values){
      const label=make('label'),input=make('input');
      input.type=multi?'checkbox':'radio';input.name=id;input.value=value;
      label.append(input,make('span',value));$(id).append(label);
    }
  }
  options('areas',['얼굴','팔','복부','허벅지','종아리','등','가슴','힙','기타'],true);
  options('contacts',['홈페이지 채팅','카카오톡','전화']);
  options('exposure',['상담 후 결정','시술 부위만','얼굴 포함']);
  const choose=name=>[...$(name).querySelectorAll('input:checked')].map(i=>i.value);
  const intro=main.querySelector('.rm-intro'),track=main.querySelector('.rm-steps');
  const summary=() => ({
    alias,areas:choose('areas'),exposure:choose('exposure')[0],contact:choose('contacts')[0],
    message:$('message').value.trim(),photos:images.length,agreed:$('agree').checked
  });
  function review(){
    const s=summary();
    $('review').replaceChildren();
    for(const [k,v] of [['지원자',alias],['관심 부위',s.areas.join(' · ')],['연락 방법',s.contact],['공개 범위',s.exposure],['사진 미리보기',s.photos+'장'],['지원 동기',s.message||'미작성']]){
      $('review').append(make('dt',k),make('dd',v));
    }
  }
  function move(n,focus=true){
    step=n;const complete=n===3;
    form.hidden=track.hidden=intro.hidden=complete;
    $('result').hidden=!complete;
    $('error').textContent='';
    $('back').hidden=!n;
    $('next').textContent=n===2?'체험 신청서 저장':'다음　→';
    steps.forEach((panel,i)=>{
      panel.hidden=n!==i;
      if(n===i)progress[i].setAttribute('aria-current','step');else progress[i].removeAttribute('aria-current');
      progress[i].classList.toggle('done',i<n);
    });
    if(n===2)review();
    if(focus){
      const el=complete?$('result'):steps[n];
      el.tabIndex=-1;el.focus({preventScroll:true});
      if(main.getBoundingClientRect().top<0||innerWidth<880)main.scrollIntoView({block:'start'});
    }
  }
  function count(){$('counter').textContent=$('message').value.length+' / 300'}
  function reset(){
    generation++;form.reset();images=[];renderPhotos();count();
    alias='체험 지원자 '+String.fromCharCode(65+crypto.getRandomValues(new Uint8Array(1))[0]%26);
    $('history').open=false;
  }
  const sample=n=>'/slimyoung-main-preview/assets/images/daylight/0'+n+'.webp';
  function renderPhotos(){
    $('previews').replaceChildren();
    images.forEach((src,i)=>{
      const item=make('div'),image=make('img'),del=make('button','×');
      image.alt='선택한 사진 '+(i+1);image.src=src;
      del.type='button';del.setAttribute('aria-label',image.alt+' 빼기');
      del.onclick=()=>{images.splice(i,1);renderPhotos();$('error').textContent=''};
      item.append(image,del);$('previews').append(item);
    });
    $('browse').disabled=images.length>=3;
    $('sample').disabled=images.length>=3;
  }
  function error(msg,target){
    $('error').textContent=msg;
    target?.focus();
  }
  $('browse').onclick=()=>$('file').click();
  $('sample').onclick=()=>{
    if(images.length<3){
      images.push([1,2,4].map(sample).find(u=>!images.includes(u)));
      $('error').textContent='';renderPhotos();
    }
  };
  function preview(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader(),img=new Image();
      reader.onerror=reject;
      reader.onload=()=>{img.onload=()=>resolve(img.src);img.onerror=reject;img.src=reader.result};
      reader.readAsDataURL(file);
    });
  }
  $('file').onchange=async function(){
    const files=[...this.files];this.value='';
    if(!files.length||busy)return;
    if(files.length+images.length>3)return error('사진은 최대 3장까지 선택할 수 있어요.');
    if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024))
      return error('5MB 이하의 JPG, PNG, WebP 파일을 선택해 주세요.');
    const token=generation;
    busy=true;$('next').disabled=$('browse').disabled=$('sample').disabled=$('back').disabled=true;
    try{
      const loaded=await Promise.all(files.map(preview));
      if(token===generation){images.push(...loaded);$('error').textContent=''}
    }catch{error('사진을 열 수 없어요. 다른 파일을 선택해 주세요.')}
    finally{busy=false;$('next').disabled=$('back').disabled=false;renderPhotos()}
  };
  $('message').oninput=count;
  $('fill').onclick=()=>{
    if(!choose('areas').length)$('areas').querySelector('input').checked=true;
    if(!choose('contacts').length)$('contacts').querySelector('input').checked=true;
    $('message').value='리얼모델 촬영 일정과 진행 과정이 궁금해요.';
    $('error').textContent='';count();
  };
  $('back').onclick=()=>{if(!busy&&step){$('agree').checked=false;move(step-1)}};
  $('again').onclick=()=>{reset();move(0)};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||step>=3)return;
    const s=summary();
    if(!step){
      if(!s.areas.length)return error('관심 부위를 한 곳 이상 선택해 주세요.',$('areas').querySelector('input'));
      if(!s.contact)return error('연락 방법을 선택해 주세요.',$('contacts').querySelector('input'));
      if(/@|(?:\d[\s.-]*){7,}/.test(s.message))return error('체험용 신청서에는 연락처를 적지 마세요.',$('message'));
      move(1);return;
    }
    if(step===1){
      if(!s.exposure)return error('희망 공개 범위를 선택해 주세요.',$('exposure').querySelector('input'));
      move(2);return;
    }
    if(!s.agreed)return error('체험 신청서 저장 안내를 확인하고 동의해 주세요.',$('agree'));
    busy=true;$('next').disabled=$('back').disabled=true;
    try{
      const record=await store.add(s);
      last=record.id;$('code').textContent='신청번호　'+record.id;
      reset();$('review').replaceChildren();move(3);await historyList();
    }catch{error('저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.')}
    finally{busy=false;$('next').disabled=$('back').disabled=false}
  };
  async function historyList(){
    try{
      const rows=await store.list();
      $('history').hidden=!rows.length;
      $('list').replaceChildren(...rows.map(row=>{
        const wrap=make('div'),details=make('details'),cancel=make('button','신청 내역 삭제');
        details.append(make('summary',row.alias+' · '+(row.checked?'확인함':'미확인')+' · '+new Date(row.created).toLocaleDateString('ko-KR')),
          make('p',row.id+' · '+row.areas.join(', ')+' · '+row.contact+' · '+row.exposure+' · 사진 '+row.photos+'장'),make('p',row.message));
        cancel.type='button';
        cancel.onclick=async()=>{
          if(!confirm('이 브라우저의 회원과 관리자 화면에서 해당 체험 신청서를 삭제할까요?'))return;
          try{await store.cancel(row.id);await historyList()}catch{alert('신청 내역을 삭제할 수 없어요.')}
        };
        details.append(cancel);wrap.append(details);return wrap;
      }));
      if(step===3&&!rows.some(row=>row.id===last))move(0);
    }catch{$('history').hidden=true}
  }
  addEventListener('pagehide',()=>{if(images.length){images=[];renderPhotos();$('agree').checked=false;if(step===2)move(1,false)}});
  store?.listen(historyList);reset();move(0,false);historyList();
})();
