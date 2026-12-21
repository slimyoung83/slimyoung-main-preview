// Test site only. The form can review the full values, but storage gets masked contact details and channel names only.
(() => {
  'use strict';
  const prefix='sy.preview.real-model.v1.';
  const valid=id=>/^RM-[0-9A-F]{12}$/.test(id);
  const areas=['팔','복부','허벅지'];
  const channels=[
    ['instagram','인스타그램',['instagram.com'],'instagram.com/'],
    ['youtube','유튜브',['youtube.com','youtu.be'],'youtube.com/@'],
    ['tiktok','틱톡',['tiktok.com'],'tiktok.com/@'],
    ['blog','블로그',[],'blog.naver.com/'],
    ['x','X',['x.com','twitter.com'],'x.com/'],
    ['other','기타',[],'기타 SNS 주소']
  ];
  function link(key,raw) {
    const item=channels.find(row=>row[0]===key);
    if(!item || !raw || raw.length>500 || /[\s\\]/.test(raw))return '';
    try {
      const url=new URL(/^https?:\/\//i.test(raw)? raw : 'https://'+raw);
      const host=url.hostname.toLowerCase();
      if(url.username || url.password || url.port || !/^[a-z\d.-]+\.[a-z]{2,}$/i.test(host) ||
         /(^\.|\.\.)/.test(host) || !/^https?:$/.test(url.protocol))return '';
      if(item[2].length && (!item[2].some(d=>host===d||host.endsWith('.'+d)) || url.pathname==='/' ))return '';
      if(key==='blog' && ['naver.com','blog.naver.com','m.blog.naver.com','tistory.com'].includes(host) && url.pathname==='/')return '';
      return url.href;
    }catch{return ''}
  }
  const number=v=>v.replace(/[\s.-]/g,'').replace(/^\+8210/,'010');
  function issue(data){
    if(!Array.isArray(data.areas)||!data.areas.length||!data.areas.every(x=>areas.includes(x)))return ['areas','관심 부위를 한 곳 이상 선택해 주세요.'];
    if(!data.name || data.name.length>40 || !/\p{L}/u.test(data.name) || /[<>\d@]/.test(data.name))return ['name','이름을 확인해 주세요.'];
    if(!/^010\d{8}$/.test(number(data.phone)))return ['phone','010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요.'];
    for(const [key,label] of channels){
      const value=data.sns[key];
      if(value&&!link(key,value))return [key,label+' 주소를 확인해 주세요. 프로필 주소 전체를 입력해 주세요.'];
    }
    if(/@|(?:\d[\s.-]*){7,}|https?:\/\/|www\.|(?:instagram|tiktok|youtube|naver|twitter|x)\.com/i.test(data.message))return ['message','지원 동기에는 연락처나 SNS 주소를 적지 마세요.'];
  }
  function read(id){
    if(!valid(id))return null;
    try{
      const row=JSON.parse(localStorage.getItem(prefix+id));
      if(row?.id===id&&Number.isFinite(row.created)&&Array.isArray(row.areas)&&typeof row.alias==='string')return row;
    }catch{}
    return null;
  }
  function write(row){localStorage.setItem(prefix+row.id,JSON.stringify(row));return row}
  window.SYModelStore=Object.freeze({
    channels,areas,issue,number,
    async add(data){
      const owner=window.SYMember?.current()?.id;
      if(!owner)throw Error('Login required');
      if(issue(data)||!['상담 후 결정','시술 부위만','얼굴 포함'].includes(data.exposure)||data.agreed!==true)throw Error('Incomplete');
      const id='RM-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
      const alias=Array.from(data.name)[0]+'**', phone='010-****-'+number(data.phone).slice(-4);
      const sns=channels.filter(([key])=>data.sns[key]).map(([,label])=>label);
      const message=data.message.trim().slice(0,300).split(data.name).join(alias);
      return write({id,owner,created:Date.now(),alias,phone,sns,areas:data.areas,exposure:data.exposure,
        message,photos:Math.max(0,Math.min(Number(data.photos)||0,3)),checked:false,agreement:'local-trial-v2'});
    },
    async list(){
      const desk=location.pathname==='/slimyoung-main-preview/admin/model-applications.html';
      const owner=window.SYMember?.current()?.id;
      return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>read(k.slice(prefix.length))).filter(r=>r&&(desk||(owner&&r.owner===owner))).sort((a,b)=>b.created-a.created);
    },
    async mark(id,checked){
      const row=read(id);
      if(!row)throw Error('Missing');
      write({...row,checked:!!checked});
    },
    async cancel(id){
      const owner=window.SYMember?.current()?.id;
      if(!owner||read(id)?.owner!==owner)throw Error('Login required');
      localStorage.removeItem(prefix+id);
    },
    listen(fn){window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))fn()})}
  });
})();
