'use strict';
for(const product of window.SY_PROCEDURES) product.photo='../'+product.photo;
window.demoFeeLabels = Object.freeze(['팔뚝','복부','허벅지','기타'].flatMap(area=>
  ['A','B','C','D'].map(item=>area+' 예시 '+item)));
// Browser demo only. Read a catalog snapshot, never the booking application's live cart.
(() => {
  'use strict';
  const fail = (message, status = 400) => { throw Object.assign(new Error(message), {status}); };
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const record = obj => obj !== null && typeof obj === 'object' && !Array.isArray(obj);
  function amount(value) {
    if (!Number.isSafeInteger(value) || value < 1 || value > 999999999) {
      fail('가격은 1원에서 999,999,999원 사이의 정수로 입력해 주세요.');
    }
    return value;
  }
  function validateMonth(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value)) {
      fail('연도와 월을 YYYY-MM 형식으로 선택해 주세요.');
    }
    return value;
  }

  const catalog = structuredClone(window.SY_PROCEDURES || []).flatMap(p =>
    p.options.map((opt, index) => ({
      id: p.id + ':' + index, productId: p.id, name: p.name, option: opt.name,
      category: p.category, photo: p.photo, minimum: p.minimum ?? 1, original: amount(opt.price), note: p.note || ''
    }))
  );
  // Keep prices associated with the same named option even if the catalog order changes.
  const itemKey = row => row.productId === 'demo-lipo' ? row.id : row.productId + ':' + row.option;
  const markets = {promo:'한국', jp:'일본', cn:'중국'};
  const blank = () => ({promo:null, jp:null, cn:null});
  function priceOf(row) {
    row.price = row.promo ?? row.base;
    if (row.source && row.productId === 'thread') {
      row.note = '1줄 ' + row.price.toLocaleString('ko-KR') + '원이며 ' + row.minimum + '줄부터 선택할 수 있습니다.';
    }
    return row;
  }

  window.demoPrices = (path, query, body, state, today) => {
    const fees = path === '/api/fees';
    const labels = window.demoFeeLabels;
    const enabled = Array.isArray(labels) && labels.length === 16 &&
      Array.from(labels).every(label => typeof label === 'string' && label.trim());
    if (fees && !enabled) fail('체험용 수가표를 사용할 수 없습니다.', 403);
    if (!catalog.length) fail('시술 목록을 불러오지 못했습니다.', 503);
    const manual = fees ? labels.map((option, i) => ({
      id:'demo-lipo:' + i, productId:'demo-lipo', category:'지방흡입', name:'지방흡입',
      photo:'', option, minimum:1, note:'마취비 포함', original:null
    })) : [];
    const kst = new Date(Date.now() + 9 * 3600000).toISOString();
    today = today ?? kst.slice(0, 10);
    const currentMonth = validateMonth(today.slice(0, 7));
    const at = today + 'T' + kst.slice(11, 19) + '+09:00';
    const {revision, entries} = state.pricing ?? {revision: 0, entries: []};
    const write = body != null;
    const keys = [...query.keys()];
    let month = currentMonth;
    if (write) {
      if ((!fees && path !== '/api/prices') || keys.length) fail('저장할 수 없는 경로입니다.', 405);
      if (!record(body) || Object.keys(body).sort().join(',') !== 'changes,month,revision') {
        fail('저장할 월과 변경 항목을 확인해 주세요.');
      }
      month = validateMonth(body.month);
      if (!Array.isArray(body.changes) || !body.changes.length || body.changes.length > catalog.length + manual.length) {
        fail('저장할 가격 변경 항목을 확인해 주세요.');
      }
      if (month < currentMonth) fail('지난달 이전의 가격은 조회만 가능합니다.');
      if (!Number.isSafeInteger(body.revision) || body.revision !== revision) {
        fail('다른 화면에서 가격을 변경했습니다. 새로고침 후 다시 확인해 주세요.', 409);
      }
    } else if (path === '/api/quote') {
      if (keys.length) fail('예약 가격은 한국 시간 기준 신청일로 결정됩니다.');
    } else if (path === '/api/prices' || fees) {
      if (keys.length) {
        if (keys.length !== 1 || keys[0] !== 'month') fail('조회할 월을 하나만 선택해 주세요.');
        month = validateMonth(query.get('month'));
      }
    } else if (path !== '/api/history') fail('요청한 경로를 찾을 수 없습니다.', 404);

    // The event log is the sole source for both historical and current demo prices.
    const bases = new Map(), promos = new Map();
    for (const edit of entries) {
      validateMonth(edit.month);
      if (edit.beforeBase !== null) amount(edit.beforeBase);
      if (edit.afterBase !== null) amount(edit.afterBase);
      if (edit.beforePromo !== null) amount(edit.beforePromo);
      if (edit.afterPromo !== null) amount(edit.afterPromo);
      const effective = validateMonth(edit.at.slice(0, 7));
      if (edit.beforeBase !== edit.afterBase && effective <= month &&
          effective >= (bases.get(edit.key)?.effective || '')) {
        bases.set(edit.key, {effective, value: edit.afterBase});
      }
      if (edit.beforePromo !== edit.afterPromo) {
        if (!promos.has(edit.key)) promos.set(edit.key, new Map());
        const schedule = promos.get(edit.key);
        if (!schedule.has(edit.month)) schedule.set(edit.month, blank());
        // Entries from the previous demo have no country and are Korean prices.
        if (edit.country != null && !['jp','cn'].includes(edit.country)) fail('국가를 확인해 주세요.');
        schedule.get(edit.month)[edit.country || 'promo'] = edit.afterPromo;
      }
    }
    if (path === '/api/history') {
      const history = [];
      for (const {key, ...entry} of entries) {
        const extra = key.startsWith('demo-lipo:');
        if (!enabled && (extra || entry.country)) continue;
        if (extra) entry.option = labels[Number(key.split(':')[1])];
        history.push(entry);
      }
      return {entries: history.reverse()};
    }

    const rows = catalog.concat(manual).map(({note, ...row}) => {
      const key = itemKey(row);
      row.base = bases.has(key) ? bases.get(key).value : row.original;
      const {promo, jp, cn} = promos.get(key)?.get(month) ?? blank();
      row.promo = promo;
      if (fees) {
        const extra = row.productId === 'demo-lipo';
        Object.assign(row, {note, jp, cn, source:extra?'manual':'booking', vat:extra?'excluded':'included'});
      }
      return priceOf(row);
    });
    const result = {month, currentMonth, today, revision, rows};
    if (path === '/api/quote') return result;
    result.token = 'demo';
    if (!write) return result;

    const available = new Map(rows.map(row => [row.id, row]));
    const edits = [];
    const fields = fees ? ['id','base','promo','jp','cn'] : ['id','base','promo'];
    for (const change of body.changes) {
      if (!record(change) || typeof change.id !== 'string' || Object.keys(change).length < 2 ||
          Object.keys(change).some(field => !fields.includes(field))) {
        fail('가격 변경 항목의 형식이 잘못되었습니다.');
      }
      const row = available.get(change.id);
      if (!row) fail('존재하지 않거나 중복된 시술 옵션입니다.');
      available.delete(change.id);
      const base = has(change, 'base') ? change.base : row.base;
      if (base !== null || row.source !== 'manual') amount(base);
      const {name, option} = row;
      const key = itemKey(row);
      const schedule = new Map(promos.get(key));
      const final = {...(schedule.get(month) || blank())};
      const event = {key, at, month, name};
      if (row.source !== 'manual') event.option = option;
      for (const [field, label] of Object.entries(markets)) {
        if (!has(change, field)) continue;
        const value = change[field];
        const subject = name + ' ' + option + '의 ' + month + ' ' + label + ' 행사가';
        if (value !== null && base === null) fail(subject + '를 입력하려면 공통 정가를 먼저 입력해 주세요.');
        if (value !== null && amount(value) >= base) fail(subject + '는 공통 정가보다 낮아야 합니다.');
        if (field !== 'promo' && final[field] !== value) {
          edits.push({...event, country:field, name:name + ' · ' + label, beforeBase:null, afterBase:null,
            beforePromo:final[field], afterPromo:value});
        }
        final[field] = value;
      }
      schedule.set(month, final);
      if (row.base !== base) {
        for (const m of [...schedule.keys()].sort()) {
          for (const [field, label] of Object.entries(markets)) {
            const price = schedule.get(m)[field];
            if (price === null) continue;
            const subject = name + ' ' + option + '의 ' + m + ' ' + label + ' 행사가';
            if (base === null) {
              fail(subject + (m < currentMonth ? ' 이력을 보존하기 위해 공통 정가를 비울 수 없습니다.' : '를 먼저 삭제해 주세요.'));
            }
            if (m >= currentMonth && price >= base) {
              fail(subject + '가 새 공통 정가 이상입니다. 해당 월의 행사가를 먼저 조정해 주세요.');
            }
          }
        }
      }
      if (row.base !== base || row.promo !== final.promo) {
        edits.push({...event, beforeBase:row.base, afterBase:base, beforePromo:row.promo, afterPromo:final.promo});
      }
      row.base = base;
      Object.assign(row, fees ? final : {promo:final.promo});
      priceOf(row);
    }
    // Commit only after every edit passes. No-op saves preserve the revision.
    if (edits.length) {
      result.revision++;
      state.pricing = {revision: result.revision, entries: entries.concat(edits)};
    }
    return result;
  };
})();

;
// Static demo. All data belongs to the calling tab. No network or storage access.
(() => {
  'use strict';
  const kinds = ['beforeafter', 'youtube', 'notice', 'event'];
  const limits = { title:100, category:40, body:5000, youtube:2048, start:10, end:10 };
  const fields = new Set(['kind','id','revision','visible','consent','images',...Object.keys(limits)]);
  const imagePrefix = /^data:image\/(jpeg|png|webp);base64,/;
  const maxImage = 5 * 1024 * 1024;
  const mediaPath = /^\/media\/[0-9a-f-]{36}$/;
  const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const copy = item => ({...item, images:[...item.images]});
  const fail = (message, status=400) => {throw Object.assign(new Error(message), {status})};

  function uid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    return Array.from(bytes, (x,i) => ([4,6,8,10].includes(i) ? '-' : '') + x.toString(16).padStart(2,'0')).join('');
  }

  function canonicalVideo(value) {
    const error = () => fail('올바른 유튜브 동영상 주소를 입력해 주세요.');
    if (!value || /[\s\\]/.test(value)) error();
    let url, id;
    try {url = new URL(value.includes('://') ? value : 'https://' + value)}
    catch {error()}
    if (!['https:','http:'].includes(url.protocol) || url.username || url.password || url.port) error();
    const path = url.pathname.replace(/\/+$/,'');
    if (['youtu.be','www.youtu.be'].includes(url.hostname)) id = path.slice(1);
    if (['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(url.hostname)) {
      if (path === '/watch') {
        const values = url.searchParams.getAll('v');
        if (values.length === 1) id = values[0];
      } else id = path.match(/^\/(?:shorts|embed|live)\/([\w-]{11})$/)?.[1];
    }
    if (typeof id !== 'string' || !/^[\w-]{11}$/.test(id)) error();
    return 'https://www.youtube.com/watch?v=' + id;
  }

  function validateImage(value) {
    const match = imagePrefix.exec(value);
    if (!match) fail('JPG, PNG, WebP 이미지만 등록할 수 있습니다.');
    const large = () => fail('이미지 한 장의 크기는 5MB 이하여야 합니다.', 413);
    const encoded = value.slice(match[0].length);
    if (encoded.length > Math.ceil(maxImage / 3) * 4) large();
    if (encoded.length % 4 || /[^a-zA-Z0-9+/=]/.test(encoded)) fail('이미지 데이터를 확인해 주세요.');
    let raw;
    try {raw = atob(encoded)} catch {fail('이미지 데이터를 확인해 주세요.')}
    if (raw.length > maxImage) large();
    const matches = match[1] === 'jpeg'
      ? raw.startsWith('\xff\xd8\xff') && raw.endsWith('\xff\xd9')
      : match[1] === 'png'
        ? raw.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR') && raw.endsWith('IEND\xaeB\x60\x82')
        : raw.startsWith('RIFF') && /^WEBPVP8[ LX]$/.test(raw.slice(8,16)) &&
          [4,5,6,7].reduce((n,i) => n + raw.charCodeAt(i) * 256**(i-4), 0) === raw.length - 8;
    if (!matches) fail('이미지 파일의 형식과 내용이 일치하지 않습니다.');
  }

  function validate(data) {
    if (!record(data) || !kinds.includes(data.kind) || Object.keys(data).some(k => !fields.has(k))) {
      fail('게시물 종류와 입력 내용을 확인해 주세요.');
    }
    const item = {kind:data.kind};
    for (const [key,limit] of Object.entries(limits)) {
      const value = data[key] === undefined ? '' : data[key];
      if (typeof value !== 'string' || [...value].length > limit || /[\0\ud800-\udfff]/u.test(value)) {
        fail('입력 내용을 확인해 주세요. 최대 '+limit.toLocaleString('ko-KR')+'자까지 가능합니다.');
      }
      item[key] = value.trim();
    }
    if (!item.title) fail('제목을 입력해 주세요.');
    if (item.kind === 'youtube') item.youtube = canonicalVideo(item.youtube);
    else if (item.youtube) fail('유튜브 게시물에만 동영상 주소를 입력할 수 있습니다.');
    for (const d of [item.start,item.end]) {
      if (!d) continue;
      const date = new Date(d+'T00:00:00Z');
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || d.startsWith('0000') ||
          isNaN(date.getTime()) || date.toISOString().slice(0,10) !== d) {
        fail('게시 날짜를 YYYY-MM-DD 형식으로 확인해 주세요.');
      }
    }
    if (item.start && item.end && item.start > item.end) fail('종료일은 시작일과 같거나 이후여야 합니다.');
    for (const key of ['visible','consent']) {
      item[key] = data[key] === undefined ? false : data[key];
      if (typeof item[key] !== 'boolean') fail('공개 여부와 동의 여부를 확인해 주세요.');
    }
    const images = data.images === undefined ? [] : data.images;
    if (!Array.isArray(images)) fail('이미지 목록을 확인해 주세요.');
    if (item.kind === 'beforeafter') {
      if (!item.consent) fail('전후사진은 게시 동의를 확인한 후 저장할 수 있습니다.');
      if (images.length !== 2) fail('시술 전과 후 사진을 각각 한 장씩 등록해 주세요.');
    } else if (images.length > 1) fail('이미지는 한 장까지 등록할 수 있습니다.');
    return item;
  }

  function existing(data, items) {
    if (typeof data.id !== 'string' || !/^[0-9a-f-]{36}$/.test(data.id) || !Number.isSafeInteger(data.revision)) {
      fail('게시물 번호와 수정 버전을 확인해 주세요.');
    }
    const old = items.find(row => row.id === data.id);
    if (!old) fail('해당 게시물이 삭제되었거나 존재하지 않습니다.',404);
    if (old.revision !== data.revision) fail('게시물이 변경되었습니다. 새로고침 후 다시 확인해 주세요.',409);
    return old;
  }

  window.demoMedia = (src,state) => {
    if (typeof src !== 'string' || !mediaPath.test(src)) return '';
    const value = state.content?.media?.[src];
    return typeof value === 'string' && imagePrefix.test(value) ? value : '';
  };

  window.demoContent = (path,query,body,state,today) => {
    const {items=[],media={}} = state.content || {};
    if (body == null) {
      if (path === '/api/content') return {token:'demo',today,items:items.map(copy)};
      if (path !== '/api/showcase') fail('요청한 경로를 찾을 수 없습니다.',404);
      const active = items.filter(item => item.visible === true &&
        (!item.start || item.start <= today) && (!item.end || item.end >= today) &&
        (item.kind !== 'beforeafter' || item.consent === true));
      return {today, items:active.map(item => {
        const result = copy(item);
        delete result.consent;
        return result;
      })};
    }
    if (query && query.toString()) fail('저장할 수 없는 경로입니다.',405);
    // Stage all changes in private copies. Failures leave the prior object unchanged.
    const nextMedia = {...media};
    if (path === '/api/content/delete') {
      if (!record(body) || Object.keys(body).length !== 2 || !Object.hasOwn(body,'id') || !Object.hasOwn(body,'revision')) {
        fail('삭제할 게시물을 확인해 주세요.');
      }
      const old = existing(body,items);
      for (const key of old.images) delete nextMedia[key];
      state.content = {items:items.filter(item => item !== old),media:nextMedia};
      return {ok:true};
    }
    if (path !== '/api/content') fail('저장할 수 없는 경로입니다.',405);
    const item = validate(body);
    const old = body.id === undefined || body.id === '' ? null : existing(body,items);
    item.id = old ? old.id : uid();
    item.revision = old ? old.revision+1 : 1;
    const kst = new Date(Date.now() + 9*3600000).toISOString();
    item.updatedAt = today + kst.slice(10,-1) + '+09:00';
    const previous = new Set(old?.images || []);
    item.images = (body.images || []).map(value => {
      if (typeof value !== 'string') fail('이미지 데이터를 확인해 주세요.');
      if (value.startsWith('/media/')) {
        if (!previous.delete(value) || !window.demoMedia(value,state)) fail('해당 게시물에 등록한 이미지만 사용할 수 있습니다.');
        return value;
      }
      validateImage(value);
      const key = '/media/'+uid();
      nextMedia[key] = value;
      return key;
    });
    for (const key of previous) delete nextMedia[key];
    state.content = {items:[item,...items.filter(row => row !== old)],media:nextMedia};
    return copy(item);
  };
})();

;
// The public preview has no connection to the clinic's database or booking service.
(() => {
  'use strict';
  const key = 'slimyoung.preview.admin.20261218.v1';
  const kst = () => new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  function sample(mark,shade) {
    const c = document.createElement('canvas');
    c.width=420;c.height=360;
    const ctx=c.getContext('2d');
    ctx.fillStyle=shade;ctx.fillRect(0,0,420,360);
    ctx.fillStyle='#ffffff50';ctx.beginPath();ctx.arc(210,160,96,0,Math.PI*2);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#503970';ctx.font='italic 92px Georgia';ctx.fillText(mark,210,190);
    ctx.font='600 16px sans-serif';ctx.fillText('S L I M Y O U N G    /    D E M O',210,300);
    return c.toDataURL('image/png');
  }
  function examples(){
    const today=kst();
    const trial={};
    const add=(kind,title,body,more={})=>window.demoContent('/api/content',null,
      {kind,title,body,category:'체험 예시',visible:true,...more},trial,today);
    add('beforeafter','전후사진 비교 예시','비교 화면을 확인하기 위한 도형입니다. 실제 환자 사진은 사용하지 마세요.',
      {consent:true,images:[sample('A','#e9e5f5'),sample('B','#d8c7f0')]});
    add('youtube','슬림영 유튜브 영상 예시','관리자에서 유튜브 주소를 바꾸고 동영상 소개와 썸네일을 등록해 보세요.',
      {youtube:'https://youtu.be/GPjhrhP1Jh4'});
    add('notice','[예시] 진료 일정 안내','공지 제목과 내용을 수정하고 공개 시작일과 종료일을 설정해 보세요.\n이 글은 관리자 체험용 예시입니다.');
    add('event','[예시] 이달의 프로모션','행사 내용과 배너를 바꾸고 공개 기간을 지정해 보세요. 가격은 시술 가격 관리에서 따로 설정합니다.',
      {start:today.slice(0,8)+'01'});
    return trial;
  }
  function readState(){
    try {
      const raw=sessionStorage.getItem(key);
      if(raw)return JSON.parse(raw);
    } catch {}
    return examples();
  }
  let state=readState();
  const json=(payload,status=200)=>({ok:status<400,status,json:async()=>payload});
  window.demoSrc = src=>window.demoMedia(src,state);
  window.demoFetch = async (input,opts={})=>{
    try {
      const u=new URL(input,location.origin);
      const post=opts.method==='POST';
      if(u.origin!==location.origin||!/^\/api\/(content(\/delete)?|showcase|fees|prices|quote|history)$/.test(u.pathname)||
          (opts.method && !['GET','POST'].includes(opts.method)))return json({error:'지원하지 않는 경로입니다.'},404);
      const next=post?structuredClone(state):state;
      const action=['/api/fees','/api/prices','/api/quote','/api/history'].includes(u.pathname)?window.demoPrices:window.demoContent;
      const result=action(u.pathname,u.searchParams,post?JSON.parse(opts.body):null,next,kst());
      if(post){
        try{sessionStorage.setItem(key,JSON.stringify(next))}
        catch(e){
          return json({error:e.name==='QuotaExceededError'?'탭의 저장 용량이 부족합니다. 더 작은 이미지로 바꾸거나 체험 게시물을 정리해 주세요.':'이 브라우저에서 탭 저장을 사용할 수 없습니다. 다른 브라우저에서 다시 시도해 주세요.'},413);
        }
        state=next;
      }
      return json(result);
    }catch(e){return json({error:e.message||'입력한 내용을 확인해 주세요.'},e.status||400)}
  };
  addEventListener('pageshow',e=>{
    if(e.persisted){
      const current=readState();
      if(JSON.stringify(current)!==JSON.stringify(state))location.reload();
    }
  });
  document.querySelector('#trial-reset')?.addEventListener('click',()=>{
    if(!confirm('이 탭에서 수정한 가격과 체험 게시물을 지우고 처음 예시로 돌아갈까요?'))return;
    try{sessionStorage.removeItem(key)}catch{}
    location.reload();
  });
})();
