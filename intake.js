// Offline booking preview. This module has no transport and does not read contact fields.
(() => {
  'use strict';
  const routes=Object.freeze({visit:'홈페이지 내원상담',procedure:'홈페이지 시술예약',online:'홈페이지 온라인상담'});
  const acquisitions=Object.freeze({direct:'직접·미확인',naver:'네이버',google:'구글',instagram:'인스타그램',youtube:'유튜브',kakao:'카카오',blog:'블로그',cashdoc:'캐시닥',other:'기타'});
  const modes={visit:['visit'],procedure:['procedure','consult'],online:['online','cost']};
  const aliases={naver_search:'naver',naverblog:'blog',naver_blog:'blog',instagram_ads:'instagram',ig:'instagram',yt:'youtube',kakaotalk:'kakao',kakao_talk:'kakao',google_ads:'google',youtube_ads:'youtube'};
  const refKey='sy.intake.first.v1',guestKey='sy.intake.guest.v1',suffix='.intake.v1';
  const params=new URLSearchParams(location.search);
  const admin=/\/admin\/(?:index\.html)?$/.test(location.pathname);
  const testOnly=window.top!==window||params.has('previewMonth');
  const allowed=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
  const fromHost=(host,domain)=>host===domain||host.endsWith('.'+domain);
  function detect(){
    const tag=(params.get('utm_source')||'').trim().toLowerCase();
    if(tag)return allowed(acquisitions,tag)?tag:allowed(aliases,tag)?aliases[tag]:'other';
    try{
      const ref=new URL(document.referrer);
      if(ref.origin===location.origin)return 'direct';
      const host=ref.hostname;
      const channels={blog:['blog.naver.com','tistory.com'],naver:['naver.com','naver.me'],kakao:['kakao.com','kakao.co.kr','kko.to'],instagram:['instagram.com'],youtube:['youtube.com','youtu.be'],google:['google.com','google.co.kr','google.co.jp'],cashdoc:['cashdoc.me']};
      return Object.keys(channels).find(k=>channels[k].some(d=>fromHost(host,d)))||'other';
    }catch{return 'direct'}
  }
  // First known landing of this tab. Never retain a referrer URL, search term, raw UTM or campaign.
  function first(){
    const found=detect();
    if(testOnly)return found;
    try{
      const original=sessionStorage.getItem(refKey);
      if(allowed(acquisitions,original))return original;
      if(!admin)sessionStorage.setItem(refKey,found);
    }catch{}
    return found;
  }
  const acquisition=first();
  const idPattern=/^SY-[0-9A-F]{16}$/;
  const nextId=()=> 'SY-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const storeKey=()=>{const member=window.SYMember?.current()?.id;return member?window.SYMember.accountPrefix(member)+suffix.slice(1):guestKey};
  const iso=s=>typeof s==='string'&&s.length===24&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
  const krw=n=>Number.isSafeInteger(n)&&n>0;
  const clean=(s,n)=>typeof s==='string'&&s.length<=n&&!!s.trim()&&!/[\u0000-\u001F]/.test(s);
  const dayOk=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&iso(s+'T00:00:00.000Z');
  function item(it){
    if(!it||!clean(it.name,160)||!clean(it.option,240)||!clean(it.productId,320)||
      !Number.isInteger(it.optionIndex)||it.optionIndex<0||it.optionIndex>999||
      !Number.isInteger(it.qty)||it.qty<1||it.qty>99||!krw(it.base)||!krw(it.price))throw Error('item');
    const {name,option,productId,optionIndex,qty,price,base}=it;
    return {name,option,productId,optionIndex,qty,price,base};
  }
  // Project an explicit allow-list on both reads and writes. Never spread arbitrary input into stored data.
  function receipt(r){
    const {schemaVersion,id,route,acquisition,mode,visitDate,visitTime,createdAt,updatedAt,device,locale,amount}=r;
    if(schemaVersion!==1||r.status!=='pending'||r.sync!=='disabled'||r.environment!=='preview'||
       typeof id!=='string'||!idPattern.test(id)||!allowed(routes,route)||!modes[route].includes(mode)||
       !allowed(acquisitions,acquisition)||!['mobile','desktop'].includes(device)||!['ko','ja','zh','en'].includes(locale)||
       !iso(createdAt)||!iso(updatedAt)||createdAt>updatedAt||
       !Array.isArray(r.items)||r.items.length>120)throw Error('shape');
    if(route==='online'?(visitDate!==''||visitTime!==''):(!dayOk(visitDate)||typeof visitTime!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(visitTime)))throw Error('schedule');
    const items=r.items.map(item);
    if(mode==='procedure'?(!items.length||!krw(amount)||amount!==items.reduce((n,x)=>n+x.price*x.qty,0)):(items.length||amount!==null))throw Error('quote');
    return {schemaVersion,id,route,acquisition,mode,visitDate,visitTime,createdAt,updatedAt,device,locale,items,amount,environment:'preview',status:'pending',sync:'disabled'};
  }
  function read(key){
    const raw=sessionStorage.getItem(key);
    if(!raw)return [];
    let all;
    try{all=JSON.parse(raw)}catch{return []}
    if(!Array.isArray(all))return [];
    const result=[];
    for(const row of all.slice(0,100)){
      try{result.push(receipt(row))}catch{/* Invalid preview rows never reach the UI. */}
    }
    return result;
  }
  function list(){
    const unique=new Map();
    try{
      for(const k of Object.keys(sessionStorage)){
        if(k!==guestKey&&!(k.startsWith('sy.memberData.')&&k.endsWith(suffix)))continue;
        for(const r of read(k))if(!unique.has(r.id)||unique.get(r.id).updatedAt<r.updatedAt)unique.set(r.id,r);
      }
    }catch{}
    return [...unique.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  }
  function record(data){
    if(testOnly)return {ok:false,skip:true};
    try{
      const key=storeKey(),all=read(key),id=data.id||nextId();
      const prev=all.find(r=>r.id===id);
      if(prev&&prev.route!==data.route)throw Error('conflict');
      const rest=all.filter(r=>r.id!==id);
      if(data.deleted){
        if(prev)sessionStorage.setItem(key,JSON.stringify(rest));
        return {ok:true,deleted:true};
      }
      const now=new Date().toISOString();
      const route=data.route;
      const row=receipt({
        schemaVersion:1,id,route,mode:data.mode,
        acquisition:prev?.acquisition||acquisition,createdAt:prev?.createdAt||now,updatedAt:now,
        device:prev?.device||(matchMedia('(max-width: 767px)').matches?'mobile':'desktop'),
        locale:prev?.locale||window.SYMarket?.current||'ko',
        visitDate:data.visitDate??'',visitTime:data.visitTime??'',items:data.items??[],amount:data.amount??null,
        environment:'preview',status:'pending',sync:'disabled'
      });
      // One record per application even if the same post or completion is revisited.
      sessionStorage.setItem(key,JSON.stringify([row,...rest].slice(0,100)));
      // Anonymous bell only, isolated from the successful receipt write. No record or identifier crosses tabs.
      if(!prev) void window.SYDesktop?.notify(route);
      if(!prev && (route==='visit'||route==='procedure')){
        try{
          const bell=new BroadcastChannel('slimyoung.preview.new-booking.v2');
          bell.postMessage('new-booking');
          bell.close();
        }catch{/* A separate admin tab is optional. */}
      }
      return {ok:true,row};
    }catch{return {ok:false}}
  }
  function feedback(parent,result){
    parent.querySelector('.sy-intake-result')?.remove();
    if(!result||result.deleted)return;
    const box=document.createElement('div');box.className='sy-intake-result';
    const lang=window.SYMarket?.current;
    const t=(ko,ja,zh,en)=>({ja,zh,en}[lang]||ko);
    if(result.ok){
      const badge=document.createElement('span');
      badge.textContent=t('체험 접수번호','体験受付番号','体验申请编号','Demo reference')+'  '+result.row.id;
      const link=document.createElement('a');
      link.href='/slimyoung-main-preview/admin/#inquiries';
      link.textContent=t('관리자 체험판에서 경로 확인 →','管理画面で経路を確認 →','在管理预览中查看渠道 →','Review source in admin demo →');
      box.append(badge,link);
    }else if(result.skip){
      box.textContent=t('기간 미리보기는 접수 통계에서 제외됩니다.','プレビューは集計対象外です。','预览不计入统计。','Preview excluded from counts.');
    }else{
      box.textContent=t('이 탭에 체험 접수 경로를 저장하지 못했어요.','このタブに経路を保存できませんでした。','此标签页无法保存渠道。','Unable to save the demo source in this tab.');
    }
    parent.append(box);
  }
  window.SYIntake=Object.freeze({routes,acquisitions,acquisition,list,nextId,record,feedback});
})();

