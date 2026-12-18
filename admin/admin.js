(() => {
  'use strict';
  const types = {
    beforeafter: ['전후사진', '시술 부위', '예) 팔, 복부', '시술 전', '시술 후'],
    youtube: ['유튜브', '분류', '예) 원장님 인터뷰', '영상 썸네일'],
    notice: ['공지사항', '분류', '예) 진료 일정', '첨부 이미지'],
    event: ['이벤트', '분류', '예) 월간 프로모션', '이벤트 배너']
  };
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
      const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1,Math.round(bitmap.width*scale));
      canvas.height = Math.max(1,Math.round(bitmap.height*scale));
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    } finally { bitmap.close(); }
    const encode = format => new Promise(resolve=>canvas.toBlob(resolve,'image/'+format,.92));
    let blob = await encode('webp');
    if (!blob) blob = await encode(format);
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

  window.openContentEditor = function({kind,item,token,onSaved}) {
    if (!Object.hasOwn(types,kind) || document.querySelector('dialog.ed-modal')) return;
    const [label,categoryLabel,hint,...captions] = types[kind];
    const pair = kind==='beforeafter', video = kind==='youtube';
    const dialog = document.createElement('dialog');
    dialog.className = 'ed-modal';
    dialog.setAttribute('aria-labelledby','ed-heading');
    const find = selector=>dialog.querySelector(selector);
    const action = item ? '수정' : '등록';
    const required = '<span class="ed-star" aria-hidden="true">*</span>';
    // Only static labels are interpolated here. The record and API responses are assigned as data.
    dialog.innerHTML = '<form class="ed-form" autocomplete="off" novalidate>'+
      '<header class="ed-head"><h2 id="ed-heading">'+label+' '+action+'</h2>'+
        '<button class="ed-dismiss" type="button" aria-label="닫기">'+svg('close')+'</button></header>'+
      '<div class="ed-body"><fieldset class="ed-fields">'+
        '<div class="ed-row"><label>제목 '+required+'<input name="title" autofocus required maxlength="100" placeholder="제목을 입력하세요"></label>'+
        '<label>'+categoryLabel+'<input name="category" maxlength="40" placeholder="'+hint+'"></label></div>'+
        (video?'<label>유튜브 주소 '+required+'<input name="youtube" type="url" maxlength="2048" required placeholder="https://www.youtube.com/watch?v=…"></label>':'')+
        '<section class="ed-pictures" aria-label="이미지 등록"><div class="ed-slots">'+
        captions.map(caption=>
          '<div class="ed-slot"><div class="ed-caption"><strong>'+caption+(pair?' '+required:'')+'</strong>'+
          '<button type="button" class="ed-remove" hidden aria-label="'+caption+' 삭제">삭제</button></div>'+
          '<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="'+caption+' 파일" hidden>'+
          '<button type="button" class="ed-picker"><img hidden alt="'+caption+' 미리보기">'+
          '<span class="ed-pick-label"></span></button></div>'
        ).join('')+'</div><p class="ed-hint">체험용 이미지만 선택하세요. JPG, PNG, WebP · 긴 변 최대 960px · 변환 후 장당 1MB 이내</p></section>'+
        (pair?'<label class="ed-consent"><input type="checkbox" name="consent" required><span>개인정보가 없는 체험용 이미지이며 사용 권한을 확인했습니다. '+required+'</span></label>':'')+
        '<label><span class="ed-caption">내용 <small class="ed-count"></small></span>'+
        '<textarea name="body" maxlength="5000" rows="4" placeholder="내용을 입력하세요"></textarea></label>'+
        '<section class="ed-status"><div class="ed-caption"><strong>공개 설정</strong>'+
          '<label class="ed-visible"><span></span><input name="visible" type="checkbox" role="switch" aria-label="공개 설정"></label></div>'+
          '<div class="ed-row ed-dates"><label>시작일<input type="date" name="start"></label><label>종료일<input type="date" name="end"></label></div>'+
          '<p class="ed-hint">한국 시간 기준입니다. 날짜를 모두 비우면 기간 제한이 없습니다.</p></section>'+
        '</fieldset></div>'+
      '<footer class="ed-foot"><p class="ed-error" role="alert" hidden></p>'+
        '<div class="ed-actions"><p>이 탭에만 저장됩니다.</p><button type="button" class="ed-cancel">취소</button>'+
        '<button type="submit" class="ed-primary">'+svg('save')+'저장</button></div>'+
        '<div class="ed-actions ed-confirm" hidden><p>저장하지 않은 변경사항을 버릴까요?</p>'+
          '<button type="button" class="ed-continue">계속 작성</button><button type="button" class="ed-discard">버리기</button></div>'+
      '</footer></form>';
    const form = find('form');
    const field = name=>form.elements.namedItem(name);
    for (const key of ['title','category','body','youtube','start','end']) {
      if (field(key)) field(key).value = item?.[key] || '';
    }
    field('visible').checked = !!item?.visible;
    if (pair) field('consent').checked = !!item?.consent;
    const images = captions.map((_,i)=>{
      const path = item?.images?.[i];
      return /^\/media\/[a-f\d-]+$/i.test(path) ? path : '';
    });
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
        title:value('title'), category:value('category'), body:value('body'),
        youtube:video?value('youtube'):'', start:value('start'), end:value('end'),
        visible:field('visible').checked, consent:pair && field('consent').checked,
        images:images.filter(Boolean)
      };
    }
    const initial = JSON.stringify(data());
    const dirty = ()=>busy.size>0 || JSON.stringify(data())!==initial;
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
        if (image) img.src = image.startsWith('data:image/') ? image : window.demoSrc(image);
        else img.removeAttribute('src');
        const text = busy.has(index)?'변환 중…':image?'교체':'이미지 선택';
        picker.setAttribute('aria-label',captions[index]+' '+text);
        slot.querySelector('.ed-pick-label').innerHTML = svg(image?'photo':'plus')+text;
        picker.disabled = remove.disabled = busy.has(index);
      }
      function replace(image) {
        images[index] = image;
        if (pair) field('consent').checked = false;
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
      if (video && !validVideo(payload.youtube)) return message('유튜브 영상 주소를 확인해 주세요.',field('youtube'));
      const missing = images.findIndex(image=>!image);
      if (pair && missing!==-1) return message(captions[missing]+' 사진을 선택해 주세요.',dialog.querySelectorAll('.ed-picker')[missing]);
      if (pair && !payload.consent) return message('체험용 이미지와 사용 권한을 확인해 주세요.',field('consent'));
      for (const key of ['start','end']) {
        if (!field(key).validity.valid) return message('날짜를 확인해 주세요.',field(key));
      }
      if (payload.start && payload.end && payload.end<payload.start) return message('종료일은 시작일과 같거나 늦어야 합니다.',field('end'));
      const body = JSON.stringify(payload);
      if (new Blob([body]).size>=15*mb) return message('저장 용량을 초과했습니다. 이미지 크기를 줄여 주세요.');
      saving = fields.disabled = true;
      find('.ed-dismiss').disabled = find('.ed-cancel').disabled = true;
      submit.textContent = '저장 중…'; message(); status();
      let saved;
      try {
        const response = await window.demoFetch('/api/content',{
          method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',
          headers:{'Content-Type':'application/json','X-Admin-Token':token},
          body,signal:AbortSignal.timeout(30000)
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
    window.addEventListener('beforeunload',unload);
  };
})();

;
(() => {
  'use strict';

  const sections = {
    beforeafter: ['전후사진', '시술 전후 사진을 한 쌍씩 올려 같은 화면에서 비교할 수 있어요.'],
    youtube: ['유튜브', '영상 주소와 소개를 등록해 두고, 필요할 때 유튜브에서 열어 볼 수 있어요.'],
    notice: ['공지사항', '진료 일정이나 휴진 안내를 작성하고 공개할 기간을 지정해 보세요.'],
    event: ['이벤트', '이벤트 이미지와 내용을 등록하고 시작일과 종료일을 설정해 보세요.']
  };
  const paths = {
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
    img.src = window.demoSrc(src);
    return img;
  }
  // Only request media hosted by the local admin server, including in previews.
  const media = item => item.images.filter(src => /^\/media\/[a-f\d-]+$/i.test(src));
  const normalize = value => value.toLowerCase().replace(/\s+/g, '');

  window.renderContent = function (main, kind) {
    const [label, hint] = sections[kind];
    const root = node('section', 'page');
    main.replaceChildren(root);
    let today, items, token, sequence = 0;
    const title = node('div', 'heading');
    title.append(node('h1', '', label));
    const note = node('p', 'intro', '공개 기간은 한국 시간 기준이에요. 공개로 설정하면 이 탭의 콘텐츠 미리보기에 표시돼요.');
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

    function edit(item) {
      window.openContentEditor({
        kind, item, token,
        onSaved: () => {
          if (!main.contains(root)) return;
          search.value = filter.value = '';
          return load('저장했어요.');
        }
      });
    }
    const add = () => button(label + ' 등록', () => edit(null), 'plus', 'primary');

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
    function preview(item) {
      const box = dialog(label + ' 미리보기', 'preview');
      const body = node('div', 'detail');
      const meta = node('div', 'meta');
      meta.append(status(item), node('span', '', period(item) + ' (한국 시간)'));
      if (item.category) meta.append(node('span', 'category', item.category));
      body.append(meta, node('h3', '', item.title));
      const photos = media(item);
      if (photos.length) {
        const compare = kind === 'beforeafter';
        const gallery = node('div', compare ? 'compare' : 'gallery');
        photos.forEach((src, index) => {
          const fig = node('figure');
          const caption = index === 0 ? '시술 전' : '시술 후';
          if (compare) fig.append(node('figcaption', '', caption));
          fig.append(image(src, compare ? caption : item.title + ' 이미지 ' + (index + 1)));
          gallery.append(fig);
        });
        body.append(gallery);
      }
      if (item.body) body.append(node('p', 'body', item.body));
      if (kind === 'youtube' && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(item.youtube)) {
        const link = node('a', 'button', '유튜브에서 보기');
        link.classList.add('cms-primary');
        link.href = item.youtube;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.append(icon('open'));
        body.append(link);
      }
      body.append(node('p', 'local', '관리자 체험판 · 실제 홈페이지에는 게시되지 않습니다.'));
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
      body.append(node('strong', '', item.title), node('p', '', '이 항목을 이 탭에서 삭제할까요? 삭제한 항목은 복구할 수 없어요.'), error, actions);
      box.append(body);
      box.showModal();
    }

    function row(item) {
      const li = node('li', 'row');
      const topic = button('', () => preview(item), null, 'topic');
      const thumbnail = node('span', 'thumbnail');
      const photos = media(item).slice(0, kind === 'beforeafter' ? 2 : 1);
      if (photos.length) thumbnail.append(...photos.map(src => image(src, '')));
      else thumbnail.append(icon(kind));
      const summary = node('span', 'summary');
      if (item.category) summary.append(node('small', '', item.category));
      summary.append(node('strong', '', item.title));
      topic.append(thumbnail, summary);
      const updated = date(item.updatedAt.slice(0, 10)) + ' ' + item.updatedAt.slice(11, 16);
      const tools = node('div', 'actions');
      tools.append(button('미리보기', () => preview(item), 'eye', 'plain'),
        button('수정', () => edit(item), 'edit', 'plain'),
        button('삭제', () => confirmDelete(item), 'trash', 'remove'));
      li.append(topic, status(item), node('span', 'period', period(item)), node('span', 'updated', updated), tools);
      return li;
    }
    function results() {
      const keyword = normalize(search.value);
      const shown = items.filter(item => (!filter.value || badge(item, today) === filter.value)
        && normalize([item.title, item.category, item.body].join(' ')).includes(keyword));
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
      if (!items.length) {
        const empty = node('div', 'empty');
        const mark = node('span', 'mark');
        mark.append(icon(kind));
        const subject = { beforeafter:'전후사진이', youtube:'유튜브 영상이', notice:'공지사항이', event:'이벤트가' };
        empty.append(mark, node('h2', '', '등록된 ' + subject[kind] + ' 없어요.'),
          node('p', '', hint), add());
        panel.replaceChildren(empty);
        return;
      }
      title.append(add());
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
        items = payload.items.filter(item => item.kind === kind);
        draw();
      } catch {
        if (!main.contains(root) || sequence !== request) return;
        const retry = node('div', 'empty');
        retry.append(node('p', '', '목록을 불러오지 못했어요. 페이지를 새로고침해 주세요.'),
          button('다시 시도', () => load(), 'refresh'));
        panel.replaceChildren(retry);
      }
    }
    return load();
  };
})();

;
// Fictional, masked examples only. Prices are the amounts recorded at application
// time. Never read the current catalog or recalculate a past request from it.
(() => {
  'use strict';
  const kinds = ['시술예약', '상담만 예약', '상담 신청'];
  const receipts = [
    { id: 'SY-261217-08', at: '2026.12.17 17:42', kind: 0, name: '김**', suffix: '08', channel: '모바일 웹',
      visit: '2027.01.08 14:00', items: [
        { name: '얼굴 온다 리프팅', option: '60kJ', base: 462000, promo: 418000, qty: 1 },
        { name: '영양 수액', option: '비타민', base: 55000, qty: 1 }
      ] },
    { id: 'SY-261217-07', at: '2026.12.17 15:21', kind: 2, name: '이**', suffix: '07', channel: 'PC 웹', topic: '팔뚝 지방흡입' },
    { id: 'SY-261217-06', at: '2026.12.17 14:05', kind: 1, name: '정**', suffix: '06', channel: '모바일 웹', topic: '내원 상담', visit: '2026.12.22 11:00' },
    { id: 'SY-261217-05', at: '2026.12.17 11:36', kind: 0, name: '최**', suffix: '05', channel: 'PC 웹',
      visit: '2026.12.26 13:00', items: [
        { name: '리쥬란', option: '힐러 2cc', base: 242000, qty: 1 }
      ] },
    { id: 'SY-261216-04', at: '2026.12.16 18:28', kind: 0, name: '박**', suffix: '04', channel: '모바일 웹',
      visit: '2027.01.04 16:00', items: [
        { name: '슈링크 유니버스', option: '600샷', base: 275000, promo: 242000, qty: 1 }
      ] },
    { id: 'SY-261216-03', at: '2026.12.16 13:09', kind: 2, name: '강**', suffix: '03', channel: '모바일 웹', topic: '얼굴 지방이식' },
    { id: 'SY-261215-02', at: '2026.12.15 16:17', kind: 1, name: '권**', suffix: '02', channel: 'PC 웹', topic: '내원 상담', visit: '2026.12.21 15:00' },
    { id: 'SY-261130-01', at: '2026.11.30 10:32', kind: 0, name: '윤**', suffix: '01', channel: '모바일 웹',
      visit: '2026.12.18 10:00', items: [
        { name: '얼굴 온다 리프팅', option: '60kJ', base: 462000, promo: 429000, qty: 1 }
      ] }
  ];
  const icons = {
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const icon = name => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  const amount = item => (item.promo ?? item.base) * item.qty;
  const total = r => r.items.reduce((sum, item) => sum + amount(item), 0);
  const money = n => n.toLocaleString('ko-KR') + '원';
  const month = r => Number(r.at.slice(5, 7)) + '월';
  const source = r => r.kind === 2 ? '하단 상담 바' : '시술예약 페이지';
  const badge = r => `<span class="iq-badge iq-type-${r.kind}">${kinds[r.kind]}</span>`;
  const normalize = s => s.toLowerCase().replace(/[\s.·*:-]/g, '');

  function row(r) {
    const first = r.items?.[0];
    const extra = r.items?.length > 1 ? ` 외 ${r.items.length - 1}건` : '';
    const label = r.items?.some(i => i.promo) ? `${month(r)} 프로모션` : '기본가';
    return `<tr data-receipt="${r.id}">
      <td class="iq-stamp">${r.at}<small>${r.id}</small></td>
      <td class="iq-kind">${badge(r)}</td>
      <td class="iq-applicant"><strong>${r.name}</strong><small>${r.channel}</small></td>
      <td class="iq-topic"><strong>${first ? first.name + extra : r.topic}</strong><small>${first ? first.option : source(r)}</small></td>
      <td class="iq-visit" data-label="희망 방문">${r.visit || '미지정'}</td>
      <td class="iq-price" data-label="신청 금액">${first ? `<strong>${money(total(r))}</strong><small class="${first.promo ? 'iq-promo' : ''}">${label}</small>` : '<span>상담 후 결정</span>'}</td>
      <td class="iq-action"><button type="button" class="iq-icon" aria-label="${r.id} 접수 상세 보기" aria-haspopup="dialog">${icon('next')}</button></td>
    </tr>`;
  }

  function detail(r) {
    const fields = [
      ['접수 일시', r.at], ['희망 방문 일시', r.visit || '미지정'],
      ['신청자', r.name], ['휴대폰', '010-****-**' + r.suffix],
      ['접수 경로', source(r)], ['접속 환경', r.channel]
    ];
    return `<div class="iq-detail">
      <div class="iq-head"><h2 id="iq-title">접수 상세</h2>${badge(r)}
        <button type="button" class="iq-icon" autofocus aria-label="닫기" data-close>${icon('close')}</button>
      </div>
      <p class="iq-id">${r.id} · 가상 접수 예시</p>
      <dl>${fields.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${r.items ? `<h3>신청 당시 시술 및 금액</h3>
        ${r.items.map(i => `<div class="iq-item">
          <div><strong>${i.name}</strong><small>${i.option} × ${i.qty}</small></div>
          <div>${i.promo ? `<s>${money(i.base * i.qty)}</s>` : ''}<strong>${money(amount(i))}</strong>
          <small class="${i.promo ? 'iq-promo' : ''}">${i.promo ? month(r) + ' 프로모션' : '기본가'}</small></div>
        </div>`).join('')}
        <div class="iq-total">예상 합계<strong>${money(total(r))}</strong></div>
        <p class="iq-note">신청일인 ${r.at.slice(0, 10)} 기준 금액입니다. 부가세가 포함되며 결제는 내원 시 진행합니다.</p>` :
        `<h3>상담 내용</h3><div class="iq-item"><strong>${r.topic}</strong><span>시술 및 금액은 상담 후 결정</span></div>`}
      <p class="iq-readonly">${icon('lock')} 예약 확인과 변경은 기존 CRM에서 진행합니다.</p>
    </div>`;
  }

  window.renderInquiries = function renderInquiries(mainElement) {
    mainElement.innerHTML = `<section class="iq" aria-labelledby="iq-heading">
      <div class="iq-head"><h1 id="iq-heading">접수 조회</h1><span class="iq-lock">${icon('lock')}읽기 전용</span></div>
      <p class="iq-intro">가상의 접수 예시입니다. 상담 처리와 예약 확정은 기존 CRM에서 진행합니다.</p>
      <div class="iq-panel">
        <div class="iq-tools">
          <h2>접수 내역 <span aria-live="polite" class="iq-count"></span></h2>
          <label class="iq-search">${icon('search')}<input type="search" aria-label="접수번호, 신청자, 시술명 검색" placeholder="접수번호, 신청자, 시술명 검색" autocomplete="off"></label>
          <label class="iq-filter"><select aria-label="접수 유형">
            <option value="">전체 유형</option>${kinds.map((text, i) => `<option value="${i}">${text}</option>`).join('')}
          </select>${icon('down')}</label>
        </div>
        <table aria-label="상담 및 시술예약 접수 내역">
          <thead><tr><th scope="col">접수 일시</th><th scope="col">유형</th><th scope="col">신청자</th><th scope="col">신청 내용</th><th scope="col">희망 방문 일시</th><th scope="col">신청 금액</th><th scope="col" aria-label="상세 보기"></th></tr></thead>
          <tbody></tbody>
        </table>
        <p class="iq-empty" hidden>일치하는 접수 내역이 없습니다.</p>
      </div>
      <dialog class="iq-dialog" aria-labelledby="iq-title"></dialog>
    </section>`;
    const view = mainElement.querySelector('.iq');
    const search = view.querySelector('input');
    const filter = view.querySelector('select');
    const body = view.querySelector('tbody');
    const dialog = view.querySelector('dialog');
    function update() {
      const term = normalize(search.value);
      const visible = receipts.filter(r => {
        if (filter.value !== '' && filter.value !== String(r.kind)) return false;
        const terms = [r.id, r.name, r.topic, kinds[r.kind], r.at, r.visit, r.channel, source(r),
          ...(r.items || []).map(i => i.name + ' ' + i.option)];
        return terms.some(t => t && normalize(t).includes(term));
      });
      view.querySelector('.iq-count').textContent = visible.length + '건';
      view.querySelector('.iq-empty').hidden = visible.length > 0;
      body.innerHTML = visible.map(row).join('');
    }
    search.addEventListener('input', update);
    filter.addEventListener('change', update);
    body.addEventListener('click', event => {
      const tr = event.target.closest('tr');
      if (!tr) return;
      tr.querySelector('button').focus({preventScroll: true});
      dialog.innerHTML = detail(receipts.find(r => r.id === tr.dataset.receipt));
      dialog.showModal();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    update();
  };
})();

;
(() => {
'use strict';
const $ = (q, owner=document) => owner.querySelector(q);
const main=$('#main'), modal=$('#apModal');
const kinds={beforeafter:'전후사진',youtube:'유튜브',notice:'공지사항',event:'이벤트'};
const titles={fees:'수가표',prices:'시술 가격 관리',history:'가격 변경 이력',inquiries:'접수 조회',...kinds};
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
function original(r){return saved.get(r.id)||{base:null,promo:null,jp:null,cn:null}}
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
 if(!pending())return callback();
 pop('저장하지 않은 변경사항', '<p>저장하지 않은 가격과 행 변경을 취소할까요?</p>','변경 취소 후 이동',callback);
}
function updateAddress(){
 const hash='#'+route+((route==='prices'||route==='fees')&&data?'?month='+data.month:'');
 history.replaceState(null,'',hash);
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
 const next=Object.hasOwn(titles,key)?key:'prices',m=new URLSearchParams(q).get('month');
 const month=/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m)?m:undefined;
 if(first)return navigate(next,month);
 updateAddress();jump(next,month);
}
window.addEventListener('hashchange',()=>hashRoute());
async function navigate(key,month){
 feeObserver.disconnect();
 editMode=false;shape.additions=[];shape.order={};
 document.getElementById('trial-reset').disabled=false; const version=++order;route=key;data=null;dirty.clear();tab='all';page=1;category=query='';
 for(const a of document.querySelectorAll('[data-route]')){
   if(a.dataset.route===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=titles[key]+' · 슬림영의원 체험판';$('#pageTitle').textContent=titles[key];updateAddress();
 window.scrollTo(0,0);main.innerHTML='<p role="status" class="ap-loading">불러오는 중…</p>';
 try{
   const content=Object.hasOwn(kinds,key);
   $('.site-view').href='showcase.html'+(content?'#'+key:'');
   $('.topline').classList.toggle('content-view',content);
   if(content){
     const mount=document.createElement('div');
     main.replaceChildren(mount);await window.renderContent(mount,key);return;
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
   main.innerHTML=alertBox('데이터를 불러오지 못했습니다. 탭을 새로고침해 주세요. '+e.message)+'<button class="btn" id="retry">다시 시도</button>';
   $('#retry').onclick=()=>navigate(key,month);
 }
}
function load(result){
 shape.additions=[];shape.order={};
 data=result;saved=new Map(result.rows.map(r=>[r.id,r]));
 rows=result.rows.map(r=>({...r}));dirty.clear();
}
const markets = {promo:'한국',jp:'일본',cn:'중국'};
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
 const viewLink='procedure-booking.html'+(current?'':'?previewMonth='+month);
 main.innerHTML=
 '<div class="heading"><div><h1>시술 가격 관리</h1><p>프로모션은 <strong>예약 신청일</strong>이 속한 달의 가격으로 적용돼요. 방문일이 달라져도 동일해요.</p></div>'+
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
 $('#trial-reset').disabled=false;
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
 $('#editbar').hidden=!dirty.size;
 $('#trial-reset').disabled=!!dirty.size;
 $('.dirty-label').textContent=dirty.size+'개 옵션 수정 중'+(n?' · 오류 '+n+'건':'');
 $('#editbar').classList.toggle('has-error',!!n);
 $('.ap-link:not(.site-view)').title=dirty.size?'이 탭에 저장한 가격만 표시됩니다.':'이번 달 예약 화면';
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
  return r.source==='booking'&&(b.base!==r.base||b.promo!==r.promo);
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
   (linked?'<p><b>정가와 한국 할인가</b>는 이 탭의 국내 예약 미리보기에만 반영됩니다.</p>':'')+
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
    vat:group==='지방흡입'?'excluded':'included',note:'',price:null,base:null,promo:null,jp:null,cn:null};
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
function bindRows(host){
 host.addEventListener('click',e=>{
  if(!editing())return;
  const btn=e.target.closest('button');if(!btn||btn.disabled)return;
  if(btn.matches('.row-add'))return addRow(btn.closest('table').getAttribute('aria-label'));
  const tr=btn.closest('tr[data-key]');if(!tr)return;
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
 (editing()?'<div class="row-tip">'+icon('info')+'<span>표 왼쪽의 <b>＋</b>로 행을 추가하고, 손잡이를 끌거나 화살표를 눌러 순서를 바꿀 수 있어요.</span></div>':'')+
 '<div id="feeRows"></div>'+
 '<div class="fee-guide">'+icon('info')+'<span>지방흡입은 화면 구성을 보기 위한 가상 품목입니다. '+(past?'지난달 가격은 조회와 인쇄만 가능합니다.':'정가는 저장 즉시 이번 달부터, 할인가는 선택한 달의 예약 신청분에만 적용됩니다.')+'</span></div>'+
 '<div id="editbar" hidden><button class="dirty-label" title="수정한 품목만 보기"></button><button id="discard" class="btn text">변경 취소</button>'+btn('saveBottom','저장하기','check','primary')+'</div></section>';
 bindMode();
 $('#query').value=query;$('#category').value=category;
 $('#trial-reset').disabled=false;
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
 return '<section class="fee-group'+(manual?' manual':'')+'"><table aria-label="'+groupName+'"><colgroup><col><col class="fee-money"><col class="fee-sep"><col class="fee-money" span="3"></colgroup>'+
 '<thead><tr><th class="fee-band" scope="col">'+(editing()?'<button type="button" class="row-add" title="'+groupName+' 행 추가" aria-label="'+groupName+' 행 추가">+</button>':'')+'<strong>'+groupName+'</strong>'+(terms?'<small>'+terms+'</small>':'')+'</th>'+
 '<th scope="col">정가</th><th aria-hidden="true">→</th><th scope="col" title="한국 월별 할인가">한국</th><th scope="col" title="일본 월별 할인가">일본</th><th scope="col" title="중국 월별 할인가">중국</th></tr></thead><tbody>'+
 items.map((r,i)=>{
  const area=!manual?'':r.option.includes('팔뚝')?' arm':r.option.startsWith('복부')?' abdomen':r.option.includes('허벅지')?' thigh':'';
  const nextProduct=i&&r.productId!==items[i-1].productId;
  const classes=(!saved.has(r.id)?'new-row ':'')+(nextProduct?'group-start ':'')+(dirty.has(r.id)?'edited ':'')+(valid(r)?'invalid ':'')+(marketKeys.some(k=>r[k]!=null)?'discounted':'')+area;
  return '<tr data-key="'+esc(r.id)+'" class="'+classes+'"><th scope="row">'+(editing()?rowButtons(r,i,items.length):'')+
  (r.name===first.category?'':'<strong>'+esc(r.name)+'</strong> ')+ '<span>'+esc(r.option)+'</span>'+
  '<small class="fee-error" id="feeError-'+esc(r.id)+'" role="alert">'+esc(valid(r))+'</small></th>'+
  '<td>'+feeField(r,'base')+'</td><td class="fee-arrow" aria-hidden="true">▸</td>'+marketKeys.map(k=>'<td>'+feeField(r,k)+'</td>').join('')+'</tr>';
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
  '<article class="log"><div><time>'+esc(e.at.slice(0,19).replace('T',' '))+'</time><small>'+(e.action==='add'?'품목 추가':e.action==='reorder'?'순서 변경':e.beforePromo!==e.afterPromo?label(e.month)+' '+(markets[e.country]||'한국')+' 할인가':'기본가 변경')+'</small></div>'+
  '<strong>'+esc(e.name)+' · '+esc(e.option)+'</strong><div>'+diff('기본가',e.beforeBase,e.afterBase)+diff((markets[e.country]||'한국')+' 할인가',e.beforePromo,e.afterPromo)+'</div></article>'
 ).join(''):'<div class="empty-history">'+icon('history')+'<strong>저장된 변경 이력이 없습니다.</strong><p>기본가나 프로모션가를 변경하면 여기에 기록됩니다.</p></div>')+'</section>';
 $('#reload').onclick=()=>navigate('history');
}
document.addEventListener('click',e=>{
 if(pending()&&e.target.closest('#future,.ap-link')){e.preventDefault();notify('변경사항을 저장하거나 취소한 뒤 미리보기를 열어 주세요.');}
});
hashRoute(true);
})();
