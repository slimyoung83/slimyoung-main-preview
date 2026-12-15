# 지방흡입 상세페이지 표준 템플릿 V1.4

## 구조와 수정 위치

공통 레이아웃과 페이지 콘텐츠를 빌드 시 결합해 정적 HTML을 출력한다. 공개 페이지에서 Python이나 API가 실행되지 않는다. FAQ 질문·답변, 영상 제목·설명, 회복 설명은 응답 HTML에 있으므로 JS 실행 여부와 무관하게 읽을 수 있다. 기존 noindex/JSON-LD를 보존한다.

|범위|공통 관리|페이지 설정|
|---|---|---|
|전체 기본 화면|shared-treatment.css, treatment-pages/detail-shell.html|metadata, heroHtml, sectionNavigationHtml, galleryHtml|
|부위 선택|templates/design.html, shared-treatment.js|sections.design: content, regions, labels, imageBase, 초기 이미지/ALT/캡션·좌표|
|수술 방식|templates/system.html, shared-lipo-principle.js/.css|sections.system: content, items, usePrinciple, enabled|
|회복 관리|common-content.json의 recoverySection + templates/recovery.html|sections.recovery.sharedRef, compressionGarmentName|
|영상|templates/stories.html, shared-treatment.js|sections.stories: content, items, enabled|
|FAQ|templates/faq.html, shared-treatment.js|sections.faq: content, items, enabled|
|병원 공통 안내/사진|treatment-pages/common-content.json|sharedRef로 참조, 필요 시 같은 필드로 덮어쓰기|
|전후사진/확대|shared-case-data.js, shared-case-gallery.js/.css|pageExposure, pages 설정|
|공통 UI·상담·지도·푸터|기존 shared-ui 파일|기존 시스템 유지|

`templates/`는 `treatment-pages/templates/`를 뜻한다. 팔 페이지 데이터는 treatment-pages/arm-liposuction.json 하나로 관리한다. arm-liposuction.css는 개별 예외용 빈 파일, arm-liposuction.js는 기존 갤러리 연결용 얇은 어댑터다. 공통 CSS의 arm-* 클래스와 기존 ID는 픽셀·접근성·앵커를 보존하기 위한 호환 인터페이스다. 팔 전용 문구는 공통 JS에 없다. 신규 페이지도 같은 페이지 wrapper와 ID 계약을 사용하되 별도 페이지 URL에서 사용한다. 한 문서에 동일 모듈을 여러 번 넣는 경우 ID 접두어 확장은 별도 작업이다.

## 수정·출력 명령

저장소 루트에서 Python 3 표준 라이브러리만으로 실행:

    python tools/build-treatment.py

다른 수술은 팔 JSON을 콘텐츠 설정 초안으로 복사해 새 JSON을 작성한다. 레이아웃 HTML 5개와 CSS/JS는 복제하지 않는다. 실행:

    python tools/build-treatment.py --config treatment-pages/NEW-PAGE.json --output NEW-PAGE.html

새 페이지명·URL·SEO(title, description, JSON-LD의 모든 ID/URL), HERO·breadcrumb·상단 카테고리, 페이지 안내 내비게이션, 갤러리 page key와 자료를 승인된 콘텐츠로 바꾼다. heroHtml/galleryHtml/sectionNavigationHtml은 기존 승인 마크업을 보존하는 편집용 HTML 필드이므로 새 콘텐츠 승인과 HTML 검증이 필요하다. 5개 섹션의 제목·소개는 content.headingHtml/introHtml/kicker, 수술별 항목은 각각 배열로 설정한다. *Html 필드와 공통 템플릿은 신뢰된 개발 소스만 허용한다. 관리자 API의 원문 HTML을 그대로 주입하지 않는다.

FAQ 배경은 shared-treatment.css의 .arm-faq #EFEAF3이며 왼쪽 제목·오른쪽 details/summary 구조를 재사용한다. 질문/답변은 일반 텍스트라 자동 escape된다. 제목의 의도된 br/em은 승인된 *Html 필드로 관리한다.

영상은 items의 youtubeId(11자 ID), thumbnail, alt, label, title, description, playLabel, published, pageExposure로 관리한다. URL로 전달된 값은 향후 어댑터에서 유튜브 ID로 검증·변환 후 전달한다. 영상이 없으면 items=[]로 설정해 전체 영상 섹션과 해당 내비게이션을 숨긴다. 관련 없는 영상이나 빈 카드를 출력하지 않는다.

FAQ/영상 items의 id는 고유 ID, procedureCategory는 분류, pageExposure[page].enabled/order는 페이지별 노출/순서다. published=false는 전체 비노출. 현재는 페이지별 JSON에서 레코드를 선택하며 실제 관리자 DB는 없다. 섹션 enabled=false로 디자인·수술 방식·회복·영상·FAQ를 선택적으로 제외할 수 있다. system.usePrinciple=false로 지방흡입 전용 3D만 제외할 수 있다. 지방이식·리프팅 등은 갤러리·FAQ·영상 등을 사용하고 3D는 자동 강제하지 않는다.

회복 관리 기본 사진과 상담·마취/회복의 공통 설명은 common-content.json에서 sharedRef로 재사용한다. 압박복 등 수술별 설명은 각 페이지 items에 직접 작성한다. relatedLink=null이면 관련 상세 링크를 생략한다. 개별 사진은 photo 설정으로 교체한다.

부위 선택은 regions 순서가 탭 순서이며 첫 항목이 정적 초기 상태다. title/text/image/view/shape=[cx,cy,rx,ry,rotation]와 labels를 설정한다. 이미지별 view와 강조 좌표는 실제 모델 기준으로 확인한다. imageBase/initialAlt/caption/imageWidth/imageHeight를 설정한다. 기존 세로형 화면 비율 외 디자인이 필요하면 개별 예외로 승인받는다.

3D 이미지 4개·스크롤·색감은 기존 shared-lipo-principle을 재사용한다. 수술별 실제 방식은 sections.system의 제목·소개·특징으로 설명한다. 공통 원리가 모든 수술 부위의 동일한 방법을 의미하지 않는다.

## 표준 섹션 순서

헤더·상단 카테고리 → HERO → 전후사진 → 부위 디자인 → 수술 방식/선택적 3D → 전후 관리 → 영상 → FAQ → 공통 상담창구 → 지도·푸터/고정 상담바. 기존 팔 페이지 실제 순서·좌표 유지. 새 페이지 자체는 이번 작업에서 제작하지 않았다.

## 향후 관리자 연동

전후사진의 기존 records/pages/pageExposure 구조 유지. FAQ·영상에도 고유 ID/분류/게시/페이지별 노출·정렬을 준비했다. 실제 후기는 추후 승인된 게시판 레코드와 분류·pageExposure를 연결할 대상이며 이번에 허위 후기나 새 게시판을 만들지 않았다. 실제 관리자·DB·API·수정/삭제 화면은 미구현이다.

향후 승인된 DB/API에서 데이터를 가져오는 빌드 어댑터가 위 설정 JSON을 생성하고 동일 빌더로 HTML을 출력하도록 연결한다. 콘텐츠 변경 뒤 재빌드가 필요하며 이미 출력된 다른 HTML이 브라우저에서 실시간 자동 갱신되는 구조는 아니다. 공통 CSS/JS 변경은 이를 로드하는 페이지 전체에 바로 적용되고, 공통 템플릿/기본 문구 변경은 대상 페이지를 재빌드하면 일관되게 적용된다.

## 검토·배포 구분

현재 실제 소비 페이지는 팔·복부·허벅지 상세 3개다. 메인 갤러리·공통 UI는 V1.2 파일 그대로이며 새 상세 공통 CSS/JS를 로드하지 않는다. 다른 상세의 승인 디자인을 강제 전환하지 않았다. 로컬 검증 fixture와 환자 원본·환자 캡처를 배포하지 않는다. 최종 ZIP의 deploy/는 원격 main 대비 누적 적용 파일, source/는 빌드용 설정·소스, review/는 보고서·검증 자료다. 배포 시 소스 유지 여부와 별개로 deploy/의 실제 상대 경로를 보존한다. Push/배포는 별도 승인 대상이다.


## 복부 V1.0에서 확인한 페이지별 자산 설정

복부 페이지는 `treatment-pages/abdomen-liposuction.json`으로 생성한다.

    python tools/build-treatment.py --config treatment-pages/abdomen-liposuction.json --output abdomen-liposuction.html

`assets.pageStyles`, `galleryDataScript`, `pageAdapter`, `heroPreload`로 기존 팔 전용 로딩 경로를 분리했다. 팔 설정에 키가 없으면 기존 태그가 그대로 출력된다. 복부는 팔 CSS/JS/로컬 환자 갤러리 데이터 스크립트를 로드하지 않고 `mountGallery: true`로 공통 초기화를 사용한다. 병원 공통 회복 사진은 기존 `common-content.json`의 sharedRef를 그대로 사용하므로 경로에 arm-liposuction이 있어도 팔 모델·사례를 뜻하지 않는다.

`assets.caseDataScript`, `sharedTreatmentScript`, `uiTemplateScript`는 변경된 공통 파일의 캐시 키를 페이지별로 지정할 때 쓴다. 기존 팔 출력은 기본값으로 유지한다. 메인에서는 공통 헤더 템플릿 URL의 캐시 키만 갱신했다.

부위 설정의 선택적 `highlight: false`는 신체 노출/오해를 피하려는 텍스트 전용 상담 항목에 사용한다. 선택적 `caption`은 그 항목의 안내를 출력한다. 기존 팔 항목에 이 값이 없으면 기존 강조와 캡션을 유지한다. 복부 앞·뒷면 모델은 같은 비율이며 shape는 각 실제 사진의 좌표계에서 정했다.

복부 page key는 abdomen-liposuction. shared-case-data.js의 기존 records/pages/pageExposure에 추가했으며 팔·메인의 기존 레코드와 노출 순서는 유지했다. 공개 승인 사례가 없어 현재 3개 레코드는 실사진 없는 SVG 자리표시자다. 실제 사례 확보 후 원본 비율·권한·기간을 확인해 media를 교체하고 해당 페이지 노출을 승인한다. 기존 localhost moduleReview fixture는 메인/팔에만 적용해 복부에서 팔 사례가 섞이지 않는다.

향후 허벅지 등은 새 JSON의 metadata, HERO/내비게이션/갤러리 HTML 필드, assets, 부위·수술 특징·관리·영상·FAQ를 작성하고 같은 빌더를 호출한다. CSS/JS·3D·상담·지도·푸터를 복제하지 않는다. 새로운 수술명만 치환해 의료정보까지 복사하지 말고 관련 자료와 의료진 확인을 거친다.


## V1.4 완전 공통 회복 관리

`common-content.json`의 `recoverySection`이 제목·소개·4개 항목·사진 참조·안전마취 링크를 한 번만 정의한다. 팔·복부 JSON에는 `sections.recovery: {"sharedRef":"recoverySection"}`만 둔다. `recoveryPhoto`는 기존 실제 병원 사진을 참조하고 캡션은 출력하지 않는다.

페이지 최상위 `compressionGarmentName`은 각각 `팔 압박복`, `복부 압박복`이다. 빌더가 공통 항목의 `{compressionGarmentName}`을 치환한다. 향후 허벅지·종아리는 해당 설정을 지정하되 이번에는 새 페이지를 만들지 않았다. 압박복이 필요 없는 진료에는 이 기본 항목을 강제로 적용하지 않는다. 의료진이 확인한 별도 공통 회복 정의를 만들고 sharedRef를 바꾸거나 해당 섹션을 비활성화한다. 치료 원칙을 이름 치환만으로 일반화하지 않는다.

공통 회복 문구/템플릿 변경 후 두 출력을 재생성한다:

    python tools/build-treatment.py --config treatment-pages/arm-liposuction.json --output arm-liposuction.html
    python tools/build-treatment.py --config treatment-pages/abdomen-liposuction.json --output abdomen-liposuction.html

신규 페이지는 승인된 콘텐츠·사진·메타데이터·FAQ·영상·갤러리 노출 설정이 별도로 필요하다. 관리자 연동은 기존 JSON 계약을 생성하는 미래 빌드 어댑터이며 실제 관리자/DB/API는 이번에도 개발하지 않았다.

## V1.4 공통 디자인 기준

`shared-treatment.css`의 `--treatment-*` 변수에서 HERO #241E2C / 갤러리 #FFFFFF / 부위 #EEE8E2 / 수술 방식 #FAF7F1 / 회복 #241E2C / 영상 #F1ECE5 / FAQ #EFEAF3을 관리한다. 기존 팔 승인 색상이 제안 색상보다 우선한다. 공통 하단 #FAF7F1, #241E2C는 기존 shared-ui 시스템을 그대로 사용한다.

같은 유형의 제목·본문·행간·콘텐츠 폭·사진 프레임은 동일 CSS를 사용한다. HERO는 장식 라벨 삭제에 따른 과도한 위 이동을 방지하기 위해 PC copy top 280px(기존255px)을 적용했다. 사진 크기/위치/비율은 바꾸지 않았다. 회복은 강제 높이 없이 같은 콘텐츠·그리드·620px 사진 프레임으로 두 페이지 높이가 같아진다. FAQ 높이는 질문 개수(팔6/복부10)에 따라 자연스럽게 다르다.

HERO breadcrumb/signature, 섹션 kicker, 영상 장식 라벨, 회복 사진 캡션은 출력 소스에서 제거했다. BreadcrumbList·FAQ·ALT·AI 안내·의미 있는 기능 레이블은 보존했다. 3D 캡션은 `지방흡입 원리 설명용 3D 이미지`로 통일했고 별도 반복 안내문만 제거했다. 스크롤/키보드 전환 알고리즘과 원본 이미지 바이트는 유지했다.

공통 데이터와 템플릿을 각각 임시 변경하여 두 페이지 빌드에 동시에 반영되는 것을 검사한 뒤 원본 바이트로 복구했다. 검토 보고서의 static-preservation-checks.json을 참고한다.


## 허벅지 V1.0 적용

`treatment-pages/thigh-liposuction.json`을 기존 빌더로 `thigh-liposuction.html`로 출력한다. 별도 페이지 CSS/JS 어댑터 없이 동일 공통 모듈을 사용한다. 사진은 HERO front.webp, 앞면 상세 regions-front.webp, 의상으로 가린 뒷면 rear.webp이다. 6개 강조좌표는 각각의1122×1402 실제 웹이미지에서 측정했으며 기존 단일 ellipse 계약을 사용한다. 한쪽 표시는 상담 위치 예시이며 양쪽의 실제 수술 범위를 뜻하지 않는다.

회복은 recoverySection 참조와 compressionGarmentName=허벅지 압박복만 지정한다. 공통 원문·레이아웃·3D를 복제하거나 변경하지 않는다. 공식 공통 수술 안내 영상1개, 정적 FAQ는 V1.0 당시 12개였으며 현재 V1.1 기준 8개, 허벅지 전용 자리표시자3개를 설정했다. 실제 사례 공개범위·경과·상품별 포함부위 확정은 후속 승인 사항이다.

새 메뉴는 shared-ui-templates.js의 허벅지 항목 한 곳이다. 기존 소비HTML의 shared-ui-templates.js 캐시 키만 thigh-v1로 갱신하고 팔·복부 설정에도 같은 키를 지정했다. 메인/팔/복부 기존 갤러리 레코드·노출·순서는 유지하며 새 page key만 추가한다. 향후 허벅지 실제사례 등록도 기존records/pages/pageExposure 계약을 사용한다. 실제 관리자/DB/API는 미구현이다.


## 여유증 V1.0 소비 페이지

`gynecomastia-liposuction` 설정도 같은 V1.4 빌더·템플릿·스타일·공통 회복 관리를 사용한다. 부위별 선택적 `alt`는 남성 모델의 정확한 대체 텍스트, `shapes`는 양쪽 부위의 동일한 강조 스타일을 위한 좌표 배열이다. 기존 `shape`와 ALT 기본값은 그대로 유지되어 기존 세 페이지 표시가 달라지지 않는다. 가슴 압박복은 설정 치환 명칭이며 병원의 실제 사용 명칭 확인이 필요하다. FAQ는 8개를 기본으로, 팔은 기존 6개를 유지한다.


## 현재 적용 기준 — 종아리 V1.0 추가

소비 페이지는 팔·복부·허벅지·여유증·종아리 5개다. 현재 FAQ 개수는 팔6/복부8/허벅지8/여유증8/종아리8이며, 위 본문의 과거 버전 기록은 해당 시점의 이력이다. 신규 상세 FAQ는 핵심 질문 8개 내외를 기본으로 시술 특성에 맞춘다. 종아리는 calf-liposuction.json과 같은 V1.4 빌더를 사용하고, 정면/후면 이미지 전환 및 shapes 좌우 강조를 그대로 재사용한다. 회복은 recoverySection 단일 참조, 압박복 명칭만 종아리 압박복으로 치환한다. 명칭과 현재 수술·상품 포함 범위는 의료진 확인이 필요하다.


## 얼굴 V1.0 및 지방흡입 6페이지 기준

얼굴은 face-liposuction.json에서 같은 V1.4 빌더/템플릿/CSS/JS를 사용한다. 정면 볼살·심술보·턱선은 shapes 좌우 강조, 이중턱은 동일 모델 측면 이미지로 전환한다. 별도 페이지 CSS/JS나 공통 기능 변경이 없다. 회복은 recoverySection 단일 참조와 얼굴 압박밴드 명칭 변수만 사용한다. 실제 압박관리/명칭/상품 1부위 범위는 의료진 확인 필요. 현재 FAQ는 팔6/복부8/허벅지8/여유증8/종아리8/얼굴8 = 총46개다. 과거 버전 기록은 그대로 보존한다. 갤러리 records/pages/pageExposure 계약 및 FAQ의 id/order/published/procedureCategory/pageExposure 계약을 유지하며 실제 관리자·DB·API는 개발하지 않는다. 신규 리프팅 페이지는 미제작이므로 관련 링크를 임의 생성하지 않는다.


## Medical PT editorial variant V1.0
medical-pt.json uses optional shellFile with the same builder, FAQ and interactions. Default six liposuction shells and content remain unchanged. Case/video records are disabled until approved content exists. Future records retain publication, consent, exposure and order fields. Shared header merges two previous entries into one medical-pt.html link. Planned production redirects: mn02_09.php → medical-pt.html#prescription; mn02_10.php → medical-pt.html#medical-pt. No redirects deployed. Total FAQ: 54 (6+8+8+8+8+8+8).


## Fat-grafting category V1.0 and site-wide scroll
face-fat-grafting.json uses the existing detail shell/design/system/recovery/stories/FAQ/gallery. common-content.json has separate fatGraftingPrinciple and fatGraftingRecoverySection keys. The shared 4-stage engine reads optional trusted data-principle-config, otherwise uses unchanged lipo defaults. Future body graft pages can reuse these refs and specialize only confirmed area-specific content. Shared 3D CSS controls image size, spacing and motion for both categories. Do not alter lipo category assets/copy when editing graft settings.
All public HTML plus all three existing shells reference Lenis1.3.27 and smooth-scroll.js once. Keep main settings autoRaf:true,smoothWheel:true,lerp:0.1,syncTouch:false,anchors:false. Native dialogs pause/resume the single instance; reduced-motion/coarse pointer/CDN failure retain native scrolling. No touch smoothing.
New graft placeholder records use procedureCategory=fat-grafting and independent pageExposure. No legacy patient photos are publicly added. Existing FAQ57 + new8 =65 across9 treatment pages. Operating URL mapping proposal: mn03/mn03_01.php → face-fat-grafting.html; actual301 not changed.


## Breast graft V1.0
Breast page uses the same fatGraftingPrinciple images/engine and fatGraftingRecoverySection base/photo, with four breast-specific recovery items in its page JSON. Shared graft adapter/style now fat-grafting-page.js/.css; former face adapter/style remain preserved. Optional system.comparison renders a concise semantic comparison table inside the existing section; absent config leaves all existing output unchanged. Breast case records are independent fat-grafting/breast/pageExposure. No clinical case publication or fake before-after. Relevant official breast video not verified: stories disabled using existing builder policy. All14HTML share the unchanged smooth-scroll.js. FAQ existing65+new8=73 across10 treatment pages. Old operating route mn03/mn03_02.php to breast-fat-grafting.html is mapping proposal only, no live redirect.

## Hip graft V1.0
Hip reuses graft page CSS/adapter, common 3D four images and recovery template/photo. Hip JSON owns five counseling regions, front donor view, safety-specific explanatory text, internal lipo links, one official care video and eight FAQ. Common content/scroll/old images unchanged. Existing73 + new8 FAQ =81 across11 treatment pages. HTML15 and principle10. Old mn03/mn03_03.php to hip-fat-grafting.html is a proposed future mapping only.

## Stem-cell graft V1.0
Technique-focused page uses optional design tabLabel/footnote and comparison headers/position. Existing defaults stay unchanged. Four graft principle steps reuse harvest/graft images and add cell preparation/microvascular environment. SVF is heterogeneous, not purified/cultured stem cells or PRP. No confirmed patient cases or suitable official video: neutral placeholders and hidden video per existing policy. HTML16 / Lenis16 / principle11 / graft recovery4 / FAQ89 across12 treatment pages. Historical mn03/mn03_04.php mapping is not a production redirect.

## PRP graft V1.0
PRP is blood-derived platelet-rich plasma, not SVF or adipose-derived stem cells. Reuses medical-principle selector and optional comparison with arbitrary column count, retaining old outputs. Independent prp-fat-grafting gallery and page-specific 3D/recovery data. HTML/Lenis17, principle12 (lipo7/graft5), graft recovery5, FAQ97 across13 treatment pages. No current-device/ratio/efficacy claim; no approved cases or relevant video. mn03/mn03_05.php mapping is future planning only.


## One-day fat extraction V1.0
one-day-fat-extraction.json uses a reordered shell with existing design/system/recovery/stories/FAQ/gallery engines. Only its editorial content and CSS are page-specific. Existing UI consumers change only shared-ui-templates cache key to oneday-v1. Shared-case-data adds three legacy-public records for this page; main exposure is false and other page records remain unchanged. shared-case-gallery recognizes legacy-public captions without calling them AI placeholders; old caption behavior is preserved. Old public composite photos are losslessly split/rearranged, preserving full before/after rectangles, watermark and 8-week captions. Original images stay in local source archive. Board retains official login/access policy; no bypass. Metadata includes visible FAQ10 mirrored in JSON-LD. Existing FAQ97 preserved; total107 across14 treatment configs, HTML18/3D13/Lenis18. No real admin/DB/API or tracking changes.


## Detail / hospital refinement V1.0 (2026-12-14)

Current page/category matching belongs only to `shared-ui.js`, after all shared slots and the mobile menu exist. Exact same-origin page destinations without hash/search receive `aria-current="page"`; a shared menu group determines the upper category. `#visit`, explicit `index.html#philosophy`, and other section jumps never receive page state. `shared-treatment.js` and compatibility graft/body adapters no longer correct navigation independently. The unchanged one-day adapter is compatible with this rule.

Hospital pages `medical-director.html`, `brand-story.html`, `safety-system.html`, `clinic-information.html`, and `clinic-tour.html` load `hospital-pages.css`. Its breadcrumb and copy-gap tokens are shared while the original three hero photo frames/crops/type variants stay in page CSS. Treatment pages do not gain a breadcrumb. `shared-faq.css` is imported by `shared-treatment.css` and explicitly loaded by the brand page, preserving treatment selector specificity, palette, rows and accordion marks. FAQ questions/order/IDs remain 107 treatment +3 brand.

`clinic-information` is a shared UI slot built from the existing `location` template's hours/address/phone. Edit the `location` source in `shared-ui-templates.js` once to update both the clinic information panel and all shared maps. Do not maintain a second time/address/phone list in page HTML. Existing consultation destinations and location links remain in shared templates. `clinic-tour.html` uses optimized derivatives of the ten real clinic photos from the official legacy tour; originals/source hashes are in the external review archive. Current facility verification is deferred, not a new patient banner.

Current totals: 20 root HTML /20 smooth-scroll consumers /13 principle instances /14 treatment build configs. Rebuild only the changed configs and any consumers affected by shared asset reference/template changes with the existing builder. A common reference update is the only dedicated one-day HTML/JSON change. `review/deferred-review-checklist.md` is an internal handoff source; it must not be placed under the deploy payload. No admin/API/submission, production redirect, canonical, sitemap or tracking changes are introduced.

## 듀얼컷주사 V1.0 및 사진 보류 반영 (2026-12-14)

- 현재 기준은 아래와 같다. 위 원데이 초기 기록의 사례·게시판과 둘러보기 10장 중 진료 공간 한 장은 보류되었다. 원데이·듀얼컷은 각 3개 빈 카드와 비활성 VIEW MORE를 사용한다. 기존 원데이 사례 3장과 clinic-tour/view07.webp는 보관 전용이며 인계 파일에서 제외한다.
- 듀얼컷은 treatment-pages/dual-cut-injection.json과 전용 순서용 shell을 사용한다. tools/build-treatment.py --config treatment-pages/dual-cut-injection.json --output dual-cut-injection.html 명령으로 출력한다. FAQ를 편집할 때 metadata.jsonLd의 FAQPage와 본문을 일치시킨다.
- 부위는 공통 design, 3D는 공통 system과 shared-lipo-principle, 경과·영상·FAQ는 공통 섹션을 사용한다. 전용 CSS가 공통 단면 structure.webp 위에 각 단계의 투명 WebP 표시를 같은 좌표로 겹친다. 각 표시는 단독 사진이 아니다. 단면을 교체하면 위치를 재확인한다.
- 헤더는 shared-ui-templates.js의 그룹 4, 갤러리는 shared-case-data.js에서 관리한다. 현행 합계는 HTML 21개, 상세 설정 15개, FAQ 120개(브랜드 3개 포함)이다. 후속 검수는 review/deferred-review-checklist.md에만 기록한다.
## 리프팅센터 · 실리프팅 V1.0 (2026-12-14)

- 새 리프팅·쁘띠 상세페이지의 기본 구성은 전후사진 없음이다. treatment-pages/lifting-detail-shell.html을 사용하면 갤러리·사례 스크립트·게시판·전용 모달이 출력되지 않는다. galleryHtml은 빈 문자열, mountGallery는 false, galleryDataScript·caseDataScript·pageAdapter는 null로 둔다. 기존 페이지 설정에는 영향을 주지 않는다.
- thread-lifting.json에서 순서에 맞춰 원고와 이미지 경로를 관리한다. 부위는 sections.design, 단면은 sections.system.principleConfig, 실 선택은 sections.materials, FAQ는 sections.faq.items와 metadata.jsonLd를 함께 관리한다. 빌드는 저장소 루트에서 python tools/build-treatment.py --config treatment-pages/thread-lifting.json --output thread-lifting.html 명령으로 실행한다.
- 상단은 shared-ui-templates.js의 5번 그룹을 재사용한다. 종합 메뉴 경로가 정해지기 전까지 경로의 중간 항목은 텍스트다. 관련 영상이 없을 때 공통 JS는 영상 대화상자 없이 초기화된다. 기존 영상·갤러리 페이지는 기존 셸과 설정을 유지한다.
- 의료진 및 운영 후속 사항은 review/deferred-review-checklist.md의 29~34번에 있다. 공용 상담창구·지도·전화 및 푸터는 shared-ui 템플릿에서 관리한다.

## 레이저리프팅 장비 안내

- treatment-pages/laser-lifting.json의 sections.devices.items에서 고유 id, 표시 순서, 사진, 에너지, 카드·상세·비교표를 함께 관리한다. 이미 공유한 id는 유지한다.
- laser-lifting-shell.html과 기존 빌더로 HTML을 생성한다. 카드와 표는 같은 장비 앵커로 연결된다. laser-lifting.js가 실행되지 않아도 정적 설명을 읽을 수 있다.
- sections.system.principleConfig.steps 길이에 따라 공통 원리 모듈이 스크롤을 분할한다. 기존 4단계 설정은 유지한다.
- stories.items에서 startSeconds(0 이상의 정수)와 thumbnailSize([가로, 세로])를 생략하면 기존 재생 방식과 480×360 규격을 쓴다. 이 페이지는 사례 갤러리를 사용하지 않는다.
- 저장소 루트에서 python tools/build-treatment.py --config treatment-pages/laser-lifting.json --output laser-lifting.html 명령으로 재생성한다.
