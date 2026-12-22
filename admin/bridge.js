(() => {
'use strict';
const params = new URLSearchParams(location.search);
const channels = ['kakao','instagram','naver','google','youtube','blog','direct','other'];
let source = params.get('utm_source')?.toLowerCase();
try {
  if (!source) source = sessionStorage.getItem('sy.ref') || 'direct';
  if (!channels.includes(source)) source='other';
  sessionStorage.setItem('sy.ref',source);
} catch { source='direct' }
window.sySource=source;
function track(event,item) {
  if (params.has('previewMonth') || window.top!==window) return;
  window.demoFetch('/api/track',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event,source,item})}).catch(()=>{});
}
track('view');
const booking=location.pathname.endsWith('/slimyoung-main-preview/admin/procedure-booking.html');
if (booking) {
  track('book');
  const finish=document.getElementById('finished');
  if(finish)new MutationObserver(()=>{ if(finish.open)track('complete') }).observe(finish,{attributes:true,attributeFilter:['open']});
}
document.addEventListener('click', e=>{
 const opener=e.target.closest('button[data-open]');
 if(booking && opener) track('product',opener.dataset.open);
 const target=e.target.closest('a[href]');
 if(e.target.closest('[data-consult],a[href^="tel:"]') ||
    (target && /\/admin\/(?:visit-booking|online-consultation)\.html$/.test(target.pathname)) ||
    (target?.pathname.endsWith('/slimyoung-main-preview/admin/community.html') && target.hash==='#qna'))track('consult');
},true);
// Leave shared consultation and review links intact so their current-page
// markers and click handlers survive. Scope them to this preview below.
const targets={'공지사항':'/slimyoung-main-preview/admin/notice.html'};
for(const label of document.querySelectorAll('.mega-label, .mega-group a, .mobile-submenu a')){
  const path=targets[label.textContent.trim()];
  if(!path)continue;
  const link=document.createElement('a');
  link.textContent=label.textContent; link.href=path;
  label.replaceWith(link);
}
const group=document.querySelector('.mega-group[data-group="9"]');
if(group)group.insertAdjacentHTML('beforeend','<li><a href="/slimyoung-main-preview/admin/community.html">회원 게시판</a></li>');
const mobile=document.querySelector('#mobile-menu .mobile-submenu [href="/slimyoung-main-preview/admin/notice.html"]')?.parentElement;
if(mobile)mobile.insertAdjacentHTML('beforeend','<a href="/slimyoung-main-preview/admin/community.html">회원 게시판</a>');
const buttons=Array.from(document.querySelectorAll('.header-tool[disabled]')).filter(b=>['로그인','회원가입'].includes(b.textContent.trim()));
function account(signedIn){
 buttons.forEach((b,i)=>{
  const [name,route]=signedIn?(i?['내 상담','qna']:['내 계정','profile']):(i?['회원가입','join']:['로그인','login']);
  b.disabled=false;b.title=name;b.querySelector('span').textContent=name;
  b.style.cursor='pointer';b.onclick=()=>{
    const dest='/slimyoung-main-preview/admin/community.html#'+route, market=window.SYMarket;
    location.assign(market?market.url(dest,market.current):dest);
  };
 });
}
if(!window.SYMember && buttons.length){
 const refresh=()=>window.demoFetch('/api/member/status',{cache:'no-store'}).then(r=>r.json()).then(s=>account(s.signedIn)).catch(()=>account(false));
 account(false);refresh();
 window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
 window.addEventListener('focus',refresh);
}
})();

(() => {
'use strict';
const root='/slimyoung-main-preview/admin/';
const page=location.pathname.split('/').pop();
const home=!!document.querySelector('head base');
const back=document.createElement('a');
back.className='trial-back';
back.textContent='← 관리자 체험판';
let last='';
try{last=sessionStorage.getItem('sy.trial.last')||''}catch{}
back.href=root+(/^#[a-z]+(?:\?month=\d{4}-\d\d)?$/.test(last)?last:'#dashboard');
document.body.append(back);
for(const a of document.querySelectorAll('a[href]')){
  const raw=a.getAttribute('href');
  if(!raw)continue;
  if(raw.startsWith('#') && home){a.href=location.pathname+location.search+raw;continue}
  if(a.origin!==location.origin)continue;
  if(/^[\w-]+\.html([?#].*)?$/.test(raw)){
    const dest=raw.replace(/^index\.html/,'home.html');
    a.href=root+dest;
  }
}
if(home) {
 for(const input of document.querySelectorAll('.consult-bar-02 input[type=text],.consult-bar-02 input[type=tel],.consult-bar-02 input:not([type])')){
    input.readOnly=true;input.value=input.type==='tel'?'010-0000-0000':'홍길동';
 }
}
})();

;
// Localize the shared UI after navigation, booking and CMS nodes have mounted.
(() => {
'use strict';
const market=window.SYMarket;
if(!market)return;
const names={ko:'한국어',ja:'日本語',zh:'简体中文',en:'English'};
const code=market.current;
if(!Object.hasOwn(names,code))return;
const root=document.documentElement;
root.lang=code==='zh'?'zh-CN':code;
root.dataset.siteLang=code;
const persist=lang=>{try{sessionStorage.setItem('sy.site.lang',lang)}catch{}};
persist(code);
const existing=document.querySelector('select#lang');
const holder=document.querySelector('.site-header .header-country');
const account=document.querySelector('header #account');
const control=existing||document.createElement('select');
if(!existing){
  if(holder)holder.replaceWith(control);
  else if(account)account.before(control);
  else if(document.querySelector('.header-tools'))document.querySelector('.header-tools').prepend(control);
  else document.querySelector('header>div')?.append(control);
}
const choice=labels=>labels[['ja','zh','en'].indexOf(code)];
const aria=code==='ko'?'언어 선택':choice(['言語を選択','选择语言','Language']);
function configure(select){
  select.setAttribute('aria-label',aria);
  select.classList.add('sy-lang');
  select.replaceChildren(...Object.entries(names).map(([key,label])=>{
    const option=new Option(label,key,key===code,key===code);
    option.lang=key;
    return option;
  }));
  select.value=code;
  select.onchange=()=>{
    if(!Object.hasOwn(names,select.value)||select.value===code)return;
    persist(select.value);
    location.assign(market.url(location.href,select.value));
  };
}
configure(control);
window.addEventListener('pageshow',()=>{
  document.querySelectorAll('select.sy-lang').forEach(s=>{s.value=code});
  persist(code);
});

// Exact interface strings only. CMS copy, product and option names, posts, form
// values, patient details and the original Korean policy are left intact.
const labels=new Map();
if(code!=='ko'){
  const dictionary=`
슬림영의원|クリニック|诊所介绍|Clinic
체형성형|ボディ形成|身体塑形|Body
지방이식|脂肪注入|脂肪移植|Fat transfer
원데이 지방추출주사|日帰り脂肪吸引|一日抽脂|One-day lipo
듀얼컷 주사|デュアルカット|双效溶脂针|Dual Cut
리프팅센터|リフトアップ|紧致提升|Lifting
쁘띠시술|プチ整形|微整形|Injectables
전후사진·후기|症例・レビュー|案例与评价|Cases & reviews
전후사진|症例写真|前后对比|Before & after
셀피후기|自撮りレビュー|自拍评价|Selfie reviews
리얼스토리|リアルストーリー|故事精选|Real stories
상담/예약|相談・予約|咨询预约|Appointments
상담·예약|相談・予約|咨询预约|Appointments
커뮤니티|コミュニティ|社区|Community
의료진소개|医師紹介|医生介绍|Our doctors
슬림영만의 특별함|当院の特徴|诊所特色|About Slimyoung
안전마취시스템|麻酔体制|麻醉管理|Anesthesia
진료시간|診療時間|门诊时间|Hours
진료시간·오시는 길|診療時間・アクセス|门诊时间与交通|Hours & directions
병원 둘러보기|院内ツアー|诊所导览|Clinic tour
평일|平日|工作日|Weekdays
토요일|土曜日|周六|Saturday
일요일·공휴일|日曜・祝日|周日及节假日|Sundays & holidays
휴진|休診|休诊|Closed
주소 복사|住所をコピー|复制地址|Copy address
복사 완료|コピーしました|已复制|Copied
직접 복사해 주세요|手動でコピーしてください|请手动复制|Copy selected text
4호선|4号線|4号线|Line 4
2호선|2号線|2号线|Line 2
명동역 6번 출구|明洞駅 6番出口|明洞站6号出口|Myeongdong Station, Exit 6
을지로입구역 6번 출구|乙支路入口駅 6番出口|乙支路入口站6号出口|Euljiro 1-ga Station, Exit 6
도보 약 1분|徒歩約1分|步行约1分钟|1 min walk
도보 약 9분|徒歩約9分|步行约9分钟|9 min walk
네이버 지도|NAVERマップ|Naver地图|Naver Map
카카오맵|カカオマップ|Kakao地图|Kakao Map
구글 지도|Googleマップ|谷歌地图|Google Maps
네이버 지도에서 슬림영의원 주소 보기|NAVERマップで住所を表示|在Naver地图中查看地址|View address in Naver Map
지도 바로가기|地図を開く|查看地图|Open a map
접수 데스크|受付|前台|Reception
공간별 사진|院内写真|诊所照片|Clinic photos
공간 선택|エリアを選択|选择区域|Choose an area
대기 공간|待合スペース|等候区|Waiting area
상담실|カウンセリング室|咨询室|Consultation
진료·관리|診療・ケア|诊疗与护理|Treatment
대기실|待合室|候诊室|Waiting room
상담실 1|カウンセリング室 1|咨询室 1|Consultation room 1
상담실 2|カウンセリング室 2|咨询室 2|Consultation room 2
진료실|診察室|诊室|Examination room
원내 복도|院内廊下|诊所走廊|Hallway
세안 공간|洗顔スペース|洁面区|Wash area
관리실|ケアルーム|护理室|Care room
시술실|施術室|治疗室|Treatment room
이전 사진|前の写真|上一张|Previous photo
다음 사진|次の写真|下一张|Next photo
진료안내|診療案内|就诊指南|Visit guide
둘러보기|院内紹介|诊所环境|Clinic tour
오시는 길|アクセス|来院路线|Directions
흉터걱정없는 체형성형|ボディデザイン|身体塑形|Body contouring
지방흡입 안내|脂肪吸引のご案内|吸脂指南|Liposuction guide
메디컬 PT와 비만 진료|メディカルPTと肥満診療|医学私教与体重管理|Medical PT and weight management
팔 지방흡입|二の腕の脂肪吸引|手臂吸脂|Arm liposuction
복부 지방흡입|腹部の脂肪吸引|腹部吸脂|Abdominal liposuction
허벅지 지방흡입|太ももの脂肪吸引|大腿吸脂|Thigh liposuction
여유증 지방흡입|女性化乳房の脂肪吸引|男性胸部吸脂|Male chest liposuction
종아리 지방흡입|ふくらはぎの脂肪吸引|小腿吸脂|Calf liposuction
얼굴 지방흡입|顔の脂肪吸引|面部吸脂|Facial liposuction
메디컬 PT & 특별한 비만약처방|メディカルPT・肥満治療薬|医学训练与体重管理用药|Medical PT & weight management
얼굴 지방이식|顔の脂肪注入|面部脂肪填充|Facial fat transfer
가슴 지방이식|バスト脂肪注入|胸部脂肪填充|Breast fat transfer
힙업 지방이식|ヒップ脂肪注入|臀部脂肪填充|Hip fat transfer
줄기세포 지방이식|幹細胞脂肪注入|干细胞脂肪移植|Stem cell fat transfer
PRP지방이식|PRP脂肪注入|PRP脂肪移植|PRP fat transfer
실리프팅|糸リフト|线雕提升|Thread lift
레이저리프팅|レーザーリフト|激光提升|Laser lifting
레이저 리프팅|レーザーリフト|激光提升|Laser lifting
실펌엑스|シルファームX|Sylfirm X|Sylfirm X
보톡스|ボトックス|肉毒素|Botox
필러|フィラー|填充|Fillers
보톡스·필러|ボトックス・フィラー|肉毒素与填充|Botox & fillers
스킨부스터|スキンブースター|水光护理|Skin boosters
지방분해주사|脂肪溶解注射|溶脂针|Fat-dissolving injections
수액|点滴|静脉输液|IV therapy
레이저|レーザー|激光|Laser
시술예약|施術予約|项目预约|Book treatment
내원상담예약|来院相談予約|到院咨询预约|Book a consult
내원상담|来院相談|到院咨询|Consult
온라인상담|オンライン相談|在线咨询|Online inquiries
온라인 상담|オンライン相談|在线咨询|Ask online
비용·온라인상담|料金・相談|费用及在线咨询|Pricing & advice
자주 묻는 질문|よくある質問|常见问题|FAQ
체험판 · 실제 접수 없음|体験用・送信なし|仅供体验，不会提交|Preview only · No submissions
공지사항|お知らせ|公告|News
이벤트|イベント|活动|Events
회원 게시판|会員掲示板|会员社区|Member board
시술 후기|施術レビュー|项目评价|Reviews
셀피 후기|自撮りレビュー|自拍评价|Selfie reviews
유튜브|YouTube|YouTube|YouTube
로그인|ログイン|登录|Sign in
회원가입|会員登録|注册|Sign up
내 상담|相談履歴|我的咨询|My questions
내 계정|マイページ|我的账户|My account
로그아웃|ログアウト|退出|Sign out
전체 메뉴 열기|メニューを開く|展开菜单|Open menu
전체 메뉴 닫기|メニューを閉じる|关闭菜单|Close menu
닫기 ×|閉じる ×|关闭 ×|Close ×
빠른 메뉴|メニュー|快捷菜单|Menu
전화|電話|电话|Call
카톡상담|カカオ相談|Kakao咨询|KakaoTalk
비용상담|料金相談|价格咨询|Pricing
상담예약|相談予約|预约咨询|Consult
채팅상담|チャット|在线聊天|Live chat
리얼모델신청|モデル応募|模特申请|Model call
상담 · 예약|相談・予約|咨询预约|Contact
상담항목선택|相談項目|选择咨询项目|Select a topic
지방흡입|脂肪吸引|吸脂|Liposuction
리프팅|リフト|提升|Lifting
기타|その他|其他|Other
이름|お名前|姓名|Name
전화번호|電話番号|电话号码|Phone
개인정보 수집 및 이용동의(필수)|個人情報利用（必須）|个人信息使用（必选）|Privacy consent (required)
마케팅 활용 및 광고성 정보 수신동의(선택)|広告配信（任意）|接收推广信息（可选）|Marketing (optional)
이용약관|利用規約|使用条款|Terms of use
비급여수가안내|自由診療料金|非医保收费|Fees
개인정보취급방침|プライバシーポリシー|隐私政策|Privacy policy
개인정보처리방침|プライバシーポリシー|隐私政策|Privacy policy
나를 이해하는 곳에서|あなたを知ることから|从了解你开始|Change begins
시작하는 변화.|変化が始まる。|开启改变。|with understanding.
당신의 이야기를 듣고,|あなたの声を聴き、|倾听你的故事，|We listen to you.
아름다움|美しさ|用心思考|Your beauty
을 생각합니다.|を考えます。|你的美。| guides us.
섬세한|細やかな|细致|A closer
시선,|視点、|观察，|look.
진솔한|誠実な|真诚|An honest
설명.|説明。|解答。|answer.
단순한 제거가 아닌,|取り除くだけでなく、|不止减脂，|Beyond removal,
아름다운 라인|美しいライン|更塑造|we design
을 설계합니다.|をデザインします。|优美曲线。| beautiful contours.
이전 슬라이드|前のスライド|上一张|Previous slide
다음 슬라이드|次のスライド|下一张|Next slide
슬림영 유튜브|Slimyoung TV|Slimyoung 视频|Slimyoung TV
영상 재생|動画を再生|播放视频|Play video
대표 영상|おすすめ動画|精选视频|Featured video
나의 변화,|私の変化、|我的改变，|My change,
나의 이야기.|私の物語。|我的故事。|my story.
몸을 바라보는 시선,|身体を見つめ、|关注身形，|We look at your shape
사람을 생각하는 마음|人に寄り添う|更关心你|and see the person.
시술 선택|施術選択|选择项目|Treatments
방문 일정|来院日時|到院时间|Date & time
예약 확인|予約確認|确认预约|Review
미리보기|プレビュー|预览|Preview
다시 시도|再試行|重试|Retry
시술명, 부위, 제품명 검색|施術名・部位・製品名を検索|搜索项目、部位或产品|Search by treatment, area or product
찜한 시술|お気に入り|我的收藏|Saved
전체|すべて|全部|All
전체 시술|すべての施術|所有项目|All treatments
금액 전체|全価格|全部价格|Any price
기본순|標準|默认|Default
낮은 가격순|安い順|价格从低到高|Price ↑
높은 가격순|高い順|价格从高到低|Price ↓
가나다순|名前順|按名称|By name
담았어요|追加済み|已添加|Added
조건에 맞는 시술이 없어요|該当する施術がありません|没有符合条件的项目|No matches
아직 찜한 시술이 없어요|お気に入りはありません|暂无收藏|No saved treatments
전체 시술 다시 보기|すべての施術を見る|查看所有项目|Show all
담은 시술|選択した施術|已选项目|Your selection
담은 시술이 없어요|施術が未選択です|暂未选择项目|Nothing selected yet
원하는 시술을 선택해 주세요.|施術をお選びください。|请选择项目。|Choose a treatment to begin.
원하는 옵션을 선택해 주세요|オプションを選択|请选择规格|Choose options
부가세 포함|税込|含税|VAT included
프로모션|キャンペーン|优惠|Offer
검색 조건 외|検索条件外|筛选范围外|Outside filters
선택 금액|選択金額|已选金额|Subtotal
옵션을 선택해 주세요|オプションを選択|请选择规格|Select options
바로 예약|今すぐ予約|立即预约|Book now
변경 적용|変更を適用|保存更改|Apply changes
이 시술 빼기|施術を削除|移除此项目|Remove
옵션 변경|変更|修改|Edit
전체 삭제|すべて削除|清空|Clear all
장바구니|カート|购物车|Cart
예상 금액|概算金額|预计金额|Estimate
결제는 내원 후 진행됩니다.|お支払いは来院時です。|到院后付款。|Pay at the clinic.
예약일 선택|予約日を選択|选择日期|Choose date
상담 예약|相談予約|预约咨询|Consultation
시술을 정하지 않고 상담만 예약|相談のみ予約する|只预约咨询|Book a consultation only
상담 후 결정|相談後に決定|咨询后决定|After consultation
시술 다시 선택하기|施術を選び直す|重新选择项目|Edit selection
예약 내용 확인|内容を確認|确认详情|Review booking
모의 예약 신청|予約を体験|体验预约|Try booking
미리보기 · 실제 예약 접수 및 결제 없음|体験用・予約や決済は行われません|仅供体验，不会预约或收费|Demo only · No booking or charge
언제 방문하고 싶으세요?|ご希望の来院日時は？|您想何时到院？|When would you like to visit?
시술 선택으로|施術選択に戻る|返回项目选择|Back to treatments
방문 희망 시간|希望時間|希望时间|Preferred time
먼저 날짜를 선택해 주세요.|先に日付を選んでください。|请先选择日期。|Choose a date first.
방문 희망일을 선택해 주세요.|来院日を選んでください。|请选择到院日期。|Please select a date.
희망 시간을 선택해 주세요.|希望時間を選んでください。|请选择时间。|Please select a time.
휴진|休診|休息|Closed
예약자 정보|予約者情報|预约人信息|Your details
예시 정보 채우기|入力例を使用|填入示例|Use sample details
예시 정보로 체험해 주세요. 실제 문자는 발송되지 않으며 인증번호는 화면에 표시됩니다.|入力例をご利用ください。SMSは送信されず、コードが画面に表示されます。|请使用示例信息。不会发送短信，验证码将在屏幕上显示。|Use the sample details. The code appears on screen. No SMS is sent.
휴대폰 번호|携帯番号|手机号|Mobile number
인증번호 보내기|コード発行|获取验证码|Get code
인증번호|認証コード|验证码|Code
숫자 6자리|数字6桁|6位数字|6 digits
인증 확인|確認|验证|Verify
인증 완료|確認済み|已验证|Verified
다시 보내기|再送信|重新发送|Resend
인증번호를 준비하고 있어요.|コードを準備中です。|正在生成验证码。|Preparing your code.
화면에 표시된 체험용 번호 6자리를 입력해 주세요.|画面に表示された6桁の体験用コードを入力してください。|请输入屏幕上显示的6位体验码。|Enter the six-digit demo code on screen.
인증번호 6자리를 입력해 주세요.|6桁のコードを入力してください。|请输入6位验证码。|Enter the six-digit code.
개인정보 수집 이용에 동의한 뒤 인증번호를 요청해 주세요.|個人情報の収集・利用に同意してからコードをリクエストしてください。|请先同意收集和使用个人信息，再获取验证码。|Agree to the collection and use of personal data before requesting a code.
[필수] 개인정보 수집 이용 동의|【必須】個人情報の収集・利用に同意|【必选】同意收集和使用个人信息|[Required] Consent to the collection and use of personal data
개인정보 수집 이용 동의|個人情報の収集・利用（韓国語原文）|个人信息收集与使用（韩文原文）|Collection and use of personal data (Korean original)
상세보기|詳細|详情|Details
변경|変更|修改|Edit
방문 일정으로|日時選択に戻る|返回日期选择|Back to dates
예약 내용을 확인해 주세요|予約内容をご確認ください|请确认预约信息|Review your booking
총 결제 예상 금액|概算合計|预计总额|Estimated total
필수 항목 전체 동의|必須項目にすべて同意|同意所有必选项|Accept all required terms
예약자|予約者|预约人|Guest
처음으로 돌아가기|最初に戻る|返回起始页|Start over
실제 예약이 접수되거나 결제되지 않았습니다.|予約や決済は行われていません。|没有实际预约或付款。|No booking or payment was made.
입력한 예약자 정보는 지웠습니다.|入力された情報は削除されました。|已清除输入的信息。|Your sample details were cleared.
닫기|閉じる|关闭|Close
내 온라인 상담|相談履歴|我的在线咨询|My inquiries
아이디|ユーザーID|用户ID|User ID
비밀번호|パスワード|密码|Password
닉네임|ニックネーム|昵称|Nickname
회원 로그인|会員ログイン|会员登录|Member sign-in
체험 로그인|体験ログイン|体验登录|Demo sign-in
체험 회원가입|体験会員登録|体验注册|Demo registration
체험 가입|体験登録|体验注册|Join demo
체험 별칭|体験用の表示名|体验昵称|Demo nickname
회원 게시판 체험|掲示板体験|会员社区体验|Community demo
로그인 후 후기 작성|ログインして投稿|登录后评价|Sign in to review
시술 후기 작성|レビューを書く|撰写评价|Write a review
비공개 상담 작성|非公開で相談|私密咨询|Ask a question
제목|件名|标题|Title
내용|本文|内容|Message
등록하기|投稿|提交|Submit
홈페이지로 돌아가기|ホームに戻る|返回首页|Back to home
`;
  for(const row of dictionary.trim().split('\n')){
    const [key,...values]=row.split('|');
    labels.set(key,choice(values));
  }
  const weekdays=choice(['日月火水木金土','日一二三四五六',['Sun','Mon','Tue','Wed','Thu','Fri','Sat']]);
  document.querySelectorAll('.bk-week span').forEach((el,i)=>{el.textContent=weekdays[i]});
  const title=document.querySelector('#booking')?labels.get('시술예약'):account?labels.get('회원 게시판'):'';
  if(title||document.querySelector('.sy-hero'))document.title=title?title+' · Slimyoung Clinic':'Slimyoung Clinic';
}
const ui='.cv-page main,.cv-page #cv-lightbox,.site-header,.mobile-menu,.shared-ui,.sy-hero .sy-line,.sy-hero .sy-controls,#youtube-heading,.sy-video-main button,.sy-youtube .sy-play-caption,#booking,.bk-skip,header #account,#tabs,#accountForm,#postForm,.composer summary,.compose,body:has(#community) main>h1,body:has(#community) footer';
const protectedText='.cv-page main h3,#visit.sy-directions h3,script,style,svg,textarea,[contenteditable],.bk-policy-body,.bk-card-info strong,.bk-caption,.bk-modal-head h2,.bk-choice [data-opt] span,.bk-variant span,.bk-line b,.bk-notice,#masked,#review-info b,#accountForm option,#account [href="#profile"],.location-info address';
function translate(value){
  const key=value.trim();
  if(!key)return value;
  let text=labels.get(key);
  let matched;
  if(!text && (matched=/^(\d+)개 옵션 담기$/.exec(key))){
    text=choice([matched[1]+'件追加','添加 '+matched[1]+' 项','Add ('+matched[1]+')']);
  }
  if(!text && (matched=/^(\d+)만원 이하$/.exec(key))){
    const money=(Number(matched[1])*10000).toLocaleString('en-US');
    text=choice([money+'ウォン以下','不超过 '+money+' 韩元','≤ ₩'+money]);
  }
  if(!text && (matched=/^(\d{4})년 (\d+)월( 신청 · 부가세 포함| · 예약 신청일 기준입니다\. 방문일이 다음 달이어도 신청한 달의 가격이 적용됩니다\.)?$/.exec(key))){
    const stamp=new Intl.DateTimeFormat(code,{year:'numeric',month:'short'}).format(new Date(+matched[1],+matched[2]-1,1));
    text=stamp;
    if(matched[3])text+=' · '+(matched[3].startsWith(' 신청')?labels.get('부가세 포함'):
      choice(['来院月にかかわらず、お申し込み月の料金が適用されます。','价格以提交预约的月份为准，与到院月份无关。','Prices are based on the month you request the booking, even if you visit later.']));
  }
  if(!text && (matched=/^재전송 (\d+)초$/.exec(key)))text=choice(['再送信','重发','Resend'])+' '+matched[1]+'s';
  return text?value.replace(key,text):value;
}
function link(a){
  const raw=a.getAttribute('href');
  if(!raw || raw.startsWith('#') || a.hasAttribute('download') || a.matches('#return-admin,.trial-back'))return;
  let url;
  try{url=new URL(a.href,document.baseURI)}catch{return}
  if(url.origin!==location.origin || !/^https?:$/.test(url.protocol) || url.searchParams.get('lang')===code)return;
  if(!(/\/home\/$|\.html$/.test(url.pathname)) || /\/admin\/index\.html$/.test(url.pathname))return;
  const dest=market.url(url.href,code);
  if(a.href!==dest)a.href=dest;
}
function update(node){
  if(node.nodeType===1){
    if(node.matches('a[href]'))link(node);
    if(node.matches('select.sc-lang:not(.sy-lang)'))configure(node);
    if(code==='ko'||!node.closest(ui)||node.closest(protectedText))return;
    for(const name of ['aria-label','title','placeholder'])if(node.hasAttribute(name)){
      const before=node.getAttribute(name),after=translate(before);
      if(before!==after)node.setAttribute(name,after);
    }
    return;
  }
  if(code==='ko'||!node.parentElement||!/[가-힣]/.test(node.data))return;
  const el=node.parentElement;
  if(!el.closest(ui)||el.closest(protectedText))return;
  const after=code==='en'&&el.matches('.quick-booking .quick-label')&&node.data.trim()==='시술예약'
    ?'Book':code==='en'&&el.matches('.quick-visit .quick-label')?'Visit':translate(node.data);
  if(after===node.data)return;
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.value;
  node.data=after;
}
function scan(node){
  if(node.nodeType!==1&&node.nodeType!==3)return;
  update(node);
  if(node.nodeType===3)return;
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walker.nextNode())update(walker.currentNode);
}
scan(document.body);
new MutationObserver(changes=>{
  for(const change of changes){
    if(change.type==='childList')change.addedNodes.forEach(scan);
    else update(change.target);
  }
}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['href','aria-label','title','placeholder']});
})();
