(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const make = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  };
  // Trial only. Each conversation is local to this browser profile. The public
  // admin preview must never receive production messages or login credentials.
  const dbName='slimyoung-main-preview.chat.v1';
  const bus=typeof BroadcastChannel==='function'?new BroadcastChannel(dbName):null;
  let connection;
  function db(){
    if(!connection)connection=new Promise((resolve,reject)=>{
      const req=indexedDB.open(dbName,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('rooms',{keyPath:'key'});
      req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();connection=null};resolve(req.result)};
      req.onerror=()=>reject(req.error);
    }).catch(err=>{connection=null;throw err});
    return connection;
  }
  // One atomic read-modify-write even when both windows send simultaneously.
  async function records(key,operation,body){
    const database=await db();
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('rooms',operation?'readwrite':'readonly');
      const store=tx.objectStore('rooms');
      const req=key?store.get(key):store.getAll();
      let result;
      tx.onabort=()=>reject(tx.error||Error('stale conversation'));
      tx.oncomplete=()=>{
        if(operation){
          if(operation==='guest'){
            // Only successful member writes produce a notification. Never include
            // the text, membership ID, room key or other identifying information.
            try{localStorage.setItem('sy.preview.chat.signal.v2',crypto.randomUUID())}catch{}
            void window.SYDesktop?.notify('chat');
          }
          if(bus)bus.postMessage(key);
          else try{localStorage.setItem(dbName,Date.now().toString())}catch{}
        }
        resolve(result);
      };
      req.onsuccess=()=>{
        result=req.result;
        if(!operation)return;
        if(operation==='delete'){store.delete(key);result=null;return}
        if(operation==='guest'){
          if(window.SYMember?.current()?.id!==key){tx.abort();return}
          result??={key,messages:[]};
        }else if(!result||result.closed){tx.abort();return}
        const at=Date.now();
        result.closed=operation==='end';
        result.updated=at;
        if(!result.closed)result.messages.push({by:operation,at,body});
        store.put(result);
      };
    });
  }
  function observe(refresh){
    if(bus)bus.onmessage=e=>refresh(e.data);
    else addEventListener('storage',e=>{if(e.key===dbName)refresh()});
    addEventListener('focus',()=>refresh());
    addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  }
  function time(at){
    const date=new Date(at),today=date.toDateString()===new Date().toDateString();
    return date.toLocaleString('ko-KR',{...(today?{}:{year:'2-digit',month:'numeric',day:'numeric'}),hour:'2-digit',minute:'2-digit'});
  }
  const roomName=key=>key==='sample'?'예시 회원':'체험 회원 '+key.slice(-6).toUpperCase();
  const text=value=>typeof value==='string'?value.trim().slice(0,500):'';
  function renderLog(log,entries,mine){
    const atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<65;
    const items=document.createDocumentFragment();
    for(const row of entries){
      const el=make('div',row.by===mine?'line mine':'line theirs');
      const stamp=make('time','',time(row.at));
      stamp.dateTime=new Date(row.at).toISOString();
      el.append(make('p','',row.body),stamp);
      items.append(el);
    }
    log.replaceChildren(items);
    if(atBottom||entries.at(-1)?.by===mine)log.scrollTop=log.scrollHeight;
  }
  function compose(input,button,send,failed){
    let busy=false;
    const change=()=>button.disabled=busy||input.disabled||!input.value.trim();
    input.addEventListener('input',change);
    input.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229||e.key!=='Enter'||e.shiftKey||matchMedia('(pointer:coarse)').matches)return;
      e.preventDefault();
      if(!button.disabled)button.click();
    });
    button.addEventListener('click',async()=>{
      const body=text(input.value);
      if(!body||input.disabled||busy)return;
      busy=true;change();
      try{await send(body)}catch{failed()}
      finally{busy=false;change();if(!input.disabled)input.focus({preventScroll:true})}
    });
    change();
    return change;
  }

  function desk(){
    const list=$('#rooms'),empty=$('#rooms-empty'),log=$('#log'),reply=$('#reply'),send=$('#send');
    const end=$('#end-chat'),clear=$('#clear-chat'),state=$('#room-state');
    const drafts=new Map(),seen=new Map();
    let rooms=[],selected='',version=0,lastSize=0;
    const error=()=>{(selected?state:empty).textContent='대화를 불러오거나 저장할 수 없어요. 브라우저 저장 공간과 설정을 확인해 주세요.'};
    const change=compose(reply,send,async body=>{
      const key=selected;
      if(!key)return;
      await records(key,'staff',body);
      if(key===selected&&text(reply.value)===body)reply.value='';
      if(text(drafts.get(key))===body)drafts.delete(key);
      await refresh();
    },error);
    function show(key){
      const room=rooms.find(r=>r.key===key),switched=selected!==key;
      if(switched){
        if(selected&&rooms.some(r=>r.key===selected))drafts.set(selected,reply.value);
        selected=key;
        reply.value=drafts.get(key)||'';
      }
      $('#empty').hidden=!!room;
      $('#active-chat').hidden=!room;
      if(room){
        const count=room.messages.length;
        seen.set(key,count);
        $('#room-title').textContent=roomName(key);
        state.textContent=room.closed?'상담 종료 · 대화 보관됨':room.messages.at(-1).by==='guest'?'답변 대기':'답변 완료';
        end.disabled=reply.disabled=!!room.closed;
        if(switched||lastSize!==count)renderLog(log,room.messages,'staff');
        if(switched)log.scrollTop=log.scrollHeight;
        lastSize=count;
      }else{log.replaceChildren();reply.disabled=true;lastSize=0}
      change();
      $('#room-count').textContent=String(rooms.length);
      empty.hidden=rooms.length>0;
      let unread=0;
      list.replaceChildren(...rooms.map(r=>{
        const last=r.messages.at(-1),b=make('button','room');
        b.type='button';b.setAttribute('aria-current',String(selected===r.key));
        b.append(make('strong','',roomName(r.key)),make('time','',time(r.updated)),
          make('span','room-text',(r.closed?'종료 · ':last.by==='guest'?'답변 대기 · ':'')+last.body));
        const n=r.closed?0:r.messages.slice(seen.get(r.key)||0).filter(x=>x.by==='guest').length;
        if(n&&last.by==='guest'){unread+=n;b.append(make('b','room-count',String(n)))}
        b.onclick=()=>show(r.key);
        return b;
      }));
      document.title=(unread?'('+unread+') ':'')+'채팅상담 · 슬림영 관리자';
    }
    let latest=new URLSearchParams(location.search).get('latest')==='1';
    window.SYFocusChat=()=>{
      latest=true;
      refresh();
    };
    async function refresh(){
      const token=++version;
      try{
        const items=await records();
        if(token!==version)return;
        rooms=items.sort((a,b)=>b.updated-a.updated);
        for(const k of seen.keys())if(!rooms.some(r=>r.key===k)){drafts.delete(k);seen.delete(k)}
        const waiting=latest&&rooms.find(r=>!r.closed&&r.messages.at(-1)?.by==='guest');
        show(waiting?waiting.key:rooms.some(r=>r.key===selected)?selected:rooms[0]?.key||'');
        if(latest&&waiting)reply.focus({preventScroll:true});
        latest=false;
      }catch{error()}
    }
    async function manage(operation,question){
      const key=selected;
      if(!key||!confirm(question))return;
      try{
        await records(key,operation);
        if(key===selected)reply.value='';
        drafts.delete(key);
        await refresh();
      }catch{error()}
    }
    end.onclick=()=>manage('end','상담을 종료할까요? 내역은 남으며 회원이 다시 메시지를 보내면 이어집니다.');
    clear.onclick=()=>manage('delete','이 브라우저의 회원창과 관리자창에서 이 대화 기록을 영구 삭제할까요? 복구할 수 없습니다.');
    observe(refresh);refresh();
  }


  function visitor() {
    const launcher=$('[data-chat-open]');
    if (!launcher) return;
    const gate=window.SYGate;
    const member=()=>window.SYMember?.current();
    // The model page already goes directly to login, including its chat deep link.
    if(!member()&&location.pathname.endsWith('/real-model.html'))return;
    if(!member())launcher.removeAttribute('aria-haspopup');
    const language = window.SYMarket?.current || document.documentElement.lang.split('-')[0];
    const t=(ko,ja,zh,en)=>({ko,ja,zh,en}[language]||ko);
    const waiting=t('회원 전용','会員専用','会员专享','Members only');
    const chatTitle=t('1:1 채팅상담','チャット相談','在线咨询','Live chat');
    const closeText=t('닫기','閉じる','关闭','Close');
    const label=t('메시지 보내기','送信','发送','Send');
    const warning=t('이 브라우저에만 저장되며 병원에 전송되지 않아요. 개인정보와 진료 내용은 입력하지 마세요.','同じブラウザ内の体験版です。個人情報や医療情報は入力しないでください。','仅限同一浏览器体验，请勿输入个人或医疗信息。','Same-browser demo. Do not enter personal or medical details.');
    const typeHere=t('메시지를 입력하세요','メッセージを入力','输入消息','Type a message');
    const modelAsk=t('리얼모델 모집 중인가요?','モデルを募集していますか？','目前招募模特吗？','Are model applications open?');
    const examples=[t('상담 예약은 어떻게 하나요?','予約方法を教えてください。','如何预约？','How can I book?'),t('진료시간이 궁금해요.','診療時間を教えてください。','请问营业时间？','What are your opening hours?')];
    function shell(name,title) {
      const dialog=make('dialog','sy-talk');
      dialog.id='sy-'+name;
      dialog.setAttribute('aria-labelledby',dialog.id+'-title');
      const head=make('div','talk-head');
      const badge=make('span','talk-seal','S');
      badge.setAttribute('aria-hidden','true');
      const group=make('div','talk-heading'), h=make('h2','',title);
      h.id=dialog.id+'-title';
      group.append(h);
      const x=make('button','talk-x','×');
      x.type='button';x.autofocus=true;
      x.setAttribute('aria-label',closeText);
      x.onclick=()=>dialog.close();
      head.append(badge,group,x);
      dialog.append(head);
      document.body.append(dialog);
      dialog.addEventListener('click',e=>{
        if (e.target!==dialog) return;
        const b=dialog.getBoundingClientRect();
        if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
      });
      dialog.addEventListener('close',()=>{
        if(document.querySelector('dialog[open]'))return;
        const target=$('[data-member-chat]') || $('.sy-contact-quick') || launcher;
        target.focus({preventScroll:true});
      });
      return {dialog,group};
    }
    const {dialog,group}=shell('chat',chatTitle);
    const state=make('span','talk-state',waiting);
    group.append(state);
    const actions=make('div','talk-actions');
    const mark=make('span','talk-tag',t('체험판','体験版','体验版','Demo'));
    const account=make('span','talk-account');
    actions.append(mark,account);
    const box=make('div','talk-stream');
    box.setAttribute('data-lenis-prevent','');
    const welcome=make('div','talk-welcome');
    const intro=make('strong','',t('무엇이 궁금하신가요?','ご質問はありますか？','有什么可以帮您？','How can we help?'));
    const helper=make('p','',t('질문을 선택하거나 직접 입력해 주세요.','質問を選ぶか入力してください。','选择问题或直接输入。','Choose a question or type your own.'));
    const choices=make('div','talk-choices');
    welcome.append(intro,helper,choices);
    const log=make('div','talk-log');
    log.setAttribute('role','log');log.setAttribute('aria-live','polite');
    const status=make('p','talk-status');status.setAttribute('role','status');
    box.append(welcome,log,status);
    const foot=make('div','talk-foot');
    const composer=make('div','talk-composer');
    const input=make('textarea','talk-input');
    input.rows=2;input.maxLength=500;input.placeholder=typeHere;
    input.setAttribute('aria-label',typeHere);input.autocomplete='off';input.spellcheck=false;
    const send=make('button','talk-send','↑');send.type='button';send.setAttribute('aria-label',label);
    composer.append(input,send);
    const hint=make('p','talk-hint',warning);
    const end=make('button','talk-end',t('대화창 닫기','閉じる','关闭','Close chat'));end.type='button';
    foot.append(composer,hint,end);
    dialog.append(actions,box,foot);
    // Drafts are local to this tab and member. No draft is part of a return URL
    // or a shared room. The prefix is also erased on account withdrawal.
    const draftKey=id=>window.SYMember.accountPrefix(id)+'chat-draft.v1';
    function readDraft(id){
      try{return sessionStorage.getItem(draftKey(id))?.slice(0,500)||''}catch{return ''}
    }
    function saveDraft(){
      if(!owner||member()?.id!==owner)return;
      try{
        if(input.value)sessionStorage.setItem(draftKey(owner),input.value);
        else sessionStorage.removeItem(draftKey(owner));
      }catch{status.textContent=failed}
    }
    function clearDraft(id){
      try{sessionStorage.removeItem(draftKey(id))}catch{}
    }
    input.addEventListener('input',saveDraft);
    window.SYClearTrialChat=async key=>{
      clearDraft(key);
      try{await records(key,'delete');if(owner===key)clearView()}
      catch{alert('채팅 내역을 삭제하지 못했어요. 관리자 체험판에서 기록 삭제를 확인해 주세요.')}
    };
    const failed=t('저장 공간을 확인해 주세요. 대화를 읽거나 저장할 수 없어요.','保存容量をご確認ください。','请检查浏览器存储空间。','Check browser storage. Unable to read or save the chat.');
    const waitingReply=t('답변 대기','返信待ち','等待回复','Waiting for reply');
    const replied=t('답변 도착','返信あり','已回复','Replied');
    const ended=t('상담 종료','相談終了','咨询已结束','Chat closed');
    let owner='',request=0,count=0;
    function badge(on){
      launcher.classList.toggle('has-new',on);
      $('.sy-contact-quick')?.classList.toggle('has-new',on);
      $('[data-member-chat]')?.classList.toggle('has-new',on);
    }
    function clearView(){
      owner='';request++;count=0;log.replaceChildren();input.value='';change();
      welcome.hidden=false;status.textContent='';state.textContent=waiting;badge(false);
    }
    async function refresh(key,force=false){
      const user=member();
      if(!user||user.id!==owner){
        if(dialog.open)dialog.close();
        if(owner)clearView();
        return;
      }
      if(key&&key!==owner)return;
      const token=++request;
      try{
        const room=await records(owner);
        if(token!==request||member()?.id!==owner)return;
        const rows=room?.messages||[],last=rows.at(-1),closed=room?.closed;
        const added=rows.length>count;
        if(!dialog.open&&added&&last?.by==='staff')badge(true);
        if(!last)badge(false);
        state.textContent=closed?ended:!last?waiting:last.by==='staff'?replied:waitingReply;
        state.classList.toggle('online',!closed&&last?.by==='staff');
        status.textContent=closed?t('새 메시지를 보내면 상담이 다시 시작돼요.','送信すると相談を再開できます。','发送新消息可继续咨询。','Send another message to reopen this chat.'):'';
        const pinned=box.scrollHeight-box.scrollTop-box.clientHeight<60;
        welcome.hidden=!!last;
        if(force||count!==rows.length)renderLog(log,rows,'guest');
        count=rows.length;
        if(force||pinned||last?.by==='guest')box.scrollTop=box.scrollHeight;
      }catch{if(token===request)status.textContent=failed}
    }
    const change=compose(input,send,async body=>{
      const key=owner,submitted=input.value;
      if(!key||member()?.id!==key){
        dialog.close();clearView();
        if(!member())gate.requireChat(false);
        return;
      }
      await records(key,'guest',body);
      // Keep any newer edits typed during the IndexedDB transaction.
      if(readDraft(key)===submitted)clearDraft(key);
      if(key!==owner)return;
      if(input.value===submitted)input.value='';
      await refresh(key);
    },()=>{status.textContent=failed});
    for(const phrase of examples){
      const chip=make('button','',phrase);
      chip.type='button';chip.onclick=()=>{input.value=phrase;saveDraft();change();input.focus()};
      choices.append(chip);
    }
    function fit(view){
      const v=window.visualViewport;
      if(!v)return;
      view.style.setProperty('--sy-available',Math.round(v.height)+'px');
      view.style.setProperty('--sy-keyboard',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px');
    }
    window.visualViewport?.addEventListener('resize',()=>{
      const view=$('dialog.sy-talk[open]');
      if(view)fit(view);
    });
    function open(trigger,view){
      trigger.closest('dialog[open]')?.close();
      fit(view);
      if(!view.open)window.SLIMYOUNG_UI.show(view);
    }
    function start(trigger,ask=false){
      if(!member()){
        trigger.closest('dialog[open]')?.close();
        clearView();
      }
      if(!gate.requireChat(ask))return;
      const user=member();
      if(!user)return;
      if(owner!==user.id){
        clearView();
        owner=user.id;
        input.value=readDraft(owner);
      }
      account.textContent=roomName(owner);
      if(ask&&!input.value){input.value=modelAsk;saveDraft()}
      change();badge(false);open(trigger,dialog);
      refresh(owner,true);
    }
    end.onclick=()=>dialog.close();
    launcher.onclick=()=>start(launcher);
    document.addEventListener('click',e=>{
      const button=e.target.closest('[data-member-chat]');
      if(button){start(button);return}
      // Open the recruitment question in place so the model form is not reloaded.
      const ask=e.target.closest('.rm-art a[href]');
      if(ask&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&
         new URL(ask.href).searchParams.get('chat')==='model'){
        e.preventDefault();start(ask,true);
      }
    });
    observe(key=>{if(owner)refresh(key)});
    addEventListener('pagehide',()=>{
      if(dialog.open)dialog.close();
      clearView();
    });
    const query=new URL(location.href);
    const mode=gate.resumeChat()||query.searchParams.get('chat');
    if(mode==='1'||mode==='model'){
      start(launcher,mode==='model');
      if(member()&&query.searchParams.has('chat')){
        query.searchParams.delete('chat');
        history.replaceState(history.state,'',query.href);
      }
    }
  }
  function mount(){
    const nav=document.querySelector('.cc-nav');
    const faq=nav?.querySelector('a[href*="faq.html"]');
    if(faq&&!nav.querySelector('a[href*="real-model.html"]')){
      const language=(document.documentElement.lang||'ko').split('-')[0];
      const link=make('a','',({ja:'モデル応募',zh:'模特申请',en:'Model call'})[language]||'리얼모델신청');
      link.href=faq.href.replace('faq.html','real-model.html');
      faq.before(link);
      nav.classList.add('with-model');
    }
    if($('#rooms')&&$('#active-chat'))desk();
    else visitor();
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
