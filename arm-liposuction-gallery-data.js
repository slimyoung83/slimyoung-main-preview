/* Replace publicItems with approved board records; never publish unapproved patient files. */
(() => {
  const demo={src:'assets/images/before-after/arm-ai-sample.png',title:'AI 레이아웃 예시',period:'동일한 디자인 샘플 · 실제 수술 사례가 아닙니다.',alt:'실제 환자가 아닌 AI 전후사진 디자인 샘플',kind:'ai-layout'};
  window.SLIMYOUNG_ARM_GALLERY=Object.freeze({
    publicItems:[1,2,3].map(n=>({...demo,id:`layout-${n}`,title:`${demo.title} ${n}`})),
    localReviewItems:[[1026,543,942,435],[1026,1155,942,360],[1026,1689,942,507]].map((crop,i)=>({id:`local-case-${i+1}`,src:'http://127.0.0.1:43843/official-1.jpg',crop,title:`기존 홈페이지 팔 지방흡입 사례 ${i+1}`,period:'촬영 경과 기간 미기재 · 공개 범위 재확인 필요',alt:`기존 홈페이지 팔 지방흡입 전후사진 ${i+1} — 원본 비율·피부색·방향 보존`,kind:'clinical-local'}))
  });
})();
