// Public preview. Whitelist only demo answers. Never retain a photo or a contact address.
(() => {
  'use strict';
  const prefix='sy.preview.real-model.v1.';
  const valid=id=>/^RM-[0-9A-F]{12}$/.test(id);
  const read=id=>{
    if(!valid(id))return null;
    const raw=localStorage.getItem(prefix+id);
    if(!raw)return null;
    try{
      const row=JSON.parse(raw);
      if(row.id===id&&Number.isFinite(row.created)&&Array.isArray(row.areas)&&typeof row.alias==='string')return row;
    }catch{}
    return null;
  };
  function write(row){localStorage.setItem(prefix+row.id,JSON.stringify(row));return row}
  window.SYModelStore=Object.freeze({
    async add(data){
      const id='RM-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
      if(!data.areas?.length||!data.contact||!data.exposure||!data.agreed||!data.alias?.startsWith('체험 지원자 '))throw Error('Incomplete');
      return write({id,created:Date.now(),alias:data.alias,contact:data.contact,areas:data.areas,exposure:data.exposure,
        message:data.message.trim().slice(0,300),photos:Math.max(0,Math.min(Number(data.photos)||0,3)),checked:false,agreement:'local-trial-v1'});
    },
    async list(){
      return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>read(k.slice(prefix.length))).filter(Boolean).sort((a,b)=>b.created-a.created);
    },
    async mark(id,checked){
      const row=read(id);
      if(!row)throw Error('Missing');
      write({...row,checked:!!checked});
    },
    async cancel(id){if(valid(id))localStorage.removeItem(prefix+id)},
    listen(fn){window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))fn()})}
  });
})();
