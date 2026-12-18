/* Only the existing concept gallery is available on the public preview. No patient media. */
(() => {
  'use strict';
  const gallery=window.SLIMYOUNG_PC_REVIEW_GALLERY;
  if(!gallery)return;
  const topics={
    팔:['arm-liposuction','팔 지방흡입','二の腕の脂肪吸引','手臂吸脂','Arm liposuction'],
    복부:['abdomen-liposuction','복부 지방흡입','腹部の脂肪吸引','腹部吸脂','Abdominal liposuction'],
    허벅지:['thigh-liposuction','허벅지 지방흡입','太ももの脂肪吸引','大腿吸脂','Thigh liposuction'],
    종아리:['calf-liposuction','종아리 지방흡입','ふくらはぎの脂肪吸引','小腿吸脂','Calf liposuction'],
    얼굴:['face-liposuction','얼굴 지방흡입','顔の脂肪吸引','面部吸脂','Facial liposuction'],
    가슴:['breast-fat-grafting','가슴 지방이식','バスト脂肪注入','胸部脂肪移植','Breast fat grafting'],
    힙업:['hip-fat-grafting','힙업 지방이식','ヒップ脂肪注入','臀部脂肪移植','Hip fat grafting'],
    기타:['','기타','その他','其他','Other']
  };
  // Editorial captions describe the mock photo, never a patient's experience.
  const notes={
    1:['허벅지','가벼운 운동복 차림으로','운동을 시작하기 전, 긴 복도 끝에서 찍은 전신 구도입니다. 두 발의 위치와 카메라 높이에 따라 사진의 인상이 달라집니다.'],
    2:['복부','운동 가는 길, 오늘의 기록','라벤더색 운동복과 검은 쇼츠를 입고 걸어오는 순간입니다. 몸을 움직일 때 자연스럽게 잡히는 옷의 주름까지 담았습니다.'],
    3:['종아리','크림색 니트와 블랙 스커트','짧은 스커트와 니트를 매치한 전신 사진입니다. 거울과 거리를 넉넉히 두어 머리부터 발끝까지 한 프레임에 담았습니다.'],
    4:['허벅지','블랙 드레스로 남긴 하루','짧은 원피스와 부츠를 맞춰 입은 모습입니다. 밝은 벽을 배경으로 옷의 윤곽이 잘 보이도록 구도를 잡았습니다.'],
    5:['허벅지','산책을 앞둔 오후','운동화 끈을 묶고 외출을 준비하는 순간을 담았습니다. 정면에 가까운 구도에서 치마 아래로 이어지는 다리와 신발이 함께 보입니다.'],
    6:['팔','거울 앞에서, 편안한 일상','자연광이 들어오는 방에서 민소매와 편안한 바지를 입은 모습입니다. 팔을 가볍게 내리고 상반신을 중심으로 촬영한 구도입니다.'],
    7:['힙업','운동복을 입고 돌아본 옆모습','거울에 비친 뒷모습을 담은 사진입니다. 한쪽 어깨 너머로 카메라를 바라보는 자세와 차분한 색의 운동복이 어우러집니다.'],
    8:['팔','저녁 외출 전 블랙 원피스 한 컷','따뜻한 실내 조명 아래에서 찍은 옆모습입니다. 민소매 원피스와 어깨를 따라 내려오는 팔이 한 화면에 담겼습니다.'],
    9:['얼굴','창가에서 바라본 옆얼굴','창문을 향해 살짝 고개를 돌린 순간입니다. 밝은 커튼과 니트가 빛을 부드럽게 받아 얼굴 옆선을 감싸고 있습니다.'],
    10:['종아리','데님 스커트와 롱부츠','옆으로 몸을 돌리고 거울을 바라본 전신 사진입니다. 부츠의 높이와 스커트의 길이에 따라 달라지는 스타일을 기록했습니다.'],
    11:['가슴','가디건을 걸친 오후','가벼운 가디건과 흰색 상의를 입고 편안하게 앉은 모습입니다. 부드러운 실내 빛을 배경으로 어깨와 상체를 가까이 담았습니다.'],
    12:['얼굴','따뜻한 빛이 머무는 방','소파에 앉아 남긴 거울 사진입니다. 옆에서 들어오는 빛과 고개를 조금 숙인 자세가 차분한 분위기를 만듭니다.'],
    13:['가슴','핑크 니트로 완성한 외출 준비','가벼운 가방을 어깨에 걸치고 찍은 거울 사진입니다. 밝은 분홍색 니트의 결이 보이도록 상반신을 중심으로 담았습니다.'],
    14:['허벅지','햇살이 드는 복도에서','밝은 복도에 서서 흰색 상의와 검정 스커트를 매치한 모습을 담았습니다. 바닥에 비치는 빛 덕분에 자연스럽게 시선이 발끝까지 이어집니다.'],
    15:['팔','머리를 묶고 남긴 뒷모습','머리를 높게 묶고 뒤를 돌아본 모습입니다. 얇은 어깨끈과 등 쪽에서 바라본 어깨의 구도가 돋보입니다.'],
    16:['팔','햇살 아래, 테라스에서 한 컷','밝은 테라스에서 검은색 운동복을 입은 모습을 담았습니다. 팔을 편안하게 내린 채 옆으로 서서 찍은 사진입니다.'],
    17:['얼굴','가까이에서 담은 오늘의 표정','부드러운 빛을 마주 보고 남긴 얼굴 사진입니다. 카메라를 눈높이보다 살짝 위에 두어 눈빛과 표정이 자연스럽게 보입니다.'],
    18:['복부','느긋한 주말 아침','흰색 상의와 회색 트레이닝 팬츠를 입은 아침 풍경입니다. 밝은 침구를 뒤로 두고 허리와 상체가 한 화면에 들어오도록 담았습니다.']
  };
  const defaults=[...gallery.topItems,...gallery.items].map((photo,index)=>{
    const n=Number(photo.src.match(/review-(\d+)\./)[1]);
    const [category,title,body]=notes[n];
    return {...photo,id:'selfie-'+n,category,title,body,slug:topics[category][0],main:true,rank:(index+1)*10,story:[16,17,7,14,12].includes(n)};
  });
  const admin=location.pathname.includes('/admin/');
  const language=()=>admin?(window.SYMarket?.current||'ko'):'ko';
  const localTitles={ja:['日常の一枚','鏡の前で','自然光の中で'],zh:['日常记录','镜前一刻','自然光下'],en:['An everyday moment','In the mirror','Natural light']};
  const sample={ja:'この写真と文章はレイアウトの確認用です。実際の患者さんの体験談ではありません。',zh:'本图片与文字仅用于展示页面布局，并非真实患者经历。',en:'This example uses a concept photograph to preview the layout. It does not describe an actual patient experience.'};
  function getItems(){
    const lang=language(),idx=['ko','ja','zh','en'].indexOf(lang);
    const rows=admin&&window.getDemoSelfies?window.getDemoSelfies(lang):defaults;
    return rows.map(item=>{
      const original=defaults.find(p=>p.id===item.id);
      const topic=topics[item.category]?.[idx+1]||item.category;
      let {title,body}=item;
      if(original&&idx>0){
        if(title===original.title)title=localTitles[lang][defaults.indexOf(original)%3]+' · '+String(defaults.indexOf(original)+1).padStart(2,'0');
        if(body===original.body)body=sample[lang];
      }
      return {...item,title,body,topic,alt:topic+' · '+title};
    }).sort((a,b)=>a.rank-b.rank);
  }
  window.SYSelfie=Object.freeze({defaults,topics,language,getItems});
})();
