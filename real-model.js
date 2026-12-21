(()=>{
  'use strict';
  const $=id=>document.getElementById('rm-'+id);
  const form=$('form'),main=document.querySelector('.rm-form'),store=window.SYModelStore;
  const gate=window.SYGate,owner=window.SYMember?.current()?.id;
  if(!gate||!owner)return;
  document.getElementById('model-main').hidden=false;
  const make=(tag,label)=>{const el=document.createElement(tag);if(label)el.textContent=label;return el};
  const steps=[...form.querySelectorAll('[data-step]')],progress=[...main.querySelectorAll('.rm-steps li')];
  let step=0,busy=false,images=[],generation=0,last='';
  function options(id,values,multi=false){
    for(const value of values){
      const label=make('label'),input=make('input');
      input.type=multi?'checkbox':'radio';input.name=id;input.value=value;
      label.append(input,make('span',value));$(id).append(label);
    }
  }
  options('areas',store.areas,true);
  for(const [key,label,,hint] of store.channels){
    const row=make('label'),input=make('input'),icon=make('span'),caption=make('span',label);
    row.className='rm-'+key;
    icon.setAttribute('aria-hidden','true');
    icon.className='rm-network';
    icon.textContent=({blog:'b',x:'𝕏',tiktok:'♪',other:'•••'})[key]||'';
    input.type='url';input.id='rm-'+key;input.placeholder=hint;
    input.setAttribute('aria-label',label+' 주소');input.spellcheck=false;
    input.maxLength=500;input.autocapitalize='off';
    row.append(icon,caption,input);$('socials').append(row);
  }
  $('phone').addEventListener('blur',()=>{
    $('phone').value=store.number($('phone').value).replace(/^(010)(\d{4})(\d{4})$/,'$1-$2-$3');
  });
  options('exposure',['상담 후 결정','시술 부위만','얼굴 포함']);
  const choose=name=>[...$(name).querySelectorAll('input:checked')].map(i=>i.value);
  const intro=main.querySelector('.rm-intro'),track=main.querySelector('.rm-steps');
  const summary=() => ({
    name:$('name').value.trim(),phone:$('phone').value.trim(),areas:choose('areas'),exposure:choose('exposure')[0],
    sns:Object.fromEntries(store.channels.map(([key])=>[key,$(key).value.trim()])),
    message:$('message').value.trim(),photos:images.length,agreed:$('agree').checked
  });
  function review(){
    const s=summary();
    $('review').replaceChildren();
    const links=store.channels.filter(([key])=>s.sns[key]).map(([key,label])=>[label,s.sns[key]]);
    for(const [k,v] of [['관심 부위',s.areas.join(' · ')],['이름',s.name],['휴대폰 번호',s.phone],...links,['지원 동기',s.message||'미작성'],['공개 범위',s.exposure],['사진 미리보기',s.photos+'장']]){
      $('review').append(make('dt',k),make('dd',v));
    }
  }
  function move(n,focus=true){
    step=n;const complete=n===3;
    form.hidden=track.hidden=intro.hidden=complete;
    $('fill').hidden=n!==0;
    clearError();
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
  function clearError(){
    form.querySelectorAll('[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')});
    $('error').textContent='';
    form.querySelector('.rm-actions').before($('error'));
  }
  form.addEventListener('input',clearError);
  function error(msg,target){
    clearError();
    if(target){
      target.setAttribute('aria-invalid','true');target.setAttribute('aria-describedby','rm-error');
      const group=target.closest('.rm-text,fieldset,.rm-identity label,.rm-socials label');
      if(group)group.append($('error'));
    }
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
    if(!$('name').value)$('name').value='김예시';
    if(!$('phone').value)$('phone').value='010-0000-0000';
    if(!store.channels.some(([key])=>$(key).value)){
      $('instagram').value='https://www.instagram.com/slimyoung_demo';
      $('blog').value='https://blog.naver.com/slimyoung_demo';
    }
    if(!$('message').value)$('message').value='평소에 즐겨 입는 옷과 일상 속 변화를 사진과 글로 기록하고 싶어요.';
    clearError();count();
  };
  $('back').onclick=()=>{if(!busy&&step){$('agree').checked=false;move(step-1)}};
  $('again').onclick=()=>{reset();move(0)};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||step>=3)return;
    const s=summary();
    if(!gate.require(()=>({owner,step,name:s.name,phone:s.phone,areas:s.areas,sns:s.sns,exposure:s.exposure,message:s.message})))return;
    if(owner!==window.SYMember.current()?.id){location.reload();return}
    if(!step){
      const invalid=store.issue(s);
      if(invalid)return error(invalid[1],invalid[0]==='areas'?$('areas').querySelector('input'):$(invalid[0]));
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
      void window.SYDesktop?.notify('model');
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
          make('p',[row.id,row.areas.join(', '),row.phone||row.contact,row.sns?.join(', '),row.exposure,'사진 '+row.photos+'장'].filter(Boolean).join(' · ')),make('p',row.message));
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
  addEventListener('pagehide',()=>{reset();$('review').replaceChildren();move(0,false)});
  store?.listen(historyList);reset();move(0,false);historyList();
  const prior=gate.consume();
  if(prior?.owner===owner&&prior.sns&&Array.isArray(prior.areas)){
    for(const k of ['name','phone','message'])$(k).value=prior[k]||'';
    for(const [key] of store.channels)$(key).value=prior.sns[key]||'';
    for(const box of $('areas').querySelectorAll('input'))box.checked=prior.areas.includes(box.value);
    for(const box of $('exposure').querySelectorAll('input'))box.checked=box.value===prior.exposure;
    count();move(prior.step?1:0);
    if(prior.step)$('error').textContent='작성한 내용을 불러왔어요. 사진은 다시 선택해 주세요.';
  }
})();
