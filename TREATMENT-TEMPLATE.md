# 지방흡입 상세페이지 표준 템플릿 V1.3

## 구조와 수정 위치

공통 레이아웃과 페이지 콘텐츠를 빌드 시 결합해 정적 HTML을 출력한다. 공개 페이지에서 Python이나 API가 실행되지 않는다. FAQ 질문·답변, 영상 제목·설명, 회복 설명은 응답 HTML에 있으므로 JS 실행 여부와 무관하게 읽을 수 있다. 기존 noindex/JSON-LD를 보존한다.

|범위|공통 관리|페이지 설정|
|---|---|---|
|전체 기본 화면|shared-treatment.css, treatment-pages/detail-shell.html|metadata, heroHtml, sectionNavigationHtml, galleryHtml|
|부위 선택|templates/design.html, shared-treatment.js|sections.design: content, regions, labels, imageBase, 초기 이미지/ALT/캡션·좌표|
|수술 방식|templates/system.html, shared-lipo-principle.js/.css|sections.system: content, items, usePrinciple, enabled|
|회복 관리|templates/recovery.html|sections.recovery: content, items, photo, relatedLink, enabled|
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

현재 실제 소비 페이지는 팔 상세 1개다. 메인 갤러리·공통 UI는 V1.2 파일 그대로이며 새 상세 공통 CSS/JS를 로드하지 않는다. 다른 상세의 승인 디자인을 강제 전환하지 않았다. 로컬 검증 fixture와 환자 원본·환자 캡처를 배포하지 않는다. 최종 ZIP의 deploy/는 원격 main 대비 누적 적용 파일, source/는 빌드용 설정·소스, review/는 보고서·검증 자료다. 배포 시 소스 유지 여부와 별개로 deploy/의 실제 상대 경로를 보존한다. Push/배포는 별도 승인 대상이다.
