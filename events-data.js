/* Monthly event projections for the public sample and the isolated, per-tab admin preview. */
(() => {
  'use strict';
  const admin=location.pathname.includes('/admin/');
  const store=admin&&window.demoEventStore;
  const lang=admin?window.SYMarket?.current||'ko':'ko';
  const markets=['ko','ja','zh','en'];
  const text=(...labels)=>labels[markets.indexOf(lang)]||labels[0];
  const ids=['first','return','package'];
  const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  const valid=v=>typeof v==='string' && /^[1-9]\d{3}-(?:0[1-9]|1[012])$/.test(v);
  const requested=admin?new URL(location.href).searchParams.get('previewMonth'):null;
  const simulated=valid(requested)?requested:'';
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const shift=(m,offset)=>new Date(Date.UTC(+m.slice(0,4),Number(m.slice(5))-1+offset,1)).toISOString().slice(0,7);
  const last=m=>new Date(Date.UTC(+m.slice(0,4),Number(m.slice(5)),0)).toISOString().slice(0,10);
  function blank(month){
    check(valid(month),'월을 확인해 주세요.');
    return {month,start:month+'-01',end:last(month),published:false,repeat:true,groups:{first:[],return:[],package:[]}};
  }
  // Only selected, illustrative options are seeded, never private fee-sheet rows.
  const linked=(key,price=null)=>({keys:[key].flat(),price});
  const direct=(name,price)=>({keys:[],name,price});
  const origin='2026-12';
  function example(){
    return {...blank(origin),published:true,groups:{
      first:[linked('shurink:0',36300),linked('hijoo:0',97900),linked('sylfirm:1',196900),linked('onda-face:0',429000)],
      return:[direct('실펌엑스 1,000샷 (팁 포함)',319000),linked(['onda-body:1','body-botox:0'],715000),linked('thermage:2',2079000),linked(['ultherapy:2','onda-face:1'],2299000)],
      package:[linked(['oligio:0','rejuran:0'],286000),linked(['ultherapy:0','rejuran:0'],517000),linked(['onda-face:1','shurink:1'],682000)]
    }};
  }
  function catalog(month,code=lang){
    check(valid(month)&&markets.includes(code),'사이트와 월을 확인해 주세요.');
    const rows=store?window.demoEventQuote(month,code).rows:window.SY_PROCEDURES.flatMap(p=>p.options.map((opt,i)=>({
      id:p.id+':'+i,name:p.name,option:opt.name,minimum:p.minimum,price:opt.price,base:opt.price
    })));
    return rows.map(r=>{
      const qty=r.minimum||1;
      return {id:r.id,name:r.name+' · '+r.option+(qty>1?' × '+qty:''),base:r.base*qty,price:r.price*qty};
    });
  }
  // Resolve the nearest explicitly saved month. Never fall back through an inactive
  // month or resurrect an older campaign. A projection does not write future rows.
  function load(month,code=lang){
    if(!valid(month)||!markets.includes(code))return null;
    const plans=store?store.read(code):{};
    const previous=[origin,...Object.keys(plans)].filter(k=>valid(k)&&k<=month).sort().at(-1);
    if(!previous)return null;
    const prior=Object.hasOwn(plans,previous)?plans[previous]:example();
    if(previous===month)return structuredClone(prior);
    if(!prior?.repeat||!prior.published)return null;
    return {...blank(month),groups:structuredClone(prior.groups),published:true,inheritedFrom:previous};
  }
  function copy(month,code=lang){
    if(!valid(month))return null;
    const prev=load(shift(month,-1),code);
    return prev?{...blank(month),repeat:!!prev.repeat,groups:prev.groups}:null;
  }
  function save(input,code=lang){
    check(store&&markets.includes(code),'관리자 체험판에서 설정해 주세요.');
    const {month,start,end}=input,plan=blank(month);
    check([start,end].every(d=>typeof d==='string'&&d.length===10&&d.startsWith(month+'-')&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=plan.start&&d<=plan.end)&&start<=end,'선택한 달 안에서 게시 기간을 확인해 주세요.');
    check(typeof input.published==='boolean','게시 상태를 확인해 주세요.');
    Object.assign(plan,{start,end,published:input.published,repeat:input.repeat!==false});
    const index=new Map(catalog(month,code).map(r=>[r.id,r]));
    for(const k of ids){
      const items=input.groups?.[k];
      check(Array.isArray(items)&&items.length<=150,'이벤트 항목을 확인해 주세요.');
      const seen=new Set();
      plan.groups[k]=items.map(row=>{
        const {keys,price}=row;
        check(Array.isArray(keys)&&keys.length<=24&&keys.every(key=>index.has(key)),'판매 중인 시술 옵션으로 변경해 주세요.');
        const name=String(row.name??'').trim();
        if(!keys.length)check(name&&name.length<=120&&!/[\p{Cc}]/u.test(name),'직접 입력한 시술 이름을 확인해 주세요.');
        check((price===null&&keys.length>0)||(Number.isSafeInteger(price)&&price>0&&price<=999999999),'이벤트 금액은 1원 이상으로 입력해 주세요.');
        const signature=keys.length?JSON.stringify([...keys].sort()):'direct:'+name;
        check(!seen.has(signature),'같은 분류에 중복된 옵션이 있어요.');
        seen.add(signature);
        return keys.length?linked(keys,price):direct(name,price);
      });
    }
    check(!plan.published||ids.some(k=>plan.groups[k].length),'시술을 한 개 이상 추가해 주세요.');
    store.put(code,month,plan);
    return structuredClone(plan);
  }
  function preview(month,code=lang,booking=false){
    check(valid(month)&&markets.includes(code),'사이트와 월을 확인해 주세요.');
    const u=new URL(booking?'procedure-booking.html':'events.html',location.href);
    u.searchParams.set('lang',code);
    u.searchParams.set('previewMonth',month);
    if(booking)u.searchParams.set('event','all');
    return u.href;
  }
  function link(path){
    const u=new URL(path,location.href);
    if(admin){
      u.searchParams.set('lang',lang);
      if(simulated)u.searchParams.set('previewMonth',simulated);
    }
    return u.href;
  }
  function current(){
    const date=today(),month=simulated||date.slice(0,7);
    const plan=load(month,lang);
    if(!plan||(!simulated&&(!plan.published||date<plan.start||date>plan.end)))return null;
    const items=new Map(catalog(month,lang).map(r=>[r.id,r]));
    const n=Number(month.slice(5));
    const names=[text('첫방문 이벤트','初回限定','首次到院','First visit'),text('재진 이벤트','再来院','再次到院','Return visit'),text(n+'월 패키지',n+'月のセット',n+'月套餐','Packages')];
    const groups=ids.map((id,i)=>({
      id,name:names[i],image:'assets/images/events/'+id+'.webp',
      items:plan.groups[id].flatMap(({keys,name,price},j)=>{
        const rows=keys.map(k=>items.get(k));
        if(rows.some(r=>!r))return [];
        const full=rows.length?rows.reduce((s,r)=>s+r.base,0):price;
        const value=price??rows.reduce((s,r)=>s+r.price,0);
        if(!Number.isSafeInteger(value)||value<=0)return [];
        return [{id:id+'-'+j,keys,name:rows.length?rows.map(r=>r.name).join(' + '):name,
          price:value,base:full,automatic:price===null}];
      })
    })).filter(g=>g.items.length);
    return groups.length?{...plan,groups}:null;
  }
  window.SYEvents=Object.freeze({today,text,lang,blank,save,load,copy,current,link,preview,catalog,simulated});
})();
