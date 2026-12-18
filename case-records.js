/* Preview catalogue. This static site only serves approved mannequin assets. */
(() => {
  'use strict';
  const regions={arm:'팔',abdomen:'복부',thigh:'허벅지',calf:'종아리',face:'얼굴',breast:'가슴',hip:'힙업'};
  const types={liposuction:'지방흡입',graft:'지방이식',oneday:'원데이 지방추출주사'};
  const parts={liposuction:['arm','abdomen','thigh','calf','face'],graft:['face','breast','hip'],oneday:['arm','abdomen','thigh','calf','face']};
  const available=area=>['side','front',...(area==='hip'?[]:['45']),...(['arm','thigh','hip'].includes(area)?['back']:[])];
  const defaults=['arm','abdomen','thigh','face','calf','breast','hip','face','abdomen'].map((area,i)=>{
    const type=i<5?'liposuction':i<8?'graft':'oneday';
    const slug=type==='oneday'?'one-day-fat-extraction':area+(type==='graft'?'-fat-grafting':'-liposuction');
    const angles=available(area);
    if(i===7||i===8)angles.unshift(angles.splice(1,1)[0]);
    return {id:'case-'+(i+1),type,area,main:i<4,slug,board:true,title:regions[area]+' '+types[type],
      period:[3,1,3,2,6,3,2,1,1][i],rank:(i+1)*10,angles};
  });
  const isAdmin=location.pathname.includes('/admin/');
  const language=()=>isAdmin?(window.SYMarket?.current||'ko'):'ko';
  const pic=(area,angle)=>'assets/images/before-after/'+area+'-'+angle+'.webp';
  const translations={
    ja:['二の腕','腹部','太もも','ふくらはぎ','顔','バスト','ヒップ','脂肪吸引','脂肪注入','ワンデー脂肪抽出注射'],
    zh:['手臂','腹部','大腿','小腿','面部','胸部','臀部','吸脂','脂肪移植','一日抽脂注射'],
    en:['Arm','Abdominal','Thigh','Calf','Facial','Breast','Hip','liposuction','fat grafting','one-day fat extraction']
  };
  function localTitle(item,lang){
    const {area,type}=item,base=regions[area]+' '+types[type];
    if(!translations[lang]||(item.title&&item.title!==base))return item.title||base;
    const words=translations[lang];
    return words[Object.keys(regions).indexOf(area)]+(lang==='en'?' ':'')+words[7+Object.keys(types).indexOf(type)];
  }
  function getCases(){
    const lang=language();
    const source=isAdmin&&window.getDemoCases?window.getDemoCases(lang):defaults;
    return source.flatMap((item,i)=>{
      const {id,type,area}=item;
      if(!parts[type]?.includes(area)||!id)return [];
      const angles=(item.angles||[]).filter(a=>available(area).includes(a));
      if(!angles.length)return [];
      const before=pic(area,angles[0]),months=Number(item.period);
      if(!Number.isFinite(months)||months<=0)return [];
      const period={ko:months+'개월 후',ja:months+'か月後',zh:months+'个月后',en:months+(months===1?' month after':' months after')}[lang];
      return [{...item,months,period,angles,before,after:before,detail:item.slug||'',order:Number.isInteger(item.rank)?item.rank:i+1,
        title:localTitle(item,lang)}];
    });
  }
  window.SYBoard=Object.freeze({defaults,getCases,language,pic,parts,regions,types,available});
})();
