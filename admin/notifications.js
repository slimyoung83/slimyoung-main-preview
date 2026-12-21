(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const desk=window.SYDesktop,room=window.SYRoomDemo;
  const topics=Object.keys(room.topics);
  const channel={chrome:desk.enabled,room:room.active};
  const rows={
    procedure:['index.html#inquiries','M5 6h14l2 15H3L5 6Zm4 2V5a3 3 0 1 1 6 0v3m-3 4v5m-2.5-2.5h5'],
    visit:['index.html#inquiries','M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4'],
    online:['index.html#inquiries','M4 5h16v14H4zM4 6l8 7 8-7'],
    chat:['chat.html','M3 4h18v13H11l-5 4v-4H3zM7 9h10m-10 4h6'],
    model:['model-applications.html','M12 2l3 6.4 7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.2 1.3-7L2 9.3l7-.9Z'],
    signup:['index.html#members','M3 20v-2c0-6 12-6 12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm6 2v6m-3-3h6']
  };
  const texts={procedure:'새 시술예약 신청이 도착했어요.',visit:'새 내원상담 예약 신청이 도착했어요.',online:'새 온라인 상담이 도착했어요.',signup:'새 회원이 가입했어요.',chat:'새 채팅상담 메시지가 도착했어요.',model:'새 리얼모델 신청서가 도착했어요.'};
  const label=k=>k==='online'?'온라인·비용상담':room.topics[k];
  let busy=false,timer;
  const say=s=>{clearTimeout(timer);$('message').textContent=s;timer=setTimeout(()=>$('message').textContent='',4400)};
  for(const k of topics){
    const [href,path]=rows[k],div=document.createElement('div');
    div.className='entry';
    div.innerHTML='<a href="'+href+'"><span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg></span>'+label(k)+'</a>';
    for(const c of Object.keys(channel)){
      const button=document.createElement('button');
      button.type='button';button.className='switch';button.id=c+'-'+k;
      button.setAttribute('role','switch');
      button.setAttribute('aria-label',label(k)+(c==='chrome'?' 크롬 알림':' 네이트온 팀룸 미리보기'));
      button.onclick=()=>change(c,k);
      div.append(button);
    }
    $('rows').append(div);
    $('topic').add(new Option(label(k),k));
  }
  $('topic').value='model';
  const stamp=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const initial=$('sample-body').textContent;
  function draw(){
    const state=desk.supported()?Notification.permission:'missing';
    const blocked=state==='denied'||state==='missing';
    $('permission').textContent=({granted:'권한 허용됨',default:'권한 필요',denied:'알림 차단됨',missing:'지원 안 됨'})[state];
    $('chrome-help').textContent=state==='denied'?'크롬 주소창 왼쪽의 사이트 설정에서 알림을 허용해 주세요.':
      state==='missing'?'이 환경에서는 크롬 알림을 지원하지 않아요. 크롬에서 설정 페이지를 직접 열어 주세요.':
      '관리자 탭을 닫아도 같은 브라우저에서 신청하면 크롬 알림을 받을 수 있어요.';
    for(const c of Object.keys(channel)){
      const disabled=busy||(c==='chrome'&&blocked);
      for(const k of topics){
        const button=$(c+'-'+k);
        button.disabled=disabled;
        button.setAttribute('aria-checked',String(channel[c](k)));
      }
      const all=$(c+'-all');
      all.disabled=disabled;
      all.textContent=topics.every(channel[c])?'전체 끄기':'전체 켜기';
      all.setAttribute('aria-label',(c==='chrome'?'크롬 알림 ':'네이트온 팀룸 미리보기 ')+all.textContent);
    }
    $('try-browser').disabled=busy||blocked;
    $('try-room').disabled=busy;
    const sample=room.latest();
    $('sample-body').textContent=sample?stamp.format(sample.at)+' · '+(sample.test?'테스트':'체험 접수')+'　[슬림영 홈페이지] '+texts[sample.key]:initial;
  }
  async function change(c,k){
    if(busy)return;
    const on=k?!channel[c](k):!topics.every(channel[c]);
    busy=true;
    try{
      const what=(k?label(k):'전체')+(c==='room'?' 팀룸 미리보기':' 크롬 알림');
      if(c==='chrome'){
        const task=k?desk.toggle(k):desk.setAll(on);
        draw();
        const result=await task;
        if((k&&result!==on)||(!k&&!result))return say('크롬에서 사이트 알림을 허용해야 켤 수 있어요.');
      }else{
        for(const topic of k?[k]:topics)if(room.active(topic)!==on)room.toggle(topic);
      }
      if(k)$('topic').value=k;
      say(what+(c==='room'?'를':'을')+(on?' 켰어요.':' 껐어요.')+(c==='room'?' 실제 메시지는 보내지 않아요.':''));
    }catch{say('설정에 실패했어요. 브라우저 알림 권한과 사이트 저장 권한을 확인해 주세요.')}
    finally{busy=false;draw()}
  }
  $('chrome-all').onclick=()=>change('chrome');
  $('room-all').onclick=()=>change('room');
  $('try-browser').onclick=async()=>{
    const k=$('topic').value;
    if(!desk.enabled(k))return say(label(k)+' 크롬 알림을 먼저 켜 주세요.');
    say(await desk.notify(k,true)?'크롬에 테스트 알림을 요청했어요.':'알림을 표시하지 못했어요. 알림을 껐다가 다시 켜 주세요.');
  };
  $('try-room').onclick=()=>{
    const k=$('topic').value;
    if(!room.active(k))return say(label(k)+' 팀룸 미리보기를 먼저 켜 주세요.');
    say(room.preview(k,true)?'팀룸 문구를 미리 보기에 표시했어요. 실제 메시지는 보내지 않았어요.':'미리보기를 저장하지 못했어요.');
    draw();
  };
  addEventListener('storage',e=>{if(!e.key||/^sy\.preview\.(teamroom|desktop)\./.test(e.key))draw()});
  addEventListener('pageshow',draw);
  addEventListener('focus',draw);
  draw();
})();
