(() => {
  'use strict';
  const names = Object.freeze({ko:'한국',ja:'일본',zh:'중국',en:'영어권'});
  const codes = Object.keys(names);
  const ok = code => Object.hasOwn(names,code);
  const read = key => { try { return sessionStorage.getItem(key) } catch { return null } };
  const write = (key,v) => { try { sessionStorage.setItem(key,v) } catch {} };
  const get = key=>new URL(location.href).searchParams.get(key);
  const current = [get('lang'),read('sy.site.lang'),'ko'].find(ok);
  if (ok(get('lang'))) write('sy.site.lang',current);
  const filter = 'sy.console.country';
  let selection = [get('site'),read(filter)].find(c=>ok(c)||c==='all')||'all';
  const set = code=>{ if(ok(code)||code==='all'){ selection=code; write(filter,selection) } };
  if(get('site'))set(selection);
  function url(href,code) {
    const base=window.demoPath?.(href)||href;
    const u=new URL(base,location.href);
    if (u.origin!==location.origin)return href;
    u.searchParams.set('lang',ok(code)?code:'ko');
    return u.href;
  }
  const image=src=>window.demoSrc?window.demoSrc(src,current):url(src,current);
  window.SYMarket=Object.freeze({names,codes:Object.freeze(codes),current,url,image,admin:()=>selection,select:set});
})();

;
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

  const originals = structuredClone(window.SY_PROCEDURES || []);
  const siteFields = {ko:'promo',ja:'jp',zh:'cn',en:'en'};
  const sites = Object.keys(siteFields);
  for (const p of originals) {
    if (/^\/?assets\//.test(p.photo)) p.photo = '../' + p.photo.replace(/^\//,'');
  }
  const categories = [...new Set(originals.map(p => p.category))];
  const defaultPhoto = window.demoProductDefault = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 360"><path fill="#f0ecfa" d="M0 0h500v360H0z"/>' +
    '<text x="250" y="192" font-size="60" text-anchor="middle" font-family="serif" fill="#755da8">slimyoung</text></svg>');
  function productList(state, month) {
    const byId = new Map(originals.map(p => [p.id, {...p, visible:true, custom:false}]));
    for (const version of state.productVersions || []) {
      if (version.month <= month) byId.set(version.item.id, version.item);
    }
    return [...byId.values()].map(item=>({...item,sites:[...(item.sites ?? sites)]}));
  }
  const optionRows = products => products.flatMap(p =>
    p.options.map((opt, index) => ({
      id: p.id + ':' + index, productId: p.id, name: p.name, option: opt.name,
      category: p.category, photo: p.photo, minimum: p.minimum ?? 1, original: amount(opt.price), note: p.note || '', sites:p.sites
    }))
  );
  function label(text, field) {
    if (typeof text !== 'string' || !text.trim() || [...text.trim()].length > 60 || /[\p{C}\p{Zl}\p{Zp}]/u.test(text))
      fail(field + '은 줄바꿈 없이 1~60자로 입력해 주세요.');
    return text.trim();
  }
  function checkedImage(data) {
    if (typeof data !== 'string' || data.length > 6990560) fail('사진은 5MB 이하로 등록해 주세요.');
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
    if (!match) fail('JPG, PNG, WebP 이미지 파일만 등록할 수 있습니다.');
    let raw;
    try { raw = atob(match[2]); } catch { fail('이미지 데이터를 읽을 수 없습니다.'); }
    if (raw.length > 5*1024*1024) fail('사진은 5MB 이하로 등록해 주세요.',413);
    const valid = {
      png: raw.startsWith('\x89PNG\r\n\x1a\n\0\0\0\rIHDR') && raw.endsWith('IEND\xaeB\x60\x82'),
      jpeg: raw.startsWith('\xff\xd8\xff') && raw.endsWith('\xff\xd9'),
      webp: raw.startsWith('RIFF') && raw.slice(8,12)==='WEBP' && ['VP8 ','VP8L','VP8X'].includes(raw.slice(12,16))
    };
    if (!valid[match[1]]) fail('이미지 형식과 내용이 일치하지 않습니다.');
    return data;
  }
  function saveProduct(state, body, month, today, at, revision, entries) {
    const fields = {
      create:['name','category','options','image','sites'], update:['id','name','image','sites'], hide:['id'], restore:['id']
    };
    if (!record(body) || typeof body.action !== 'string' || !has(fields,body.action) ||
        Object.keys(body).some(k => !['action','revision',...fields[body.action]].includes(k))) {
      fail('시술 상품 입력 항목을 확인해 주세요.');
    }
    if (body.revision !== revision) fail('다른 화면에서 가격이나 상품을 변경했습니다. 새로고침 후 확인해 주세요.',409);
    const items = productList(state,month);
    const creating = body.action === 'create';
    const prior = items.find(p => p.id === body.id);
    const edits = [];
    const event = {month, at, beforeBase:null, afterBase:null, beforePromo:null, afterPromo:null};
    let item, description;
    if (creating) {
      if (!categories.includes(body.category)) fail('시술예약에 등록된 분류를 선택해 주세요.');
      if (!Array.isArray(body.options) || !body.options.length || body.options.length > 24)
        fail('가격 옵션을 1~24개 등록해 주세요.');
      const name = label(body.name, '시술명');
      const seen = new Set();
      const options = body.options.map(o => {
        if (!record(o) || Object.keys(o).sort().join(',') !== 'name,price') fail('옵션명과 정가를 확인해 주세요.');
        const value = label(o.name, '옵션명'), key = optionKey(value);
        if (seen.has(key)) fail('같은 상품에 중복된 옵션명이 있습니다.');
        seen.add(key);
        return {name:value, price:amount(o.price)};
      });
      item = {id:'proc-'+crypto.randomUUID().replaceAll('-',''), name, category:body.category,
              options, photo:defaultPhoto, visible:true, custom:true, keywords:name, url:''};
      description = '시술 상품 등록';
      for (const option of options) edits.push({...event, name, key:item.id+':'+option.name,
        option:option.name, afterBase:option.price});
    } else {
      if (!prior) fail('시술 상품을 찾을 수 없습니다.',404);
      item = {...prior};
      if (body.action === 'update') {
        if (has(body,'name')) item.name = label(body.name,'시술명');
        if (item.custom) item.keywords = item.name;
        description = item.name !== prior.name ? '시술명 수정 · 이전 이름 ' + prior.name : '대표 사진 변경';
      } else {
        item.visible = body.action === 'restore';
        description = item.visible ? '시술 상품 복구' : '시술 상품 숨김';
      }
    }
    if (creating || body.action === 'update') {
      const selected = has(body,'sites') ? body.sites : (item.sites || sites);
      if (!Array.isArray(selected) || !selected.length || !selected.every(code=>sites.includes(code)) ||
          new Set(selected).size!==selected.length) fail('표시할 사이트를 하나 이상 선택해 주세요.');
      item.sites = sites.filter(code=>selected.includes(code));
      if (!creating && prior.sites.join()!==item.sites.join()) description='표시 사이트 변경 · '+item.sites.join(', ').toUpperCase();
      if (items.some(p => p.id !== item.id && optionKey(p.name) === optionKey(item.name)))
        fail('같은 시술명이 있습니다. 숨김 목록도 확인해 주세요.');
      if (has(body,'image')) item.photo = body.image === null ?
        (originals.find(p => p.id === item.id)?.photo || defaultPhoto) : checkedImage(body.image);
    }
    if (creating || prior.sites.join()!==item.sites.join() || ['visible','name','photo'].some(k => item[k] !== prior[k])) {
      edits.push({...event, action:'product', key:'product:'+item.id, name:item.name, option:description});
      const versions = [...(state.productVersions || [])];
      const index = versions.findIndex(v => v.month === month && v.item.id === item.id);
      if (index === -1) versions.push({month,item});
      else versions[index] = {month,item};
      const next = {...state, productVersions:versions, pricing:{revision:revision+1, entries:entries.concat(edits)}};
      const result = window.demoPrices('/api/products',new URLSearchParams(),null,next,today);
      state.productVersions = versions;
      state.pricing = next.pricing;
      return {...result,id:item.id};
    }
    return {...window.demoPrices('/api/products',new URLSearchParams(),null,state,today), id:item.id};
  }

  window.demoCatalog = (state,today) => {
    const result = window.demoPrices('/api/products',new URLSearchParams(),null,state,today);
    return result.items.filter(p => p.visible).map(({visible,custom,options,...p}) =>
      ({...p, ...(p.id==='thread'?{note:''}:{}), options:options.map(({name,base}) => ({name,price:base}))}));
  };
  // Keep prices associated with the same named option even if the catalog order changes.
  const manualRow = row => row.productId === 'demo-lipo' || row.productId === 'custom';
  const itemKey = row => manualRow(row) ? row.id : row.productId + ':' + row.option;
  const markets = {promo:'한국', jp:'일본', cn:'중국', en:'영어권'};
  const blank = () => ({promo:null, jp:null, cn:null, en:null});
  function priceOf(row) {
    row.price = row.promo ?? row.base;
    if (row.source && row.productId === 'thread') {
      row.note = '1줄 ' + row.price.toLocaleString('ko-KR') + '원이며 ' + row.minimum + '줄부터 선택할 수 있습니다.';
    }
    return row;
  }

  // Rebuild the fee-only structure from the same edit log as the prices. Never
  // sort or extend the public catalog, even when a booking category is edited.
  const customId = /^custom:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const optionKey = text => text.normalize('NFKC').trim().replace(/\s+/gu, ' ').toUpperCase().toLowerCase();
  function feeStructure(initial, entries, body, month, currentMonth, at, edits) {
    const groups = new Map([...categories, '지방흡입'].map(c => [c,[]])), ids = new Set();
    for (const row of initial) {
      if (!groups.has(row.category)) groups.set(row.category, []);
      groups.get(row.category).push(row);
      ids.add(row.id);
    }
    function add(id, category, label, replay = false) {
      const group = groups.get(category);
      const option = typeof label === 'string' ? label.trim() : '';
      if (!group) fail('기존 수가표 분류를 선택해 주세요.');
      if (typeof id !== 'string' || !customId.test(id) || ids.has(id)) fail('새 항목의 번호를 확인해 주세요.');
      if (!option || [...option].length > 100 || /[\p{C}\p{Zl}\p{Zp}]/u.test(option)) {
        fail('항목 이름은 줄바꿈 없이 1~100자로 입력해 주세요.');
      }
      const normalized = optionKey(option);
      if (!replay && group.some(row => optionKey(row.option) === normalized)) fail(category + '에 같은 이름의 항목이 있습니다.');
      group.push({id, productId:'custom', category, name:category, photo:'', option, minimum:1,
        note:category === '지방흡입' ? '마취비 포함' : '', original:null});
      ids.add(id);
      return option;
    }
    function reorder(category, order) {
      const group = groups.get(category);
      if (!group || !Array.isArray(order) || order.length !== group.length || new Set(order).size !== group.length) {
        fail('분류에 속한 전체 항목을 중복 없이 정렬해 주세요.');
      }
      const byId = new Map(group.map(row => [row.id, row]));
      if (order.some(id => !byId.has(id))) fail('같은 분류 안에서만 순서를 바꿀 수 있습니다.');
      if (order.every((id, index) => group[index].id === id)) return false;
      groups.set(category, order.map(id => byId.get(id)));
      return true;
    }
    for (const entry of entries) {
      if (entry.month > month) continue;
      if (entry.action === 'add') add(entry.key, entry.name, entry.option, true);
      if (entry.action === 'reorder' && groups.has(entry.name)) {
        // A later hide/add can change the set of booking IDs in an old order.
        // Retain relative order for the remaining IDs and append new rows.
        const ranks = new Map(entry.order.map((id,position) => [id,position]));
        const rank = row => ranks.get(row.id) ?? ranks.size;
        groups.get(entry.name).sort((a,b) => rank(a)-rank(b));
      }
    }
    if (body) {
      const {additions = [], order = {}} = body;
      if (!Array.isArray(additions) || !record(order)) fail('추가 항목과 순서를 확인해 주세요.');
      const event = {at, month:currentMonth, beforeBase:null, afterBase:null, beforePromo:null, afterPromo:null};
      for (const row of additions) {
        if (!record(row) || Object.keys(row).sort().join(',') !== 'category,id,option') fail('새 항목의 형식을 확인해 주세요.');
        const option = add(row.id, row.category, row.option);
        edits.push({...event, action:'add', key:row.id, name:row.category, option});
      }
      for (const [category, orderIds] of Object.entries(order)) {
        if (!reorder(category, orderIds)) continue;
        edits.push({...event, action:'reorder', key:'order:' + category, name:category,
          option:'총 ' + orderIds.length + '개 항목 순서 변경', order:[...orderIds]});
      }
      if (!body.changes.length && !additions.length && !Object.keys(order).length) fail('변경 항목이 없습니다.');
    }
    return [...groups.values()].flat();
  }

  window.demoPrices = (path, query, body, state, today) => {
    const fees = path === '/api/fees';
    const labels = window.demoFeeLabels;
    const enabled = Array.isArray(labels) && labels.length === 16 &&
      Array.from(labels).every(label => typeof label === 'string' && label.trim());
    if (fees && !enabled) fail('체험용 수가표를 사용할 수 없습니다.', 403);
    if (!originals.length) fail('시술 목록을 불러오지 못했습니다.', 503);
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
    const keys = [...(query ?? new URLSearchParams()).keys()];
    let month = currentMonth;
    let lang = 'ko';
    if (path === '/api/products') {
      if (keys.length) fail('상품 요청 주소를 확인해 주세요.');
      if (write) return saveProduct(state, body, month, today, at, revision, entries);
    } else if (write) {
      if ((!fees && path !== '/api/prices') || keys.length) fail('저장할 수 없는 경로입니다.', 405);
      const fields = fees ? ['changes','month','revision','additions','order'] : ['changes','month','revision'];
      if (!record(body) || Object.keys(body).some(field => !fields.includes(field))) {
        fail('저장할 월과 변경 항목을 확인해 주세요.');
      }
      month = validateMonth(body.month);
      if (!Array.isArray(body.changes) || (!fees && !body.changes.length)) {
        fail('저장할 가격 변경 항목을 확인해 주세요.');
      }
      if (month < currentMonth) fail('지난달 이전의 가격은 조회만 가능합니다.');
      if (!Number.isSafeInteger(body.revision) || body.revision !== revision) {
        fail('다른 화면에서 가격을 변경했습니다. 새로고침 후 다시 확인해 주세요.', 409);
      }
    } else if (path === '/api/quote') {
      if (keys.length) {
        if (keys.length!==1 || keys[0]!=='lang' || !has(siteFields,query.get('lang'))) fail('사이트와 예약 신청월을 확인해 주세요.');
        lang=query.get('lang');
      }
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
      if (edit.action === 'add' || edit.action === 'reorder' || edit.action === 'product') continue;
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
        if (edit.country != null && !['jp','cn','en'].includes(edit.country)) fail('국가를 확인해 주세요.');
        schedule.get(edit.month)[edit.country || 'promo'] = edit.afterPromo;
      }
    }
    if (path === '/api/history') {
      const history = [];
      for (const {key, order, ...entry} of entries) {
        const extra = key.startsWith('demo-lipo:');
        if (!enabled && (extra || entry.country || entry.action || key.startsWith('custom:'))) continue;
        if (extra) entry.option = labels[Number(key.split(':')[1])];
        history.push(entry);
      }
      return {entries: history.reverse()};
    }

    const products = productList(state,month);
    if (path === '/api/products') {
      const items = products.map(p => {
        const options = p.options.map((o,i) => {
          const key = p.id + ':' + o.name;
          const base = bases.get(key)?.value ?? o.price;
          const schedule = promos.get(key)?.get(month) ?? blank();
          const sitePromos = Object.fromEntries(sites.map(code=>[code,schedule[siteFields[code]]]));
          const promo = schedule.promo;
          return {id:p.id + ':' + i, name:o.name, base, promo, sitePromos, price:promo ?? base};
        });
        const item = {...p, options};
        if (p.id === 'thread') item.note = '1줄 ' + options[0].price.toLocaleString('ko-KR') +
          '원이며 ' + p.minimum + '줄부터 선택할 수 있습니다.';
        return item;
      });
      return {month, items, categories:[...categories], revision, token:'demo'};
    }
    const catalog = optionRows(products.filter(p => p.visible && (path!=='/api/quote'||p.sites.includes(lang))));
    const edits = [];
    const source = fees ? feeStructure(catalog.concat(manual), entries, body, month, currentMonth, at, edits) : catalog;
    const rows = source.map(({note, ...row}) => {
      const key = itemKey(row);
      row.base = bases.has(key) ? bases.get(key).value : row.original;
      const values = promos.get(key)?.get(month) ?? blank();
      const {jp, cn, en} = values;
      row.promo = values[siteFields[lang]];
      if (fees) {
        Object.assign(row, {note, jp, cn, en, source:manualRow(row)?'manual':'booking',
          vat:row.category==='지방흡입'?'excluded':'included'});
      }
      return priceOf(row);
    });
    const result = {month, currentMonth, today, revision, rows};
    if (path === '/api/quote') {
      return {month, currentMonth, today, lang, rows:rows.map(({original,sites,...row}) => row)};
    }
    result.token = 'demo';
    if (!write) return result;

    const available = new Map(rows.map(row => [row.id, row]));
    if (body.changes.length > rows.length) fail('저장할 가격 변경 항목을 확인해 주세요.');
    const fields = fees ? ['id','base','promo','jp','cn','en'] : ['id','base','promo'];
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
      if (row.productId !== 'demo-lipo') event.option = option;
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
  const kinds = ['beforeafter','selfie','hero','popup','youtube','notice','event','clinic','detail'];
  const pages = new Set(["abdomen-liposuction","arm-liposuction","body-contouring","botox","brand-story","breast-fat-grafting","calf-liposuction","clinic-information","clinic-tour","dual-cut-injection","face-fat-grafting","face-liposuction","filler","gynecomastia-liposuction","hip-fat-grafting","laser-lifting","medical-director","medical-pt","one-day-fat-extraction","prp-fat-grafting","safety-system","skinbooster","stem-cell-fat-grafting","thigh-liposuction","thread-lifting"]);
  const translated = {title:100, category:40, body:5000, faq:4000, cautions:2000, address:300, hours:800};
  const protectedImage = kind => kind==='beforeafter'||kind==='selfie';
  const limits = { ...translated, link:2048, slug:60, phone:30, youtube:2048, start:10, end:10 };
  const sites=['ko','ja','zh','en'];
  const {parts:allowed,available:directions,regions,pic}=window.SYBoard||{};
  const matchingPage=(type,area)=>type==='oneday'?'one-day-fat-extraction':
    area+(type==='graft'?'-fat-grafting':'-liposuction');
  const photo=(area,angle)=>{
    if(!regions||!Object.hasOwn(regions,area)||!directions(area).includes(angle))return '';
    return '/slimyoung-main-preview/'+pic(area,angle);
  };
  window.demoCaseSpec={allowed,directions,photo,matchingPage};
  const caseKeys=['type','area','period','angles','board'];
  // The preview stores only concept-photo keys. Never accept user-supplied file data for this board.
  const selfiePhotos=new Map((window.SYSelfie?.defaults||[]).map(row=>['/selfie/'+row.id,row]));
  const categories=['팔','복부','허벅지','종아리','얼굴','가슴','힙업','기타'];
  window.demoSelfieSpec={
    categories, photos:selfiePhotos,
    url:(code,story=false)=>window.SYMarket.url('/slimyoung-main-preview/admin/selfie-review.html'+(story?'?view=story':''),code)
  };
  const overrideKeys=new Set(['visible','consent','images','rank','main','featured','story',...caseKeys,...Object.keys(limits)]);
  const fields = new Set(['kind','id','revision','translations','overrides','sites',...overrideKeys]);
  const imagePrefix = /^data:image\/(jpeg|png|webp);base64,/;
  const maxImage = 1024 * 1024;
  const mediaPath = /^\/media\/[0-9a-f-]{36}$/;
  const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const copy = item => structuredClone(item);
  const order = (a,b) => Number(b.featured)-Number(a.featured)||a.rank-b.rank;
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
    const large = () => fail('이미지 한 장의 크기는 1MB 이하여야 합니다.', 413);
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

  // Only approved paths on this trial site. Never concatenate arbitrary input into outbound links.
  function safeLink(link) {
    if (!link || link==='/home/' || link==='/procedure-booking.html') return true;
    if (['/terms.html','/fees.html','/notice.html','/login.html','/signup.html','/mypage.html','/before-after.html','/events.html','/procedure-booking.html?event=all','/visit-booking.html','/online-consultation.html','/online-consultation.html?topic=cost','/faq.html'].includes(link)) return true;
    if (link==='/selfie-review.html'||link==='/selfie-review.html?view=story') return true;
    if (/^\/showcase\.html(?:#(?:beforeafter|selfie|notice|event|youtube))?$/.test(link)) return true;
    if (/^\/community\.html(?:#(?:login|join|qna|reviews))?$/.test(link)) return true;
    const match = link.match(/^\/home\/([a-z-]+)\.html$/);
    return !!match && pages.has(match[1]);
  }

  function options(data,item) {
    item.rank = data.rank===undefined ? 100 : data.rank;
    if (!Number.isInteger(item.rank) || item.rank<0 || item.rank>9999) fail('표시 순서는 0~9999 사이의 정수로 입력해 주세요.');
    for(const name of ['main','featured']) {
      item[name] = data[name]===undefined ? name==='main' : data[name];
      if(typeof item[name]!=='boolean') fail('노출 위치와 대표 영상 설정을 확인해 주세요.');
    }
    if(item.featured && item.kind!=='youtube') fail('대표 영상은 유튜브에서 설정합니다.');
    if(item.slug && (!['detail','beforeafter','selfie'].includes(item.kind)||!pages.has(item.slug)))
      fail('목록에서 상세페이지를 선택해 주세요.');
    if(item.kind==='detail'&&!item.slug) fail('수정할 상세페이지를 선택해 주세요.');
    if(item.phone && (!/^\+?[0-9() -]{7,30}$/.test(item.phone)||!/^\d{7,15}$/.test(item.phone.replace(/\D/g,''))))
      fail('전화번호 형식을 확인해 주세요. 체험에는 가상 번호만 사용하세요.');
    if(item.kind==='clinic'&&(!item.phone||!item.address||!item.hours)) fail('대표 전화, 진료시간과 주소를 입력해 주세요.');
    if(!safeLink(item.link)) fail('체험판은 /home/ 또는 /showcase.html#event 같은 사이트 내부 링크만 지원합니다.');
    const translations=data.translations===undefined?{}:data.translations;
    if(!record(translations)) fail('번역 언어를 확인해 주세요.');
    item.translations={};
    for(const [lang,values] of Object.entries(translations)){
      if(!['en','ja','zh'].includes(lang)||!record(values))fail('지원하는 언어를 선택해 주세요.');
      const out={};
      for(const [key,text] of Object.entries(values)){
        if(!Object.hasOwn(translated,key)||typeof text!=='string'||[...text].length>translated[key]||/[\0\ud800-\udfff]/u.test(text))
          fail('번역 문구와 길이를 확인해 주세요.');
        if(text.trim())out[key]=text.trim();
      }
      if(Object.keys(out).length)item.translations[lang]=out;
    }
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
    options(data,item);
    if(protectedImage(item.kind)&&!item.consent)fail('개인정보가 없는 체험용 이미지만 사용하는지 확인하세요.');
    if(['selfie','hero','popup'].includes(item.kind)&&!images.length)fail('체험용 이미지를 한 장 선택해 주세요.');
    if(item.kind==='selfie'){
      if(images.length!==1||!selfiePhotos.has(images[0]))fail('체험용 셀피 사진을 선택해 주세요.');
      if(!categories.includes(item.category))fail('셀피후기 부위를 선택해 주세요.');
      if(item.visible&&!item.body)fail('공개할 후기 내용을 입력해 주세요.');
      if(data.story!==undefined&&typeof data.story!=='boolean')fail('리얼스토리 노출 여부를 확인해 주세요.');
      item.story=data.story===true;
    }else if(Object.hasOwn(data,'story'))fail('리얼스토리 노출은 셀피후기에서 설정하세요.');
    if (item.kind === 'beforeafter') {
      if (images.length) fail('체험용 전후사진은 준비된 모형 이미지만 사용합니다.');
      const {type,area,angles,period,board}=data;
      if(!allowed||typeof type!=='string'||!Object.hasOwn(allowed,type)||!allowed[type].includes(area))fail('시술과 부위를 선택해 주세요.');
      if(item.slug&&item.slug!==matchingPage(type,area))fail('선택한 시술과 부위에 해당하는 상세페이지에만 노출할 수 있습니다.');
      if(!Array.isArray(angles)||!angles.length||new Set(angles).size!==angles.length||
          !angles.every(angle=>directions(area).includes(angle)))fail('해당 부위의 촬영 각도를 선택해 주세요.');
      if((period!==null||item.visible)&&(!Number.isInteger(period)||period<1||period>600))
        fail('공개할 사례의 경과 기간을 1~600개월 범위의 정수로 입력해 주세요.');
      if(typeof board!=='boolean')fail('게시판 노출 여부를 확인해 주세요.');
      Object.assign(item,{type,area,period,board,angles:[...angles]});
    } else if(caseKeys.some(k=>Object.hasOwn(data,k))) {
      fail('전후사진에서만 시술과 각도를 설정할 수 있습니다.');
    } else if (images.length > 1) fail('이미지는 한 장까지 등록할 수 있습니다.');
    return item;
  }

  function localized(item,code){
    return {...item,...item.translations?.[code],...item.overrides?.[code]};
  }
  function allImages(item){
    return new Set([...(item?.images||[]),...Object.values(item?.overrides||{}).flatMap(v=>v.images||[])]);
  }
  function prepare(body) {
    const item=validate(body);
    const targets=body.sites===undefined?sites:body.sites;
    if(!Array.isArray(targets)||!targets.length||targets.some(code=>!sites.includes(code))||
        new Set(targets).size!==targets.length) fail('게시할 사이트를 한 곳 이상 선택해 주세요.');
    const overrides=body.overrides===undefined?{}:body.overrides;
    if(!record(overrides))fail('사이트별 설정을 확인해 주세요.');
    item.sites=[...targets];item.overrides={};
    for(const [code,patch] of Object.entries(overrides)){
      if(!sites.includes(code)||!record(patch)||Object.keys(patch).some(key=>!overrideKeys.has(key)))
        fail('사이트별 수정 항목을 확인해 주세요.');
      let effective;
      try{effective=validate({...body,...item.translations[code],...patch})}
      catch(error){fail(code.toUpperCase()+' · '+error.message,error.status)}
      item.overrides[code]=Object.fromEntries(Object.keys(patch).map(key=>[key,effective[key]]));
    }
    return item;
  }

  function existing(data, items) {
    if (typeof data.id !== 'string' || !(/^(?:[0-9a-f-]{36}|case-[1-9])$/.test(data.id)||selfiePhotos.has('/selfie/'+data.id)) || !Number.isSafeInteger(data.revision)) {
      fail('게시물 번호와 수정 버전을 확인해 주세요.');
    }
    const old = items.find(row => row.id === data.id);
    if (!old) fail('해당 게시물이 삭제되었거나 존재하지 않습니다.',404);
    if (old.revision !== data.revision) fail('게시물이 변경되었습니다. 새로고침 후 다시 확인해 주세요.',409);
    return old;
  }

  function active(item,code,today){
    if(!(item.sites||sites).includes(code))return null;
    const view=localized(item,code);
    if(view.kind==='selfie'&&!selfiePhotos.has(view.images?.[0]))return null;
    if(view.visible!==true||(view.kind==='beforeafter'&&!view.type)||(view.start&&view.start>today)||(view.end&&view.end<today)||
        (protectedImage(view.kind)&&view.consent!==true))return null;
    for(const key of ['sites','overrides','translations','consent'])delete view[key];
    return view;
  }

  window.demoMedia = (src,state,lang,today) => {
    if (typeof src !== 'string' || !mediaPath.test(src)) return '';
    if(lang!==undefined){
      const date=today||new Date(Date.now()+9*3600000).toISOString().slice(0,10);
      if(!sites.includes(lang)||!state.content?.items?.some(item=>active(item,lang,date)?.images.includes(src)))return '';
    }
    const value = state.content?.media?.[src];
    return typeof value === 'string' && imagePrefix.test(value) ? value : '';
  };

  window.demoContent = (path,query,body,state,today) => {
    const {items=[],media={}} = state.content || {};
    if (body == null) {
      if (path === '/api/content') return {token:'demo',today,items:items.map(item=>copy({sites,overrides:{},...item})).sort(order)};
      if (path !== '/api/showcase') fail('요청한 경로를 찾을 수 없습니다.',404);
      const lang=query?.get('lang')??'ko';
      if(!sites.includes(lang))fail('지원하는 언어를 선택해 주세요.');
      return {today,items:items.map(item=>active(item,lang,today)).filter(Boolean).sort(order).map(copy)};
    }
    if (query && query.toString()) fail('저장할 수 없는 경로입니다.',405);
    // Stage all changes in private copies. Failures leave the prior object unchanged.
    const nextMedia = {...media};
    if (path === '/api/content/delete') {
      if (!record(body) || Object.keys(body).length !== 2 || !Object.hasOwn(body,'id') || !Object.hasOwn(body,'revision')) {
        fail('삭제할 게시물을 확인해 주세요.');
      }
      const old = existing(body,items);
      for (const key of allImages(old)) delete nextMedia[key];
      state.content = {items:items.filter(item => item !== old),media:nextMedia};
      return {ok:true};
    }
    if (path !== '/api/content') fail('저장할 수 없는 경로입니다.',405);
    const item = prepare(body);
    const old = body.id === undefined || body.id === '' ? null : existing(body,items);
    if(old&&item.kind!==old.kind)fail('기존 게시물의 종류는 변경할 수 없습니다.');
    item.id = old ? old.id : uid();
    item.revision = old ? old.revision+1 : 1;
    const kst = new Date(Date.now() + 9*3600000).toISOString();
    item.updatedAt = today + kst.slice(10,-1) + '+09:00';
    const previous = allImages(old);
    function saveImages(images){
      const used=new Set();
      return images.map(value => {
      if (typeof value !== 'string') fail('이미지 데이터를 확인해 주세요.');
      if(item.kind==='selfie')return value; // already checked against the catalogue in validate()
      if (value.startsWith('/media/')) {
        if (used.has(value)||!previous.has(value) || !window.demoMedia(value,state)) fail('해당 게시물에 등록한 이미지만 사용할 수 있습니다.');
        used.add(value);
        return value;
      }
      validateImage(value);
      const key = '/media/'+uid();
      nextMedia[key] = value;
      return key;
      });
    }
    item.images=saveImages(body.images||[]);
    for(const [code,patch] of Object.entries(item.overrides)){
      if(Object.hasOwn(patch,'images'))patch.images=saveImages(body.overrides[code].images);
    }
    const retained=allImages(item);
    for (const key of previous)if(!retained.has(key)) delete nextMedia[key];
    state.content = {items:[item,...items.filter(row => row !== old)],media:nextMedia};
    return copy(item);
  };
})();

;
// Static preview only. Operations use the caller's per-tab state and never send requests.
(() => {
  'use strict';
  const fail = (text, status=400) => { throw Object.assign(Error(text), {status}); };
  const value = (v, max) => {
    if (typeof v !== 'string' || !v.trim() || v.trim().length > max) fail('입력 내용을 확인해 주세요.');
    return v.trim();
  };
  const channel = s => ['direct','kakao','naver','instagram','youtube','google','blog','other'].includes(s) ? s : 'other';
  const date = (day, offset) => new Date(Date.parse(day) + offset*86400000).toISOString().slice(0,10);
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  const ok = () => ({ok:true});
  function examples(day) {
    const joined = date(day,-1)+'T10:00:00+09:00';
    const member = {id:'sample',login:'demo-01',nick:'예시 회원',joined,source:'direct',agreed:joined,marketing:'',state:'active'};
    const post = (id,kind,state,title,body) => ({id,author:member.id,kind,state,title:'[예시] '+title,body,
      created:joined,answer:'',pinned:false,version:1});
    return {members:[member],current:null,traffic:[],posts:[
      post('sample-qna','qna','private','상담 문의 작성 예시','관리자 화면에서 답변을 등록한 뒤 여기서 확인해 보세요.'),
      post('sample-review','review','pending','후기 승인 대기 예시','게시판 관리에서 공개 여부를 바꿔 볼 수 있는 예시 글입니다.'),
      post('sample-visible','review','public','공개 후기 표시 예시','실제 시술 후기가 아닙니다. 이 글로 공개 화면과 상단 고정 기능을 확인해 보세요.')
    ]};
  }
  function close(o,member,state) {
    member.state=state;
    if (state!=='active' && o.current===member.id) o.current=null;
    if (state==='withdrawn') {
      o.posts=o.posts.filter(p=>p.author!==member.id);
      Object.assign(member,{login:null,nick:'탈퇴 회원',marketing:'',agreed:'',source:'other'});
    }
  }
  function posts(o,me,staff=false) {
    return o.posts.filter(p=>staff || p.author===me?.id || (p.kind==='review' && p.state==='public'))
      .map(({author,...p})=>({...p,nick:o.members.find(m=>m.id===author)?.nick || '체험 회원',mine:author===me?.id}))
      .sort((a,b)=>Number(b.pinned)-Number(a.pinned));
  }
  function community(o,me,d,now) {
    if (d==null) return {me:me ? {...me} : null,posts:posts(o,me),
      profiles:o.members.filter(m=>m.state==='active').map(({id,nick})=>({id,nick}))};
    if ('password' in d || 'login' in d) fail('체험에서는 아이디와 비밀번호를 입력하지 않습니다.');
    if (d.action==='register') {
      const nick=value(d.nick,20);
      const handle=String(d.handle||'').toLowerCase();
      if(handle&&(!/^[a-z][a-z0-9_]{3,17}$/.test(handle)||o.members.some(m=>m.login===handle)))fail('사용할 수 없는 체험 아이디입니다.');
      if(handle&&o.members.length>=50)fail('이 탭에 만들 수 있는 계정 수를 초과했습니다.');
      if (!d.consent) fail('체험용 계정임을 확인해 주세요.');
      if (o.members.some(m=>m.nick===nick && m.state!=='withdrawn')) fail('이 탭에서 이미 사용 중인 별칭입니다.',409);
      const id=uid();
      o.members.unshift({id,login:handle||'demo-'+String(o.members.length+1).padStart(2,'0'),nick,source:channel(d.source),
        state:'active',joined:now,agreed:now,marketing:d.marketing===true ? now : ''});
      o.current=id;
    } else if (d.action==='login') {
      const user=o.members.find(m=>m.id===(d.profile || 'sample') && m.state==='active');
      if (!user) fail('사용할 수 있는 체험 회원을 선택해 주세요.',401);
      o.current=user.id;
    } else if (d.action==='logout') o.current=null;
    else if (!me) fail('체험 회원으로 로그인해 주세요.',401);
    else if (d.action==='post' && ['review','qna'].includes(d.kind)) {
      o.posts.unshift({id:uid(),author:me.id,kind:d.kind,title:value(d.title,100),body:value(d.body,3000),
        state:d.kind==='review'?'pending':'private',created:now,answer:'',pinned:false,version:1});
    } else if (d.action==='delete') {
      const i=o.posts.findIndex(p=>p.id===d.id && p.author===me.id);
      if (i<0) fail('내가 작성한 글만 삭제할 수 있어요.',403);
      o.posts.splice(i,1);
    } else if (d.action==='nickname') {
      const nick=value(d.nick,20);
      if(o.members.some(m=>m.id!==me.id&&m.state!=='withdrawn'&&m.nick===nick))fail('사용 중인 별명이에요.');
      me.nick=nick;
    } else if (d.action==='marketing' && typeof d.enabled==='boolean') me.marketing=d.enabled ? now : '';
    else if (d.action==='withdraw' && d.confirm==='탈퇴') close(o,me,'withdrawn');
    else fail('회원 요청을 확인해 주세요.');
    return ok();
  }
  function moderate(o,d) {
    if (d.action==='member') {
      const m=o.members.find(m=>m.id===d.id);
      if (!m || d.previous!==m.state || m.state==='withdrawn') fail('회원 상태를 다시 확인해 주세요.',409);
      if (!['active','suspended','withdrawn'].includes(d.state) || (d.state==='withdrawn' && d.confirm!=='탈퇴'))
        fail('변경할 상태와 확인 문구를 확인해 주세요.');
      close(o,m,d.state);
      return ok();
    }
    const p=o.posts.find(p=>p.id===d.id);
    if (!p || p.version!==d.version) fail('게시물이 변경되었습니다. 다시 조회해 주세요.',409);
    if (d.action==='delete' && d.confirm==='삭제') {
      o.posts=o.posts.filter(r=>r!==p);
      return ok();
    }
    const states=p.kind==='review'?['pending','public','hidden']:['private'];
    if (d.action!=='moderate' || !states.includes(d.state) || typeof d.answer!=='string' || d.answer.length>3000)
      fail('공개 범위와 답변을 확인해 주세요.');
    Object.assign(p,{state:d.state,answer:d.answer.trim(),pinned:d.state==='public' && d.pinned===true,version:p.version+1});
    return ok();
  }
  function catalog(state,today) {
    const all=window.demoCatalog(state,today);
    return (Array.isArray(all)?all:all.items).filter(p=>p.visible!==false);
  }
  function track(o,d,state,today) {
    const event=d.event,source=channel(d.source),item=event==='product'?value(d.item,64):'';
    if (!['view','book','complete','product','consult'].includes(event)) fail('집계 항목을 확인해 주세요.');
    if (item && !catalog(state,today).some(p=>p.id===item)) fail('집계할 시술이 없습니다.');
    const row=o.traffic.find(r=>r.day===today && r.source===source && r.event===event && r.item===item);
    if (row) row.hits++;
    else o.traffic.push({day:today,event,source,item,hits:1});
    return ok();
  }
  function report(o,q,state,today) {
    const view=q.get('view') || 'dashboard', days=Number(q.get('days') || '7');
    if (![7,30,90].includes(days)) fail('조회 기간을 확인해 주세요.');
    const first=date(today,1-days), base={first,today,days,token:'demo'};
    if (view==='board') return {...base,posts:posts(o,null,true)};
    if (view==='members') return {...base,members:o.members.map(m=>({...m}))};
    if (!['dashboard','stats'].includes(view)) fail('조회 항목을 확인해 주세요.');
    const items=(state.content?.items || []).filter(r=>r.visible);
    const products=catalog(state,today);
    const questions=o.posts.filter(p=>p.kind==='qna');
    return {...base,visible:products.length,products:Object.fromEntries(products.map(p=>[p.id,p.name])),
      active:o.members.filter(m=>m.state==='active').length,joined:o.members.filter(m=>m.joined.startsWith(today)).length,
      questions:questions.filter(p=>p.created.startsWith(today)).length,
      waiting:{review:o.posts.filter(p=>p.state==='pending').length,qna:questions.filter(p=>!p.answer).length},
      traffic:o.traffic.filter(r=>r.day>=first && r.day<=today).map(r=>({...r})),
      published:items.filter(r=>(!r.start || r.start<=today) && (!r.end || r.end>=today)).length,
      scheduled:items.filter(r=>r.start>today).sort((a,b)=>a.start.localeCompare(b.start)).slice(0,5)
        .map(({kind,title,start})=>({kind,title,start}))};
  }
  window.demoOps=(path,query,body,state,today)=>{
    const o=state.ops ??= examples(today);
    const me=o.members.find(m=>m.id===o.current && m.state==='active');
    const now=today+'T'+new Date(Date.now()+9*3600000).toISOString().slice(11,19)+'+09:00';
    if (body!=null && (typeof body!=='object' || Array.isArray(body))) fail('요청 형식을 확인해 주세요.');
    if (path==='/api/member/status' && body==null) return {signedIn:!!me};
    if (path==='/api/community') return community(o,me,body,now);
    if (path==='/api/track' && body!=null) return track(o,body,state,today);
    if (path==='/api/ops') return body==null?report(o,query,state,today):moderate(o,body);
    fail('지원하지 않는 요청입니다.',405);
  };
})();

;
// Static preview exclusively. The calling tab owns its sample data.
(() => {
  'use strict';
  const key='slimyoung.preview.suite.20261218.v2';
  const kst=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  const root='/slimyoung-main-preview/admin/';
  window.demoPath=path=>{
    if(typeof path!=='string')return '';
    if(path.startsWith('/home/')){
      const tail=path.slice(6);
      return root+(tail && !/^[?#]/.test(tail)?tail:'home.html'+tail);
    }
    if(/^\/(?:terms|fees|notice|login|signup|mypage|before-after|community|procedure-booking|showcase|selfie-review|visit-booking|online-consultation|faq|events)\.html(?:[?#]|$)/.test(path))return root+path.slice(1);
    return path;
  };
  window.demoFeeLabels=Object.freeze(['팔뚝','복부','허벅지','기타'].flatMap(area=>['A','B','C','D'].map(item=>area+' 예시 '+item)));
  function examples(){
    const today=kst(), trial={};
    const add=(kind,title,body,more={})=>window.demoContent('/api/content',null,
      {kind,title,body,category:'체험 예시',visible:true,main:false,...more},trial,today);
    add('youtube','슬림영 유튜브 영상 예시','썸네일과 대표 영상을 지정해 보세요.',{youtube:'https://youtu.be/GPjhrhP1Jh4'});
    for(const row of [{"title": "처음 방문하시는 분을 위한 예약 안내", "body": "방문 목적에 따라 예약 방법을 선택해 주세요.\n\n시술과 가격을 먼저 확인하려면 ‘시술예약’에서 원하는 옵션을 장바구니에 담고 희망 일정을 선택해 주세요. 어떤 시술을 받을지 먼저 상담하고 싶다면 ‘내원상담예약’에서 날짜를 선택한 뒤 비공개 글을 작성해 주세요.\n\n희망 일정을 신청한 뒤에는 병원의 개별 안내를 받아야 예약이 확정됩니다.", "category": "예약·상담", "main": true, "rank": 801, "link": "/visit-booking.html"}, {"title": "휴진일과 상담 가능한 날짜를 확인하는 방법", "body": "내원상담예약 달력에서는 선택한 달의 휴진일과 상담 신청이 가능한 날짜를 확인할 수 있습니다.\n\n원하는 날짜가 보이지 않으면 달력 위의 화살표를 눌러 다음 달 일정을 확인해 주세요. 표시된 일정은 예약 신청용이며, 최종 예약 시간은 병원에서 별도로 안내합니다.", "category": "진료 안내", "main": false, "rank": 802, "link": "/visit-booking.html"}, {"title": "이달의 이벤트와 시술별 가격 확인하기", "body": "이벤트 게시판에서 첫 방문, 재진, 패키지 구성을 한눈에 확인할 수 있습니다. 원하는 항목의 옵션을 선택하면 시술예약 장바구니에서 예상 금액을 비교할 수 있습니다.\n\n프로모션은 예약을 신청한 달을 기준으로 적용됩니다. 항목별 적용 기간과 조건을 확인해 주세요.", "category": "병원 소식", "main": false, "rank": 803, "link": "/events.html"}, {"title": "온라인상담 게시판 이용 안내", "body": "시술 방법과 비용에 관한 질문을 온라인상담에 함께 남길 수 있습니다. 상담 항목을 고르고 궁금한 내용을 적어 주세요.\n\n게시글은 비공개로 작성됩니다. 제목과 본문에 전화번호, 주민등록번호 등 개인을 식별할 수 있는 정보는 입력하지 마세요.", "category": "예약·상담", "main": false, "rank": 804, "link": "/online-consultation.html"}, {"title": "시술예약 장바구니와 내원 결제 안내", "body": "원하는 시술의 옵션을 선택해 장바구니에 담으면 합산된 예상 금액을 확인할 수 있습니다. 장바구니에서 항목과 수량을 확인한 후 방문 일정을 선택해 주세요.\n\n홈페이지에서는 희망 일정을 접수합니다. 결제는 병원 방문 후 진행됩니다.", "category": "예약·상담", "main": false, "rank": 805, "link": "/procedure-booking.html"}, {"title": "내원 전 자주 묻는 질문 모음", "body": "예약 절차나 방문 준비에 관해 궁금한 점은 ‘자주 묻는 질문’에서 확인해 주세요.\n\n목록에서 원하는 질문을 선택하면 해당 답변이 펼쳐집니다. 추가로 상담이 필요할 때는 온라인상담을 이용해 주세요.", "category": "진료 안내", "main": false, "rank": 806, "link": "/faq.html"}, {"title": "슬림영 셀피후기와 리얼스토리 게시판 소개", "body": "‘전후사진·후기’ 메뉴에서 전후사진, 셀피후기, 리얼스토리를 확인할 수 있습니다.\n\n셀피후기에서 사진을 선택하면 크게 볼 수 있고, 리얼스토리에서는 글과 사진을 함께 볼 수 있습니다. 테스트 화면의 사진과 글은 게시판 구성 예시입니다.", "category": "병원 소식", "main": false, "rank": 807, "link": "/selfie-review.html?view=story"}]){
      add('notice',row.title,row.body,row);
      const seeded=trial.content.items[0];
      seeded.id='00000000-0000-4000-8100-'+String(row.rank).padStart(12,'0');
      seeded.updatedAt=new Date(Date.parse(today+'T12:00:00+09:00')-(row.rank-801)*3*86400000).toISOString().slice(0,10)+'T12:00:00+09:00';
    }
    add('event','[예시] 이달의 프로모션','행사 내용과 배너를 바꾸고 시작일과 종료일을 설정해 보세요.',{start:today.slice(0,8)+'01'});
    return trial;
  }
  // Reuse identical images across local snapshots to avoid quota waste.
  function pack(value){
    const media=[], indices=new Map();
    const body=JSON.stringify(value,(k,v)=>{
      if(typeof v!=='string'||v.length<400||!v.startsWith('data:image/'))return v;
      if(!indices.has(v)){indices.set(v,media.length);media.push(v)}
      return {__trialImage:indices.get(v)};
    });
    return JSON.stringify({media,body});
  }
  function read(){
    try{
      const raw=sessionStorage.getItem(key);
      if(raw){const {media,body}=JSON.parse(raw);
        return JSON.parse(body,(k,v)=>v&&typeof v==='object'&&Number.isInteger(v.__trialImage)?media[v.__trialImage]:v);}
    }catch{}
    return {state:examples(),backups:[]};
  }
  function seedCases(state){
    const rows=window.SYBoard?.defaults;
    if(state.caseBoard||!Array.isArray(rows)||!rows.length)return;
    const today=kst();
    // Replace only the untouched A/B placeholder from the previous demo.
    const old=state.content?.items?.find(r=>r.kind==='beforeafter'&&!r.type&&r.revision===1&&
      r.title==='전후사진 비교 예시'&&r.body==='비교 화면 확인을 위한 도형입니다. 실제 환자 사진은 사용하지 마세요.');
    if(old)window.demoContent('/api/content/delete',null,{id:old.id,revision:old.revision},state,today);
    for(const {id,type,area,main,slug,board,title,period,rank,angles} of [...rows].reverse()){
      window.demoContent('/api/content',null,{kind:'beforeafter',type,area,main,slug:slug||'',board,
        title,period,rank,angles,visible:true,consent:true,images:[]},state,today);
      state.content.items[0].id=id;
    }
    state.caseBoard=true;
  }
  let current=read();
  // Monthly promotions belong to this tab and follow the existing backup/reset lifecycle.
  window.demoEventQuote=(month,lang)=>window.demoPrices('/api/quote',new URLSearchParams({lang}),null,current.state,month+'-01');
  window.demoEventCatalog=month=>window.demoCatalog(current.state,month+'-01');
  window.demoEventStore=Object.freeze({
    read:code=>structuredClone(current.state.eventMonths?.[code]||{}),
    put(code,month,plan){
      if(!window.SYMarket.codes.includes(code)||month!==plan.month)throw Error('사이트와 월을 다시 선택해 주세요.');
      const next=structuredClone(current);
      const months=next.state.eventMonths??={};
      (months[code]??={})[month]=structuredClone(plan);
      try{sessionStorage.setItem(key,pack(next))}
      catch{throw Error('저장 공간을 확인해 주세요. 이 탭에 체험 설정을 저장하지 못했습니다.')}
      current=next;
    }
  });

  seedCases(current.state);
  function seedSelfies(state){
    const rows=window.SYSelfie?.defaults;
    if(state.selfieBoard||!rows?.length)return;
    const today=kst();
    for(const {id,title,body,category,slug,main,rank,story} of [...rows].reverse()){
      window.demoContent('/api/content',null,{kind:'selfie',title,body,category,slug:slug||'',
        main,rank,story,visible:true,consent:true,images:['/selfie/'+id]},state,today);
      state.content.items[0].id=id;
    }
    state.selfieBoard=true;
  }
  seedSelfies(current.state);
  window.getDemoSelfies=(lang=window.SYMarket.current)=>{
    const params=new URLSearchParams({lang});
    const rows=window.demoContent('/api/showcase',params,null,current.state,kst()).items;
    return rows.filter(row=>row.kind==='selfie').map(row=>{
      const {src,thumb,width,height}=window.demoSelfieSpec.photos.get(row.images[0]);
      return {...row,src,thumb,width,height};
    });
  };
  window.getDemoCases=(lang=window.SYMarket.current)=>{
    const params=new URLSearchParams({lang});
    return window.demoContent('/api/showcase',params,null,current.state,kst()).items.filter(item=>item.kind==='beforeafter');
  };
  const catalog=()=>{if(location.pathname.includes('/admin/'))window.SY_PROCEDURES=window.demoCatalog(current.state,kst())};
  catalog();
  window.demoSrc=(src,lang)=>window.demoMedia(src,current.state,lang,kst());
  const reply=(value,status=200)=>({ok:status<400,status,json:async()=>structuredClone(value)});
  const copyInfo=({data,...info})=>info;
  function backups(path,body,next){
    if(path==='/api/backups'&&!body)return {items:next.backups.map(copyInfo)};
    if(!body||!['/api/backups/create','/api/backups/restore'].includes(path))throw Error('잘못된 백업 요청입니다.');
    const restoring=path.endsWith('/restore');
    const snapshot=next.backups.find(b=>b.id===body.id);
    if(restoring&&(!snapshot||body.confirm!=='복원'))throw Error('복원할 자료를 다시 선택해 주세요.');
    const data=structuredClone(next.state);
    const item={data,kind:restoring?'safety':'manual',id:crypto.randomUUID(),createdAt:new Date().toISOString(),size:new Blob([JSON.stringify(data)]).size,available:true};
    next.backups.unshift(item);
    if(restoring){
      next.state=structuredClone(snapshot.data);
      seedCases(next.state);
      seedSelfies(next.state);
      if(next.state.ops)next.state.ops.current=null;
    }
    return {item:copyInfo(item)};
  }
  window.demoFetch=async(input,options={})=>{
    try{
      const u=new URL(input,location.origin),p=u.pathname,post=options.method==='POST';
      if(u.origin!==location.origin||!p.startsWith('/api/')||(options.method&&!['GET','POST'].includes(options.method)))return reply({error:'체험 범위를 벗어난 요청입니다.'},404);
      const next=post?structuredClone(current):current,body=post?JSON.parse(options.body):null;
      let result;
      if(p.startsWith('/api/backups'))result=backups(p,body,next);
      else{
        const fn=['/api/products','/api/fees','/api/prices','/api/quote','/api/history'].includes(p)?window.demoPrices:
          ['/api/content','/api/content/delete','/api/showcase'].includes(p)?window.demoContent:window.demoOps;
        result=fn(p,u.searchParams,body,next.state,kst());
      }
      if(post){
        try{sessionStorage.setItem(key,pack(next))}
        catch{ return reply({error:'탭 저장 공간이 부족하거나 차단됐습니다. 이미지 크기를 줄이거나 체험 데이터를 초기화하세요.'},413) }
        const removed=next.state.ops?.members.filter(m=>m.state==='withdrawn')||[];
        for(const user of removed){
          const prefix='sy.memberData.'+encodeURIComponent(user.id)+'.';
          for(const k of Object.keys(sessionStorage))if(k.startsWith(prefix))sessionStorage.removeItem(k);
        }
        current=next;if(p==='/api/products'||p==='/api/backups/restore')catalog();
      }
      return reply(result);
    }catch(err){return reply({error:err.message||'입력한 값을 확인해 주세요.'},err.status||400)}
  };
  addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  document.querySelector('#trial-reset')?.addEventListener('click',()=>{
    if(!confirm('이 탭에서 수정한 예시와 체험 백업을 모두 초기화할까요?'))return;
    try{sessionStorage.removeItem(key);for(const k of Object.keys(sessionStorage))if(k.startsWith('sy.memberData.')||k.startsWith('sy.demo.popup.')||k==='sy.site.lang'||k==='sy.ref'||k.startsWith('sy.intake.'))sessionStorage.removeItem(k)}catch{}
    location.reload();
  });
})();
