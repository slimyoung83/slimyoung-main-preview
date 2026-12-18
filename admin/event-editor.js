(() => {
  'use strict';
  const ev=window.SYEvents;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=k=>'<svg aria-hidden="true" class="ico"><use href="#icon-'+k+'"/></svg>';
  const won=v=>v.toLocaleString('ko-KR')+'원';
  const groups={first:'첫방문',return:'재진',package:'패키지'};
  const label=v=>v.slice(0,4)+'년 '+Number(v.slice(-2))+'월';
  const shift=(v,n)=>{const d=new Date(v+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)};
  const button=(action,name,ico,cls='')=>'<button class="btn '+cls+'" type="button" data-me="'+action+'">'+(ico?icon(ico):'')+name+'</button>';
  let active=null,dirty=false,banners=false;
  let month=sessionStorage.getItem('sy.demo.month-view');
  function isDirty(){return dirty && active?.isConnected}
  function canLeave(){
    return !isDirty() || confirm('저장하지 않은 이벤트 수정을 취소하고 이동할까요?');
  }
  window.addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue=''}});
  function mount(mount,chosen){
    active=mount; dirty=false;
    const market=window.SYMarket;
    const lang=market.codes.includes(market.admin())?market.admin():'ko';
    const country=market.names[lang];
    const today=ev.today();
    month=chosen||month;
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))month=today.slice(0,7);
    const $=s=>mount.querySelector(s);
    mount.innerHTML='<div class="me-tabs" role="group" aria-label="이벤트 관리 방식">'+
      '<button type="button" aria-pressed="'+!banners+'">월별 이벤트</button>'+
      '<button type="button" aria-pressed="'+banners+'">배너·게시글</button></div><div class="me-host"></div>';
    const panel=$('.me-host'), view=document.querySelector('.site-view');
    $('.me-tabs').onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.getAttribute('aria-pressed')==='true'||!canLeave())return;
      banners=!banners; mountEditor();
    };
    function mountEditor(){window.monthlyEditor.mount(mount,month)}
    for(const b of document.querySelectorAll('#marketFilter [data-site]')){
      b.hidden=!banners&&b.dataset.site==='all';
      b.setAttribute('aria-pressed',String(b.dataset.site===(banners?market.admin():lang)));
    }
    if(banners){
      view.href=market.url('/showcase.html#event',market.admin());
      return window.renderContent(panel,'event');
    }

    panel.classList.add('me');
    let plan,saved,options,lookup;
    const amount=r=>r.keys.reduce((s,k)=>s+(lookup.get(k)?.price||0),0);
    function notify(message,error=false){
      const note=$('.me-notice');
      note.textContent=message;note.classList.toggle('is-error',error);
      if(message)note.scrollIntoView({block:'nearest'});
    }
    function change(){
      dirty=true;
      $('.me-state').textContent='저장 전';
      $('.me-state').className='me-state';
      $('.me-notice').textContent='';
      $('.me-revert').disabled=false;
      syncPreviews();
    }
    function syncPreviews(){
      for(const a of panel.querySelectorAll('a[data-preview]')){
        if(saved&&!dirty)a.href=ev.preview(month,lang,a.dataset.preview==='cart');
        else a.removeAttribute('href');
        a.setAttribute('aria-disabled',String(!a.hasAttribute('href')));
        a.title=a.hasAttribute('href')?'':'먼저 저장해 주세요.';
      }
      view.href=ev.preview(month,lang,false);
    }
    function rowHTML(name,row,i){
      const title=groups[name]+' '+(i+1);
      const fields=!row.keys.length?'<input data-custom aria-label="'+title+' 직접 입력명" value="'+esc(row.name)+'" placeholder="시술명과 구성 직접 입력" maxlength="90">':row.keys.map((key,k)=>{
        const choices=options.map(o=>'<option value="'+esc(o.id)+'"'+(o.id===key?' selected':'')+'>'+esc(o.name)+'</option>').join('');
        const missing=key&&!lookup.has(key);
        const blank=missing?'목록에 없는 옵션 · 다시 선택해 주세요':'시술 옵션 선택';
        const del=row.keys.length>1?'<button type="button" data-me="part-del" title="구성 빼기" aria-label="'+title+' 구성 '+(k+1)+' 삭제">'+icon('close')+'</button>':'';
        return '<div class="me-field" data-index="'+k+'"><select aria-label="'+title+' 시술 옵션 '+(k+1)+'"><option value="">'+blank+'</option>'+choices+'</select>'+del+'</div>';
      }).join('');
      return '<div class="me-row" data-row="'+i+'"><div class="me-options">'+fields+
        (name!=='first'&&row.keys.length?button('part-add','구성 추가',null,'text'):'')+'</div>'+
        '<span data-fee></span><input aria-label="'+title+' 행사 금액" data-price type="text" inputmode="numeric" maxlength="13" autocomplete="off" value="'+esc(row.price?.toLocaleString('ko-KR'))+'" placeholder="'+(row.keys.length?'수가표 적용':'금액 필수')+'">'+
        '<strong data-sum></strong><button type="button" class="me-remove" data-me="remove" title="행 삭제" aria-label="'+title+' 행 삭제">'+icon('close')+'</button></div>';
    }
    function drawGroup(name){
      const node=$('[data-me-group="'+name+'"]');
      const rows=plan.groups[name];
      node.innerHTML='<div class="me-group-head"><h3>'+groups[name]+' <span>'+rows.length+'</span></h3><span data-min></span>'+button('manual','직접 입력',null,'text')+button('add','옵션 추가')+'</div>'+
        (rows.length?'<div class="me-row me-label"><span>시술'+(name==='package'?' 구성':' 옵션')+'</span><span>수가표 금액</span><span>행사 금액 (선택)</span><span>적용 금액</span></div>':'<p class="me-empty">옵션이 없으면 이 분류는 표시되지 않습니다.</p>')+
        rows.map((r,i)=>rowHTML(name,r,i)).join('');
      refresh(name);
    }
    function refresh(name){
      const g=$('[data-me-group="'+name+'"]'),rows=plan.groups[name],prices=[];
      for(const node of g.querySelectorAll('[data-row]')){
        const row=rows[Number(node.dataset.row)];
        const complete=row.keys.length&&row.keys.every(k=>lookup.has(k));
        const fee=amount(row),price=row.price??fee;
        const valid=(complete||(!row.keys.length&&row.name.trim()))&&Number.isSafeInteger(price)&&price>0;
        node.querySelector('[data-fee]').textContent=complete?won(fee):row.keys.length?'—':'직접 입력';
        node.querySelector('[data-sum]').textContent=valid?won(price):'—';
        if(valid)prices.push(price);
      }
      g.querySelector('[data-min]').textContent=prices.length?won(Math.min(...prices))+'부터':'';
    }

    function render(message=''){
      sessionStorage.setItem('sy.demo.month-view',month);
      dirty=false;
      const state=!saved?'미등록':!saved.published?'초안':saved.end<today?'종료':saved.start>today?'게시 예정':'게시 중';
      const inherited=saved?.inheritedFrom;
      const bounds=ev.blank(month);
      panel.innerHTML='<div class="heading"><div><h1>'+label(month)+' 이벤트 <span class="me-state'+(state==='게시 중'?' me-live':'')+'">'+state+'</span></h1>'+
        '<p>'+country+' · 신청일 기준으로 이벤트 게시판과 시술예약에 함께 표시합니다.</p></div>'+
        '<div class="me-preview"><a data-preview="board">게시판 미리보기 '+icon('offsite')+'</a><a data-preview="cart">예약 미리보기 '+icon('offsite')+'</a></div></div>'+
        '<section class="me-setup"><div class="me-flex"><div class="me-month">'+
        '<button type="button" aria-label="이전 달" data-me="prev">'+icon('left')+'</button><input data-month type="month" aria-label="이벤트 적용 월" value="'+month+'"><button aria-label="다음 달" data-me="next" type="button">'+icon('right')+'</button></div>'+
        button('copy','지난달 복사','copy')+button('prepare','다음 달 보기','calendar')+'</div>'+
        '<div class="me-flex me-period"><strong>게시 기간</strong>'+
        ['start','end'].map((k,i)=>'<input data-period="'+k+'" type="date" aria-label="'+(i?'종료일':'시작일')+'" min="'+bounds.start+'" max="'+bounds.end+'" value="'+esc(plan[k])+'">').join('<span>–</span>')+
        button('period','한 달 전체',null,'text')+'</div>'+
        '<div class="me-repeat"><label><input type="checkbox" data-repeat '+(plan.repeat?'checked':'')+'>매월 자동 반복</label>'+
        '<span>'+(inherited?esc(label(inherited))+' 구성을 이어받았습니다. ':'')+'반복을 켜면 다음 달부터 제목과 기간이 매월 1일부터 말일까지 자동으로 바뀝니다. 따로 저장한 달부터는 그 설정이 우선합니다.</span></div></section>'+
        '<p class="me-helper">행사 금액을 비워 두면 해당 월의 '+country+' 수가표에 맞춰 자동으로 갱신됩니다. 직접 입력한 특별가는 그대로 유지됩니다. 모든 금액은 원 단위입니다.</p>'+
        '<p class="me-notice" role="status"></p>'+
        Object.keys(groups).map(g=>'<section class="me-group" data-me-group="'+g+'"></section>').join('')+
        '<div class="me-save"><span>체험판 · 이 탭에만 저장됩니다.</span><div class="me-flex">'+
        button('undo','되돌리기',null,'text me-revert')+
        (saved?.published?button('hide','게시 중단'):button('draft','초안 저장'))+
        button('publish',saved?.published?'변경사항 반영':'게시하기','check','primary')+'</div></div>';
      $('.me-revert').disabled=true;
      syncPreviews();
      for(const name of Object.keys(groups))drawGroup(name);
      if(message)notify(message);
    }
    function load(value,fromCopy=false){
      if(!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value))throw Error('적용 월을 확인해 주세요.');
      const data=ev.load(value,lang);
      let draft=data||ev.blank(value);
      if(fromCopy){
        if(data&&!data.inheritedFrom&&!confirm(label(value)+'에 이미 저장한 구성이 있어요. 지난달 내용을 수정안으로 불러올까요? 저장 전까지 원본은 유지됩니다.'))return;
        draft=ev.copy(value,lang);
        if(!draft)throw Error('지난달에 저장한 이벤트가 없습니다.');
      }
      const list=ev.catalog(value,lang);
      month=value;saved=data;plan=structuredClone(draft);
      delete plan.inheritedFrom;
      plan.repeat=plan.repeat??true;
      options=list;lookup=new Map(list.map(o=>[o.id,o]));
      render();
      if(fromCopy){
        change();
        notify('지난달 구성과 별도 행사 금액을 불러왔어요. 기간과 금액을 확인한 뒤 저장해 주세요.');
      }
    }
    function save(action){
      if(!plan.start||!plan.end||plan.start>plan.end||plan.start.slice(0,7)!==month||plan.end.slice(0,7)!==month)
        throw Error('게시 기간을 선택한 달 안에서 날짜순으로 입력해 주세요.');
      let count=0;
      for(const [name,rows] of Object.entries(plan.groups)){
        for(const [i,row] of rows.entries()){
          const title=groups[name]+' '+(i+1)+'번째 행';
          if(!row.keys.length){
            row.name=row.name.trim();
            if(!row.name||!row.price)throw Error(title+'의 시술명과 행사 금액을 입력해 주세요.');
          }
          if(row.keys.some(k=>!lookup.has(k)))throw Error(title+'의 시술 옵션을 선택해 주세요.');
          if(new Set(row.keys).size!==row.keys.length)throw Error(title+'에 같은 옵션이 두 번 들어갔어요.');
          if(row.price!==null&&(!Number.isSafeInteger(row.price)||row.price<1))throw Error(title+'의 행사 금액은 1원 이상의 정수로 입력해 주세요.');
          count++;
        }
      }
      const published=action==='publish';
      if(!count&&published)throw Error('게시할 시술 옵션을 추가해 주세요.');
      if(published&&!confirm(country+' 사이트에 '+label(month)+' 이벤트를 반영할까요?\n'+
        (plan.repeat?'다음 달부터도 같은 구성을 반복합니다.':'이번 달까지만 게시합니다.')+' 따로 저장된 달의 설정은 유지됩니다.'))return;
      if(action==='hide'&&!confirm('게시를 중단하고 현재 구성을 초안으로 저장할까요? 이 달부터 자동 반복도 중단됩니다.'))return;
      ev.save({...plan,published},lang);
      load(month);
      notify(published?(today<plan.start?'시작일에 맞춰 게시되도록 저장했어요.':'변경사항을 저장했어요.'):'초안을 저장했어요.');
    }
    function handle(e){
      const el=e.type==='click'?e.target.closest('button[data-me]'):e.target;
      if(!el)return;
      const act=el.dataset.me;
      if(e.type==='click'&&['prev','next','prepare','copy','undo'].includes(act)){
        if(!canLeave())return;
        const n={prev:-1,next:1,prepare:1,copy:0,undo:0}[act];
        load(shift(month,n),act==='copy');return;
      }
      if(e.type==='click'&&['publish','draft','hide'].includes(act))return save(act);
      if(e.type==='change'&&el.hasAttribute('data-month')){
        const value=el.value;el.value=month;
        if(canLeave())load(value);
        return;
      }
      if(e.type==='change'&&el.dataset.period){
        plan[el.dataset.period]=el.value;change();return;
      }
      if(e.type==='change'&&el.hasAttribute('data-repeat')){
        plan.repeat=el.checked;change();
        notify(plan.repeat?'게시하면 다음 달부터 매월 자동으로 반복됩니다.':'변경을 반영하면 이번 달까지만 게시합니다. 다음 달에 따로 저장한 구성은 유지됩니다.');
        return;
      }
      if(e.type==='click'&&act==='period'){
        const bounds=ev.blank(month);
        for(const f of panel.querySelectorAll('[data-period]'))f.value=plan[f.dataset.period]=bounds[f.dataset.period];
        change();return;
      }
      const group=el.closest('[data-me-group]');
      if(!group)return;
      const name=group.dataset.meGroup,rows=plan.groups[name],i=Number(el.closest('[data-row]')?.dataset.row),row=rows[i];
      const j=Number(el.closest('[data-index]')?.dataset.index);
      if(e.type==='click'){
        if(act==='add')rows.push({keys:name==='package'?['','']:[''],price:null});
        else if(act==='manual')rows.push({keys:[],name:'',price:null});
        else if(act==='remove')rows.splice(i,1);
        else if(act==='part-add')row.keys.push('');
        else if(act==='part-del')row.keys.splice(j,1);
        else return;
        change();drawGroup(name);
        if(act==='manual')group.querySelector('[data-row="'+(rows.length-1)+'"] [data-custom]').focus();
        if(act==='add'||act==='part-add'){
          const fields=group.querySelectorAll('[data-row="'+(act==='add'?rows.length-1:i)+'"] select');
          fields[act==='add'?0:fields.length-1].focus();
        }
      }else if(e.type==='change'&&el.matches('select')){
        row.keys[j]=el.value;change();refresh(name);
      }else if(el.hasAttribute('data-custom')){
        row.name=el.value;change();refresh(name);
      }else if(el.hasAttribute('data-price')){
        const raw=el.value.trim().replaceAll(',','');
        row.price=raw===''?null:/^\d+$/.test(raw)?Number(raw):NaN;
        if(e.type==='change'&&Number.isSafeInteger(row.price))el.value=row.price.toLocaleString('ko-KR');
        change();refresh(name);
      }
    }
    for(const type of ['input','change','click'])panel.addEventListener(type,e=>{
      try{handle(e)}catch(err){notify(err.message,true)}
    });
    load(month);
  }
  window.monthlyEditor={mount,canLeave};
})();
