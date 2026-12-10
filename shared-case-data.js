/* Static adapter. Future admin/API payloads use the same record/exposure shape. */
(() => {
  'use strict';
  const sample='assets/images/before-after/arm-ai-sample.png';
  const records=[1,2,3].map(n=>({
    id:`ai-arm-layout-${n}`,title:`AI 전후사진 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['arm'],
    media:{composite:{src:sample,width:1808,height:870,alt:'AI 디자인 샘플 — 실제 환자 사례가 아닙니다.'},before:null,after:null},
    postOpPeriod:null,description:'동일 AI 샘플의 배치 예시이며 실제 수술 결과나 경과가 아닙니다.',
    isPublished:true,boardPublished:false,privacyStatus:'ai-layout',detailUrl:null,
    pageExposure:{main:{enabled:n===1,order:10},'arm-liposuction':{enabled:true,order:n===1?20:n===2?10:30}}
  }));
  records.push(...[1,2,3].map(n=>({id:`abdomen-layout-${n}`,title:`복부 갤러리 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['abdomen'],media:{composite:{src:'assets/images/abdomen-liposuction/case-layout.svg',width:1808,height:870,alt:'복부 전후사진 레이아웃 자리표시자 — 실제 사례 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 복부 사례는 공개 승인 후 반영합니다. 이 카드는 레이아웃 검토용입니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'abdomen-liposuction':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`thigh-layout-${n}`,title:`허벅지 갤러리 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['thigh'],media:{composite:{src:'assets/images/thigh-liposuction/case-layout.svg',width:1808,height:870,alt:'허벅지 전후사진 레이아웃 자리표시자 — 실제 사례 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 허벅지 사례는 공개 승인 후 반영합니다. 이 카드는 레이아웃 검토용입니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'thigh-liposuction':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`gynecomastia-layout-${n}`,title:`여유증 갤러리 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['gynecomastia'],media:{composite:{src:'assets/images/gynecomastia-liposuction/case-layout.svg',width:1808,height:870,alt:'여유증 전후사진 레이아웃 자리표시자 — 실제 사례 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 여유증 사례는 공개 승인 후 반영합니다. 이 카드는 레이아웃 검토용입니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'gynecomastia-liposuction':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`calf-layout-${n}`,title:`종아리 갤러리 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['calf'],media:{composite:{src:'assets/images/calf-liposuction/case-layout.svg',width:1808,height:870,alt:'종아리 전후사진 레이아웃 자리표시자 — 실제 사례 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 종아리 사례는 공개 승인 후 반영합니다. 이 카드는 레이아웃 검토용입니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'calf-liposuction':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`face-layout-${n}`,title:`얼굴 갤러리 배치 예시 ${n}`,procedureCategory:'liposuction',bodyAreas:['face'],media:{composite:{src:'assets/images/face-liposuction/case-layout.svg',width:1808,height:870,alt:'얼굴 전후사진 레이아웃 자리표시자 — 실제 사례 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 얼굴 사례는 공개 승인 후 반영합니다. 이 카드는 레이아웃 검토용입니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'face-liposuction':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`face-graft-layout-${n}`,title:`얼굴 지방이식 갤러리 배치 예시 ${n}`,procedureCategory:'fat-grafting',bodyAreas:['face'],media:{composite:{src:'assets/images/face-fat-grafting/case-layout.svg',width:1808,height:870,alt:'얼굴 지방이식 레이아웃 자리표시자 — 실제 환자 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 얼굴 지방이식 사례는 촬영 시점과 공개 동의 확인 후 반영합니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'face-fat-grafting':{enabled:true,order:n*10}}})));
  records.push(...[1,2,3].map(n=>({id:`breast-graft-layout-${n}`,title:`가슴 지방이식 갤러리 배치 예시 ${n}`,procedureCategory:'fat-grafting',bodyAreas:['breast'],media:{composite:{src:'assets/images/breast-fat-grafting/case-layout.svg',width:1808,height:870,alt:'가슴 지방이식 레이아웃 자리표시자 — 실제 환자 및 수술 결과 아님'}},postOpPeriod:null,description:'실제 가슴 지방이식 사례는 촬영 경과와 공개 동의 확인 후 반영합니다.',isPublished:true,boardPublished:false,privacyStatus:'layout-only',detailUrl:null,pageExposure:{'breast-fat-grafting':{enabled:true,order:n*10}}})));
  const pages={main:{layout:'spotlight',autoplayMs:5000,boardUrl:null},'arm-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'abdomen-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'thigh-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'gynecomastia-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'calf-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'face-liposuction':{layout:'compact',autoplayMs:0,boardUrl:null},'face-fat-grafting':{layout:'pairs',autoplayMs:0,boardUrl:null},'breast-fat-grafting':{layout:'pairs',autoplayMs:0,boardUrl:null}};
  function selectRecords(source,page){return source.filter(r=>r.isPublished&&r.pageExposure?.[page]?.enabled).slice().sort((a,b)=>(a.pageExposure[page].order-b.pageExposure[page].order)||a.id.localeCompare(b.id));}
  function getItems(page){
    const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname),query=new URLSearchParams(location.search);
    if(local&&query.get('clinicalReview')==='1'&&page==='arm-liposuction'&&window.SLIMYOUNG_ARM_GALLERY){
      return window.SLIMYOUNG_ARM_GALLERY.localReviewItems.map((x,i)=>({id:`local-arm-${i+1}`,title:x.title,procedureCategory:'liposuction',bodyAreas:['arm'],media:{composite:{src:x.src,crop:x.crop,width:3000,alt:x.alt}},postOpPeriod:null,description:x.period,privacyStatus:'clinical-local',detailUrl:null}));
    }
    if(local&&query.get('moduleReview')==='1'&&['main','arm-liposuction'].includes(page)){
      // Deliberately different membership/order; this fixture never replaces public records.
      const order=page==='main'?[3,1]:[2,3,1];return order.map(n=>({...records[n-1],title:`검증용 동일 AI 데이터 ${n}`}));
    }
    return selectRecords(records,page);
  }
  window.SLIMYOUNG_CASE_DATA=Object.freeze({records,pages,getItems,selectRecords});
})();
