// This static trial never asks for an original photo. Both halves use one preset mannequin.
(() => {
  'use strict';
  const {types,regions:areas}=window.SYBoard;
  const labels={side:'측면',front:'정면',back:'후면','45':'45도'};
  const {allowed,directions,photo,matchingPage}=window.demoCaseSpec;
  function field(label,name,tag='select'){
    const wrapper=document.createElement('label');
    wrapper.append(label);
    const element=document.createElement(tag);
    element.name=name;
    wrapper.append(element);
    return {wrapper,element};
  }
  function editor(form,item){
    const control=name=>form.elements.namedItem(name);
    const host=form.querySelector('.case-edit');
    const type=field('시술 종류','type'),area=field('부위','area'),period=field('경과 기간 (개월)','period','input');
    Object.assign(period.element,{min:1,max:600,step:1,type:'number',inputMode:'numeric',placeholder:'예) 3',value:item?.period??''});
    const row=document.createElement('div');
    row.className='case-group';
    host.append(row);
    row.append(type.wrapper,area.wrapper,period.wrapper);
    for(const [key,label] of Object.entries(types))type.element.add(new Option(label,key));
    type.element.value=item?.type||'liposuction';
    const legend=document.createElement('strong');
    legend.textContent='노출할 촬영 각도';
    const angles=document.createElement('div');
    angles.className='case-angles';
    angles.setAttribute('role','group');
    angles.setAttribute('aria-label',legend.textContent);
    const hint=document.createElement('p');
    hint.className='ed-hint';
    hint.textContent='체험판에서는 같은 모형으로 구성과 각도만 확인할 수 있어요.';
    host.append(legend,angles,hint);
    control('board').checked=item?.board??true;
    const selected=()=>[...angles.querySelectorAll('input:checked')].map(n=>n.value);
    function renderAngles(){
      const available=directions(area.element.value);
      const previous=angles.childElementCount?selected():(item?.angles||available);
      const order=[...new Set([...previous,...available])].filter(a=>available.includes(a));
      angles.replaceChildren();
      for(const angle of order){
        const box=document.createElement('label'),thumb=new Image();
        const input=document.createElement('input');
        thumb.src=photo(area.element.value,angle);
        thumb.alt='';
        input.type='checkbox';input.value=angle;input.name='angles';input.checked=previous.includes(angle);
        const caption=document.createElement('span');
        caption.append(input,labels[angle]);
        box.append(thumb,caption);angles.append(box);
      }
      if(!selected().length)angles.querySelector('input').checked=true;
    }
    function renderAreas(){
      const previous=area.element.value||item?.area;
      const choices=allowed[type.element.value];
      area.element.replaceChildren(...choices.map(key=>new Option(areas[key],key)));
      if(choices.includes(previous))area.element.value=previous;
      renderAngles();
    }
    renderAreas();
    let automatic;
    function suggest(){
      const a=area.element.value,t=type.element.value;
      const title=areas[a]+' '+types[t];
      const slug=matchingPage(t,a);
      if(!control('title').value.trim()||control('title').value===automatic?.title)control('title').value=title;
      const show=automatic?!!control('slug').value:!item||!!item.slug;
      control('slug').replaceChildren(new Option('상세페이지에는 표시 안 함',''),new Option(window.syCmsPages[slug],slug));
      control('slug').value=show?slug:'';
      automatic={title,slug};
    }
    suggest();
    type.element.onchange=()=>{renderAreas();suggest()};
    area.element.onchange=()=>{renderAngles();suggest()};
    return ()=>({
      type:type.element.value,area:area.element.value,period:period.element.value===''?null:period.element.valueAsNumber,
      angles:selected(),board:control('board').checked
    });
  }
  function photos(item,angle=item.angles?.[0]){
    const src=photo(item.area,angle);
    return src?[src,src]:[];
  }
  function info(item){
    return [areas[item.area],types[item.type],item.period?item.period+'개월 후':'',item.board?'게시판':''].filter(Boolean).join(' · ');
  }
  const url=code=>window.SYMarket.url('/slimyoung-main-preview/admin/before-after.html',code);
  window.caseEditor={editor,photos,info,url,labels};
})();

(() => {
  'use strict';
  const types = {
    hero:['메인 대문','문구 위 작은 제목','예) SLIMYOUNG','대문 배경 이미지'],
    selfie:['셀피후기','부위','부위 선택'],
    popup:['팝업','분류','예) 진료 안내','팝업 이미지'],
    clinic:['병원 정보','분류','예) 본원','위치 또는 약도'],
    detail:['상세페이지','분류','예) 체형성형','상세페이지 이미지'],
    beforeafter: ['전후사진', '관리용 분류', '선택 입력'],
    youtube: ['유튜브', '분류', '예) 원장님 인터뷰', '영상 썸네일'],
    notice: ['공지사항', '분류', '예) 진료 일정', '첨부 이미지'],
    event: ['이벤트', '분류', '예) 월간 프로모션', '이벤트 배너']
  };
  const pages = {"abdomen-liposuction":"복부 지방흡입","arm-liposuction":"팔 지방흡입","body-contouring":"체형성형","botox":"보톡스","brand-story":"브랜드 스토리","breast-fat-grafting":"가슴 지방이식","calf-liposuction":"종아리 지방흡입","clinic-information":"병원 안내","clinic-tour":"병원 둘러보기","dual-cut-injection":"듀얼컷 주사","face-fat-grafting":"얼굴 지방이식","face-liposuction":"얼굴 지방흡입","filler":"필러","gynecomastia-liposuction":"여유증","hip-fat-grafting":"힙 지방이식","laser-lifting":"레이저 리프팅","medical-director":"의료진 소개","medical-pt":"메디컬 PT","one-day-fat-extraction":"원데이 지방추출","prp-fat-grafting":"PRP 지방이식","safety-system":"안전마취시스템","skinbooster":"스킨부스터","stem-cell-fat-grafting":"줄기세포 지방이식","thigh-liposuction":"허벅지 지방흡입","thread-lifting":"실 리프팅"};
  const languages = {en:'English', ja:'日本語', zh:'中文'};
  const extras = {
    clinic:[['phone','대표 전화',30],['address','주소',300],['hours','진료시간',800]],
    detail:[['faq','자주 묻는 질문과 답변',4000],['cautions','주의사항',2000]]
  };
  window.syCmsPages = pages;
  window.syCmsLanguages = languages;
  window.syCmsTextFields = kind=>[['title','제목',100],['category','분류',40],['body','내용',5000],
    ...(extras[kind]||[]).filter(([name])=>name!=='phone')].filter(([name])=>kind!=='selfie'||name!=='category');
  function editField([key,label,max],prefix=''){
    const attrs=' name="'+prefix+key+'" maxlength="'+max+'"';
    const required=!prefix&&['phone','hours','address'].includes(key);
    return '<label>'+label+(required?' <span class="ed-star">*</span>':'')+
      (max<500?'<input'+attrs+'>':'<textarea'+attrs+' rows="3"></textarea>')+'</label>';
  }
  const icon = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    photo: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 4-4 3 3 5-6 5 6"/>',
    save: '<path d="m4 12 5 5L20 6"/>'
  };
  const svg = name => '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icon[name]+'</svg>';
  const mb = 1024*1024;

  // Do not upload the original file, filename or EXIF. Only the decoded pixels leave this tab.
  async function imageData(file) {
    const bytes = new Uint8Array(await file.slice(0,12).arrayBuffer());
    const head = String.fromCharCode(...bytes);
    const format = head.startsWith('\xff\xd8\xff') ? 'jpeg'
      : head.startsWith('\x89PNG\r\n\x1a\n') ? 'png'
      : head.startsWith('RIFF') && head.slice(8)==='WEBP' ? 'webp' : '';
    if (!format || (file.type && file.type!=='image/'+format)) {
      throw Error('JPG, PNG, WebP 형식의 사진을 선택해 주세요.');
    }
    const bitmap = await createImageBitmap(file).catch(()=>null);
    if (!bitmap) throw Error('이미지를 열 수 없습니다. 다른 파일을 선택해 주세요.');
    const canvas = document.createElement('canvas');
    try {
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1,Math.round(bitmap.width*scale));
      canvas.height = Math.max(1,Math.round(bitmap.height*scale));
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    } finally { bitmap.close(); }
    const encode = format => new Promise(resolve=>canvas.toBlob(resolve,'image/'+format,.82));
    let blob = await encode('webp');
    if (!blob || blob.size>mb) blob = await encode('jpeg');
    if (!blob || blob.size>mb) throw Error('이미지는 변환 후 한 장당 1MB 이하여야 합니다.');
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = ()=>resolve(reader.result);
      reader.onerror = ()=>reject(Error('사진을 불러오지 못했습니다.'));
      reader.readAsDataURL(blob);
    });
  }

  function validVideo(link) {
    let url;
    try { url = new URL(link); } catch { return false; }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port) return false;
    const host = url.hostname.replace(/^(www|m)\./,'');
    let id;
    if (host==='youtu.be') id = url.pathname.slice(1);
    if (host==='youtube.com') id = url.pathname==='/watch' ? url.searchParams.get('v')
      : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
    return typeof id==='string' && /^[-\w]{11}$/.test(id);
  }

  window.openContentEditor = function(options) {
    const {kind,token,onSaved,translate=false,draft=null}=options;
    const country=window.syCountries.editor(options);
    const item=country.item;
    if (!Object.hasOwn(types,kind) || document.querySelector('dialog.ed-modal')) return;
    const [label,categoryLabel,hint,...captions] = types[kind];
    const pair = kind==='beforeafter', video = kind==='youtube', selfie=kind==='selfie';
    const protect=pair||kind==='selfie', needsImage=protect||kind==='hero'||kind==='popup';
    const placement=protect || kind==='detail', useMain=protect||video||kind==='notice'||kind==='event';
    const textFields=window.syCmsTextFields(kind);
    const dialog = document.createElement('dialog');
    dialog.className = 'ed-modal';
    dialog.setAttribute('aria-labelledby','ed-heading');
    const find = selector=>dialog.querySelector(selector);
    const action = item ? '수정' : draft ? '새 초안' : '등록';
    const required = '<span class="ed-star" aria-hidden="true">*</span>';
    // Only static labels are interpolated here. The record and API responses are assigned as data.
    dialog.innerHTML = '<form class="ed-form" autocomplete="off" novalidate>'+
      '<header class="ed-head"><h2 id="ed-heading">'+label+' '+action+'</h2>'+
        '<button class="ed-dismiss" type="button" aria-label="닫기">'+svg('close')+'</button></header>'+
      '<div class="ed-body"><fieldset class="ed-fields">'+
        '<p class="ed-hint">실제 환자 사진, 이름, 개인 연락처는 입력하지 마세요. 체험용으로만 저장되며 연결 링크는 사이트 내부 주소만 지원합니다.</p>'+
        (kind==='hero'?'<p class="ed-hint">가로형 배경 이미지를 올려 주세요. 공개 시 기본 모션 대문 전체가 등록한 전체 배경 슬라이드로 바뀝니다. 공개된 슬라이드가 없으면 기본 모션이 복구됩니다.</p>':'')+
        (video?'<p class="ed-hint">공개와 메인 노출을 함께 켜면 등록한 영상으로 기본 목록을 교체합니다. 노출 중인 영상이 없으면 기본 목록을 다시 표시합니다.</p>':'')+
        (pair?'<section class="case-edit"></section>':'')+
        '<div class="ed-row"><label>제목 '+required+'<input name="title" autofocus required maxlength="100" placeholder="제목을 입력하세요"></label>'+
        '<label>'+categoryLabel+(selfie?' '+required+'<select name="category" required><option value="">부위 선택</option></select>':
          '<input name="category" maxlength="40" placeholder="'+hint+'">')+'</label></div>'+
        (video?'<label>유튜브 주소 '+required+'<input name="youtube" type="url" maxlength="2048" required placeholder="https://www.youtube.com/watch?v=…"></label>':'')+
        (placement?'<label>상세페이지 '+(protect?'노출 위치':required)+'<select name="slug"><option value="">'+(protect?'상세페이지에는 표시 안 함':'페이지 선택')+'</option>'+
          Object.entries(pages).map(([slug,text])=>'<option value="'+slug+'">'+text+'</option>').join('')+'</select></label>':'')+
        '<div class="ed-position"><label>표시 순서<input type="number" min="0" max="9999" name="rank" required></label>'+
        '<div><p class="ed-hint">작은 번호부터 표시합니다. 같은 번호는 최근 수정 순입니다.</p>'+
        (useMain?'<label class="ed-flag"><input type="checkbox" name="main"> '+(kind==='notice'?'상단 고정':'메인에 노출')+'</label>':'')+
        (pair?'<label class="ed-flag"><input type="checkbox" name="board"> 게시판에 노출</label>':'')+
        (selfie?'<label class="ed-flag"><input type="checkbox" name="story"> 리얼스토리에도 노출</label>':'')+
        (video?'<label class="ed-flag"><input type="checkbox" name="featured"> 대표 영상 우선 노출</label>':'')+'</div></div>'+
        ((extras[kind]||[]).map(row=>editField(row)).join(''))+
        (kind==='detail'?'<p class="ed-hint">질문을 첫 줄에, 답변을 다음 줄에 쓰세요. 질문 사이는 빈 줄로 나눕니다.</p>':'')+
        (['hero','event','notice','popup','clinic'].includes(kind)?'<label>연결 링크<input name="link" maxlength="2048" placeholder="/showcase.html#event 또는 /home/"></label>':'')+
        (selfie?'<section class="ed-pictures"><strong>후기 사진 '+required+'</strong>'+
          '<p class="ed-hint">메인 셀피의 콘셉트 사진 중 한 장을 선택하세요. 체험판에서는 파일을 올릴 수 없습니다.</p>'+
          '<div class="selfie-options" role="group" aria-label="체험용 셀피 사진"></div></section>':
          pair?'':'<section class="ed-pictures" aria-label="이미지 등록"><div class="ed-slots">'+
        captions.map(caption=>
          '<div class="ed-slot"><div class="ed-caption"><strong>'+caption+(needsImage?' '+required:'')+'</strong>'+
          '<button type="button" class="ed-remove" hidden aria-label="'+caption+' 삭제">삭제</button></div>'+
          '<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="'+caption+' 파일" hidden>'+
          '<button type="button" class="ed-picker"><img hidden alt="'+caption+' 미리보기">'+
          '<span class="ed-pick-label"></span></button></div>'
        ).join('')+'</div><p class="ed-hint">JPG, PNG, WebP · 긴 변 최대 1,200px · 변환 후 장당 1MB 이내</p></section>')+
        (protect?'<label class="ed-consent"><input type="checkbox" name="consent" required><span>실제 환자 사진과 개인정보가 없는 체험용 이미지입니다. '+required+'</span></label>':'')+
        '<label><span class="ed-caption">'+(selfie?'후기 내용 (공개 시 필수)':'내용')+' <small class="ed-count"></small></span>'+
        '<textarea name="body" maxlength="5000" rows="4" placeholder="내용을 입력하세요"></textarea></label>'+
        '<details class="ed-trans"><summary>다국어 번역 · 영어 / 일본어 / 중국어</summary>'+
        '<p class="ed-hint">비어 있는 항목은 위의 한국어 문구로 표시됩니다.</p>'+
        '<div class="ed-language" role="group" aria-label="번역할 언어">'+Object.entries(languages).map(([code,name])=>'<button type="button" data-lang="'+code+'">'+name+'</button>').join('')+'</div>'+
        Object.keys(languages).map(code=>'<div class="ed-locale" data-locale="'+code+'">'+textFields.map(row=>editField(row,code+'_')).join('')+'</div>').join('')+'</details>'+
        '<section class="ed-status"><div class="ed-caption"><strong>공개 설정</strong>'+
          '<label class="ed-visible"><span></span><input name="visible" type="checkbox" role="switch" aria-label="공개 설정"></label></div>'+
          '<div class="ed-row ed-dates"><label>시작일<input type="date" name="start"></label><label>종료일<input type="date" name="end"></label></div>'+
          '<p class="ed-hint">한국 시간 기준입니다. 날짜를 모두 비우면 기간 제한이 없습니다.</p></section>'+
        '</fieldset></div>'+
      '<footer class="ed-foot"><p class="ed-error" role="alert" hidden></p>'+
        '<div class="ed-actions"><p>이 탭에서만 체험할 수 있어요.</p><button type="button" class="ed-cancel">취소</button>'+
        '<button type="submit" class="ed-primary">'+svg('save')+'저장</button></div>'+
        '<div class="ed-actions ed-confirm" hidden><p>저장하지 않은 변경사항을 버릴까요?</p>'+
          '<button type="button" class="ed-continue">계속 작성</button><button type="button" class="ed-discard">버리기</button></div>'+
      '</footer></form>';
    const form = find('form');
    const field = name=>form.elements.namedItem(name);
    const defaults=item||draft;
    if(selfie){
      for(const area of window.demoSelfieSpec.categories)field('category').append(new Option(area,area));
      field('story').checked=defaults?.story===true;
    }
    const extraKeys=['slug','phone','address','hours','link','faq','cautions'].filter(key=>field(key));
    for (const key of ['title','category','body','youtube','start','end',...extraKeys]) {
      if (field(key)) field(key).value = defaults?.[key] || '';
    }
    field('visible').checked = !!item?.visible;
    field('rank').value=defaults?.rank??100;
    if(useMain)field('main').checked=item?.main??true;
    if(video)field('featured').checked=!!defaults?.featured;
    if (protect) field('consent').checked = !!item?.consent;
    const caseFields=pair?window.caseEditor.editor(form,defaults):null;
    const setLang=code=>{
      for(const b of form.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===code));
      for(const block of form.querySelectorAll('[data-locale]'))block.hidden=block.dataset.locale!==code;
    };
    for(const b of form.querySelectorAll('[data-lang]')){
      const lang=b.dataset.lang;
      for(const [key] of textFields)field(lang+'_'+key).value=item?.translations?.[lang]?.[key]||'';
      b.onclick=()=>setLang(lang);
    }
    setLang('en');
    const images = captions.map((_,i)=>{
      const path = item?.images?.[i];
      return /^\/media\/[a-f\d-]+$/i.test(path) ? path : '';
    });
    if(selfie){
      const group=find('.selfie-options'),photo=defaults?.images?.[0];
      const choices=window.demoSelfieSpec.photos;
      if(choices.has(photo))images.push(photo);
      for(const [key,row] of choices){
        const button=document.createElement('button'),img=document.createElement('img');
        button.type='button';
        button.setAttribute('aria-pressed',String(key===photo));
        button.setAttribute('aria-label','콘셉트 사진 '+row.id.replace('selfie-','')+' · '+row.category);
        img.src='/slimyoung-main-preview/'+row.thumb;
        img.alt='';img.loading='lazy';
        button.append(img);
        group.append(button);
        button.onclick=()=>{
          if(images[0]===key)return;
          images[0]=key;
          for(const other of group.children)other.setAttribute('aria-pressed',String(button===other));
          field('consent').checked=false;
          if(!field('category').value)field('category').value=row.category;
          message();
        };
      }
    }
    const busy = new Set();
    let saving = false;
    const fields = find('.ed-fields'), submit = find('[type=submit]');
    const actions = find('.ed-actions'), confirm = find('.ed-confirm'), error = find('.ed-error');
    function status() {
      find('.ed-visible span').textContent = field('visible').checked?'공개':'비공개';
      find('.ed-count').textContent = field('body').value.length.toLocaleString('ko-KR')+' / 5,000';
      submit.disabled = saving || busy.size>0;
    }
    function message(text='',target) {
      error.hidden = !text;
      error.textContent = text;
      if (target) { target.focus(); target.scrollIntoView({block:'nearest'}); }
    }
    function data(trim=false) {
      const value = name=>trim ? field(name).value.trim() : field(name).value;
      return {
        ...(item ? {id:item.id,revision:item.revision} : {}), kind,
        ...(pair?caseFields():{}),
        ...(selfie?{story:field('story').checked}:{}),
        title:value('title'), category:value('category'), body:value('body'),
        youtube:video?value('youtube'):'', start:value('start'), end:value('end'),
        visible:field('visible').checked, consent:protect && field('consent').checked,
        rank:field('rank').valueAsNumber,main:!useMain||field('main').checked,featured:video&&field('featured').checked,
        ...Object.fromEntries(extraKeys.map(key=>[key,value(key)])),
        translations:Object.fromEntries(Object.keys(languages).map(lang=>[lang,
           Object.fromEntries(textFields.map(([key])=>[key,value(lang+'_'+key)]))])),
        images:images.filter(Boolean)
      };
    }
    const initial = JSON.stringify(data());
    const dirty = ()=>busy.size>0 || JSON.stringify(data())!==initial || country.changed();
    country.attach(dialog, data(true), code=>{
      if(saving||busy.size)return false;
      if(dirty()&&!window.confirm('저장하지 않은 변경을 버리고 편집 대상을 바꿀까요?'))return false;
      close();
      window.openContentEditor({...options,translate:false,country:code});
      return true;
    });
    const unload = event=>{
      if (dirty()) { event.preventDefault(); event.returnValue=''; }
    };
    function close() {
      window.removeEventListener('beforeunload',unload);
      dialog.close();
      dialog.remove();
    }
    function toggleConfirm(show) {
      actions.hidden = show;
      confirm.hidden = !show;
      fields.inert = show;
      message();
      (show?find('.ed-continue'):find('.ed-cancel')).focus();
    }
    function cancel() {
      if (saving) return;
      if (!confirm.hidden) return toggleConfirm(false);
      if (dirty()) return toggleConfirm(true);
      close();
    }
    find('.ed-dismiss').onclick = find('.ed-cancel').onclick = cancel;
    find('.ed-continue').onclick = ()=>toggleConfirm(false);
    find('.ed-discard').onclick = close;
    dialog.oncancel = event=>{event.preventDefault();cancel();};
    dialog.onclick = event=>{ if (event.target===dialog) cancel(); };
    form.oninput = ()=>{ message();status(); };
    dialog.querySelectorAll('.ed-slot').forEach((slot,index)=>{
      const picker = slot.querySelector('.ed-picker'), file = slot.querySelector('input');
      const remove = slot.querySelector('.ed-remove'), img = slot.querySelector('img');
      function draw() {
        const image = images[index];
        remove.hidden = img.hidden = !image;
        if (image) img.src = image.startsWith('/media/') ? window.demoSrc(image) : image;
        else img.removeAttribute('src');
        const text = busy.has(index)?'변환 중…':image?'교체':'이미지 선택';
        picker.setAttribute('aria-label',captions[index]+' '+text);
        slot.querySelector('.ed-pick-label').innerHTML = svg(image?'photo':'plus')+text;
        picker.disabled = remove.disabled = busy.has(index);
      }
      function replace(image) {
        images[index] = image;
        if (protect) field('consent').checked = false;
      }
      async function select(files) {
        if (!files.length || saving || busy.has(index) || fields.inert) return;
        if (files.length!==1) return message('한 칸에 사진 한 장을 선택해 주세요.',picker);
        busy.add(index); message(); status(); draw();
        try {
          const image = await imageData(files[0]);
          if (dialog.open) replace(image);
        } catch (e) { message(e.message); }
        finally { busy.delete(index); draw(); status(); }
      }
      file.onchange = ()=>{ select(Array.from(file.files)); file.value=''; };
      picker.onclick = ()=>file.click();
      picker.ondragover = event=>{event.preventDefault(); picker.classList.add('ed-drag');};
      picker.ondragleave = ()=>picker.classList.remove('ed-drag');
      picker.ondrop = event=>{
        event.preventDefault(); picker.classList.remove('ed-drag'); select(event.dataTransfer.files);
      };
      remove.onclick = ()=>{ replace('');draw();message();picker.focus(); };
      draw();
    });

    form.onsubmit = async event=>{
      event.preventDefault();
      if (saving || busy.size || !confirm.hidden) return;
      const payload = data(true);
      if (!payload.title) return message('제목을 입력해 주세요.',field('title'));
      if(selfie&&!payload.category)return message('부위를 선택해 주세요.',field('category'));
      if(selfie&&!images.length)return message('체험용 셀피 사진을 선택해 주세요.',find('.selfie-options button'));
      if(selfie&&payload.visible&&!payload.body)return message('공개할 후기 내용을 입력해 주세요.',field('body'));
      if(pair&&!payload.angles.length)return message('표시할 촬영 각도를 한 개 이상 선택해 주세요.',find('.case-angles input'));
      if(pair&&(!field('period').validity.valid||(payload.visible&&!payload.period)))
        return message('공개할 때는 경과 기간을 개월 단위로 입력해 주세요.',field('period'));
      if (video && !validVideo(payload.youtube)) return message('유튜브 영상 주소를 확인해 주세요.',field('youtube'));
      const missing = images.findIndex(image=>!image);
      if (needsImage && missing!==-1) return message(captions[missing]+' 파일을 선택해 주세요.',dialog.querySelectorAll('.ed-picker')[missing]);
      if (protect && !payload.consent) return message('개인정보가 없는 체험용 이미지만 사용하는지 확인해 주세요.',field('consent'));
      if(!field('rank').validity.valid)return message('표시 순서는 0~9999 사이의 정수로 입력해 주세요.',field('rank'));
      if(kind==='detail'&&!payload.slug)return message('상세페이지를 선택해 주세요.',field('slug'));
      if(kind==='clinic')for(const [key,label] of extras.clinic){
        if(!payload[key])return message(label+' 항목을 입력해 주세요.',field(key));
      }
      for (const key of ['start','end']) {
        if (!field(key).validity.valid) return message('날짜를 확인해 주세요.',field(key));
      }
      if (payload.start && payload.end && payload.end<payload.start) return message('종료일은 시작일과 같거나 늦어야 합니다.',field('end'));
      let body;
      try{
        const final=country.save(payload);
        if(!final)return;
        body=JSON.stringify(final);
      }catch(err){return message(err.message)}
      if (new Blob([body]).size>=70*mb) return message('저장 용량을 초과했습니다. 이미지 크기를 줄여 주세요.');
      saving = fields.disabled = true;
      find('.ed-dismiss').disabled = find('.ed-cancel').disabled = true;
      submit.textContent = '저장 중…'; message(); status();
      let saved;
      try {
        const response = await window.demoFetch('/api/content',{
          method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',
          headers:{'Content-Type':'application/json','X-Admin-Token':token},
          body,signal:window.AbortSignal?.timeout?.(30000)
        });
        saved = await response.json();
        if (!response.ok || !saved?.id) {
          message(saved?.error || '저장되지 않았습니다. 입력 내용을 확인해 주세요.');
          return;
        }
      } catch {
        message('저장 결과를 확인할 수 없습니다. 연결 상태와 목록을 확인해 주세요.');
        return;
      } finally {
        saving = fields.disabled = false;
        find('.ed-dismiss').disabled = find('.ed-cancel').disabled = false;
        submit.innerHTML = svg('save')+'저장'; status();
      }
      close();
      onSaved?.(saved);
    };
    status();
    document.body.append(dialog);
    dialog.showModal();
    find('.ed-body').scrollTop=0;
    if(translate){
      find('.ed-trans').open=true;
      field('en_title').focus({preventScroll:true});find('.ed-trans').scrollIntoView({block:'start'});
    }
    window.addEventListener('beforeunload',unload);
  };
})();

;
(() => {
  'use strict';

  const sections = {
    hero: ['메인 대문', '공개 중인 대문이 있으면 기본 모션 대문 4장 대신 등록한 전체 배경 슬라이드만 번호순으로 표시됩니다. 모두 비공개 또는 기간 종료 상태가 되면 기본 모션이 다시 나옵니다.'],
    selfie: ['셀피후기','수술후기도 여기에서 함께 관리합니다. 리얼스토리에 표시할 글은 편집 화면에서 선택해 주세요.'],
    popup: ['팝업','이미지와 연결 링크, 노출 기간을 지정하세요. 방문자는 하루 동안 팝업을 숨길 수 있어요.'],
    clinic: ['병원 정보','진료시간과 위치, 연락처를 관리하세요. 공개 항목 중 가장 앞선 정보를 모든 페이지에 표시합니다.'],
    detail: ['상세페이지','기존 페이지에 추가할 안내 문구, 이미지, 주의사항과 자주 묻는 질문을 등록하세요.'],
    translations: ['다국어 관리','각 항목에서 번역할 언어를 선택하세요. 미번역 문구에는 한국어 원문이 표시됩니다.'],
    beforeafter: ['전후사진', '모형 사례의 부위, 촬영 각도, 경과 기간과 게시판·메인·상세 노출을 설정하세요.'],
    youtube: ['유튜브', '공개 중인 메인 영상이 있으면 기본 영상 대신 등록한 영상이 대표 영상부터 최대 4개까지 나옵니다. 나머지는 더 보기에서 확인할 수 있어요. 메인 노출 영상이 없으면 기본 영상이 복구됩니다.'],
    notice: ['공지사항', '진료 일정이나 휴진 안내를 작성하고 공개할 기간을 지정하세요. 상단에 고정한 공지는 홈페이지에도 최대 3개까지 표시됩니다.'],
    event: ['이벤트', '이벤트 이미지와 내용을 등록하고 시작일과 종료일을 설정해 보세요.']
  };
  // Public defaults from home/index.html, home/content.js and home/shared-ui-templates.js.
  // A draft has no identity, publication flag, uploaded media, or consent state.
  const presets = {
    hero:[
      {title:'나를 이해하는 곳에서 시작하는 변화.'},
      {title:'당신의 이야기를 듣고, 아름다움을 생각합니다.'},
      {title:'섬세한 시선, 진솔한 설명.'},
      {category:'SLIMYOUNG',title:'단순한 제거가 아닌, 아름다운 라인을 설계합니다.'}
    ],
    youtube:[
      {title:'팔 지방흡입 후 2주차부터 한 달까지의 경과',youtube:'https://youtu.be/GPjhrhP1Jh4',featured:true},
      {title:'팔뚝 지방흡입 전 병원 상담, 이것만 체크하세요 | 수술방법·마취·추가비용',youtube:'https://youtu.be/2qEiT6akO3k'},
      {title:'이중턱 고민 부셔버리기 | 시술, 수술, 통증, 유지기간',youtube:'https://youtu.be/RiGTbVaWySs'},
      {title:'팔뚝살 자가진단법 | 지방형, 탄력저하형, 근육형',youtube:'https://youtu.be/-POfEtPdtEI'}
    ],
    clinic:[{
      title:'슬림영의원',phone:'02-318-2350',address:'서울특별시 중구 명동8나길 9, 4층 (충무로1가)',
      hours:'평일 AM 10:00 ~ PM 08:00\n토요일 AM 10:00 ~ PM 04:00\n일요일·공휴일 휴무'
    }]
  };
  const paths = {
    hero:'M2 4h20v16H2Z M2 17l7-7 5 5 3-3 5 5 M16 8h.2',
    selfie:'M3 6h5l2-3h4l2 3h5v14H3Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    popup:'M2 4h20v16H2Z M2 9h20 M6 6.5h.2',
    clinic:'M4 21V3h16v18H4Z M12 6v6 M9 9h6 M10 21v-5h4v5',
    detail:'M5 3h14v18H5Z M8 8h8M8 12h8M8 16h4',
    translations:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
    beforeafter:'M3 5h18v14H3z M12 3v18 M3 15l4-4 5 5m0 0 4-5 5 5 M7 8h.1 M16 8h.1',
    youtube:'M21.5 12q0 6-2.5 6.5a50 50 0 0 1-14 0Q2.5 18 2.5 12T5 5.5a50 50 0 0 1 14 0q2.5.5 2.5 6.5Z M10 9l5 3-5 3Z',
    notice:'M6 3h8l5 5v13H5V3Z M14 3v5h5 M9 12h6m-6 4h6',
    event:'M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9C1 9 6 0 10 5L12 9C23 9 18 0 14 5Z',
    plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
    find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M15 15l6 6',
    down:'M6 9l6 6 6-6', open:'M13 4h7v7m0-7L10 14m0-9H4v15h15v-6',
    eye:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    edit:'M14 6l4 4M4 20l5-1 12-12-4-4L5 15Z',
    trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    refresh:'M4 5v6h6M4 10a8.5 8.5 0 1 1 1 6'
  };
  const statuses = { live:'공개 중', upcoming:'공개 예정', ended:'기간 종료', hidden:'비공개' };
  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = 'cms-' + cls;
    if (text != null) n.textContent = text;
    return n;
  };
  function icon(key) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    path.setAttribute('d', paths[key]);
    svg.append(path);
    return svg;
  }
  function button(label, action, symbol, variant, iconOnly = false) {
    const b = node('button', 'button');
    b.type = 'button';
    if (variant) b.classList.add('cms-' + variant);
    if (symbol) b.append(icon(symbol));
    if (iconOnly) {
      b.title = label;
      b.setAttribute('aria-label', label);
    } else b.append(label);
    b.onclick = action;
    return b;
  }
  const date = s => s.replaceAll('-', '.');
  const period = ({ start, end }) => {
    if (start && end) return start === end ? date(start) : date(start) + ' ~ ' + date(end);
    if (start) return date(start) + '부터';
    if (end) return date(end) + '까지';
    return '기간 제한 없음';
  };
  function badge(item, today) {
    if (!item.visible) return 'hidden';
    if (item.start && item.start > today) return 'upcoming';
    if (item.end && item.end < today) return 'ended';
    return 'live';
  }
  function image(src, alt) {
    const img = node('img');
    img.alt = alt;
    img.loading = 'lazy';
    img.onerror = () => img.replaceWith(node('span', 'broken', '이미지 오류'));
    img.src = src.startsWith('/media/') ? window.demoSrc(src) : src;
    return img;
  }
  // Only request media hosted by the local admin server, including in previews.
  const media = item => {
    if(item.kind==='beforeafter')return window.caseEditor.photos(item);
    if(item.kind==='selfie'){
      const row=window.demoSelfieSpec.photos.get(item.images[0]);
      return row?['/slimyoung-main-preview/'+row.thumb]:[];
    }
    return item.images.filter(src => /^\/media\/[a-f\d-]+$/i.test(src));
  };
  const normalize = value => value.toLowerCase().replace(/\s+/g, '');

  window.renderContent = function (main, kind) {
    const countries=window.syCountries, market=window.SYMarket, scope=market.admin();
    const [label, hint] = sections[kind];
    const root = node('section', 'page');
    main.replaceChildren(root);
    let today, items, token, sequence = 0;
    const title = node('div', 'heading');
    title.append(node('h1', '', label));
    const translate = kind==='translations';
    const note = node('p', 'intro', '체험판 · 이 탭에만 저장됩니다. 실제 환자 사진과 개인정보는 등록하지 마세요. '+hint+' 공개 기간은 한국 시간 기준이에요. ');
    const view = node('a','site-link','홈페이지 확인 ↗');
    view.href='/slimyoung-main-preview/admin/home.html';  view.rel='noopener';
    note.append(view);
    if(kind==='notice'){
      const board=node('a','site-link','공지사항 미리보기 ↗');
      board.href=market.url('/slimyoung-main-preview/admin/notice.html',scope);
      note.append('　',board);
    }
    if(kind==='selfie'){
      for(const story of [false,true]){
        const link=node('a','site-link',story?'리얼스토리 미리보기 ↗':'게시판 미리보기 ↗');
        link.href=window.demoSelfieSpec.url(scope,story);
        note.append('　',link);
      }
    }
    if(kind==='beforeafter'){
      const board=node('a','site-link','게시판 미리보기 ↗');
      board.href=window.caseEditor.url(scope);
      note.append('　',board);
    }
    const panel = node('div', 'panel');
    const feedback = node('p', 'feedback');
    feedback.setAttribute('role', 'status');
    root.append(title, note, feedback, panel);

    const search = node('input');
    search.type = 'search';
    search.placeholder = '제목, 분류, 내용 검색';
    search.setAttribute('aria-label', label + ' 검색');
    const filter = node('select');
    filter.setAttribute('aria-label', '공개 상태');
    for (const [key, text] of Object.entries({ '':'전체 상태', ...statuses })) filter.add(new Option(text, key));
    const count = node('span', 'count');
    count.setAttribute('aria-live', 'polite');
    const list = node('ul', 'list');
    const status = item => node('span', badge(item, today), statuses[badge(item, today)]);

    function edit(item,draft) {
      window.openContentEditor({
        kind:item?.kind||kind, item, token, translate, draft,
        onSaved: () => {
          if (!main.contains(root)) return;
          search.value = filter.value = '';
          return load('이 탭에 저장했어요.');
        }
      });
    }
    const add = () => button(label + ' 등록', () => edit(null), 'plus', 'primary');
    function showPresets(){
      root.querySelector('.cms-presets')?.remove();
      const library=presets[kind];
      if(!library)return;
      const box=node('details','presets');
      box.open=!items.length;
      const what={hero:'기본 대문 문구',youtube:'기본 유튜브 영상',clinic:'기본 병원 정보'}[kind];
      box.append(node('summary','',what+'로 새 초안 만들기'));
      const hint={
        hero:'투명 배경의 모델 사진은 문구 선택용입니다. 새 대문에는 가로형 배경 이미지를 직접 올려 주세요.',
        youtube:'제목과 영상 주소를 복사합니다. 제목을 확인하고 원하면 썸네일도 올려 주세요.',
        clinic:'병원명과 전화번호, 주소, 진료시간을 복사합니다.'
      };
      box.append(node('p','',hint[kind]+' 초안은 비공개로 시작합니다.'));
      const grid=node('div','preset-grid');
      library.forEach((template,i)=>{
        const b=node('button','preset');
        b.type='button';
        if(kind==='hero')b.append(image('../assets/images/body-campaign/'+['01','02','05','09'][i]+'.webp',''));
        const caption=node('span');
        const detail=kind==='clinic'?template.phone:kind==='hero'?'기본 대문 '+(i+1):
          (template.featured?'대표 영상':'영상 '+(i+1))+' · '+template.youtube.split('/').pop();
        caption.append(node('small','',detail),node('strong','',template.title));
        b.append(caption,node('span','preset-action','불러오기'));
        b.onclick=()=>edit(null,{...template,rank:10*(i+1)});
        grid.append(b);
      });
      box.append(grid);panel.before(box);
    }

    function dialog(name, type) {
      const box = node('dialog', 'dialog');
      box.classList.add('cms-' + type);
      const head = node('div', 'dialog-head');
      const heading = node('h2', '', name);
      heading.id = 'cms-dialog-title';
      box.setAttribute('aria-labelledby', heading.id);
      head.append(heading, button('닫기', () => box.close(), 'close', 'plain', true));
      box.append(head);
      box.addEventListener('close', () => box.remove(), { once:true });
      root.append(box);
      return box;
    }
    function preview(record,c=scope==='all'?countries.active(record)[0]:scope) {
      const item=countries.localized(record,c);
      const box = dialog(label + ' 미리보기', 'preview');
      const body = node('div', 'detail');
      const meta = node('div', 'meta');
      countries.previewCountries(body,record,c,code=>{box.close();preview(record,code)});
      meta.append(status(item), node('span', '', period(item) + ' (한국 시간)'));
      if (item.category) meta.append(node('span', 'category', item.category));
      if(item.kind==='selfie'&&item.story)meta.append(node('span','category','리얼스토리'));
      if(item.kind==='beforeafter'&&item.type)meta.append(node('span','category',window.caseEditor.info(item)));
      body.append(meta, node('h3', '', item.title));
      const photos = media(item);
      if (photos.length) {
        const compare = item.kind === 'beforeafter';
        const gallery = node('div', compare ? 'compare' : 'gallery');
        photos.forEach((src, index) => {
          const fig = node('figure');
          const caption = index === 0 ? '시술 전' : item.period?'시술 '+item.period+'개월 후':'시술 후';
          if (compare) fig.append(node('figcaption', '', caption));
          fig.append(image(src, compare ? caption : item.title + ' 이미지 ' + (index + 1)));
          gallery.append(fig);
        });
        body.append(gallery);
        if(compare&&item.angles?.length){
          const chooser=node('div','case-picker');
          for(const a of item.angles){
            const pick=button(window.caseEditor.labels[a],()=>{
              const sources=window.caseEditor.photos(item,a);
              gallery.querySelectorAll('img').forEach((img,i)=>img.src=sources[i]);
              for(const btn of chooser.children)btn.setAttribute('aria-pressed',String(btn===pick));
            });
            pick.setAttribute('aria-pressed',String(a===item.angles[0]));
            chooser.append(pick);
          }
          body.append(chooser,node('p','local','같은 모형으로 구성한 체험 화면입니다.'));
        }
      }
      for(const key of ['body','phone','address','hours','faq','cautions','link'])
        if(item[key]) body.append(node('p', 'body', item[key]));
      if (item.kind === 'youtube' && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(item.youtube)) {
        const link = node('a', 'button', '유튜브에서 보기');
        link.classList.add('cms-primary');
        link.href = item.youtube;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.append(icon('open'));
        body.append(link);
      }
      const destination=node('a','site-link',item.slug?'상세페이지 확인 ↗':'공개 화면 확인 ↗');
      destination.href=countries.page(record,c);
      destination.rel='noopener';
      body.append(node('p', 'local', '공개 항목은 이 탭의 홈페이지 미리보기에만 표시됩니다.'),destination);
      if(item.kind==='selfie'&&item.slug){
        const board=node('a','site-link','게시판 미리보기 ↗');
        board.href=window.demoSelfieSpec.url(c);
        body.append('　',board);
      }
      if(item.kind==='beforeafter'&&item.board&&item.slug){
        const board=node('a','site-link','게시판 미리보기 ↗');
        board.href=window.caseEditor.url(c);
        body.append('　',board);
      }
      box.append(body);
      box.showModal();
    }

    function confirmDelete(item) {
      const box = dialog(label + ' 삭제', 'confirm');
      const body = node('div', 'detail');
      const error = node('p', 'error');
      error.setAttribute('role', 'alert');
      const actions = node('div', 'actions');
      const cancel = button('취소', () => box.close());
      cancel.autofocus = true;
      const accept = button('삭제', async () => {
        const controls = box.querySelectorAll('button');
        controls.forEach(b => b.disabled = true);
        try {
          const res = await window.demoFetch('/api/content/delete', {
            method: 'POST',
            headers: { 'Content-Type':'application/json', 'X-Admin-Token': token },
            body: JSON.stringify({ id: item.id, revision: item.revision })
          });
          if (res.status === 409 || res.status === 404) {
            box.close();
            return load('다른 곳에서 변경된 항목이에요. 새 목록을 확인해 주세요.');
          }
          if (!res.ok || !(await res.json()).ok) throw new Error();
          box.close();
          return load('삭제했어요.');
        } catch {
          error.textContent = '삭제하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.';
          controls.forEach(b => b.disabled = false);
        }
      }, null, 'danger');
      box.oncancel = e => { if (accept.disabled) e.preventDefault(); };
      actions.append(cancel, accept);
      body.append(node('strong', '', item.title), node('p', '', countries.active(item).map(c=>market.names[c]).join(' · ')+'에서 첨부 이미지와 번역, 개별 설정까지 삭제할까요? 특정 나라에서만 내리려면 해당 국가 수정에서 공개를 꺼 주세요.'), error, actions);
      box.append(body);
      box.showModal();
    }

    function row(record) {
      const item=countries.localized(record,scope);
      const li = node('li', 'row');
      const topic = button('', () => preview(record), null, 'topic');
      const thumbnail = node('span', 'thumbnail');
      const photos = media(item).slice(0, item.kind === 'beforeafter' ? 2 : 1);
      if (photos.length) thumbnail.append(...photos.map(src => image(src, '')));
      else thumbnail.append(icon(item.kind));
      const summary = node('span', 'summary');
      const placement = [translate?sections[item.kind][0]:'#'+item.rank,item.category,
        item.kind==='beforeafter'?window.caseEditor.info(item):'',
        item.story?'리얼스토리':'',
        item.featured?'대표 영상':'',item.main&&['selfie','youtube','beforeafter','notice','event'].includes(item.kind)?(item.kind==='notice'?'상단 고정':'메인'):'',
        window.syCmsPages[item.slug]].filter(Boolean).join(' · ');
      summary.append(node('small', '', placement));
      summary.append(node('strong', '', item.title));
      summary.append(countries.flagStrip(record));
      if(translate){
        const fields=window.syCmsTextFields(item.kind).filter(([key])=>item[key]);
        const labels=Object.keys(window.syCmsLanguages).filter(c=>countries.active(record).includes(c)).map(code=>{
          const done=fields.filter(([key])=>record.overrides?.[code]?.[key]||record.translations?.[code]?.[key]).length;
          return code.toUpperCase()+' '+(done===fields.length?'완료':done?done+'/'+fields.length:'미번역');
        });
        summary.append(node('small','language-summary',labels.join(' · ')));
      }
      topic.append(thumbnail, summary);
      const updated = date(item.updatedAt.slice(0, 10)) + ' ' + item.updatedAt.slice(11, 16);
      const tools = node('div', 'actions');
      tools.append(button('미리보기', () => preview(record), 'eye', 'plain'),
        button(translate?'번역':'수정', () => edit(record), 'edit', 'plain'));
      if(!translate&&scope==='all')tools.append(button('삭제', () => confirmDelete(record), 'trash', 'remove'));
      const states=new Set(countries.active(record).map(c=>badge(countries.localized(record,c),today)));
      const mixed=scope==='all'&&states.size>1;
      const state=scope==='all'?(mixed?node('span','upcoming','국가별 상이'):status(countries.localized(record,countries.active(record)[0]))):status(item);
      li.append(topic, state, node('span', 'period', mixed?'국가별 확인':period(item)), node('span', 'updated', updated), tools);
      return li;
    }
    function results() {
      const keyword = normalize(search.value);
      const shown = items.filter(record=>(scope==='all'?countries.active(record):[scope]).some(c=>{
        const item=countries.localized(record,c);
        return (!filter.value||badge(item,today)===filter.value)&&normalize([sections[item.kind][0],record.title,item.title,item.category,item.body,window.syCmsPages[item.slug],item.kind==='beforeafter'?window.caseEditor.info(item):''].join(' ')).includes(keyword);
      }));
      count.textContent = shown.length + '건';
      list.replaceChildren(...shown.map(row));
      if (!shown.length) {
        const empty = node('li', 'empty');
        empty.append(icon('find'), node('h3', '', '일치하는 항목이 없어요.'), button('검색 초기화', () => {
          search.value = filter.value = '';
          results();
          search.focus();
        }));
        list.append(empty);
      }
    }
    search.oninput = filter.onchange = results;
    function draw() {
      showPresets();
      if (!items.length) {
        const empty = node('div', 'empty');
        const mark = node('span', 'mark');
        mark.append(icon(kind));
        empty.append(mark, node('h2', '',translate?'번역할 항목이 없어요.':'등록된 항목이 없어요.'),
          node('p', '',translate?'먼저 메뉴에서 한국어 콘텐츠를 등록하세요.':'공개 설정을 켜기 전까지는 비공개로 저장돼요.'));
        if(!translate)empty.append(add());
        panel.replaceChildren(empty);
        return;
      }
      if(!translate)title.append(add());
      const tools = node('div', 'tools');
      const total = node('h2', '', label + ' 목록');
      total.append(count);
      const field = node('label', 'search');
      field.append(icon('find'), search);
      const picker = node('label', 'filter');
      picker.append(filter, icon('down'));
      tools.append(total, field, picker);
      const columns = node('div', 'columns');
      columns.setAttribute('aria-hidden', 'true');
      for (const text of ['제목', '상태', '공개 기간', '최종 수정', '관리']) columns.append(node('span', '', text));
      panel.replaceChildren(tools, columns, list);
      results();
    }
    async function load(message = '') {
      if (!main.contains(root)) return;
      const request = ++sequence;
      title.querySelector('button')?.remove();
      feedback.textContent = message;
      panel.replaceChildren(node('p', 'empty', '불러오는 중…'));
      try {
        const res = await window.demoFetch('/api/content', { cache:'no-store' });
        if (!res.ok) throw new Error();
        const payload = await res.json();
        if (!main.contains(root) || sequence !== request) return;
        ({ today, token } = payload);
        items = payload.items.filter(item => (translate||item.kind === kind)&&(scope==='all'||countries.active(item).includes(scope)));
        if(scope!=='all')items.sort((a,b)=>{
          const x=countries.localized(a,scope),y=countries.localized(b,scope);
          return Number(y.featured)-Number(x.featured)||x.rank-y.rank;
        });
        draw();
      } catch {
        if (!main.contains(root) || sequence !== request) return;
        const retry = node('div', 'empty');
        retry.append(node('p', '', '목록을 불러오지 못했어요. 서버 연결을 확인해 주세요.'),
          button('다시 시도', () => load(), 'refresh'));
        panel.replaceChildren(retry);
      }
    }
    return load();
  };
})();

;
// Contact details never enter this preview. The sample set is separate from tab-local requests.
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, x =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[x]));
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const money = n => n.toLocaleString('ko-KR') + '원';
  const normalize = v => String(v ?? '').normalize('NFKC').toLowerCase().replace(/[\s.·*:-]/g, '');
  const timestamp = new Intl.DateTimeFormat('sv-SE', {
    timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit',hourCycle:'h23'
  });
  const labels = {
    procedure:'시술예약', visit:'내원상담예약', online:'온라인상담', consult:'상담만 예약',
    cost:'비용상담', quick:'하단 상담'
  };
  const languages = {ko:'한국어', ja:'일본어', zh:'중국어', en:'영어'};
  const sample = [
    {id:'SY-261217-10', at:'2026.12.17 18:20', route:'naver', mode:'visit', name:'송**', topic:'초진 상담', visit:'2026.12.23 12:00'},
    {id:'SY-261217-09', at:'2026.12.17 18:02', route:'cashdoc', mode:'visit', name:'문**', topic:'재진 상담', visit:'2026.12.24 10:00'},
    {id:'SY-261217-08', at:'2026.12.17 17:42', route:'procedure', mode:'procedure', name:'김**', acquisition:'naver', device:'mobile',
      visit:'2027.01.08 14:00', amount:473000, items:[
        {name:'얼굴 온다 리프팅', option:'60kJ', base:462000, price:418000, qty:1},
        {name:'영양 수액', option:'비타민', base:55000, price:55000, qty:1}
      ]},
    {id:'SY-261217-07', at:'2026.12.17 15:21', route:'quick', mode:'quick', name:'이**', acquisition:'google', device:'desktop', topic:'팔뚝 지방흡입'},
    {id:'SY-261217-06', at:'2026.12.17 14:05', route:'visit', mode:'visit', name:'정**', acquisition:'instagram', device:'mobile', topic:'내원 상담', visit:'2026.12.22 11:00'},
    {id:'SY-261217-05', at:'2026.12.17 11:36', route:'procedure', mode:'procedure', name:'최**', acquisition:'direct', device:'desktop',
      visit:'2026.12.26 13:00', amount:242000, items:[{name:'리쥬란', option:'힐러 2cc', base:242000, price:242000, qty:1}]},
    {id:'SY-261216-04', at:'2026.12.16 18:28', route:'procedure', mode:'procedure', name:'박**', acquisition:'blog', device:'mobile',
      visit:'2027.01.04 16:00', amount:275000, items:[{name:'슈링크 유니버스', option:'600샷', base:275000, price:275000, qty:1}]},
    {id:'SY-261216-03', at:'2026.12.16 13:09', route:'quick', mode:'quick', name:'강**', acquisition:'kakao', device:'mobile', topic:'얼굴 지방이식'},
    {id:'SY-261215-02', at:'2026.12.15 16:17', route:'visit', mode:'visit', name:'권**', acquisition:'youtube', device:'desktop', topic:'내원 상담', visit:'2026.12.21 15:00'},
    {id:'SY-261130-01', at:'2026.11.30 10:32', route:'procedure', mode:'procedure', name:'윤**', acquisition:'direct', device:'mobile',
      visit:'2026.12.18 10:00', amount:429000, items:[{name:'얼굴 온다 리프팅', option:'60kJ', base:462000, price:429000, qty:1}]},
    {id:'SY-261130-00', at:'2026.11.30 10:21', route:'online', mode:'cost', name:'전**', acquisition:'google', device:'mobile', topic:'비용상담'}
  ];

  const colors = {visit:1, procedure:0, online:2, quick:2, naver:3, cashdoc:4};
  const tag = r => `<span class="iq-badge iq-type-${colors[r.route]}">${esc(r.routeName)}</span>`;
  const visit = r => r.visit || (r.route === 'online' || r.route === 'quick' ? '해당 없음' : '미지정');
  const adjusted = r => r.items.some(item => item.price < item.base);
  const status = r => r.example ? '가상 예시' : '상담실 확인 대기';
  const lookup = (obj, key, fallback) => Object.hasOwn(obj, key) ? obj[key] : fallback;
  function prepare(data, example, routes, sources) {
    return data.filter(raw => raw && Object.hasOwn(routes, raw.route)).map(raw => {
      const date = new Date(raw.createdAt);
      const at = example ? raw.at : Number.isFinite(date.getTime()) ? timestamp.format(date).replaceAll('-','.') : '일시 미상';
      const origin = example && !raw.acquisition ? 'external' : raw.acquisition;
      const source = lookup(sources, origin, '미확인');
      const language = lookup(languages,raw.locale,'한국어');
      const device = raw.device === 'mobile' ? '모바일 웹' : raw.device === 'desktop' ? 'PC 웹' : '';
      const items = Array.isArray(raw.items) ? raw.items.filter(item => item && Number.isSafeInteger(item.price) && Number.isSafeInteger(item.qty)) : [];
      const mode = lookup(labels,raw.mode,'상담 신청');
      const r = {
        id:String(raw.id), example, at, route:raw.route, routeName:routes[raw.route], mode, source, origin,
        context:device ? device + ' · ' + language : '외부 채널',
        name:example ? raw.name : '', topic:example && raw.topic ? raw.topic : mode,
        visit:example ? raw.visit : [String(raw.visitDate || '').replaceAll('-','.'),raw.visitTime].filter(Boolean).join(' '),
        items, amount:Number.isSafeInteger(raw.amount) ? raw.amount : null
      };
      r.query = normalize([r.id, r.at, r.name, r.routeName, r.source, r.context, r.mode, r.topic, r.visit,
        ...items.map(item => item.name + ' ' + item.option)].join(' '));
      return r;
    });
  }
  function row(r, index) {
    const first = r.items[0];
    const extra = r.items.length > 1 ? ' 외 ' + (r.items.length - 1) + '건' : '';
    const title = first ? first.name + extra : r.topic;
    const note = first ? first.option : r.topic !== r.mode ? r.mode : '';
    return `<tr data-receipt="${esc(r.id)}" data-index="${index}">
      <td class="iq-stamp">${esc(r.at)}<small>${r.name ? esc(r.name) + ' · ' : ''}${esc(r.id)}</small></td>
      <td class="iq-kind">${tag(r)}<small>${status(r)}</small></td>
      <td class="iq-applicant">${esc(r.source)}<small>${esc(r.context)}</small></td>
      <td class="iq-topic"><strong>${esc(title)}</strong>${note ? '<small>' + esc(note) + '</small>' : ''}</td>
      <td class="iq-visit" data-label="희망 방문">${esc(visit(r))}</td>
      <td class="iq-price">${first && r.amount !== null ? '<strong>' + money(r.amount) + '</strong><small' + (adjusted(r) ? ' class="iq-promo">할인가 적용' : '>신청일 기준') + '</small>' : '<span>상담 후 결정</span>'}</td>
      <td class="iq-action"><button type="button" class="iq-icon" aria-label="${esc(r.id)} 접수 상세 보기" aria-haspopup="dialog">${icon('right')}</button></td>
    </tr>`;
  }
  function detail(r) {
    const fields = [
      ['예약 경로',r.routeName], ['최초 유입',r.source], ['접수 일시',r.at], ['희망 방문 일시',visit(r)],
      ['접수 유형',r.mode], ['접속 환경',r.context],
      ['접수 상태',r.example ? '가상 예시' : '상담실 확인 대기 (체험)'], ['스마트닥터 CRM','미전송']
    ];
    if (r.example) fields.push(['예시 신청자',r.name],['예시 휴대폰','010-****-**' + r.id.slice(-2)]);
    const priceRows = r.items.map(item => `<div class="iq-item">
      <div><strong>${esc(item.name)}</strong><small>${esc(item.option)} × ${item.qty}</small></div>
      <div>${item.base > item.price ? '<s>' + money(item.base * item.qty) + '</s>' : ''}<strong>${money(item.price * item.qty)}</strong>
      <small>개당 ${money(item.price)}</small></div></div>`).join('');
    return `<div class="iq-detail">
      <div class="iq-head"><h2 id="iq-title">접수 상세</h2>${tag(r)}
        <button type="button" class="iq-icon" autofocus aria-label="닫기" data-close>${icon('close')}</button>
      </div>
      <p class="iq-id">${esc(r.id)} · ${r.example ? '가상 예시' : '이 탭의 체험'}</p>
      <dl>${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${r.items.length ? `<h3>신청 당시 시술 및 금액</h3>${priceRows}
        <div class="iq-total">예상 합계<strong>${r.amount === null ? '미정' : money(r.amount)}</strong></div>
        <p class="iq-note">신청일 기준 금액입니다. 부가세가 포함되며 결제는 내원 시 진행합니다.</p>` :
        `<h3>상담 유형</h3><div class="iq-item"><strong>${esc(r.topic)}</strong><span>시술 및 금액은 상담 후 결정</span></div>`}
      <p class="iq-readonly">${icon('lock')}체험판에는 이름과 연락처, 작성한 상담 본문이 저장되지 않습니다.</p>
    </div>`;
  }

  window.renderInquiries = function renderInquiries(main) {
    const api = window.SYIntake;
    const routes = {...api.routes, quick:'홈페이지 하단 상담', naver:'네이버 예약', cashdoc:'캐시닥'};
    const sources = {...api.acquisitions, external:'해당 없음'};
    const trials = prepare(api.list(), false, api.routes, sources);
    const examples = prepare(sample, true, routes, sources);
    let demo = !trials.length, active = 'all', visible = [];
    main.innerHTML = `<section class="iq iq-paths" aria-labelledby="iq-heading">
      <div class="iq-path-head">
        <div class="iq-head"><h1 id="iq-heading">접수 조회</h1><span class="iq-lock">${icon('lock')}읽기 전용</span></div>
        <div class="iq-try"><a class="btn" href="../visit-booking.html">${icon('calendar')}내원상담 체험</a>
          <a class="btn" href="../procedure-booking.html">${icon('box')}시술예약 체험</a></div>
      </div>
      <p class="iq-intro">이 탭에서 신청한 체험 내역만 확인할 수 있어요. 병원과 스마트닥터에 전송되지 않습니다.</p>
      <div class="iq-switches">
        <div class="iq-switch" role="group" aria-label="접수 자료">
          <button type="button" data-set="trial">이 탭의 체험 <b>${trials.length}</b></button>
          <button type="button" data-set="sample">가상 예시 <b>${examples.length}</b></button>
        </div>
        <a href="#stats">체험 통계 ${icon('right')}</a>
      </div>
      <div class="iq-route-cards" role="group" aria-label="경로별 접수 건수"></div>
      <p class="iq-explain"></p>
      <div class="iq-panel">
        <div class="iq-tools">
          <h2><span class="iq-list-title"></span> <span aria-live="polite" class="iq-count"></span></h2>
          <label class="iq-search">${icon('search')}<input type="search" aria-label="접수번호, 신청자, 시술명 검색" placeholder="접수번호, 신청자, 시술명 검색" autocomplete="off"></label>
          <label class="iq-filter">${icon('down')}<select aria-label="접수 유형"></select></label>
          <label class="iq-filter">${icon('down')}<select aria-label="최초 유입"></select></label>
          <button type="button" class="iq-reset" aria-label="검색 및 필터 초기화" title="검색 및 필터 초기화">${icon('refresh')}</button>
        </div>
        <table aria-label="상담 및 시술예약 접수 내역">
          <thead><tr><th scope="col">접수 일시</th><th scope="col">예약 경로</th><th scope="col">최초 유입</th><th scope="col">신청 내용</th><th scope="col">희망 방문 일시</th><th scope="col">신청 금액</th><th scope="col" aria-label="상세 보기"></th></tr></thead>
          <tbody></tbody>
        </table>
        <p class="iq-empty" hidden></p>
      </div>
      <dialog class="iq-dialog" aria-labelledby="iq-title"></dialog>
    </section>`;
    const view = main.querySelector('.iq-paths');
    window.SYBookingBell?.mount(view);
    const el = s => view.querySelector(s);
    const search = el('input'), [mode, origin] = view.querySelectorAll('select');
    const cards = el('.iq-route-cards'), dialog = el('dialog'), body = el('tbody');
    const sets = [...view.querySelectorAll('[data-set]')];
    const data = () => demo ? examples : trials;
    const inGroup = (r, key) => key === 'all' || (key === 'web' ? !['naver','cashdoc'].includes(r.route) : r.route === key);

    function update() {
      const term = normalize(search.value);
      for (const button of cards.children) button.setAttribute('aria-pressed', String(button.dataset.group === active));
      visible = data().filter(r => inGroup(r, active) && (!mode.value || r.mode === mode.value)
        && (!origin.value || r.origin === origin.value) && r.query.includes(term));
      el('.iq-count').textContent = visible.length + '건';
      el('.iq-empty').hidden = visible.length > 0;
      el('.iq-empty').textContent = data().length ? '조건에 맞는 접수 내역이 없습니다.' :
        '아직 체험한 내역이 없어요. 위의 내원상담 또는 시술예약 체험을 이용해 보세요.';
      body.innerHTML = visible.map(row).join('');
    }
    function reset() {
      active = 'all';
      search.value = mode.value = origin.value = '';
      update();
    }
    function setData(useExamples) {
      demo = useExamples;
      for (const button of sets) button.setAttribute('aria-pressed', String((button.dataset.set === 'sample') === demo));
      const groups = demo ? {all:'전체 예시', web:'홈페이지', naver:'네이버 예약', cashdoc:'캐시닥'}
                          : {all:'전체 체험', visit:'내원상담예약', procedure:'시술예약', online:'온라인상담'};
      cards.innerHTML = Object.entries(groups).map(([key,label]) =>
        `<button type="button" data-group="${key}"><span>${label}</span>
          <strong>${data().filter(r => inGroup(r,key)).length}<span>건</span></strong></button>`).join('');
      el('.iq-explain').textContent = demo
        ? '모든 내역이 가상 예시입니다. 네이버에서 홈페이지로 들어와 신청한 경우 예약 경로는 홈페이지입니다.'
        : '예약 경로는 신청한 화면, 최초 유입은 이 탭에서 처음 홈페이지에 들어온 경로입니다.';
      el('.iq-list-title').textContent = demo ? '예시 내역' : '체험 내역';
      const types = Object.values(labels).filter(x=>demo || x !== labels.quick);
      mode.replaceChildren(new Option('전체 유형',''), ...types.map(text => new Option(text,text)));
      origin.replaceChildren(new Option('전체 유입',''), ...Object.entries(demo ? sources : api.acquisitions).map(([key,label])=>new Option(label,key)));
      reset();
    }
    for (const button of sets) button.addEventListener('click',()=>setData(button.dataset.set === 'sample'));
    cards.addEventListener('click', event=>{
      const button=event.target.closest('[data-group]');
      if (button) { active=button.dataset.group; update(); }
    });
    search.addEventListener('input', update);
    mode.addEventListener('change', update);
    origin.addEventListener('change', update);
    el('.iq-reset').addEventListener('click', reset);
    body.addEventListener('click', event=>{
      const tr = event.target.closest('tr');
      if (!tr) return;
      tr.querySelector('button').focus({preventScroll:true});
      dialog.innerHTML = detail(visible[Number(tr.dataset.index)]);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('click', event=>{
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    setData(demo);
  };
  // A cached admin page may be restored after completing a preview in the same tab.
  window.addEventListener('pageshow', event => {
    const panel = document.querySelector('#main > .iq-paths');
    if (event.persisted && panel) window.renderInquiries(panel.parentElement);
  });
})();




;
(() => {
'use strict';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number(x||0).toLocaleString('ko-KR');
const icon=k=>'<svg class="ico" aria-hidden="true"><use href="#icon-'+k+'"/></svg>';
const channels={direct:'직접 방문',naver:'네이버',kakao:'카카오',instagram:'인스타그램',youtube:'유튜브',google:'구글',blog:'블로그',other:'기타'};
const status={active:'활동',suspended:'이용 정지',withdrawn:'탈퇴',pending:'승인 대기',hidden:'비공개',public:'공개',private:'비공개 상담'};
const counts=(rows,key)=>rows.reduce((s,r)=>s+(key===r.event?r.hits:0),0);
const time=s=>e(s?.slice(0,16).replace('T',' ')||'—');
const button=(label,method,cls='')=>'<button class="btn '+cls+'" data-op="'+method+'">'+label+'</button>';
const outside=(url,label)=>'<a class="btn" href="'+url+'">'+label+icon('offsite')+'</a>';
const blank=s=>'<p class="op-blank">'+s+'</p>';
const section=(heading,html,link='')=>'<section class="op-card"><div class="op-head"><h2>'+heading+'</h2>'+link+'</div>'+html+'</section>';
const jump=(key,label)=>'<a class="op-jump" href="#'+key+'">'+label+icon('right')+'</a>';
const pill=(state,label)=>'<span class="op-pill '+state+'">'+(label||status[state])+'</span>';
const menus={dashboard:'오늘의 현황',members:'회원 관리',board:'게시판 관리',stats:'통계 · 마케팅'};
const metrics=(list)=>'<div class="op-metrics">'+list.map(([name,value,ico,foot])=>'<section class="op-card"><div>'+name+icon(ico)+'</div><strong>'+n(value)+'</strong><small>'+foot+'</small></section>').join('')+'</div>';
function breakdown(data, title, unit){
 const list=Object.entries(data).sort((a,b)=>b[1]-a[1]).slice(0,8);
 return section(title,list.length?'<ol class="op-ranks">'+list.map(([label,val])=>'<li><div>'+e(label)+'<b>'+n(val)+unit+'</b></div><span><i style="width:'+100*val/list[0][1]+'%"></i></span></li>').join('')+'</ol>':blank('선택한 기간에 집계된 기록이 없어요.'));
}
function chart(d){
 const values=Array.from({length:d.days},(_,i)=>{
  const day=new Date(Date.parse(d.first)+i*86400000).toISOString().slice(0,10);
  return [day,counts(d.traffic.filter(r=>r.day===day),'view')];
 });
 const max=Math.max(1,...values.map(v=>v[1]));
 return section('일별 페이지 조회', '<div class="op-chart" style="--days:'+d.days+'">'+values.map(([day,value],i)=>{
  const label=d.days===7||i===0||i===d.days-1||i%Math.ceil(d.days/5)===0;
  return '<div aria-label="'+day+' '+value+'회" title="'+day+' · '+value+'회"><i style="height:'+value/max*100+'%">'+(d.days===7?'<b>'+n(value)+'</b>':'')+'</i>'+(label?'<small>'+day.slice(5).replace('-','/')+'</small>':'')+'</div>';
 }).join('')+'</div>','<small>최근 '+d.days+'일 · 총 '+n(counts(d.traffic,'view'))+'회</small>');
}
// Count applications by KST submission date. Do not mix page-view events with applications.
function routeRows(from,to) {
 return window.SYIntake.list().filter(r=>{
   const day=new Date(Date.parse(r.createdAt)+32400000).toISOString().slice(0,10);
   return day>=from && day<=to;
 });
}
function routePanel(from,to,compact){
 const api=window.SYIntake, rows=routeRows(from,to);
 const group=rs=>['visit','procedure','online'].map(route=>rs.filter(r=>r.route===route).length);
 const totals=group(rows);
 const summary=[['내원상담예약',totals[0]],['시술예약',totals[1]],['온라인상담',totals[2]]];
 const counts=summary.map(([k,v],i)=>'<div><span><i></i>'+k+'</span><strong>'+n(v)+'<small>건</small></strong></div>').join('');
 const head='<div class="sr-head"><h2>'+(compact?'오늘의 홈페이지 접수':'홈페이지 접수 경로')+'</h2><span>이 탭의 체험</span>'+jump('inquiries','접수 조회')+'</div>';
 const card='<div class="sr-cards">'+counts+'</div>';
 const info='<p class="sr-note">신청일 기준 · 가상 예시와 외부 플랫폼 예약 제외 · 스마트닥터 미전송</p>';
 if(compact)return '<section class="op-card sr-report">'+head+card+info+'</section>';
 const matrix=Object.entries(api.acquisitions).map(([id,label])=>{
    const visits=rows.filter(r=>r.acquisition===id);
    return [label,...group(visits),visits.length];
 }).filter(r=>r[4]).sort((a,b)=>b[4]-a[4]);
 const data=[['최초 유입',...summary.map(s=>s[0]),'접수 합계'],...matrix,['합계',...totals,rows.length]];
 const short=['최초 유입','내원<br>상담','시술<br>예약','온라인<br>상담','합계'];
 const headers=data[0].map((k,i)=>'<th scope="col" aria-label="'+k+'"><span class="sr-full">'+k+'</span><span class="sr-mini" aria-hidden="true">'+short[i]+'</span></th>').join('');
 const line=r=>'<tr><th scope="row">'+e(r[0])+'</th>'+r.slice(1).map(v=>'<td>'+n(v)+'</td>').join('')+'</tr>';
 const table=matrix.length?'<div class="op-scroll"><table aria-label="최초 유입별 홈페이지 접수"><thead><tr>'+headers+'</tr></thead><tbody>'+matrix.map(line).join('')+'</tbody><tfoot>'+line(data[data.length-1])+'</tfoot></table></div>':
 '<div class="sr-none">아직 이 기간에 체험한 접수가 없습니다. <a href="../visit-booking.html">내원상담예약 체험 →</a></div>';
 const csv='\uFEFF'+data.map(row=>[from,to,...row].join(',')).join('\r\n').replace(from+','+to+',','시작일,종료일,');
 const exportLink='<a class="btn" download="slimyoung-routes-'+from+'-'+to+'.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent(csv)+'">경로별 CSV 저장</a>';
 return '<section class="op-card sr-report">'+head+card+
 '<div class="sr-sub"><strong>최초 유입별 신청 내역</strong>'+exportLink+'</div>'+table+
 '<p class="sr-desc">첫 방문 링크의 utm_source 또는 이전 사이트를 기준으로 분류합니다. 네이버에서 홈페이지로 들어와 신청하면 최초 유입은 네이버, 예약 경로는 홈페이지로 기록됩니다.</p>'+info+'</section>';
}


function dashboard(d){
 const rows=d.traffic.filter(r=>r.day===d.today);
 const list=[['board','승인 대기 후기',d.waiting.review],['board','미답변 상담',d.waiting.qna],['members','활동 회원',d.active],['products','판매 중인 시술',d.visible],['hero','게시 중인 콘텐츠',d.published]];
 const quick=[['hero','메인 대문','panel'],['fees','수가표','list'],['event','이벤트','gift'],['youtube','유튜브','play'],['popup','팝업','copy'],['backups','백업 및 복구','archive']];
 return metrics([['페이지 조회',counts(rows,'view'),'eye','홈페이지 · 예약 · 게시판'],['온라인 상담',d.questions,'board','비공개 게시판 신규 글'],['홈페이지 예약 신청',routeRows(d.today,d.today).filter(x=>x.route!=='online').length,'calendar','이 탭의 체험 · 내원상담과 시술'],['신규 회원',d.joined,'person','오늘 가입한 계정']])+
 routePanel(d.today,d.today,true)+'<div class="op-pair wide">'+chart(d)+section('운영 현황',list.map(([key,name,value])=>'<a href="#'+key+'" class="op-task">'+name+'<b>'+n(value)+'</b>'+icon('right')+'</a>').join(''))+'</div>'+
 '<div class="op-pair wide">'+section('빠른 관리','<div class="op-quick">'+quick.map(([key,name,ico])=>'<a href="#'+key+'">'+icon(ico)+name+'</a>').join('')+'</div>',outside('/slimyoung-main-preview/admin/community.html','회원 게시판'))+
 section('게시 예정',d.scheduled.length?d.scheduled.map(r=>'<a class="op-task" href="#'+e(r.kind)+'"><small>'+e(r.start.slice(5))+'</small>'+e(r.title)+'</a>').join(''):blank('예약 게시할 콘텐츠가 없어요.'),jump('event','이벤트'))+'</div>';
}
function stats(d){
 const rows=d.traffic, views={},product={};
 for(const r of rows){
   if(r.event==='view')views[channels[r.source]]=(views[channels[r.source]]||0)+r.hits;
   if(r.event==='product'){
    const name=d.products[r.item]||'이전 시술';
    product[name]=(product[name]||0)+r.hits;
   }
 }
 const summary=Object.entries(channels).map(([key,name])=>{
  const rs=rows.filter(r=>r.source===key);
  return [name,...['view','consult','book','complete'].map(s=>counts(rs,s))];
 }).filter(r=>r.slice(1).some(Boolean));
 const th=['유입 경로','페이지 조회','상담 클릭','예약 화면 조회','체험 완료'];
 const table='<div class="op-scroll"><table><thead><tr>'+th.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+summary.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const csv='\uFEFF'+[th,...summary].map(r=>r.join(',')).join('\r\n');
 return routePanel(d.first,d.today,false)+metrics([['페이지 조회',counts(rows,'view'),'eye','관리자 미리보기 기준'],['상담 클릭',counts(rows,'consult'),'board','전화 · 상담 버튼'],['예약 화면 조회',counts(rows,'book'),'calendar','가격 미리보기 제외'],['시술예약 완료 화면',counts(rows,'complete'),'check','관리자 미리보기만 집계']])+
 chart(d)+'<div class="op-pair">'+breakdown(views,'유입 경로별 조회','회')+breakdown(product,'인기 시술 · 옵션 열람','회')+'</div>'+
 section('관리자 미리보기 유입 경로별 행동',table+'<p>이 표는 관리자 미리보기에서 마지막으로 지정한 utm_source 기준의 화면 이용 횟수입니다. 위의 홈페이지 신청 건수와 중복 합산하지 않습니다.</p>',
 '<a class="btn" download="slimyoung-'+d.today+'.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent(csv)+'">CSV 저장</a>')+
 section('홈페이지 유입 테스트 링크','<p>아래 주소를 새 탭에 붙여 넣고 신청을 체험하세요. 완료 후 같은 탭에서 접수 조회로 이동하면 최초 유입을 확인할 수 있습니다.</p><div class="op-actions"><select id="opChannel" aria-label="유입 경로">'+Object.entries(window.SYIntake.acquisitions).filter(([k])=>!['direct','other'].includes(k)).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><input id="opLink" readonly aria-label="테스트 주소">'+button('주소 복사','copy')+'</div>');
}
function members(list){
 if(!list.length)return blank('조건에 맞는 회원이 없어요. 회원 게시판에서 테스트 계정을 만들 수 있어요.');
 return '<div class="op-scroll"><table><thead><tr><th>회원 · 아이디</th><th>가입일 · 경로</th><th>체험 확인</th><th>수신 동의 체험</th><th>상태</th><th>계정 관리</th></tr></thead><tbody>'+
 list.map(r=>'<tr data-id="'+e(r.id)+'"><td><strong>'+e(r.nick)+'</strong><small>'+e(r.login)+'</small></td><td>'+time(r.joined)+'<small>'+channels[r.source]+'</small></td><td>'+time(r.agreed)+'</td><td>'+(r.marketing?time(r.marketing):'—')+'</td><td>'+pill(r.state)+'</td><td>'+(r.state==='withdrawn'?'—':button(r.state==='active'?'이용 정지':'정지 해제','toggle')+' '+button('탈퇴','withdraw','op-danger'))+'</td></tr>').join('')+'</tbody></table></div>';
}
function board(list){
 return list.map(r=>{
 const q=r.kind==='qna';
 return '<details class="op-post" data-id="'+e(r.id)+'"><summary>'+pill(r.state)+
 '<b>'+(r.pinned?'[고정] ':'')+e(r.title)+'</b><small>'+e(r.nick)+' · '+time(r.created)+'</small>'+pill(r.answer?'active':'hidden',r.answer?'답변 완료':'미답변')+'</summary>'+
 '<div class="op-postbody"><p>'+e(r.body)+'</p>'+
 (q?'<p>이 탭의 체험 회원과 관리자에게만 표시됩니다. 실제 상담 정보는 입력하지 마세요.</p>':'<label>후기 공개 설정 <select name="state">'+['pending','public','hidden'].map(k=>'<option value="'+k+'" '+(r.state===k?'selected':'')+'>'+status[k]+'</option>').join('')+'</select></label> <label><input type="checkbox" name="pin" '+(r.pinned?'checked':'')+'> 공개 시 상단 고정</label>')+
 '<label class="op-answer">관리자 답변<textarea rows="4" maxlength="3000" placeholder="답변을 입력하세요.">'+e(r.answer)+'</textarea></label><div class="op-actions">'+button('저장','moderate','primary')+button('게시글 삭제','delete','op-danger')+'</div></div></details>';
 }).join('')||blank('조건에 맞는 게시글이 없어요.');
}
window.renderOps=async(mount,key)=>{
 const $=q=>mount.querySelector(q);
 mount.className='op';
 let d,days=7,filter='',search='',busy=false,seq=0;
 function alertUser(msg,ok=false){
  const el=$('.op-result');
  el.textContent=msg;el.classList.toggle('op-ok',ok);el.scrollIntoView({block:'nearest'});
 }
 function filtered(){
  const isMembers=key==='members';
  const rows=isMembers?d.members:d.posts;
  const items=rows.filter(r=>!filter||r.state===filter||r.kind===filter||(filter==='waiting'&&!r.answer&&r.kind==='qna')).filter(r=>
    [r.login,r.nick,r.title,r.body,r.answer].some(s=>s?.toLowerCase().includes(search.toLowerCase())));
  $('#opList').innerHTML=isMembers?members(items):board(items);
  $('#opCount').textContent=n(items.length)+'건';
 }
 function catalogue(){
  const isMembers=key==='members';
  const options=isMembers?{active:'활동',suspended:'이용 정지',withdrawn:'탈퇴'}:{waiting:'미답변 상담',qna:'온라인 상담',review:'시술 후기',pending:'승인 대기',public:'공개 후기',hidden:'비공개 후기'};
  return section(isMembers?'가입 회원':'시술 후기 · 온라인 상담','<div class="op-actions"><select aria-label="상태 필터" id="opFilter"><option value="">전체 보기</option>'+Object.entries(options).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><input type="search" id="opSearch" placeholder="'+(isMembers?'아이디, 닉네임 검색':'제목, 작성자, 본문, 답변 검색')+'" aria-label="검색"><small id="opCount"></small></div><div id="opList"></div>',outside('/slimyoung-main-preview/admin/community.html','회원 게시판'));
 }
 async function load(msg){
  const version=++seq;
  const r=await window.demoFetch('/api/ops?view='+key+'&days='+days,{cache:'no-store'});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'조회할 수 없습니다.');
  if(version!==seq||!mount.isConnected)return;
  d=data;
  const tools=key==='stats'?'<select id="opDays" aria-label="통계 기간">'+[7,30,90].map(i=>'<option value="'+i+'" '+(i===days?'selected':'')+'>최근 '+i+'일</option>').join('')+'</select>':key==='dashboard'?outside('/slimyoung-main-preview/admin/home.html','홈페이지 열기'):'';
  const desc={dashboard:d.today+' · 한국 시간 기준 · 예시 데이터와 이 탭의 체험 기록',stats:d.first+' ~ '+d.today+' · 이 탭에서 체험한 행동만 집계됩니다.',members:'예시 회원과 이 탭에서 만든 별칭을 관리합니다. 실제 회원 정보가 아닙니다.',board:'예시 게시물입니다. 이 탭에서만 후기를 승인하거나 답변을 작성할 수 있습니다.'};
  mount.innerHTML='<div class="op-head op-title"><div><h1>'+menus[key]+'</h1><p>'+desc[key]+'</p></div><div class="op-actions">'+tools+button(icon('refresh')+'새로고침','refresh')+'</div></div><div class="op-result" role="status"></div>'+
    (key==='dashboard'?dashboard(d):key==='stats'?stats(d):catalogue());
  if(key==='dashboard')$('.op-title').after(window.syCountries.shortcuts());
  if($('#opSearch')){
   $('#opSearch').value=search;$('#opFilter').value=filter;
   $('#opSearch').oninput=ev=>{search=ev.target.value;filtered()};
   $('#opFilter').onchange=ev=>{filter=ev.target.value;filtered()};filtered();
  }
  if($('#opDays')){
   $('#opDays').onchange=ev=>{days=Number(ev.target.value);load().catch(err=>alertUser(err.message))};
   const update=()=>$('#opLink').value=location.origin+'/slimyoung-main-preview/?utm_source='+$('#opChannel').value;
   $('#opChannel').onchange=update;update();
  }
  if(msg)alertUser(msg,true);
 }
 mount.onclick=async ev=>{
  const b=ev.target.closest('button[data-op]');if(!b||busy)return;
  const action=b.dataset.op,row=b.closest('[data-id]'),id=row?.dataset.id;
  busy=true;b.disabled=true;
  try{
   if(action==='refresh'){await load('최신 내용으로 새로고침했습니다.');return}
   if(action==='copy'){await navigator.clipboard.writeText($('#opLink').value);alertUser('테스트 주소를 복사했습니다.',true);return}
   let data;
   if(key==='members'){
    const m=d.members.find(r=>r.id===id);
    const state=action==='withdraw'?'withdrawn':m.state==='active'?'suspended':'active';
    if(state==='withdrawn'){
     if(prompt(m.nick+' 님의 계정과 게시물이 삭제됩니다. 진행하려면 탈퇴를 입력하세요.')!=='탈퇴')return;
    }else if(!confirm(m.nick+' 님의 계정을 '+status[state]+' 상태로 변경할까요?'+(state==='suspended'?' 기존 공개 후기는 게시판에서 별도로 숨길 수 있습니다.':'')))return;
    data={action:'member',id,previous:m.state,state,confirm:state==='withdrawn'?'탈퇴':''};
   }else{
    const p=d.posts.find(r=>r.id===id);
    if(action==='delete'&&!confirm('글과 답변을 함께 삭제할까요?'))return;
    data={action,id,version:p.version,answer:row.querySelector('textarea').value,state:row.querySelector('select')?.value||'private',pinned:!!row.querySelector('input')?.checked,confirm:action==='delete'?'삭제':''};
   }
   const r=await window.demoFetch('/api/ops',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Token':d.token},body:JSON.stringify(data)});
   if(!r.ok)throw Error((await r.json()).error||'저장할 수 없습니다.');
   await load(action==='delete'?'삭제했습니다.':'변경사항을 저장했습니다.');
  }catch(err){alertUser(err.message)}finally{busy=false;b.disabled=false}
 };
 await load();
};
})();

;
// Products use the same revision and prices as the fee sheet and booking preview.
(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const plus = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';
  const fmt = n => n.toLocaleString('ko-KR') + '원';
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const blankPhoto = window.demoProductDefault;
  const markets = {ko:'한국', ja:'일본', zh:'중국', en:'영어권'};
  const selectedSite = () => window.SYMarket?.admin?.() || 'all';

  async function request(snapshot, change) {
    const response = await window.demoFetch('/api/products', {
      cache:'no-store', mode:'same-origin', redirect:'error',
      ...(change ? {
        method:'POST',
        headers:{'Content-Type':'application/json','X-Admin-Token':snapshot.token},
        body:JSON.stringify({...change, revision:snapshot.revision})
      } : {})
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error || '시술 목록을 확인해 주세요.'), {status:response.status});
    const site=selectedSite();
    if (markets[site]) for (const item of data.items) for (const option of item.options) {
      option.promo=option.sitePromos[site];
      option.price=option.promo ?? option.base;
    }
    return data;
  }

  function details(item) {
    return `<div class="prd-details">${item.options.map(o => `<div>
      <span>${esc(o.name)}</span><span>${o.promo != null ? `<del>${fmt(o.base)}</del>` : ''}<b>${fmt(o.price)}</b></span>
    </div>`).join('')}</div>`;
  }

  function card(item) {
    const min = Math.min(...item.options.map(o => o.price));
    const varies = item.options.some(o => o.price !== min);
    return `<article class="prd-card${item.visible ? '' : ' is-hidden'}" data-id="${esc(item.id)}">
      <div class="prd-photo"><img src="${esc(item.photo)}" alt="" loading="lazy">
       ${item.visible ? '' : '<span>숨김</span>'}</div>
      <div class="prd-info"><small>${esc(item.category)}</small>
       <h2>${esc(item.name)}</h2>
       <div class="prd-languages">${item.sites.length===4?'전체 사이트':item.sites.map(k=>markets[k]).join(' · ')}</div>
       <div class="prd-cost"><b>${fmt(min)}${varies ? '~' : ''}</b>${item.minimum ? `<span>1줄 기준 · 최소 ${item.minimum}줄</span>` : ''}</div>
       <details><summary>옵션 ${item.options.length}개 ${icon('down')}</summary>${details(item)}</details>
      </div>
      <div class="prd-actions">
        <button type="button" data-task="edit" aria-label="${esc(item.name)} 정보 수정">정보 수정</button>
        <button type="button" data-task="${item.visible ? 'hide' : 'restore'}"
          aria-label="${esc(item.name)} ${item.visible ? '숨기기' : '복구'}">${item.visible ? '숨기기' : '복구'}</button>
      </div></article>`;
  }

  const optionRow = () => `<div class="prd-option">
    <input class="prd-option-name" required maxlength="60" placeholder="예) 1회" aria-label="옵션명">
    <label><input class="prd-option-price" required inputmode="numeric" maxlength="11" placeholder="정가" aria-label="정가"><span>원</span></label>
    <button type="button" class="iconbtn" data-remove aria-label="옵션 삭제">${icon('close')}</button>
  </div>`;

  function editor(item, categories) {
    const choices = item?.sites || (markets[selectedSite()] ? [selectedSite()] : Object.keys(markets));
    return `<div class="prd-editor">
      <div class="prd-fields"><label>시술명<input id="productName" autofocus required maxlength="60" autocomplete="off"
        placeholder="시술명을 입력해 주세요" value="${esc(item?.name)}"></label>
      <label>분류<select id="productCategory" required ${item ? 'disabled' : ''}>
        <option value="">분류 선택</option>${categories.map(cat =>
          `<option ${cat === item?.category ? 'selected' : ''}>${esc(cat)}</option>`).join('')}
      </select></label></div>
      <fieldset class="prd-sites"><legend>표시할 사이트</legend>
        <label><input type="checkbox" id="productSitesAll" ${choices.length===4?'checked':''}>전체</label>
        ${Object.entries(markets).map(([k,title])=>`<label><input type="checkbox" name="site" value="${k}" ${choices.includes(k)?'checked':''}>${title}</label>`).join('')}
      </fieldset>
      <div class="prd-upload"><img id="productPreview" src="${esc(item?.photo || blankPhoto)}" alt="대표 사진 미리보기">
        <div><b>대표 사진</b><p>JPG, PNG, WebP · 최대 1MB</p>
        <div class="prd-upload-actions">
          <button class="btn" id="productPick" type="button">사진 ${item ? '교체' : '선택'}</button>
          <button class="btn text" id="productUndo" type="button" hidden>선택 취소</button>
        </div>
        <input id="productImage" type="file" accept="image/jpeg,image/png,image/webp" hidden></div>
      </div>
      ${item ? `<div class="prd-option-head"><b>가격 옵션</b><span>부가세 포함</span></div>
        ${details(item)}<p>가격과 월별 할인가는 시술 가격 또는 수가표에서 수정할 수 있습니다.</p>` :
        `<div class="prd-option-head"><b>가격 옵션</b><span>정가 · 부가세 포함</span>
          <button type="button" id="productOptionAdd" class="btn text">${plus}옵션 추가</button></div>
         <div id="productOptions">${optionRow()}</div>
         <p>등록하면 시술예약, 가격 관리, 수가표에 함께 표시됩니다. 등록 후에는 옵션명과 분류를 변경할 수 없습니다.</p>`}
    </div>`;
  }

  function checkPrice(value) {
    if (!/^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})$/.test(value.trim())) return null;
    const price = Number(value.replaceAll(',',''));
    return price > 0 ? price : null;
  }

  async function imageData(file) {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || !file.size || file.size > 1024*1024)
      throw Error('1MB 이하의 JPG, PNG 또는 WebP 파일을 선택해 주세요.');
    const data = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error('이미지 파일을 읽을 수 없습니다.'));
      reader.readAsDataURL(file);
    });
    const test = new Image();
    test.src = data;
    try { await test.decode(); } catch { throw Error('이미지 내용을 확인해 주세요.'); }
    return data;
  }

  window.renderProducts = async mount => {
    const root = document.createElement('section');
    root.className = 'prd-screen';
    root.setAttribute('aria-label','시술 상품 관리');
    root.innerHTML = '<p role="status" class="ap-loading">시술 상품 불러오는 중…</p>';
    mount.replaceChildren(root);
    let data = await request();
    if (!root.isConnected) return;
    root.innerHTML = `<header class="heading"><div><h1>시술 상품 관리</h1>
      <p>예약 화면에 표시할 시술과 대표 사진을 관리합니다.</p></div>
      <div class="prd-tools"><a class="btn" href="/slimyoung-main-preview/admin/procedure-booking.html">예약 미리보기 ${icon('offsite')}</a>
      <button type="button" class="btn primary" id="productAdd">${plus}상품 등록</button></div></header>
      <div class="prd-bar">
        <div id="productTabs" role="group" aria-label="상품 상태"></div>
        <div class="prd-tools"><select id="productFilter" aria-label="분류 필터"><option value="">전체 분류</option>
        ${data.categories.map(cat => `<option>${esc(cat)}</option>`).join('')}</select>
        <label class="prd-search">${icon('search')}<input id="productQuery" type="search" placeholder="시술명, 옵션 검색" aria-label="시술명, 옵션 검색"></label></div>
      </div>
      <div class="prd-meta"><span id="productCount" role="status"></span><span>${Number(data.month.slice(5))}월 ${markets[selectedSite()]||'한국'} 적용가 · 부가세 포함</span></div>
      <div id="productCards"></div>
      <div id="productNote" role="status" hidden></div>
      <dialog id="productDialog" aria-labelledby="productTitle"></dialog>`;
    const $ = selector => root.querySelector(selector);
    const modal = $('#productDialog');
    let status = 'all', timer;
    const matches = (item, tab) => tab === 'all' || (tab === 'active') === item.visible;
    function draw() {
      const site=selectedSite(), scoped=data.items.filter(p=>!markets[site]||p.sites.includes(site));
      const category = $('#productFilter').value, term = norm($('#productQuery').value);
      $('#productTabs').innerHTML = [['all','전체'], ['active','게시 중'], ['hidden','숨김']].map(([key, title]) =>
        `<button type="button" data-state="${key}" aria-pressed="${status===key}">${title} <b>${scoped.filter(item => matches(item,key)).length}</b></button>`).join('');
      const items = scoped.filter(item => matches(item,status) &&
        (!category || category === item.category) &&
        norm([item.name,item.category,...item.options.map(o => o.name)].join(' ')).includes(term));
      $('#productCount').textContent = '상품 ' + items.length + '개 · 옵션 ' +
        items.reduce((n,item) => n + item.options.length,0) + '개';
      $('#productCards').innerHTML = items.map(card).join('') ||
        '<div class="prd-empty"><b>해당하는 상품이 없습니다.</b><button class="btn text" data-task="reset">전체 상품 보기</button></div>';
    }
    function reset() {
      status = 'all';
      $('#productFilter').value = $('#productQuery').value = '';
    }
    function open(action, item) {
      const creating = action === 'create', editing = creating || action === 'edit';
      const hiding = action === 'hide';
      const title = creating ? '시술 상품 등록' : editing ? '시술 정보 수정' : hiding ? '시술 상품 숨기기' : '시술 상품 복구';
      const submitLabel = creating ? '등록하기' : editing ? '저장하기' : hiding ? '숨기기' : '복구하기';
      let photo, reading = false, busy = false;
      modal.classList.toggle('prd-short', !editing);
      modal.innerHTML = `<form autocomplete="off"><header><h2 id="productTitle">${title}</h2>
        <button class="iconbtn" type="button" data-close aria-label="닫기">${icon('close')}</button></header>
        <div class="prd-form-body">${editing ? editor(item,data.categories) :
          `<strong>${esc(item.name)}</strong><p>${hiding ?
            '모든 사이트의 시술예약과 가격 관리, 수가표에서 숨깁니다. 한 사이트에서만 내리려면 정보 수정에서 표시할 사이트를 바꾸세요. 가격과 변경 이력은 유지됩니다.' :
            '저장된 가격과 옵션으로 시술예약, 가격 관리, 수가표에 다시 표시합니다.'}</p>
          ${details(item)}`}</div>
        <div role="alert" id="productError"></div>
        <footer><button class="btn" type="button" data-close>취소</button>
          <button class="btn primary" type="submit" id="productSubmit">${submitLabel}</button></footer></form>`;
      const submit = $('#productSubmit'), form = modal.querySelector('form'), error = $('#productError');
      const disable = value => {
        busy = value;
        for (const el of form.elements) {
          if (value) el.dataset.wasDisabled = String(el.disabled);
          el.disabled = value || el.dataset.wasDisabled === 'true';
        }
      };
      modal.oncancel = event => { if (busy) event.preventDefault(); };
      for (const button of modal.querySelectorAll('[data-close]')) button.onclick = () => { if (!busy) modal.close(); };
      if (editing) {
        const all=$('#productSitesAll'), boxes=[...form.querySelectorAll('[name=site]')];
        all.onchange=()=>{for(const input of boxes)input.checked=all.checked};
        for (const input of boxes) input.onchange=()=>{all.checked=boxes.every(b=>b.checked)};
        const file = $('#productImage'), preview = $('#productPreview'), undo = $('#productUndo');
        $('#productPick').onclick = () => file.click();
        undo.onclick = () => {
          photo = undefined;
          file.value = '';
          preview.src = item?.photo || blankPhoto;
          error.textContent = '';
          undo.hidden = true;
        };
        file.onchange = async () => {
          if (!file.files.length || busy || reading) return;
          reading = true;
          submit.disabled = undo.disabled = $('#productPick').disabled = true;
          const pick = $('#productPick');
          error.textContent = '';
          try {
            photo = await imageData(file.files[0]);
            preview.src = photo;
            undo.hidden = false;
          } catch (e) {
            file.value = '';
            error.textContent = e.message;
          } finally {
            reading = false;
            submit.disabled = undo.disabled = pick.disabled = false;
          }
        };
      }
      if (creating) {
        const options = $('#productOptions'), add = $('#productOptionAdd');
        const count = () => {
          add.disabled = options.children.length >= 24;
          for (const b of options.querySelectorAll('[data-remove]')) b.disabled = options.children.length <= 1;
        };
        add.onclick = () => {
          options.insertAdjacentHTML('beforeend', optionRow());
          count();
          options.lastElementChild.querySelector('input').focus();
        };
        options.onclick = event => {
          const b = event.target.closest('[data-remove]');
          if (!b || b.disabled) return;
          b.closest('.prd-option').remove();
          count();
        };
        options.onfocusout = event => {
          if (!event.target.matches('.prd-option-price')) return;
          const amount = checkPrice(event.target.value);
          if (amount) event.target.value = amount.toLocaleString('ko-KR');
        };
        count();
      }
      form.onsubmit = async event => {
        event.preventDefault();
        if (busy || reading) return;
        error.textContent = '';
        const change = {action: action === 'edit' ? 'update' : action};
        if (item) change.id = item.id;
        if (editing) {
          change.sites=[...form.querySelectorAll('[name=site]:checked')].map(b=>b.value);
          if (!change.sites.length) {error.textContent='표시할 사이트를 하나 이상 선택해 주세요.';return;}
          change.name = $('#productName').value.trim();
          if (!change.name) {
            $('#productName').focus();
            error.textContent = '시술명을 입력해 주세요.';
            return;
          }
          if (photo !== undefined) change.image = photo;
        }
        if (creating) {
          change.category = $('#productCategory').value;
          change.options = [];
          for (const line of form.querySelectorAll('.prd-option')) {
            const name = line.querySelector('.prd-option-name'), price = line.querySelector('.prd-option-price');
            const amount = checkPrice(price.value);
            if (!name.value.trim() || !amount) {
              error.textContent = '옵션명과 1~999,999,999원 사이의 정가를 입력해 주세요.';
              (!name.value.trim() ? name : price).focus();
              return;
            }
            change.options.push({name:name.value.trim(), price:amount});
          }
        }
        disable(true);
        try {
          data = await request(data,change);
          if (!root.isConnected) return;
          modal.close();
          if (creating) reset();
          draw();
          const target = root.querySelector('.prd-card[data-id="' + CSS.escape(data.id) + '"]');
          if (target) {
            target.scrollIntoView({block:'nearest'});
            target.querySelector('button').focus({preventScroll:true});
          }
          const note = $('#productNote');
          note.textContent = creating ? '시술 상품을 등록했습니다.' : editing ? '상품 정보를 저장했습니다.' :
            hiding ? '시술 상품을 숨겼습니다.' : '시술 상품을 복구했습니다.';
          note.hidden = false;
          clearTimeout(timer);
          timer = setTimeout(() => { note.hidden = true; }, 2800);
        } catch (e) {
          disable(false);
          error.textContent = e.message;
          if (e.status === 409) {
            const reload = document.createElement('button');
            reload.className = 'btn text';
            reload.type = 'button';
            reload.textContent = '목록 다시 불러오기';
            reload.onclick = () => location.reload();
            error.append(reload);
          }
        }
      };
      modal.showModal();
    }
    $('#productAdd').onclick = () => open('create');
    $('#productTabs').onclick = event => {
      const button = event.target.closest('[data-state]');
      if (!button) return;
      status = button.dataset.state;
      draw();
      $('#productTabs [aria-pressed=true]').focus({preventScroll:true});
    };
    $('#productFilter').onchange = draw;
    $('#productQuery').oninput = draw;
    $('#productCards').onclick = event => {
      const button = event.target.closest('[data-task]');
      if (!button) return;
      if (button.dataset.task === 'reset') { reset(); draw(); return; }
      const uid = button.closest('.prd-card').dataset.id;
      open(button.dataset.task, data.items.find(p => p.id === uid));
    };
    draw();
  };
})();

;
(() => {
'use strict';
const $=(q,owner=document)=>owner.querySelector(q);
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#icon-'+name+'"/></svg>';
const channel=null;
async function api(path,body){
 const reply=await window.demoFetch('/api/'+path,body?{method:'POST',body:JSON.stringify(body)}:{});
 const data=await reply.json();if(!reply.ok)throw Error(data.error);return data;
}
window.startAdmin=callback=>{
 const leave=document.createElement('button');
 leave.id='accessLogout';leave.title='체험 종료';leave.setAttribute('aria-label','체험 종료');
 leave.innerHTML=icon('lock')+'<span>체험 종료</span>';
 function enter(){
   $('#accessGate')?.remove();document.body.classList.remove('access-pending');
   $('.topline').append(leave);callback();
 }
 leave.onclick=()=>{
   if(!confirm('관리자 체험을 종료할까요? 이 탭을 닫기 전까지 예시 데이터가 유지됩니다.'))return;
   sessionStorage.setItem('sy.demo.closed','1');location.reload();
 };
 if(sessionStorage.getItem('sy.demo.closed')!=='1')return enter();
 const gate=document.createElement('section');gate.id='accessGate';
 gate.innerHTML='<div class="access-card"><div class="ap-brand"><span>slimyoung</span><small>C L I N I C</small></div><h1>관리자 체험판</h1><p>가상 데이터로만 확인해 주세요. 실제 관리자 계정은 사용하지 않습니다.</p><button id="accessSubmit" class="btn primary">관리자 체험 시작</button></div>';
 document.body.prepend(gate);
 $('#accessSubmit').onclick=()=>{sessionStorage.removeItem('sy.demo.closed');enter()};
};
  const time = new Intl.DateTimeFormat('ko-KR', {
    timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
  });
  const stamp = item => time.format(new Date(item.createdAt));
  const size = n => n < 1048576 ? Math.ceil(n / 1024).toLocaleString('ko-KR') + ' KB' :
    (n / 1048576).toLocaleString('ko-KR', {maximumFractionDigits:1}) + ' MB';

  window.renderBackups = async mount => {
    mount.innerHTML = '<section class="access-storage"><div class="heading"><div><h1>백업 및 복원</h1>' +
      '<p>가격, 콘텐츠, 이미지, 회원, 게시글과 통계를 함께 보관합니다.</p></div>' +
      '<button id="backupCreate" class="btn primary">' + icon('photos') + ' 지금 백업하기</button></div>' +
      '<div class="access-tip">' + icon('info') +
      '<div><strong>복원 직전에 현재 데이터도 자동 백업됩니다.</strong>' +
      '<p>이 탭의 예시만 백업하고 복원합니다. 탭을 닫거나 예시를 초기화하면 백업도 사라집니다.</p></div></div>' +
      '<div class="ap-grid"><div class="backup-heading"><h2>백업 내역 <span id="backupCount"></span></h2>' +
      '<button class="btn text" id="backupRefresh">' + icon('refresh') + ' 새로고침</button></div>' +
      '<div id="backupList"></div></div><p role="status" class="access-status"></p>' +
      '<dialog class="backup-dialog" aria-labelledby="backupTitle"><h2 id="backupTitle">이 시점으로 복원할까요?</h2>' +
      '<strong class="backup-stamp"></strong><p>다른 작업을 마친 뒤 진행해 주세요. 복원하면 현재 데이터가 선택한 백업으로 교체되고 다른 관리자 탭도 새로고침됩니다.</p>' +
      '<label for="backupConfirm">계속하려면 <b>복원</b>을 입력해 주세요.</label>' +
      '<input id="backupConfirm" autocomplete="off" autofocus><p role="alert"></p>' +
      '<div class="backup-actions"><button class="btn" id="backupCancel">취소</button>' +
      '<button class="btn" id="backupRestore" disabled>복원하기</button></div></dialog></section>';
    const panel = $('.access-storage', mount), list = $('#backupList', panel), dialog = $('dialog', panel);
    const create = $('#backupCreate', panel), refresh = $('#backupRefresh', panel), status = $('.access-status', panel);
    const input = $('#backupConfirm', panel), accept = $('#backupRestore', panel), cancel = $('#backupCancel', panel);
    let selected, busy = false;
    function working(value) {
      busy = value;
      create.disabled = refresh.disabled = cancel.disabled = input.disabled = value;
      accept.disabled = value || input.value !== '복원';
      for (const b of list.querySelectorAll('button[data-restore]')) b.disabled = value;
    }
    function show(item) {
      selected = item;
      $('.backup-stamp', dialog).textContent = stamp(item) + ' · ' + size(item.size);
      $('p[role=alert]', dialog).textContent = input.value = '';
      accept.disabled = true;
      dialog.showModal();
    }
    async function display() {
      const {items} = await api('backups');
      $('#backupCount', panel).textContent = items.length + '건';
      list.replaceChildren();
      if (!items.length) list.innerHTML = '<div class="backup-empty">아직 백업 내역이 없습니다.<br>지금 백업하기를 눌러 첫 사본을 만들어 주세요.</div>';
      items.forEach(item => {
        const line = document.createElement('div');
        const auto = item.kind === 'safety';
        line.className = 'backup-row';
        line.innerHTML = '<time></time><span class="pill ' + (auto ? 'neutral' : 'purple') + '">' +
          (auto ? '복원 전 자동 백업' : '직접 백업') + '</span><span class="backup-size"></span><button class="btn">복원</button>';
        $('time', line).textContent = stamp(item);
        $('.backup-size', line).textContent = size(item.size);
        const button = $('button', line);
        if (item.available) {
          button.dataset.restore = item.id;
          button.setAttribute('aria-label', stamp(item) + ' 백업 복원');
          button.onclick = () => show(item);
        } else {
          button.disabled = true;
          button.textContent = '파일 확인 필요';
        }
        list.append(line);
      });
    }
    async function update(make) {
      if (busy) return;
      working(true);
      status.textContent = make ? '데이터를 백업하고 있습니다.' : '백업 내역을 불러오고 있습니다.';
      try {
        if (make) await api('backups/create', {});
        await display();
        status.textContent = make ? '백업을 저장했습니다.' : '';
      } catch (e) {
        status.textContent = e.message;
      } finally { working(false); }
    }
    create.onclick = () => update(true);
    refresh.onclick = () => update(false);
    input.oninput = () => { accept.disabled = busy || input.value !== '복원'; };
    cancel.onclick = () => dialog.close();
    dialog.oncancel = e => { if (busy) e.preventDefault(); };
    accept.onclick = async () => {
      if (busy || input.value !== '복원') return;
      working(true);
      const error = $('p[role=alert]', dialog);
      error.textContent = '';
      try {
        await api('backups/restore', {id:selected.id, confirm:input.value});
        dialog.close();
        channel?.postMessage('restored');
        status.textContent = stamp(selected) + ' 백업으로 복원했습니다. 직전 데이터도 보관했습니다.';
        await display();
      } catch (e) {
        if (dialog.open) error.textContent = e.message;
        else status.textContent += ' ' + e.message;
      } finally { working(false); }
    };
    return update(false);
  };
})();

;
(() => {
'use strict';
const M=window.SYMarket,{names,codes}=M;
const short={ko:'KR',ja:'JP',zh:'CN',en:'EN'};
const words={hero:'메인 대문',selfie:'셀피 후기',popup:'팝업',youtube:'유튜브',notice:'공지사항',event:'이벤트',beforeafter:'전후사진',clinic:'병원 정보',detail:'상세페이지'};
const labels={title:'제목',body:'내용',category:'분류',images:'이미지',start:'시작일',end:'종료일',visible:'공개',main:'메인 노출',featured:'대표 영상',rank:'순서',slug:'노출 위치',youtube:'영상',link:'링크',address:'주소',phone:'전화',hours:'진료시간',cautions:'주의사항',faq:'FAQ',consent:'게시 동의'};
Object.assign(labels,{board:'게시판 노출',type:'시술',area:'부위',period:'경과 기간',angles:'촬영 각도',story:'리얼스토리 노출'});
const keys=Object.keys(labels);
const active=item=>item?.sites||codes;
const each=arr=>arr.map(c=>names[c]).join(' · ');
const delta=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const btn=(cls,label,doit)=>{const b=el('button',cls,label);b.type='button';b.onclick=doit;return b};
const link=(href,text,cls='mc-link')=>{const a=el('a',cls,text);a.href=href;return a};
function localized(i,code){
 if(!i||!names[code])return i;
 return {...i,...i.translations?.[code],...i.overrides?.[code]};
}
function live(i,today){
 return i.visible&&(!i.start||i.start<=today)&&(!i.end||i.end>=today);
}
function mode(i,c){
 return Object.keys(i.overrides?.[c]||{}).length?'개별':Object.keys(i.translations?.[c]||{}).length?'번역':'공통';
}
function page(i,c){
 const v=localized(i,c);
 if(v.kind==='notice')return M.url('/slimyoung-main-preview/admin/notice.html?id='+encodeURIComponent(v.id),c);
 if(v.kind==='beforeafter'&&!v.slug)return v.board?window.caseEditor.url(c):M.url('/home/',c);
 if(v.kind==='selfie'&&!v.slug)return window.demoSelfieSpec.url(c);
 return M.url(v.slug?'/home/'+v.slug+'.html':['hero','popup','clinic'].includes(v.kind)?'/home/':'/showcase.html#'+v.kind,c);
}
function scope(key,content,change){
 const n=document.getElementById('marketFilter');
 n.replaceChildren();
 const show=content||key==='products';
 n.hidden=!show;
 const chosen=M.admin();
 document.querySelector('.home-launch').href=M.url('/home/',chosen);
 if(!show)return;
 const bar=el('div','mc-bar');
 const tabs=el('div','mc-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','사이트 선택');
 for(const code of ['all',...codes]){
   const b=btn('mc-tab',names[code]||'전체 사이트',()=>{
     if(M.admin()!==code)change(()=>M.select(code));
   });
   b.dataset.site=code;b.setAttribute('aria-pressed',String(chosen===code));tabs.append(b);
 }
 bar.append(tabs,link('#sites','국가별 현황 보기 →'));n.append(bar);
}
function editor(options){
 const source=options.item;
 const fieldLabel=k=>k==='main'&&source?.kind==='notice'?'상단 고정':labels[k];
 const allowed=active(source);
 const request=options.country||M.admin();
 const primary=source&&!options.translate&&allowed.includes(request)?request:'all';
 const regional=primary!=='all';
 const item=localized(source,primary);
 const original=regional?[primary]:!source&&names[request]?[request]:[...allowed];
 let chosen=[...original],initial,overrideToggle,reset,full,box,footer;
 function changed(){return delta(chosen,original)||!!overrideToggle?.checked||!!reset?.checked||!!full?.checked}
 function attach(dialog,baseline,switchTo){
   initial=baseline;
   const fields=dialog.querySelector('.ed-fields');
   const hint=el('p','mc-note'),impact=el('p','mc-impact');
   const pickers=new Map();
   footer=dialog.querySelector('.ed-actions p');
   box=el('section','mc-edit');
   fields.prepend(box);
   if(source){
     const tabs=el('div','mc-edit-tabs');
     tabs.setAttribute('aria-label','공통 또는 국가별 편집');
     for(const c of ['all',...codes]){
       const b=btn('mc-edit-tab',names[c]||'공통 편집',()=>{if(c!==primary)switchTo(c)});
       b.dataset.editSite=c;b.setAttribute('aria-pressed',String(c===primary));
       if(c!=='all'&&!allowed.includes(c)){b.disabled=true;b.title='공통 편집에서 게시할 사이트에 추가해 주세요.'}
       else if(c!=='all'&&mode(source,c)==='개별')b.append(el('i','mc-dot'));
       tabs.append(b);
     }
     box.append(tabs);
   }
   const head=el('div','mc-line');
   const legend=el('strong','',regional?'수정할 사이트':'게시할 사이트');
   const selectAll=el('input');selectAll.type='checkbox';selectAll.id='mcAll';
   const allLabel=el('label','mc-check');allLabel.append(selectAll,document.createTextNode('전체 선택'));
   head.append(legend,allLabel);box.append(head);
   const grid=el('div','mc-options');box.append(grid);
   const available=regional?allowed:codes;
   function check(label,id){
     const line=el('label','mc-check');
     const input=el('input');input.type='checkbox';input.id=id;line.append(input,document.createTextNode(label));box.append(line);
     input.onchange=render;return input;
   }
   if(regional){
     dialog.querySelector('.ed-trans').hidden=true;
     full=check(names[primary]+'의 현재 문구·이미지·게시 설정까지 모두 복사','mcFull');
     reset=check('선택한 사이트의 개별 설정을 지우고 공통 설정과 번역으로 복원','mcReset');
   }else if(source){
     overrideToggle=check('이번에 바꾼 항목은 국가별 설정과 번역도 덮어쓰기','mcForce');
   }
   const langBlock=dialog.querySelector('.ed-trans');
   const sectionInputs=[...fields.children].filter(n=>n!==box);
   function render(){
     chosen=codes.filter(c=>pickers.get(c).checked);
     for(const [c,cb] of pickers)cb.parentElement.classList.toggle('mc-selected',cb.checked);
     selectAll.checked=chosen.length===available.length;
     selectAll.indeterminate=chosen.length>0&&!selectAll.checked;
     if(regional){
       full.parentElement.hidden=chosen.length<2;
       if(chosen.length<2||reset.checked)full.checked=false;
       full.disabled=reset.checked;
       for(const n of sectionInputs)if(n!==langBlock)n.hidden=reset.checked;
       hint.textContent=reset.checked?'국가별로 지정한 문구와 사진을 모두 해제합니다. 입력한 번역은 유지됩니다.':
         (full.checked?'대상 사이트의 다른 설정도 같은 값으로 바뀝니다.':names[primary]+' 화면을 기준으로 바꾼 항목만 선택한 사이트에 적용됩니다. 나머지 항목은 그대로 유지됩니다.');
     }else{
       const custom=source?chosen.filter(c=>mode(source,c)!=='공통'):[];
       hint.textContent=source?'체크를 해제한 사이트에는 이 콘텐츠가 표시되지 않습니다. 한 나라만 수정하려면 위에서 나라를 선택하세요.':'선택한 사이트에 함께 등록합니다. 저장 후 국가별로 이미지와 문구를 다르게 설정할 수 있습니다.';
       if(custom.length)hint.textContent+=' '+each(custom)+(overrideToggle.checked?'의 수정 대상 항목도 덮어씁니다.':'의 개별 설정과 번역은 유지됩니다.');
     }
     const removed=!regional&&source?allowed.filter(c=>!chosen.includes(c)):[];
     impact.textContent=removed.length?'게시 대상에서 제외 · '+each(removed):!chosen.length?'한 곳 이상 선택해 주세요.':'';
     impact.hidden=!impact.textContent;
     footer.textContent=(regional?'수정':'게시 대상')+' · '+(each(chosen)||'선택 없음');
   }
   for(const c of codes){
     const input=el('input');input.type='checkbox';input.checked=chosen.includes(c);input.dataset.country=c;
     input.disabled=!available.includes(c);input.onchange=render;
     const l=el('label','mc-option');l.append(input,document.createTextNode(names[c]));grid.append(l);pickers.set(c,input);
   }
   selectAll.onchange=()=>{for(const [c,input] of pickers)input.checked=available.includes(c)&&selectAll.checked;render()};
   box.append(hint,impact);render();
 }
 function save(payload){
   if(!chosen.length)throw Error('적용할 사이트를 한 곳 이상 선택해 주세요.');
   const updated=keys.filter(k=>Object.hasOwn(payload,k)&&delta(payload[k],initial[k]));
   const result={...payload,sites:chosen,overrides:structuredClone(source?.overrides||{})};
   if(!source)return result;
   if(regional){
     const {updatedAt,...raw}=source;
     const out=structuredClone(raw);
     out.overrides??={};
     if(reset.checked){
        if(!confirm(each(chosen)+'의 개별 설정을 해제할까요? 기존 번역과 공통 설정이 사용됩니다.'))return null;
        for(const c of chosen)delete out.overrides[c];
        return out;
     }
     const touched=full.checked?keys.filter(k=>Object.hasOwn(payload,k)):updated;
     if(!touched.length)throw Error('변경할 항목을 입력해 주세요.');
     if(chosen.length>1&&!confirm(each(chosen)+'에 '+(full.checked?'화면 전체':touched.map(fieldLabel).join(', '))+' 변경을 적용할까요? 다른 사이트에는 반영되지 않습니다.'))return null;
     for(const c of chosen){
       const defaults={...source,...source.translations?.[c]};
       const own=out.overrides[c]||{};
       for(const k of touched){
         if(delta(defaults[k],payload[k]))own[k]=payload[k];else delete own[k];
       }
       if(Object.keys(own).length)out.overrides[c]=own;else delete out.overrides[c];
     }
     return out;
   }
   const removed=allowed.filter(c=>!chosen.includes(c));
   const changedTranslations=[];
   for(const c of codes){
     for(const k of Object.keys(payload.translations?.[c]||{})){
       if(delta(initial.translations?.[c]?.[k],payload.translations[c][k])&&Object.hasOwn(result.overrides[c]||{},k)){
          changedTranslations.push(names[c]+' '+fieldLabel(k));delete result.overrides[c][k];
       }
     }
   }
   const warnings=[];
   if(removed.length)warnings.push(each(removed)+' 게시 대상에서 제외');
   if(changedTranslations.length)warnings.push('새 번역으로 교체 · '+changedTranslations.join(', '));
   if(overrideToggle.checked&&updated.length){
      warnings.push(each(chosen)+' 개별 설정과 번역 덮어쓰기 · '+updated.map(fieldLabel).join(', '));
      for(const c of chosen){
         for(const k of updated){
           if(result.overrides[c])delete result.overrides[c][k];
           if(result.translations[c]&&initial.translations[c]?.[k]===result.translations[c][k])delete result.translations[c][k];
         }
      }
   }
   for(const c of codes)if(result.overrides[c]&&!Object.keys(result.overrides[c]).length)delete result.overrides[c];
   if(warnings.length&&!confirm(warnings.join('\n')+'\n이대로 저장할까요?'))return null;
   return result;
 }
 return {item,attach,changed,save};
}

function flagStrip(record){
 const strip=el('span','mc-flags');
 for(const c of active(record)){
   const pill=el('span','mc-tag'+(mode(record,c)==='개별'?' mc-own':''),names[c]+(mode(record,c)==='개별'?' · 개별':''));
   pill.title=names[c]+' · '+mode(record,c);strip.append(pill);
 }
 return strip;
}
function previewCountries(container,record,initial,paint){
 const div=el('div','mc-tabs');
 for(const c of active(record)){
   const b=btn('mc-tab',names[c],()=>{paint(c)});
   b.setAttribute('aria-pressed',String(initial===c));div.append(b);
 }
 container.prepend(div);
}
function shortcuts(){
 const bar=el('section','mc-short');
 const head=el('div','mc-line');
 head.append(link('#sites','국가별 사이트 관리 →','mc-headlink'));
 const group=el('div','mc-preview');
 for(const c of codes){
   const a=link(M.url('/home/',c),names[c]+' ↗','mc-open');
   a.dataset.preview=c;a.prepend(el('small','mc-code',short[c]));group.append(a);
 }
 bar.append(head,group);return bar;
}
async function center(mount){
 mount.className='mc-studio';
 const top=el('div','mc-line');
 const heading=el('div');
 heading.append(el('h1','','국가별 사이트'),el('p','mc-sub','공통 내용을 한 번에 관리하고, 나라별로 달라야 하는 부분만 따로 수정하세요.'));
 const actions=el('div','mc-actions');
 actions.append(link('#fees','국가별 수가표','btn'),link('#translations','번역 관리','btn'));
 top.append(heading,actions);
 const grid=el('div','mc-grid');
 const quick=el('div','mc-quick');
 const pick=el('select');pick.setAttribute('aria-label','콘텐츠 종류');
 pick.add(new Option('전체 콘텐츠',''));
 for(const [key,title] of Object.entries(words)){
   pick.add(new Option(title,key));
   const a=link('#'+key,title,'mc-mini');a.onclick=()=>M.select('all');quick.append(a);
 }
 const region=el('section','mc-table-wrap');
 const find=el('input');find.type='search';find.placeholder='제목 검색';find.setAttribute('aria-label','제목 검색');
 const row=el('div','mc-line');
 const tools=el('div','mc-actions');tools.append(pick,find);
 row.append(el('h2','','사이트별 게시 현황'),tools);
 const table=el('div','mc-table');
 const feedback=el('p','mc-sub','목록을 불러오고 있습니다.');feedback.setAttribute('role','status');
 region.append(row,el('p','mc-sub','제목은 공통 편집을 열고, 국가 칸은 해당 사이트의 수정 화면을 엽니다. 게시 대상은 공통 편집에서 변경할 수 있어요.'),feedback,table);
 const shortcuts=el('section','mc-table-wrap');
 shortcuts.append(el('h2','','콘텐츠 등록 · 관리'),quick);
 mount.replaceChildren(top,grid,shortcuts,region);
 let records=[],today,token;
 async function refresh(saved=false){
   const res=await window.demoFetch('/api/content',{cache:'no-store'});
   if(!res.ok)throw Error('콘텐츠 목록을 불러오지 못했습니다.');
   const data=await res.json();
   records=data.items;today=data.today;token=data.token;
   feedback.textContent=saved?'수정한 사이트에 반영했어요.':'';
   grid.replaceChildren();
   for(const c of codes){
     const arr=records.filter(r=>active(r).includes(c));
     const card=el('article','mc-site');card.dataset.countryCard=c;
     const h=el('div','mc-line');
     const hero=link(M.url('/home/',c),'홈페이지 ↗','mc-link');hero.dataset.preview=c;
     h.append(el('span','mc-code',short[c]),hero);
     const nums=el('p','mc-sub','공개 '+arr.filter(i=>live(localized(i,c),today)).length+'건 · 개별 설정 '+arr.filter(i=>mode(i,c)==='개별').length+'건');
     const nav=el('div','mc-site-actions');
     const edit=link('#hero','대문 관리');edit.onclick=()=>M.select(c);
     nav.append(edit,link(M.url('/procedure-booking.html',c),'예약 화면 ↗'));
     card.append(h,el('h2','',names[c]),nums,nav);grid.append(card);
   }
   draw();
 }
 function draw(){
   const header=el('div','mc-record mc-labels');
   header.append(el('span','','공통 내용'),...codes.map(c=>el('span','',names[c])));
   table.replaceChildren(header);
   const query=find.value.replace(/\s/g,'').toLowerCase();
   const rows=records.filter(i=>(!pick.value||i.kind===pick.value)&&[i.title,...codes.map(c=>localized(i,c).title)].some(t=>t.replace(/\s/g,'').toLowerCase().includes(query)));
   for(const i of rows){
      const open=country=>window.openContentEditor({item:i,kind:i.kind,country,token,onSaved:()=>refresh(true).catch(err=>feedback.textContent=err.message)});
      const line=el('div','mc-record');line.dataset.record=i.id;
      const common=btn('mc-common','',()=>open('all'));
      common.append(el('small','',words[i.kind]),el('strong','',i.title));line.append(common);
      for(const c of codes){
        const on=active(i).includes(c);
        const v=localized(i,c);
        const state=!on?'미지정':live(v,today)?'공개':!v.visible?'비공개':v.start>today?'예약':'종료';
        const edit=btn('mc-cell'+(state==='공개'?' mc-live':'')+(on&&mode(i,c)==='개별'?' mc-special':''),'',()=>open(on?c:'all'));
        edit.title=names[c]+' · '+(on?v.title:'공통 편집에서 게시 대상 추가');edit.dataset.cell=c;
        edit.setAttribute('aria-label',edit.title+' '+state);
        edit.append(el('small','mc-mobile-name',names[c]),el('strong','',state),el('span','',on?mode(i,c):'대상 추가'));
        line.append(edit);
      }
      table.append(line);
   }
   if(!rows.length)table.append(el('p','mc-empty','표시할 콘텐츠가 없습니다. 위의 메뉴에서 새 콘텐츠를 등록하세요.'));
 }
 pick.onchange=find.oninput=draw;
 await refresh();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||!document.getElementById('workspace')?.contains(a)||a.dataset.preview||a.origin!==location.origin)return;
 const dest=new URL(a.href);
 if(!dest.searchParams.has('lang')&&/(?:\/home\/|\/home\.html$|\/community\.html$|\/procedure-booking\.html$|\/showcase\.html$)/.test(dest.pathname)){
   a.href=M.url(a.href,M.admin());
 }
},true);
window.syCountries={scope,editor,center,active,mode,localized,flagStrip,previewCountries,page,shortcuts};
})();

;
(() => {
'use strict';
const $ = (q, owner=document) => owner.querySelector(q);
const main=$('#main'), modal=$('#apModal');
const kinds={"hero":"메인 대문","selfie":"셀피 후기","beforeafter":"전후사진","youtube":"유튜브","popup":"팝업","notice":"공지사항","event":"이벤트","clinic":"병원 정보","detail":"상세페이지","translations":"다국어 관리"};
const titles={"dashboard":"대시보드","inquiries":"접수 조회","members":"회원 관리","board":"게시판 관리","stats":"통계 · 마케팅","fees":"수가표","products":"시술 상품","prices":"시술 가격 관리","history":"가격 변경 이력","hero":"메인 대문","selfie":"셀피 후기","beforeafter":"전후사진","youtube":"유튜브","popup":"팝업","notice":"공지사항","event":"이벤트","clinic":"병원 정보","detail":"상세페이지","translations":"다국어 관리","backups":"백업 및 복구"};
titles.sites='국가별 사이트';
const icon = key => '<svg class="ico" aria-hidden="true"><use href="#icon-'+key+'"/></svg>';
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n=>n==null?'':typeof n==='number'?n.toLocaleString('ko-KR'):n;
const won = n=>n==null?'없음':num(n)+'원';
const ym = (month, offset=0)=>{
 const [y,m]=month.split('-').map(Number), x=y*12+m-1+offset;
 return Math.floor(x/12)+'-'+String(x%12+1).padStart(2,'0');
};
const label = month=>month.slice(0,4)+'년 '+Number(month.slice(-2))+'월';
const normalize = s=>String(s).toLowerCase().replace(/[\s·/(),-]/g,'');
const pageLimit=6;
let route='prices',data,order=0,page=1,tab='all',category='',query='',saved,rows,dirty=new Map(),timer,busy=false;
const isPast=()=> data.month<data.currentMonth;
const notify=s=>{const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('on'),3100)};
function alertBox(message){return '<div class="ap-alert">'+icon('info')+'<span>'+esc(message)+'</span></div>'}
async function request(url,opts) {
 const res=await window.demoFetch(url,{cache:'no-store',...opts});
 const value=await res.json();
 if(!res.ok){const e=new Error(value.error||'요청에 실패했습니다.');e.status=res.status;throw e}
 return value;
}
function pop(title,body,ok,action){
 modal.innerHTML='<div class="ap-modal-head"><h2 id="modalHeading">'+esc(title)+'</h2><button class="iconbtn" data-close aria-label="닫기">'+icon('close')+'</button></div><div class="ap-modal-body">'+body+'<div id="apModalError" role="alert"></div></div>'+
  '<div class="ap-modal-foot"><button type="button" class="btn" data-close>'+(ok?'취소':'닫기')+'</button>'+(ok?'<button type="button" class="btn primary" id="accept">'+esc(ok)+'</button>':'')+'</div>';
 for(const b of modal.querySelectorAll('[data-close]'))b.onclick=()=>{if(!busy)modal.close()};
 if(ok)$('#accept').onclick=async()=>{
  if(busy)return;
  const btn=$('#accept');btn.disabled=true;busy=true;
  try{await action();modal.close()}
  catch(e){$('#apModalError').textContent=e.message;btn.disabled=false}
  finally{busy=false}
 };
 if(!modal.open)modal.showModal();
}
modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
modal.addEventListener('click',e=>{if(!busy&&e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}});
let editMode=false;
const editing=()=>editMode&&data&&!isPast();
const shape={additions:[],order:{}};
const shapeCount=()=>shape.additions.length+Object.keys(shape.order).length;
const pending=()=>dirty.size+shapeCount();
function updateShape(){
 shape.additions=rows.filter(r=>!saved.has(r.id)).map(({id,category,option})=>({id,category,option}));
 shape.order={};
 for(const group of new Set(rows.map(r=>r.category))){
  const ids=rows.filter(r=>r.category===group).map(r=>r.id);
  const before=data.rows.filter(r=>r.category===group).map(r=>r.id);
  if(ids.length!==before.length||ids.some((id,i)=>id!==before[i]))shape.order[group]=ids;
 }
}
function original(r){return saved.get(r.id)||{base:null,promo:null,jp:null,cn:null,en:null}}
function editControls(){
 if(isPast())return '<span class="pill neutral">조회 전용</span>';
 if(!editing())return btn('unlockEdit','수정 모드','pen','primary');
 return btn('finishEdit','수정 종료','close')+btn('save','저장','check','primary');
}
function renderPricing(){
 if(route==='fees'){feeObserver.disconnect();drawFees()}else if(route==='prices')draw();
}
function bindMode(){
 if($('#unlockEdit'))$('#unlockEdit').onclick=()=>{
  if(isPast())return;
  editMode=true;renderPricing();
 };
 if($('#finishEdit'))$('#finishEdit').onclick=()=>guard(()=>{
  editMode=false;load(data);if(tab==='draft')tab='all';renderPricing();notify('조회 모드로 돌아왔어요.');
 });
}
window.addEventListener('pageshow',e=>{
 if(e.persisted&&data&&editMode&&!pending()){editMode=false;renderPricing()}
});
function guard(callback){
 if(route==='event' && !window.monthlyEditor.canLeave())return;
 if(!pending())return callback();
 pop('저장하지 않은 변경사항', '<p>저장하지 않은 가격과 행 변경을 취소할까요?</p>','변경 취소 후 이동',callback);
}
function updateAddress(){
 const hash='#'+route+((route==='prices'||route==='fees')&&data?'?month='+data.month:'');
 history.replaceState(null,'',hash);try{sessionStorage.setItem('sy.trial.last',hash)}catch{}
}
function navOpen(show){
 document.body.classList.toggle('sidebar-open',show);$('#veil').hidden=!show;
 $('#panelSwitch').setAttribute('aria-expanded',String(show));
}
const narrow=matchMedia('(max-width: 920px)');
function navReset(){
 navOpen(false);
 $('#panelSwitch').setAttribute('aria-expanded',String(!narrow.matches&&!document.body.classList.contains('mini')));
}
$('#panelSwitch').onclick=()=>{
 if(narrow.matches)return navOpen($('#veil').hidden);
 document.body.classList.toggle('mini');navReset();
};
$('#veil').onclick=()=>navOpen(false);
narrow.addEventListener('change',navReset);navReset();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#veil').hidden)navOpen(false)});
window.addEventListener('beforeunload',e=>{if(pending()){e.preventDefault();e.returnValue=''}});
function jump(key,month){
 navReset();
 if(key===route&&(!month||month===data?.month))return;
 guard(()=>navigate(key,month));
}
for(const link of document.querySelectorAll('[data-route]'))link.onclick=e=>{
 e.preventDefault();
 jump(link.dataset.route,['prices','fees'].includes(link.dataset.route)?data?.month:undefined);
};
function hashRoute(first=false){
 const [key,q]=location.hash.slice(1).split('?');
 if(key==='main'){main.focus();return}
 const next=Object.hasOwn(titles,key)?key:'dashboard',m=new URLSearchParams(q).get('month');
 const month=/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m)?m:undefined;
 if(first)return navigate(next,month);
 updateAddress();jump(next,month);
}

async function navigate(key,month){
 feeObserver.disconnect();
 editMode=false;shape.additions=[];shape.order={};
 $('#trial-reset').disabled=false; const version=++order;route=key;data=null;dirty.clear();tab='all';page=1;category=query='';
 for(const a of document.querySelectorAll('[data-route]')){
   if(a.dataset.route===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=titles[key]+' · 슬림영 체험판';$('#pageTitle').textContent=titles[key];updateAddress();
 window.scrollTo(0,0);main.innerHTML='<p role="status" class="ap-loading">불러오는 중…</p>';
 try{
   const content=Object.hasOwn(kinds,key);
   window.syCountries.scope(key,content,change=>guard(()=>{change();navigate(key,data?.month)}));
   $('.site-view').href=['hero','detail','clinic','popup','translations'].includes(key)?'/slimyoung-main-preview/admin/home.html':'/slimyoung-main-preview/admin/showcase.html'+(content?'#'+key:'');
   if(key==='beforeafter')$('.site-view').href=window.caseEditor.url(window.SYMarket.admin());
   if(key==='notice')$('.site-view').href=window.SYMarket.url('/slimyoung-main-preview/admin/notice.html',window.SYMarket.admin());
   if(key==='selfie')$('.site-view').href=window.demoSelfieSpec.url(window.SYMarket.admin());
   $('.topline').classList.toggle('content-view',content);
   if(key==='sites'){
     const mount=document.createElement('div');
     main.replaceChildren(mount);return await window.syCountries.center(mount);
   }
   if(['products','backups','members','board','dashboard','stats'].includes(key)){
     const mount=document.createElement('div');
     main.replaceChildren(mount);
     if(key==='backups')return await window.renderBackups(mount);
     if(key==='products')return await window.renderProducts(mount);
     return await window.renderOps(mount,key);
   }
   if(content){
     const mount=document.createElement('div');
     main.replaceChildren(mount);
     if(key==='event')return window.monthlyEditor.mount(mount,month);
     await window.renderContent(mount,key);return;
   }
   if(key==='inquiries'){window.renderInquiries(main);return}
   if(key==='history'){
    const historyData=await request('/api/history');
    if(order===version)drawHistory(historyData.entries);
    return;
   }
   const result=await request((key==='fees'?'/api/fees':'/api/prices')+(month?'?month='+month:''));
   if(order!==version)return;
   load(result);updateAddress();
   if(key==='fees')drawFees();else draw();
 }catch(e){
   if(order!==version)return;
   main.innerHTML=alertBox('데이터를 불러오지 못했습니다. 서버 연결을 확인해 주세요. '+e.message)+'<button class="btn" id="retry">다시 시도</button>';
   $('#retry').onclick=()=>navigate(key,month);
 }
}
function load(result){
 shape.additions=[];shape.order={};
 data=result;saved=new Map(result.rows.map(r=>[r.id,r]));
 rows=result.rows.map(r=>({...r}));dirty.clear();
}
const markets = {promo:'한국',jp:'일본',cn:'중국',en:'영어권'};
const selectedMarket=()=>({ko:'promo',ja:'jp',zh:'cn',en:'en'})[window.SYMarket?.admin?.()];
const marketKeys=Object.keys(markets);
const feeKeys=['base',...marketKeys];
function feeIssues(r){
 const issues={};
 if(r.base==null&&r.source==='manual'){
  if(marketKeys.some(k=>r[k]!=null))issues.base='먼저 공통 정가를 입력해 주세요.';
 }else if(!Number.isSafeInteger(r.base)||r.base<=0||r.base>999999999)issues.base='정가는 1~999,999,999원 사이 정수로 입력해 주세요.';
 for(const k of marketKeys){
  const v=r[k];
  if(v==null)continue;
  if(!Number.isSafeInteger(v)||v<=0||v>999999999)issues[k]=markets[k]+' 할인가는 1~999,999,999원 사이 정수로 입력해 주세요.';
  else if(!issues.base&&v>=r.base)issues[k]=markets[k]+' 할인가는 정가보다 낮게 입력해 주세요.';
 }
 return issues;
}
function valid(row){
 if(row.source)return Object.values(feeIssues(row))[0]||'';
 if(!Number.isSafeInteger(row.base)||row.base<=0||row.base>999999999)return '기본가는 1~999,999,999원 사이 정수로 입력해 주세요.';
 if(row.promo==null)return '';
 if(!Number.isSafeInteger(row.promo)||row.promo<=0||row.promo>999999999)return '행사가는 1~999,999,999원 사이 정수로 입력해 주세요.';
 if(row.promo>=row.base)return '기본가보다 낮게 입력해 주세요.';
 return '';
}
function mark(row){
 const b=original(row);
 if(feeKeys.every(k=>row[k]===b[k]))dirty.delete(row.id);
 else dirty.set(row.id,row);
}
function btn(id,text,glyph,cls=''){return '<button class="btn '+cls+'" id="'+id+'">'+icon(glyph)+text+'</button>'}
const iconBtn=(id,name,glyph)=>'<button type="button" class="iconbtn" id="'+id+'" title="'+name+'" aria-label="'+name+'">'+icon(glyph)+'</button>';
function draw(){
 const month=data.month,past=isPast(),current=month===data.currentMonth;
 const cats=[...new Set(rows.map(p=>p.category))];
 const m=Number(month.slice(5)),lastDay=new Date(Date.UTC(Number(month.slice(0,4)),m,0)).getUTCDate();
 const viewLink='/slimyoung-main-preview/admin/procedure-booking.html'+(current?'':'?previewMonth='+month);
 main.innerHTML=
 '<div class="heading"><div><h1>시술 가격 관리</h1><p>기본가는 모든 사이트에 공통으로 적용됩니다. 이 화면의 프로모션은 <strong>한국 사이트</strong> 전용입니다. 해외 할인가는 수가표에서 수정하세요.</p></div>'+
 '<div class="head-actions price-edit-controls">'+editControls()+'</div></div>'+
 '<section class="price-month" aria-label="프로모션 적용 월">'+
 '<div class="month-main"><span class="cal-icon">'+icon('calendar')+'</span><div><span class="month-kicker">프로모션 적용 월</span><div class="month-switch">'+
 iconBtn('prev','이전 달','left')+'<button class="month-label" id="choose" aria-haspopup="dialog">'+label(month)+icon('down')+'</button>'+iconBtn('next','다음 달','right')+'</div></div></div>'+
 '<div class="period"><span class="pill '+(current?'green':past?'neutral':'purple')+'">'+(current?'이번 달':past?'종료':'예정')+'</span><span>'+m+'월 1일 ~ '+m+'월 '+lastDay+'일 신청분</span></div>'+
 '<div class="month-actions">'+(editing()?btn('copy','지난달 행사가 복사','copy'):'')+
 (!current&&!past?'<a href="'+viewLink+'" id="future" class="btn">'+icon('eye')+'예약 미리보기</a>':'')+
 (!current?'<button id="today" class="btn text">이번 달로 이동</button>':'')+'</div></section>'+
 '<div id="apInfo" role="alert">'+(!current&&!past?alertBox('기본가를 바꾸면 이번 달에도 바로 반영돼요. '+m+'월에만 적용할 할인은 프로모션가 칸에 입력해 주세요.'):'')+'</div>'+
 '<section class="ap-grid" aria-label="시술별 가격 편집">'+
 '<div class="toolbar"><div class="ap-tabs" role="group" aria-label="가격 필터">'+
 [['all','전체 옵션'],['promo','프로모션'],['draft','수정 중']].filter(t=>editing()||t[0]!=='draft').map(([key,t])=>'<button data-tab="'+key+'" aria-pressed="'+(key===tab)+'">'+t+' <span id="count-'+key+'"></span></button>').join('')+'</div>'+
 '<div class="ap-tools"><label class="select-wrap"><select aria-label="카테고리" id="category"><option value="">전체 카테고리</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select>'+icon('down')+'</label>'+
 '<label class="search-wrap">'+icon('search')+'<input type="search" id="query" placeholder="시술명, 옵션 검색" aria-label="시술명 또는 옵션 검색"></label></div></div>'+
 '<div class="ap-table-wrap"><table class="price-table"><colgroup><col class="col-name"><col class="col-option"><col class="col-base"><col class="col-promo"><col class="col-final"><col class="col-rate"></colgroup>'+
 '<thead><tr><th>시술명</th><th>옵션</th><th class="numeric">기본가</th><th class="numeric col-em">'+m+'월 프로모션가</th><th class="numeric">적용가</th><th class="center">할인율</th></tr></thead>'+
 '<tbody id="lines"></tbody></table></div><div id="empty" hidden></div>'+
 '<div class="grid-footer"><small id="resultCount"></small><div id="pages"></div></div></section>'+
 '<p class="table-note">'+icon('info')+'<span>모든 가격은 부가세 포함 원화 기준입니다. 프로모션가를 비우면 기본가가 적용됩니다.'+(past?'':' 기본가 변경은 저장 즉시 현재와 이후 모든 달에 반영됩니다.')+'</span></p>'+
 '<div id="editbar" hidden><div class="dirty-label"></div><button id="discard" class="btn text">변경 취소</button>'+btn('saveBottom','변경사항 저장','check','primary')+'</div>';
 bindMode();
 $('#prev').onclick=()=>jump('prices',ym(month,-1));
 $('#next').onclick=()=>jump('prices',ym(month,1));
 $('#choose').onclick=chooseMonth;
 $('#prev').disabled=month==='1000-01';$('#next').disabled=month==='9999-12';
 if($('#today'))$('#today').onclick=()=>jump('prices',data.currentMonth);
 if($('#copy'))$('#copy').onclick=copyLast;
 if($('#save'))$('#save').onclick=confirmSave;
 $('#saveBottom').onclick=confirmSave;
 $('#discard').onclick=()=>pop('변경 취소','<p>저장 전 수정한 '+dirty.size+'개 옵션을 원래대로 되돌릴까요?</p>','되돌리기',()=>{load(data);if(tab==='draft')tab='all';draw();notify('수정 전 가격으로 되돌렸어요.')});
 $('#query').value=query;$('#query').oninput=e=>{query=e.target.value;page=1;list()};
 $('#category').value=category;$('#category').onchange=e=>{category=e.target.value;page=1;list()};
 for(const b of main.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;page=1;list()};
 $('#lines').addEventListener('input',changePrice);
 $('#lines').addEventListener('focusin',e=>{if(e.target.matches('input'))e.target.select()});
 $('#lines').addEventListener('focusout',e=>{
  const input=e.target;
  if(!input.matches('input'))return;
  const row=rows.find(r=>r.id===input.dataset.id);
  if(typeof row[input.dataset.field]==='number')input.value=num(row[input.dataset.field]);
 });
 $('#lines').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
 list();
}


function field(r,k){
 const promo=k==='promo',name=route==='fees'?(promo?'할인가':'정가'):(promo?'프로모션가':'기본가'),bad=valid(r);
 if(!editing())return '<span class="previous">'+(r[k]==null?'—':won(r[k]))+'</span>';
 return '<label class="money-field '+k+'"><input type="text" data-id="'+esc(r.id)+'" data-field="'+k+
 '" aria-label="'+esc([r.name,r.option,name].join(' '))+'" inputmode="numeric" autocomplete="off" maxlength="15" placeholder="'+(promo?'미설정':'입력')+'" value="'+esc(num(r[k]))+'" aria-invalid="'+!!bad+'"><span>원</span></label>';
}
function total(r){
 const msg=valid(r);
 if(msg)return '<span class="issue">'+msg+'</span>';
 return '<b class="'+(r.promo!=null?'event-price':'')+'">'+won(r.promo??r.base)+'</b>';
}
function rate(r){
 if(valid(r)||r.promo==null)return '<span class="dash">—</span>';
 const percent=Math.round((r.base-r.promo)*1000/r.base)/10;
 return '<span class="pill purple">'+(percent===0?'&lt;0.1':percent===100?'&gt;99.9':percent)+'%</span>';
}
function counts(){
 $('#count-all').textContent=rows.length;
 $('#count-promo').textContent=rows.filter(r=>r.promo!=null&&!valid(r)).length;
 if(!$('#count-draft'))return;
 $('#count-draft').textContent=dirty.size;
 const n=[...dirty.values()].filter(r=>valid(r)).length;
 $('#save').disabled=$('#saveBottom').disabled=!dirty.size||n>0;
 $('#editbar').hidden=!dirty.size;$('#trial-reset').disabled=!!dirty.size;
 $('.dirty-label').textContent=dirty.size+'개 옵션 수정 중'+(n?' · 오류 '+n+'건':'');
 $('#editbar').classList.toggle('has-error',!!n);
 $('.ap-link:not(.site-view)').title=dirty.size?'저장된 가격만 표시됩니다.':'이번 달 예약 화면';
}
function list(){
 const groups=new Map(), search=normalize(query);
 let matchCount=0;
 for(const r of rows){
   if(category&&r.category!==category)continue;
   if(search&&!normalize([r.name,r.option,r.category].join('')).includes(search))continue;
   if(tab==='promo'&&(r.promo==null||valid(r))||tab==='draft'&&!dirty.has(r.id))continue;
   if(!groups.has(r.productId))groups.set(r.productId,[]);
   groups.get(r.productId).push(r);
   matchCount++;
 }
 const pages=Math.ceil(groups.size/pageLimit);
 page=Math.max(1,Math.min(page,pages));
 const start=(page-1)*pageLimit;
 $('#lines').innerHTML=[...groups.values()].slice(start,start+pageLimit).map(group=>group.map((r,i)=>
   '<tr class="'+(!i?'group-first ':'')+(dirty.has(r.id)?'edited ':'')+(valid(r)?'invalid':'')+'">'+
   (!i?'<td class="product-cell" rowspan="'+group.length+'"><div class="product"><img alt="" width="50" height="50" src="'+esc(r.photo)+'"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.category)+'</small></div></div></td>':'')+
   '<td class="variant">'+esc(r.option)+(r.minimum>1?'<small>1줄 기준 · 최소 '+r.minimum+'줄</small>':'')+'</td>'+
   '<td class="numeric base-cell" data-label="기본가">'+field(r,'base')+'</td>'+
   '<td class="numeric promo-cell" data-label="프로모션가">'+field(r,'promo')+'</td>'+
   '<td class="numeric ap-total" data-label="적용가" aria-live="polite">'+total(r)+'</td><td class="center ap-rate">'+rate(r)+'</td></tr>'
 ).join('')).join('');
 const empty=$('#empty');
 empty.hidden=!!groups.size;
 empty.innerHTML=icon('tag')+'<strong>'+(category||query?'검색 결과가 없습니다.':tab==='promo'?'선택한 달에 등록된 프로모션이 없습니다.':'수정 중인 가격이 없습니다.')+'</strong><button class="btn" id="clearFilter">전체 옵션 보기</button>';
 $('#clearFilter').onclick=()=>{category=query='';tab='all';draw()};
 for(const t of main.querySelectorAll('[data-tab]'))t.setAttribute('aria-pressed',String(t.dataset.tab===tab));
 $('#resultCount').textContent='시술 '+groups.size+'개 · 옵션 '+matchCount+'개';
 const pager=(n,content,text)=>'<button class="iconbtn" data-page="'+n+'" aria-label="'+text+'" '+(n===page?'aria-current="page"':n>pages||n<1?'disabled':'')+'>'+content+'</button>';
 $('#pages').innerHTML=pages<=1?'':pager(page-1,icon('left'),'이전 페이지')+Array.from({length:pages},(_,i)=>pager(i+1,i+1,(i+1)+'페이지')).join('')+pager(page+1,icon('right'),'다음 페이지');
 for(const b of main.querySelectorAll('[data-page]'))b.onclick=()=>{page=Number(b.dataset.page);list();$('.ap-grid').scrollIntoView({block:'start'})};
 counts();
}
function changePrice(e){
 const el=e.target;
 if(!editing()||!el.matches('input'))return;
 const r=rows.find(x=>x.id===el.dataset.id),k=el.dataset.field;
 const s=el.value.trim();
 r[k]=s===''?null:/^(\d+|\d{1,3}(,\d{3})+)$/.test(s)?Number(s.replaceAll(',','')):s;
 mark(r);
 const tr=el.closest('tr'),error=valid(r);
 tr.classList.toggle('edited',dirty.has(r.id));tr.classList.toggle('invalid',!!error);
 if(route==='fees'){
  const issues=feeIssues(r);
  $('.fee-error',tr).textContent=error;
  for(const input of tr.querySelectorAll('input')){
   input.setAttribute('aria-invalid',String(!!issues[input.dataset.field]));
   input.classList.toggle('long',num(r[input.dataset.field]).length>=10);
  }
  tr.classList.toggle('discounted',marketKeys.some(k=>r[k]!=null));
  if(r.minimum>1)$('.fee-note span',tr.closest('.fee-group')).textContent=feeNote(r);
  feeCounts();
  return;
 }
 $('.ap-total',tr).innerHTML=total(r);
 $('.ap-rate',tr).innerHTML=rate(r);
 for(const input of tr.querySelectorAll('input'))input.setAttribute('aria-invalid',String(!!error));
 counts();
}
function diff(k,old,val){
 return old===val?'':'<div class="delta"><span>'+k+'</span><s>'+won(old)+'</s>'+icon('right')+'<b>'+won(val)+'</b></div>';
}
function confirmSave(){
 if(!pending()||!editing()||[...dirty.values()].some(r=>valid(r)))return;
 const fees=route==='fees';
 const linked=fees&&[...dirty.values()].some(r=>{
  const b=original(r);
  return r.source==='booking'&&feeKeys.some(k=>b[k]!==r[k]);
 });
 const changes=[],list=[];
 for(const r of dirty.values()){
  const old=original(r),item={id:r.id};
  for(const k of (fees?feeKeys:['base','promo']))if(r[k]!==old[k])item[k]=r[k];
  changes.push(item);
  list.push('<li><strong>'+esc(r.name)+' · '+esc(r.option)+'</strong>'+(fees?'<div class="fee-hint">'+(r.source==='booking'?'예약 연동 · 부가세 포함':r.category==='지방흡입'?'체험용 · 예시 품목':'수가표 전용 · 부가세 포함')+'</div>':'')+diff(fees?'정가':'기본가',old.base,r.base)+(fees?marketKeys.map(k=>diff(markets[k]+' 할인가',old[k],r[k])).join(''):diff('프로모션가',old.promo,r.promo))+'</li>');
 }
 const base=changes.some(item=>'base' in item);
 for(const a of shape.additions)list.push('<li><strong>행 추가 · '+esc(a.category)+'</strong><div>'+esc(a.option)+'</div></li>');
 for(const [name,ids] of Object.entries(shape.order)){
  const oldIds=data.rows.filter(r=>r.category===name).map(r=>r.id);
  if(oldIds.every((id,i)=>ids[i]===id))continue;
  list.push('<li><strong>순서 변경 · '+esc(name)+'</strong><div>'+ids.map(id=>esc(rows.find(r=>r.id===id).option)).join(' → ')+'</div></li>');
 }
 pop(fees?'수가표 변경 확인':'가격 변경 '+changes.length+'건 확인',
   (shapeCount()?'<p>행과 순서 변경은 이번 달부터 수가표에만 반영됩니다. 시술예약 상품과 순서는 유지됩니다.</p>':'')+
   (linked?'<p>정가는 모든 사이트가 공유합니다. 월별 할인가는 해당 사이트에 표시하는 상품에만 적용됩니다.</p>':'')+
   (changes.some(item=>marketKeys.some(k=>k in item))?'<p>할인가는 <b>'+label(data.month)+'</b> 신청분에만 적용됩니다. 한국 시간 기준입니다.</p>':'')+
   (base?alertBox('기본가는 저장 즉시 이번 달과 이후 모든 달에 반영됩니다.'):'')+
   '<ul class="changes">'+list.join('')+'</ul>','저장하기',async()=>{
   const result=await request(fees?'/api/fees':'/api/prices',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Token':data.token},body:JSON.stringify({month:data.month,revision:data.revision,changes,...(fees&&shapeCount()?shape:{})})});
   editMode=false;load(result);
   if(tab==='draft')tab='all';
   renderPricing();notify('변경사항을 저장하고 조회 모드로 돌아왔어요.');
 });
}
async function copyLast(){
 if(!editing())return;
 const month=ym(data.month,-1),version=order;
 $('#copy').disabled=true;
 try{
   const prev=await request('/api/prices?month='+month);
   if(version!==order||modal.open||!editing())return;
   const prevPrices=new Map(prev.rows.filter(r=>r.promo!=null).map(r=>[r.id,r.promo]));
   const available=rows.filter(r=>prevPrices.has(r.id)&&r.promo===null&&!dirty.has(r.id)&&prevPrices.get(r.id)<r.base);
   if(!available.length)return pop('지난달 행사가 복사','<p>'+label(month)+(prevPrices.size?'의 프로모션 중 복사할 수 있는 항목이 없습니다. 이미 입력하거나 수정한 옵션과 기본가 이상인 가격은 건너뜁니다.':'에 저장된 프로모션이 없습니다.')+'</p>');
   pop('지난달 행사가 복사','<p>'+label(month)+'의 프로모션 <b>'+available.length+'개</b>를 '+label(data.month)+'에 복사할까요?</p>'+
    '<p>기존에 입력하거나 수정한 옵션과 기본가 이상인 가격은 건너뜁니다. 복사 후 검토하고 저장해 주세요.</p>','복사하기',()=>{
     for(const r of available){r.promo=prevPrices.get(r.id);mark(r)}
     page=1;category=query='';tab='draft';draw();notify('복사한 가격을 확인하고 저장해 주세요.');
    });
 }catch(e){if(version===order)notify(e.message)}
 finally{if(version===order&&$('#copy'))$('#copy').disabled=false}
}
function chooseMonth(){
 let year=Number(data.month.slice(0,4));
 pop('프로모션 적용 월 선택','<div class="years">'+iconBtn('backYear','이전 해','left')+'<b id="yr"></b>'+iconBtn('nextYear','다음 해','right')+'</div><div id="months"></div>');
 function render(){
  $('#yr').textContent=year+'년';
  $('#backYear').disabled=year<=1000;$('#nextYear').disabled=year>=9999;
  $('#months').innerHTML=Array.from({length:12},(_,i)=>{
   const v=year+'-'+String(i+1).padStart(2,'0');
   return '<button aria-pressed="'+(v===data.month)+'" data-month="'+v+'">'+(i+1)+'월'+(v===data.currentMonth?'<small>이번 달</small>':'')+'</button>';
  }).join('');
  for(const b of modal.querySelectorAll('[data-month]'))b.onclick=()=>{modal.close();jump(route,b.dataset.month)};
 }
 $('#backYear').onclick=()=>{year--;render()};$('#nextYear').onclick=()=>{year++;render()};render();
}
function rowButtons(r,i,total){
 const action=(kind,text,disabled,glyph)=>'<button type="button" class="row-'+kind+'" aria-label="'+esc(r.option+' '+text)+'" title="'+text+'"'+(disabled?' disabled':'')+'>'+icon(glyph)+'</button>';
 return '<span class="fee-actions-left">'+
  '<button class="row-grip" type="button" tabindex="-1" aria-label="행 드래그" title="끌어서 순서 변경"><svg class="ico" viewBox="0 0 14 18" aria-hidden="true">'+
  [4,9,14].map(y=>'<circle cx="4" cy="'+y+'" r="1.4"/><circle cx="10" cy="'+y+'" r="1.4"/>').join('')+'</svg></button>'+
  action('up','위로 이동',!i,'left')+action('down','아래로 이동',i===total-1,'right')+'</span>';
}
function addRow(group){
 if(!editing())return;
 const version=order;
 pop(group+' 품목 추가','<label class="edit-field">품목명<input id="newOption" maxlength="100" autocomplete="off" placeholder="품목명을 입력하세요"></label>'+
  '<p class="edit-detail">분류 맨 아래에 한 행을 추가합니다. 수가표에만 표시되며, 저장할 때 반영됩니다.</p>','행 추가',()=>{
   if(!editing()||version!==order)throw Error('수정 모드를 다시 열어 주세요.');
   const option=$('#newOption').value.trim();
   if(!option||/[\u0000-\u001f\u007f]/.test(option))throw Error('품목명을 입력해 주세요.');
   const same=rows.filter(r=>r.category===group);
   if(same.some(r=>[r.option,r.name+' '+r.option].some(v=>v.trim().toLowerCase()===option.toLowerCase())))throw Error('같은 분류에 이미 있는 품목입니다.');
   const id='custom:'+crypto.randomUUID();
   const row={id,category:group,name:group,option,productId:'custom',source:'manual',photo:'',minimum:1,
    vat:group==='지방흡입'?'excluded':'included',note:'',price:null,base:null,promo:null,jp:null,cn:null,en:null};
   rows.splice(rows.indexOf(same.at(-1))+1,0,row);updateShape();
   tab='all';query=$('#query').value='';feeList();
   requestAnimationFrame(()=>{
    const el=$('[data-id="'+id+'"][data-field="base"]');
    if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}
   });
  });
 const input=$('#newOption');input.focus();
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#accept').click()}};
}
function moveWithinTable(source,target,focus){
 if(!editing()||!source||!target||source===target||source.parentNode!==target.parentNode)return;
 const shown=[...source.parentNode.querySelectorAll('tr[data-key]')];
 const ids=shown.map(tr=>tr.dataset.key);
 const byId=new Map(rows.map(row=>[row.id,row]));
 const slots=ids.map(id=>rows.indexOf(byId.get(id)));
 const from=shown.indexOf(source),to=shown.indexOf(target);
 const id=ids.splice(from,1)[0];ids.splice(to,0,id);
 slots.forEach((slot,i)=>{rows[slot]=byId.get(ids[i])});
 updateShape();feeList();
 const moved=$('tr[data-key="'+id+'"]');
 if(moved){
  moved.classList.add('just-moved');
  const btn=focus&&$('.'+focus,moved);
  if(btn&&!btn.disabled)btn.focus({preventScroll:true});
  moved.scrollIntoView({block:'nearest'});
 }
}
function copyMarketPrice(tr){
 const r=rows.find(item=>item.id===tr.dataset.key),version=order;
 const keys=marketKeys.filter(k=>r[k]!=null&&!feeIssues(r)[k]&&!feeIssues(r).base);
 if(!keys.length)return notify('정가와 적용할 국가의 할인 가격을 먼저 입력해 주세요.');
 const initial=keys.includes(selectedMarket())?selectedMarket():keys[0];
 pop('국가별 할인가 복사','<strong>'+esc(r.name+' · '+r.option)+'</strong>'+
  '<label class="market-source">복사할 할인가<select id="copyMarketSource">'+
  keys.map(k=>'<option value="'+k+'" '+(k===initial?'selected':'')+'>'+markets[k]+' · '+won(r[k])+'</option>').join('')+'</select></label>'+
  '<fieldset class="market-targets"><legend>적용할 사이트</legend><label><input type="checkbox" id="copyMarketAll">전체 선택</label>'+
  marketKeys.map(k=>'<label><input type="checkbox" name="copyMarket" value="'+k+'">'+markets[k]+' <span>'+(r[k]==null?'정가':won(r[k]))+'</span></label>').join('')+
  '</fieldset><p class="edit-detail">선택한 사이트의 '+label(data.month)+' 할인가를 덮어씁니다. 변경사항을 저장하면 반영됩니다.</p>',
  '선택한 곳에 적용',()=>{
   if(!editing()||version!==order)throw Error('수정 모드를 다시 열어 주세요.');
   const targets=boxes.filter(b=>b.checked&&!b.disabled);
   if(!targets.length)throw Error('적용할 사이트를 선택해 주세요.');
   for(const b of targets)r[b.value]=r[source.value];
   mark(r);feeList();notify(targets.length+'개 사이트에 복사했어요. 변경사항을 저장해 주세요.');
  });
 const all=$('#copyMarketAll'),source=$('#copyMarketSource'),boxes=[...modal.querySelectorAll('[name=copyMarket]')];
 const refresh=()=>{for(const box of boxes){box.disabled=box.value===source.value;box.checked=!box.disabled&&all.checked}};
 source.onchange=refresh;all.onchange=refresh;
 for(const box of boxes)box.onchange=()=>{all.checked=boxes.every(b=>b.checked||b.disabled)};
 refresh();
}
function bindRows(host){
 host.addEventListener('click',e=>{
  if(!editing())return;
  const btn=e.target.closest('button');if(!btn||btn.disabled)return;
  if(btn.matches('.row-add'))return addRow(btn.closest('table').getAttribute('aria-label'));
  const tr=btn.closest('tr[data-key]');if(!tr)return;
  if(btn.matches('.row-market-copy'))return copyMarketPrice(tr);
  if(btn.matches('.row-up'))moveWithinTable(tr,tr.previousElementSibling,'row-up');
  if(btn.matches('.row-down'))moveWithinTable(tr,tr.nextElementSibling,'row-down');
 });
 let drag=null;
 function highlight(e){
  if(!drag||drag.pointer!==e.pointerId)return;
  const {tr}=drag;
  const box=tr.parentNode.getBoundingClientRect();
  const under=document.elementFromPoint(Math.max(box.left+1,Math.min(e.clientX,box.right-1)),e.clientY)?.closest('tr[data-key]');
  drag.target?.classList.remove('drop-before','drop-after');
  drag.target=null;
  if(under&&under!==tr&&under.parentNode===tr.parentNode&&e.clientX>=box.left&&e.clientX<=box.right){
   drag.target=under;under.classList.add(under.rowIndex<tr.rowIndex?'drop-before':'drop-after');
  }
 }
 host.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('.row-grip');
  if(!editing()||!grip||drag||e.button!==0)return;
  e.preventDefault();
  const tr=grip.closest('tr');drag={tr,pointer:e.pointerId,target:null};
  tr.classList.add('dragging');grip.setPointerCapture(e.pointerId);
 });
 host.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  if(e.clientY<55)window.scrollBy(0,-15);
  else if(e.clientY>innerHeight-55)window.scrollBy(0,15);
  highlight(e);
 });
 function finish(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  if(e.type==='pointerup')highlight(e);
  const {tr,target}=drag;drag=null;
  tr.classList.remove('dragging');target?.classList.remove('drop-before','drop-after');
  if(e.type==='pointerup')moveWithinTable(tr,target);
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,finish);
}
function drawFees(){
 const past=isPast(),month=data.month,current=month===data.currentMonth;
 const cats=[...new Set(rows.map(r=>r.category))];
 main.innerHTML='<section class="fees '+(editing()?'is-editing':'is-viewing')+'" aria-labelledby="feeTitle">'+
 '<div class="fee-top"><h1 id="feeTitle">수가표 <small>'+icon(editing()?'pen':'eye')+(editing()?'수정 중':'조회 모드')+'</small></h1>'+
 '<div class="fee-period"><div class="month-switch" role="group" aria-label="예약 신청월">'+
 iconBtn('prev','이전 달','left')+'<button class="month-label" id="choose" aria-haspopup="dialog">'+label(month)+icon('down')+'</button>'+iconBtn('next','다음 달','right')+
 '</div>'+(past?'<span class="pill neutral">조회 전용</span>':current?'':'<span class="pill purple">예정</span>')+
 (!current?'<button class="btn text" id="today">이번 달</button>':'')+'</div>'+
 '<div class="fee-actions">'+(past?'':editing()?btn('finishEdit','수정 종료','close'):btn('unlockEdit','수정 모드','pen','primary'))+btn('feePrint','인쇄','print')+(!past?btn('save','변경사항 저장','check','primary'):'')+'</div></div>'+
 '<div class="fee-controls"><div class="ap-tabs" role="group" aria-label="품목 필터">'+
 [['all','전체'],['linked','예약 연동'],['blank','정가 미입력'],['promo','할인']].map(([k,t])=>'<button data-tab="'+k+'">'+t+'<span id="count-'+k+'"></span></button>').join('')+'</div>'+
 '<div class="ap-tools"><label class="select-wrap"><select aria-label="카테고리" id="category"><option value="">전체 분류</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select>'+icon('down')+'</label>'+
 '<label class="search-wrap">'+icon('search')+'<input id="query" type="search" aria-label="품목 검색" placeholder="품목, 옵션 검색"></label></div></div>'+
 '<div class="fee-caption"><span id="feeCount" role="status"></span><span>국가별 월 할인가(원) · 빈칸은 정가 적용 · 예약 연동 품목은 부가세 포함</span></div>'+
 '<div class="fee-paper"><b>slimyoung</b><span>'+label(month)+' 수가표 · 체험용 · 원 단위 · 예약 연동 품목 부가세 포함</span></div>'+
 (editing()?'<div class="row-tip">'+icon('info')+'<span><b>＋</b>로 행을 추가하고 손잡이로 이동하세요. 할인가를 입력한 뒤 <b>복사</b>를 누르면 다른 사이트에도 적용할 수 있어요.</span></div>':'')+
 '<div id="feeRows"></div>'+
 '<div class="fee-guide">'+icon('info')+'<span>지방흡입은 가상 품목입니다. '+(past?'지난달 가격은 조회와 인쇄만 가능합니다.':'정가는 저장 즉시 이번 달부터, 할인가는 선택한 달의 예약 신청분에만 적용됩니다.')+'</span></div>'+
 '<div id="editbar" hidden><button class="dirty-label" title="수정한 품목만 보기"></button><button id="discard" class="btn text">변경 취소</button>'+btn('saveBottom','저장하기','check','primary')+'</div></section>';
 bindMode();
 $('#query').value=query;$('#category').value=category;
 $('#prev').onclick=()=>jump('fees',ym(month,-1));
 $('#next').onclick=()=>jump('fees',ym(month,1));
 $('#choose').onclick=chooseMonth;
 $('#prev').disabled=month==='1000-01';$('#next').disabled=month==='9999-12';
 if($('#today'))$('#today').onclick=()=>jump('fees',data.currentMonth);
 if($('#save'))$('#save').onclick=confirmSave;
 $('#saveBottom').onclick=confirmSave;
 $('#discard').onclick=()=>pop('변경 취소','<p>가격과 행 순서를 모두 저장 전 상태로 되돌릴까요?</p>','되돌리기',()=>{
  load(data);if(tab==='draft')tab='all';feeList();notify('저장 전 가격으로 되돌렸어요.');
 });
 $('#feePrint').onclick=()=>{if(!pending())window.print()};
 $('#query').oninput=e=>{query=e.target.value;feeList()};
 $('#category').onchange=e=>{category=e.target.value;feeList()};
 for(const b of main.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;feeList()};
 $('.dirty-label').onclick=()=>{resetFees(tab==='draft'?'all':'draft');$('.fee-controls').scrollIntoView()};
 const host=$('#feeRows');
 if(editing())bindRows(host);
 host.addEventListener('input',changePrice);
 host.addEventListener('focusin',e=>{if(e.target.matches('input'))e.target.select()});
 host.addEventListener('focusout',e=>{
  const el=e.target;if(!el.matches('input'))return;
  const value=rows.find(r=>r.id===el.dataset.id)[el.dataset.field];
  if(typeof value==='number')el.value=num(value);
 });
 host.addEventListener('keydown',feeMove);
 feeObserver.observe(host);
 feeList();
}
function resetFees(next='all'){
 category=query=$('#category').value=$('#query').value='';tab=next;feeList();
}
function feeMatches(r,filter){
 if(filter==='linked')return r.source==='booking';
 if(filter==='promo')return marketKeys.some(k=>r[k]!=null)&&!valid(r);
 if(filter==='blank')return r.base==null;
 if(filter==='draft')return dirty.has(r.id)||Object.hasOwn(shape.order,r.category);
 return true;
}
function feeCounts(){
 for(const b of main.querySelectorAll('[data-tab]')){
  b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
  $('span',b).textContent=rows.filter(r=>feeMatches(r,b.dataset.tab)).length;
 }
 const errs=[...dirty.values()].filter(r=>valid(r)).length;
 if($('#save'))$('#save').disabled=$('#saveBottom').disabled=!editing()||!!errs||!pending();
 $('#editbar').hidden=!editing()||!pending();$('#trial-reset').disabled=!!pending();
 $('#editbar').classList.toggle('has-error',!!errs);
 $('.dirty-label').textContent=(tab==='draft'?'전체 보기':shapeCount()?'행 편집 중':dirty.size+'건 수정 중')+(errs?' · 오류 '+errs+'건':'');
 $('#feePrint').disabled=!!pending()||!$('#feeRows table');
 $('#feePrint').title=pending()?'먼저 저장하거나 변경을 취소해 주세요.':'현재 표시한 품목만 인쇄합니다.';
 $('.fees').classList.toggle('unsaved',!!pending());
}
function feeNote(r){
 if(r.minimum>1){
  const summary='1줄 기준 · 최소 '+r.minimum+'줄';
  if(valid(r))return summary;
  const totals=marketKeys.map(k=>(r[k]??r.base)*r.minimum);
  const quote=new Set(totals).size===1?won(totals[0]):totals.map((n,i)=>markets[marketKeys[i]]+' '+won(n)).join(' / ');
  return summary+' · '+quote;
 }
 return r.source==='manual'?'':r.note;
}
function feeField(r,key){
 const name=key==='base'?'정가':markets[key]+' 할인가';
 const amount=esc(num(r[key]));
 const size=num(r[key]).length>=10?'long':'';
 if(!editing())return '<span class="fee-previous '+size+'">'+amount+'</span>';
 return '<input type="text" class="'+size+'" inputmode="numeric" autocomplete="off" maxlength="15" value="'+amount+'" '+
  'data-id="'+esc(r.id)+'" data-field="'+key+'" aria-label="'+esc([r.name,r.option,name].join(' '))+'" '+
  'aria-invalid="'+!!feeIssues(r)[key]+'" aria-describedby="feeError-'+esc(r.id)+'">'+
  '<span class="fee-paper">'+num(original(r)[key])+'</span>';
}
function feeGroup(items){
 const first=items[0],manual=first.category==='지방흡입';
 const terms=manual?'예시 품목':'';
 const groupName=esc(first.category);
 const noted=items.find(r=>feeNote(r));
 return '<section class="fee-group'+(manual?' manual':'')+'"><table aria-label="'+groupName+'"><colgroup><col><col class="fee-money"><col class="fee-sep"><col class="fee-money" span="4"></colgroup>'+
 '<thead><tr><th class="fee-band" scope="col">'+(editing()?'<button type="button" class="row-add" title="'+groupName+' 행 추가" aria-label="'+groupName+' 행 추가">+</button>':'')+'<strong>'+groupName+'</strong>'+(terms?'<small>'+terms+'</small>':'')+'</th>'+
 '<th scope="col">정가</th><th aria-hidden="true">→</th>'+marketKeys.map(k=>'<th scope="col" class="'+(k===selectedMarket()?'market-active':'')+'" title="'+markets[k]+' 월별 할인가">'+markets[k]+'</th>').join('')+'</tr></thead><tbody>'+
 items.map((r,i)=>{
  const area=!manual?'':r.option.includes('팔뚝')?' arm':r.option.startsWith('복부')?' abdomen':r.option.includes('허벅지')?' thigh':'';
  const nextProduct=i&&r.productId!==items[i-1].productId;
  const classes=(!saved.has(r.id)?'new-row ':'')+(nextProduct?'group-start ':'')+(dirty.has(r.id)?'edited ':'')+(valid(r)?'invalid ':'')+(marketKeys.some(k=>r[k]!=null)?'discounted':'')+area;
  return '<tr data-key="'+esc(r.id)+'" class="'+classes+'"><th scope="row">'+(editing()?rowButtons(r,i,items.length):'')+
  (r.name===first.category?'':'<strong>'+esc(r.name)+'</strong> ')+ '<span>'+esc(r.option)+'</span>'+
  (editing()?'<button class="row-market-copy" type="button" aria-label="'+esc(r.option)+' 국가별 할인가 복사">복사</button>':'')+
  '<small class="fee-error" id="feeError-'+esc(r.id)+'" role="alert">'+esc(valid(r))+'</small></th>'+
  '<td>'+feeField(r,'base')+'</td><td class="fee-arrow" aria-hidden="true">▸</td>'+marketKeys.map(k=>'<td class="'+(k===selectedMarket()?'market-active':'')+'">'+feeField(r,k)+'</td>').join('')+'</tr>';
 }).join('')+'</tbody></table>'+
 (noted?'<div class="fee-note"><span>'+esc(feeNote(noted))+'</span><span class="fee-paper">'+esc(feeNote(saved.get(noted.id)))+'</span></div>':'')+'</section>';
}
// Reorder table nodes only at breakpoints. Preserve the edited value and focus.
const feeLayouts={
 3:[['스킨부스터','지방분해주사','보톡스·필러'],['지방흡입','수액','실리프팅'],['레이저 리프팅','실펌엑스']],
 2:[['스킨부스터','지방분해주사','보톡스·필러','수액','실펌엑스'],['지방흡입','레이저 리프팅','실리프팅']],
 1:[['지방흡입','지방분해주사','스킨부스터','보톡스·필러','레이저 리프팅','실리프팅','실펌엑스','수액']]
};
function layoutFees(){
 const board=$('#feeRows');
 if(!board||!board.querySelector('table'))return;
 const cols=board.clientWidth>=1406?3:board.clientWidth>=926?2:1;
 if(board.dataset.layout===String(cols))return;
 const tables=new Map([...board.querySelectorAll('.fee-group')].map(node=>[$('table',node).getAttribute('aria-label'),node]));
 const active=board.contains(document.activeElement)?document.activeElement:null;
 const selection=active?[active.selectionStart,active.selectionEnd]:null;
 const stacks=feeLayouts[cols].map(names=>{
  const stack=document.createElement('div');
  stack.className='fee-stack';
  for(const name of names){
   if(!tables.has(name))continue;
   stack.append(tables.get(name));tables.delete(name);
  }
  return stack;
 });
 for(const table of tables.values()){
  stacks.reduce((a,b)=>a.childElementCount<=b.childElementCount?a:b).append(table);
 }
 const visible=stacks.filter(el=>el.childElementCount);
 board.dataset.layout=cols;
 board.dataset.stacks=visible.length;
 board.replaceChildren(...visible);
 if(active){active.focus({preventScroll:true});active.setSelectionRange(...selection)}
}
const feeObserver=new ResizeObserver(layoutFees);
function feeMove(e){
 const el=e.target;
 if(!el.matches('input')||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.key;
 const field=el.dataset.field;
 let next;
 if(key==='Enter'||key==='ArrowDown'||key==='ArrowUp'){
  const fields=[...el.closest('table').querySelectorAll('input[data-field="'+field+'"]')];
  const direction=key==='ArrowUp'||(key==='Enter'&&e.shiftKey)?-1:1;
  next=fields[fields.indexOf(el)+direction];
 }else if((key==='ArrowLeft'||key==='ArrowRight')&&!e.shiftKey&&el.selectionStart===0&&el.selectionEnd===el.value.length){
  const dest=feeKeys[feeKeys.indexOf(field)+(key==='ArrowLeft'?-1:1)];
  if(dest)next=el.closest('tr').querySelector('input[data-field="'+dest+'"]');
 }else return;
 if(next){e.preventDefault();next.focus();next.select()}
 else if(key==='Enter'){e.preventDefault();el.blur()}
}
function feeList(){
 const groups=new Map(),search=normalize(query);
 let count=0;
 for(const r of rows){
  if(category&&category!==r.category||!feeMatches(r,tab))continue;
  if(search&&!normalize([r.category,r.name,r.option].join('')).includes(search))continue;
  if(!groups.has(r.category))groups.set(r.category,[]);
  groups.get(r.category).push(r);count++;
 }
 $('#feeCount').innerHTML=(tab==='draft'?'수정 중 · ':'')+groups.size+'개 분류 · <b>'+count+'개 품목</b>'+
  (category||query||tab!=='all'?'<button id="feeReset">전체 보기</button>':'');
 if($('#feeReset'))$('#feeReset').onclick=()=>resetFees();
 const board=$('#feeRows');
 board.innerHTML=count?[...groups.values()].map(feeGroup).join(''):'<p class="fee-empty">조건에 맞는 품목이 없습니다.</p>';
 delete board.dataset.layout;
 layoutFees();
 feeCounts();
}
function drawHistory(entries){
 main.innerHTML='<div class="heading"><div><h1>가격 변경 이력</h1><p>한국 시간 기준으로 최근 저장한 항목부터 표시합니다.</p></div>'+btn('reload','새로고침','refresh')+'</div>'+
 '<section class="ap-grid log-grid">'+(entries.length?entries.map(e=>
  '<article class="log"><div><time>'+esc(e.at.slice(0,19).replace('T',' '))+'</time><small>'+(e.action==='product'?'시술 상품':e.action==='add'?'품목 추가':e.action==='reorder'?'순서 변경':e.beforePromo!==e.afterPromo?label(e.month)+' '+(markets[e.country]||'한국')+' 할인가':'기본가 변경')+'</small></div>'+
  '<strong>'+esc(e.name)+' · '+esc(e.option)+'</strong><div>'+diff('기본가',e.beforeBase,e.afterBase)+diff((markets[e.country]||'한국')+' 할인가',e.beforePromo,e.afterPromo)+'</div></article>'
 ).join(''):'<div class="empty-history">'+icon('history')+'<strong>저장된 변경 이력이 없습니다.</strong><p>기본가나 프로모션가를 변경하면 여기에 기록됩니다.</p></div>')+'</section>';
 $('#reload').onclick=()=>navigate('history');
}
document.addEventListener('click',e=>{
 if(pending()&&e.target.closest('#future,.ap-link:not(.site-view)'))notify('미리보기에는 저장된 가격만 표시돼요.');
});

window.startAdmin(()=>{
 window.addEventListener('hashchange',()=>hashRoute());
 hashRoute(true);
});
})();
