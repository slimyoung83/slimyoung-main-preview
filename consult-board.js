/* Lucide
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  'use strict';
  const $ = (s,el=document)=>el.querySelector(s);
  const nav = $('.cc-nav');
  if (!nav) return;
  const market=window.SYMarket;
  const lang=market?.current||'ko';
  const idx=['ko','ja','zh','en'].indexOf(lang);
  const labels={"nav":["상담·예약","相談・予約","咨询预约","Appointments"],"booking":["시술예약","施術予約","项目预约","Book treatment"],"visit":["내원상담예약","来院相談予約","到院咨询预约","Book a consult"],"online":["온라인상담","オンライン相談","在线咨询","Online inquiries"],"faq":["자주 묻는 질문","よくある質問","常见问题","FAQ"],"visitIntro":["방문 희망일을 고르고 비공개로 예약 글을 남겨 주세요.","来院希望日を選び、非公開で予約のご希望をお書きください。","请选择希望到院的日期，再以私密帖的形式填写预约申请。","Choose your preferred date and write a private appointment request."],"onlineIntro":["궁금한 시술이나 비용을 한곳에서 문의해 보세요.","施術や料金について、こちらからお問い合わせください。","在这里咨询您感兴趣的项目或费用。","Ask about treatments and pricing in one place."],"faqIntro":["예약부터 방문까지, 궁금한 내용을 찾아보세요.","予約からご来院まで、気になることをお調べいただけます。","查找从预约到就诊的常见问题解答。","Find answers about booking and visiting the clinic."],"nextMonth":["다음 달","翌月","下个月","Next month"],"prevMonth":["이전 달","前月","上个月","Previous month"],"today":["오늘","今日","今天","Today"],"closed":["휴진","休診","休诊","Closed"],"selected":["선택한 날","選択日","已选日期","Selected date"],"dateHelp":["내일부터 60일 이내 · 한국 시간 기준","明日から60日間・韓国時間","从明天起 60 天内 · 韩国时间","Next 60 days, starting tomorrow · Korea time"],"chooseDate":["방문 희망일을 선택해 주세요.","来院希望日を選んでください。","请选择希望到院的日期。","Choose your preferred visit date."],"write":["예약 글쓰기","予約希望を書く","填写预约申请","Write a request"],"visitList":["예약 게시판","予約掲示板","预约留言板","Appointment requests"],"onlineList":["내 상담 글","自分の相談一覧","我的咨询","My inquiries"],"private":["비공개","非公開","私密","Private"],"emptyVisit":["작성한 예약 글이 없습니다.","予約の投稿はまだありません。","您还没有提交预约申请。","You haven’t written any appointment requests yet."],"emptyOnline":["작성한 상담 글이 없습니다.","相談の投稿はまだありません。","您还没有咨询留言。","You haven’t written any inquiries yet."],"demo":["체험판에서 작성한 글은 병원에 전송되지 않으며, 새로고침하면 사라집니다.","体験版の投稿はクリニックには送信されません。ページを再読み込みすると消えます。","体验版中的留言不会发送至诊所，刷新页面后会消失。","Demo posts stay on this page and disappear when you refresh. The clinic won’t receive them."],"time":["진료시간","診療時間","门诊时间","Clinic hours"],"weekdays":["평일","平日","工作日","Weekdays"],"sat":["토요일","土曜日","周六","Saturday"],"off":["일요일·공휴일 휴진","日曜・祝日は休診","周日及法定节假日休诊","Closed Sundays and public holidays"],"topic":["상담 유형","相談の種類","咨询类型","Inquiry type"],"cost":["비용 문의","料金について","费用咨询","Pricing"],"general":["시술·기타 문의","施術・その他","项目及其他咨询","Treatments and other questions"],"formTitle":["온라인상담 작성","オンライン相談を投稿","填写在线咨询","Write an inquiry"],"edit":["수정","編集","编辑","Edit"],"delete":["삭제","削除","删除","Delete"],"cancel":["취소","キャンセル","取消","Cancel"],"save":["수정 완료","変更を保存","保存修改","Save changes"],"confirmDelete":["이 글을 삭제할까요?","この投稿を削除しますか？","要删除这条留言吗？","Delete this post?"],"close":["닫기","閉じる","关闭","Close"],"subject":["제목","件名","标题","Subject"],"subjectHint":["제목을 입력해 주세요.","件名を入力してください。","请输入标题。","Enter a subject."],"message":["상담 내용","相談内容","咨询内容","Message"],"messageHint":["궁금한 시술이나 부위를 적어 주세요.","気になる施術や部位をお書きください。","请填写您想了解的项目或部位。","Tell us which treatment or area you’re interested in."],"warning":["체험용 글만 작성해 주세요. 이름, 전화번호, 건강 정보 등은 입력하지 마세요.","体験用の例文のみお使いください。氏名、電話番号、健康情報などは入力しないでください。","仅限填写示例内容。请勿输入姓名、电话号码、健康信息等个人资料。","Use sample text only. Leave out names, phone numbers, health details and other personal information."],"example":["예시 입력","記入例を使う","填入示例","Use example"],"costExample":["옵션별 비용 차이가 궁금해요","オプションごとの料金の違い","不同选项的费用差异","Price differences between options"],"costText":["같은 시술도 횟수에 따라 비용이 달라지나요?","同じ施術でも回数によって料金は変わりますか？","同一项目的费用会因次数而异吗？","Does the price of the same treatment vary by the number of sessions?"],"otherExample":["방문 전 준비사항","来院前の準備","到院前的准备","Preparing for my visit"],"otherText":["처음 방문할 때 준비할 것이 있을까요?","初めて受診する際に準備するものはありますか？","第一次到院前需要准备什么吗？","Is there anything I should prepare for my first visit?"],"submit":["비공개 글 등록","非公開で投稿","发布私密留言","Post privately"],"chooseTime":["희망 시간 · 예시","希望時間（例）","希望时段（示例）","Preferred time · Demo"],"needTime":["희망 시간을 선택해 주세요.","希望時間を選んでください。","请选择希望的时段。","Choose your preferred time."],"blank":["제목과 상담 내용을 모두 작성해 주세요.","件名と相談内容を両方入力してください。","请填写标题和咨询内容。","Enter both a subject and a message."],"created":["체험용 글을 등록했어요.","体験用の投稿を登録しました。","已发布体验留言。","Demo post added."],"changed":["글을 수정했어요.","投稿を更新しました。","留言已更新。","Post updated."],"deleted":["글을 삭제했어요.","投稿を削除しました。","留言已删除。","Post deleted."],"all":["전체","すべて","全部","All"],"gBooking":["예약","予約","预约","Booking"],"gPrice":["비용·결제","料金・お支払い","费用与支付","Pricing and payment"],"gConsult":["상담","相談","咨询","Consultations"],"gVisit":["방문 안내","来院案内","到院指南","Visiting the clinic"],"search":["질문이나 키워드 검색","質問やキーワードを検索","搜索问题或关键词","Search questions or keywords"],"reset":["초기화","リセット","重置","Reset"],"noMatch":["검색 결과가 없습니다.","検索結果がありません。","未找到相关结果。","No results found."],"more":["추가로 궁금한 점이 있으신가요?","ほかにご質問はありますか？","还有其他问题吗？","Have another question?"],"hours":["진료안내","診療案内","就诊指南","Visit guide"],"dateChange":["날짜 변경","日付を変更","更改日期","Change date"],"myDay":["방문 희망일","来院希望日","希望到院日期","Preferred visit date"],"demoLabel":["체험판","体験版","体验版","Demo"],"notice":["안내","ご案内","提示","Note"],"changeExpired":["선택한 날짜가 지났습니다. 다른 날을 선택해 주세요.","選択した日付は過ぎています。別の日を選んでください。","所选日期已过，请选择其他日期。","That date has passed. Choose another day."],"noDup":["같은 일정으로 등록한 글이 있어요.","同じ日時の予約希望がすでに投稿されています。","您已提交过相同日期和时间的预约申请。","You already have a request for this date and time."]};
  const t=key=>labels[key][idx];
  const route=path=>market?market.url(new URL(path,location.href).href,lang):path;
  const level=Number($('#consult-main')?.dataset.page||0);
  const routes=['booking','visit','online','faq'];
  nav.setAttribute('aria-label',t('nav'));
  [...nav.children].forEach((a,i)=>{
    a.textContent=t(routes[i]);
    if(i===level){
      a.setAttribute('aria-current','page');
      // A second tap on a current tab must not clear the user's cart or form.
      a.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)e.preventDefault()});
    }
  });
  if(!level){
    const notice=$('#schedule .bk-notice:not(.sy-intake-note)');
    if(notice)notice.textContent=["체험용 시간표입니다. 실제 예약은 병원에서 연락드려 시간을 조율한 뒤 확정합니다.","体験用の日時です。実際のご予約は、当院からご連絡し、日時を調整したうえで確定します。","此处仅显示示例时段。正式预约时，诊所会联系您协商并确认到院时间。","These are sample times. For actual bookings, our staff will contact you to agree on a time and confirm the visit."][idx] || notice.textContent;
    return;
  }

  const icons={"ArrowUpRight":[["path",{"d":"M7 7h10v10"}],["path",{"d":"M7 17 17 7"}]],"Megaphone":[["path",{"d":"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"}],["path",{"d":"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"}],["path",{"d":"M8 6v8"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"Search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"LockKeyhole":[["circle",{"cx":"12","cy":"16","r":"1"}],["rect",{"x":"3","y":"10","width":"18","height":"12","rx":"2"}],["path",{"d":"M7 10V7a5 5 0 0 1 10 0v3"}]],"Clock3":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 6v6h4"}]],"ChevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"ChevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"PenLine":[["path",{"d":"M13 21h8"}],["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]],"CalendarDays":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M16 14h.01"}],["path",{"d":"M8 18h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M16 18h.01"}]],"Info":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 16v-4"}],["path",{"d":"M12 8h.01"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"FileLock2":[["path",{"d":"M4 9.8V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M9 17v-2a2 2 0 0 0-4 0v2"}],["rect",{"width":"8","height":"5","x":"3","y":"17","rx":"1"}]]};
  const questions=[{"group":"booking","q":["원하는 시술이 정해졌어요. 어떻게 예약하나요?","受けたい施術が決まっています。どう予約すればいいですか？","想做的项目已经选好了，怎么预约？","I’ve chosen a treatment. How do I book it?"],"a":["상단 메뉴나 오른쪽 퀵바에서 ‘시술예약’을 열어 주세요. 원하는 시술과 옵션을 장바구니에 담고 방문 희망 날짜와 시간을 선택하세요.","上部メニューまたは右側の「施術予約」を開き、施術とオプションをカートに入れてから、ご希望の来院日時を選んでください。","从顶部菜单或右侧快捷栏进入“项目预约”，将项目和选项加入购物车，再选择希望到院的日期和时间。","Open treatment booking from the top menu or the shortcut on the right. Add your treatment and options to the cart, then choose your preferred date and time."],"to":"procedure-booking.html"},{"group":"booking","q":["시술을 정하지 않고 상담만 예약할 수 있나요?","施術を決める前に、カウンセリングだけ予約できますか？","还没决定做什么项目，可以只预约面诊吗？","Can I book a consultation before choosing a treatment?"],"a":["네. ‘내원상담예약’의 달력에서 방문 희망일을 고르고 궁금한 점을 비공개 글로 작성해 주세요.","はい。来院カウンセリングの予約ページでカレンダーから希望日を選び、ご相談内容を非公開でご記入ください。","可以。在面诊预约页面的日历上选择希望到院的日期，再以私密帖的形式写下想咨询的问题。","Yes. Open the in-person consultation calendar, choose your preferred date and write your questions in a private post."],"to":"visit-booking.html"},{"group":"booking","q":["예약을 신청하면 바로 확정되나요?","予約を申し込むと、すぐに確定しますか？","提交预约申请后就确认了吗？","Is my appointment confirmed as soon as I request it?"],"a":["선택한 날짜와 시간은 희망 일정이에요. 병원에서 일정을 확인하고 연락드려 시간을 조율한 뒤 예약을 확정해요. 체험판에서는 실제 예약이나 연락이 이루어지지 않아요.","お選びいただいた日時はご希望として承ります。当院からご連絡し、日時を調整したうえでご予約が確定します。体験版では予約もご連絡も行いません。","所选日期和时间仅代表您的意向。诊所会核对日程，联系您协商时间后再确认预约。体验版不会实际预约，诊所也不会联系您。","You’re requesting a preferred date and time. Our staff will check the schedule and contact you to agree on a time before confirming. This demo does not book a visit or trigger a call."]},{"group":"booking","q":["시술예약 달력에서 원하는 날짜를 고를 수 없어요.","施術予約のカレンダーで希望日を選べません。","为什么在项目预约日历上选不了想要的日期？","Why can’t I select a date on the treatment calendar?"],"a":["시술예약 달력은 한국 시간 기준 내일부터 60일 이내의 날짜를 보여 줘요. 일요일과 휴진일은 선택할 수 없어요.","施術予約では韓国時間で明日から60日以内の日付を選べます。日曜日と休診日は選択できません。","项目预约可选择韩国当地时间从明天起的60天内的日期，周日及休诊日不可选。","The treatment calendar lets you choose from the next 60 days, starting tomorrow in Korea. Sundays and clinic closure dates are unavailable."],"to":"procedure-booking.html"},{"group":"price","q":["시술예약에 표시된 금액은 부가세가 포함된 가격인가요?","施術予約の表示金額は税込みですか？","项目预约页面显示的价格含税吗？","Do the prices on the treatment booking page include VAT?"],"a":["네. 시술예약의 옵션 가격과 장바구니 예상 금액에는 부가세가 포함돼요. 내원 상담에서 시술이나 용량을 변경하면 최종 금액도 달라질 수 있어요.","はい。施術のオプション料金とカートの概算額は税込みです。来院時のご相談で施術内容や用量が変わると、お支払い額も変わる場合があります。","含税。项目选项价格和购物车预估总额均已包含增值税。面诊后若调整项目或用量，最终金额也可能改变。","Yes. Option prices and your estimated cart total include VAT. Your final cost may change if you adjust the treatment or quantity during your consultation."],"to":"procedure-booking.html"},{"group":"price","q":["이번 달에 신청하고 다음 달에 방문하면 어느 달의 할인가가 적용되나요?","今月申し込んで来月受診する場合、どちらの月の割引価格が適用されますか？","这个月申请预约，下个月到院，按哪个月的优惠价？","If I book this month and visit next month, which promotion applies?"],"a":["월별 프로모션은 예약 신청일을 기준으로 적용해요. 예를 들어 12월에 신청하고 1월에 방문하면 12월 가격이 적용돼요.","月ごとのキャンペーン価格は予約の申込日が基準です。たとえば12月に申し込んで1月に来院する場合は、12月の価格が適用されます。","每月优惠以提交预约申请的日期为准。例如，12月申请、次年1月到院，按12月的价格计算。","Monthly promotions follow the date you submit your booking request. For example, a request made in December for a January visit uses December’s price."],"to":"procedure-booking.html"},{"group":"price","q":["예약할 때 온라인으로 결제하나요?","予約時にオンライン決済が必要ですか？","预约时需要在线付款吗？","Do I pay online when I book?"],"a":["온라인에서는 예약만 신청해요. 결제는 내원 후 병원에서 진행해요.","オンラインでは予約のお申し込みのみです。お支払いは来院後に院内でお願いします。","线上只提交预约申请，费用到院后在诊所支付。","You only request an appointment online. Payment takes place at the clinic when you visit."]},{"group":"consult","q":["비용만 궁금한데 어디에 문의하면 되나요?","費用だけ知りたい場合はどこで相談できますか？","只想了解费用，在哪里咨询？","Where can I ask about pricing?"],"a":["‘온라인상담’에서 비용 문의를 선택해 주세요. 궁금한 시술명이나 부위, 비교하고 싶은 옵션을 함께 적어 주세요.","「オンライン相談」で費用に関する項目を選び、気になる施術名や部位、比較したいオプションをご記入ください。","在“在线咨询”中选择费用咨询，写明想了解的项目、部位或希望比较的选项。","Choose the pricing topic in online inquiries. Include the treatment or area you’re interested in and any options you’d like to compare."],"to":"online-consultation.html?topic=cost"},{"group":"consult","q":["온라인상담과 내원상담예약은 어떻게 다른가요?","オンライン相談と来院カウンセリング予約の違いは何ですか？","在线咨询和面诊预约有什么区别？","How is an online inquiry different from a consultation request?"],"a":["방문 날짜를 정하기 전에 질문하고 싶다면 온라인상담을 이용하세요. 병원에서 직접 상담받으려면 내원상담예약에서 희망일을 선택해 주세요.","来院日を決める前のご質問にはオンライン相談をご利用ください。対面でのご相談をご希望の場合は、来院カウンセリング予約で希望日をお選びください。","如果想先提问、暂时不定到院日期，可以使用在线咨询。想来院当面咨询，请在面诊预约中选择意向日期。","Use an online inquiry to ask a question without choosing a date. For a face-to-face consultation, choose a preferred visit date on the consultation calendar."],"to":"online-consultation.html"},{"group":"consult","q":["체험판에서 작성한 글도 병원에 전달되나요?","体験版で書いた内容はクリニックに届きますか？","体验版中填写的内容会发给诊所吗？","Does the clinic receive messages written in this demo?"],"a":["체험판에서는 상담 글과 예약 신청이 병원에 전달되지 않아요. 실제 개인정보 대신 예시 내용을 입력해 주세요.","体験版の相談内容や予約申請は当院に届きません。個人情報を入力せず、架空の内容でお試しください。","体验版中的咨询留言和预约申请不会发送给诊所。请使用示例内容，不要填写真实个人信息。","The demo does not send inquiries or booking requests to the clinic. Please use sample details and leave out personal information."]},{"group":"visit","q":["평일과 토요일 진료시간이 어떻게 되나요?","平日と土曜日の診療時間を教えてください。","工作日和周六的门诊时间是几点？","What are the clinic’s opening hours?"],"a":["평일은 오전 10시부터 오후 8시까지, 토요일은 오전 10시부터 오후 4시까지 진료해요. 일요일과 공휴일은 쉬어요.","平日は10時から20時まで、土曜日は10時から16時までです。日曜・祝日は休診です。","周一至周五为10:00至20:00，周六为10:00至16:00。周日及韩国法定节假日休诊。","We’re open Monday to Friday from 10 am to 8 pm and Saturday from 10 am to 4 pm. We’re closed on Sundays and Korean public holidays."],"to":"clinic-information.html"},{"group":"visit","q":["슬림영의원은 어디에 있나요?","クリニックはどこにありますか？","诊所在哪里？","Where is the clinic?"],"a":["명동역 인근 서울특별시 중구 명동8나길 9, 4층에 있어요. 진료안내에서 위치 지도를 확인할 수 있어요.","明洞駅の近く、ソウル特別市中区明洞8ナギル9の4階です。診療案内の地図をご覧ください。","诊所位于明洞站附近，地址是首尔特别市中区明洞8娜街9号4层（명동8나길 9）。可在就诊指南中查看地图。","You’ll find us near Myeongdong Station on the 4th floor of 9, Myeongdong 8na-gil, Jung-gu, Seoul. See the map in the visitor information section."],"to":"clinic-information.html"},{"group":"visit","q":["방문 전에 전화로 문의할 수 있나요?","来院前に電話で問い合わせできますか？","到院前可以电话咨询吗？","Can I call before visiting?"],"a":["진료시간에 대표번호 02-318-2350으로 전화해 주세요. 방문 일정이나 예약에 관해 문의하실 수 있어요.","診療時間内に代表番号 02-318-2350 までお電話ください。来院の日程やご予約についてお問い合わせいただけます。","请在门诊时间拨打诊所总机 02-318-2350，咨询到院时间或预约事宜。","Call 02-318-2350 during opening hours to ask about appointments or your visit."],"to":"clinic-information.html"},{"group":"consult","q":["지방흡입 병원을 고를 때 무엇을 비교하면 좋을까요?","脂肪吸引のクリニック選びで何を確認しますか？","选择吸脂医院时要比较什么？","How can I compare clinics for liposuction?"],"a":["담당 의사, 내 몸에 적합한 수술 범위와 한계, 마취 중 관찰 방법, 부작용과 회복 중 연락처를 확인하세요. 같은 부위라도 견적에 포함된 항목이 다를 수 있어요.","担当医、施術範囲と限界、麻酔中の管理、リスク、術後の連絡先を確認しましょう。費用に含まれる項目も比較してください。","请确认手术医生、适合您的手术范围与局限、麻醉监护方式、风险、术后联系方式和费用明细。","Ask who will operate, which areas are suitable, what to expect, how you will be monitored, the risks and whom to contact during recovery. Compare itemized estimates."],"guide":true},{"group":"price","q":["복부 지방흡입 비용에 옆구리도 포함되나요?","腹部脂肪吸引の料金に脇腹も含まれますか？","腹部吸脂费用包含侧腰吗？","Is flank treatment included in abdominal liposuction?"],"a":["‘복부 전체’라는 이름만으로는 알기 어려워요. 윗배와 아랫배, 옆구리, 허리 뒤쪽 중 어떤 부위가 견적에 포함되는지 물어보세요. 검사, 마취와 압박복 비용도 확인하세요.","名称だけでは判断できません。上腹部、下腹部、脇腹、腰の後ろの範囲と、検査・麻酔・圧迫着の費用をご確認ください。","仅凭名称难以确定。请核实上腹、下腹、侧腰和后腰的范围，以及检查、麻醉和塑身衣的费用。","Ask whether the estimate includes the upper and lower abdomen, flanks and lower back, and whether tests, anesthesia and compression garments cost extra."],"to":"online-consultation.html?topic=cost"}];
  const content=$('.cc-content');
  const visit=level===1;
  const title=t(routes[level]);
  if(idx!==0)document.title=title+' | Slimyoung Clinic';
  $('.bk-hero h1').textContent=title;
  $('.bk-hero p').textContent=t(routes[level]+'Intro');
  function icon(name){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
    for(const [tag,props] of icons[name]){
      const e=document.createElementNS(ns,tag);
      for(const [k,v] of Object.entries(props))e.setAttribute(k,v);
      svg.append(e);
    }
    return svg;
  }
  function make(tag,cls,...children){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    el.append(...children);
    return el;
  }
  const div=(cls,...children)=>make('div',cls,...children);
  function button(cls,fn,...children){
    const b=make('button',cls,...children);
    b.type='button';b.addEventListener('click',fn);
    return b;
  }
  function tool(label,fn,svg){
    const b=button('cc-tool',fn,svg);
    b.setAttribute('aria-label',label);b.title=label;
    return b;
  }
  function link(path,text){
    const a=make('a','cc-link',text,icon('ArrowUpRight'));
    a.href=route(path);
    return a;
  }
  function question(q,pinned){
    const head=make('summary','',pinned?icon('Megaphone'):make('span','cc-q','Q'),make('span','',q.q[idx]),icon('ChevronDown'));
    const answer=div('cc-answer',make('p','',q.a[idx]));
    if(q.guide)answer.append(link('body-contouring.html#clinic-choice',['상담 전 질문 보기','相談前の質問（韓国語）','咨询前的问题（韩语）','Consultation guide (Korean)'][idx]));
    if(q.to){
      const name=({'procedure-booking.html':'booking','online-consultation.html':'online','online-consultation.html?topic=cost':'cost','visit-booking.html':'visit','clinic-information.html':'hours'})[q.to];
      answer.append(link(q.to,t(name)));
    }
    const row=make('details',pinned?'cc-notice':'cc-question',head,answer);
    row.name=pinned?'notices':'answers';
    return row;
  }
  if(level===3){
    const search=make('input');search.type='search';search.maxLength=80;
    search.setAttribute('aria-label',t('search'));search.placeholder=t('search');search.autocomplete='off';
    const filters=div('cc-filters');
    const list=div('cc-faq-list');
    const status=make('span','cc-len');
    status.setAttribute('role','status');
    const controls=div('cc-controls',filters,make('label','cc-search',icon('Search'),search));
    const panel=div('cc-faq',controls,list,div('cc-help',make('strong','',t('more')),link('online-consultation.html',t('online'))));
    content.replaceChildren(panel);
    const clean=v=>v.toLowerCase().normalize('NFKC').replace(/\s/g,'');
    let current='all';
    const groups={all:'all',booking:'gBooking',price:'gPrice',consult:'gConsult',visit:'gVisit'};
    for(const [g,k] of Object.entries(groups)){
      const b=button('',()=>{current=g;render()},t(k));
      b.dataset.name=g;filters.append(b);
    }
    function render(){
      const query=clean(search.value);
      const rows=questions.filter(q=>(current==='all'||q.group===current)&&clean(q.q[idx]+' '+q.a[idx]).includes(query));
      for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.name===current));
      status.textContent=String(rows.length);
      filters.querySelector('[aria-pressed=true]').append(status);
      list.replaceChildren(...rows.map(q=>question(q,false)));
      if(!rows.length)list.append(div('cc-none',t('noMatch'),button('cc-subtle',()=>{current='all';search.value='';render();search.focus()},t('reset'))));
    }
    search.oninput=render;render();return;
  }

  // Published demo posts are page-only. A pending draft may travel through the
  // one-use same-tab login gate, never in a URL, notification or receipt.
  const posts=[];
  const gate=window.SYGate;
  const owner = window.SYMember?.current()?.id;
  const historyType = visit ? 'visit' : 'consult';
  const sameMember = () => owner && owner === window.SYMember?.current()?.id;
  const nonSensitiveSummary = ['이름과 글 내용은 저장하지 않아요. 이 탭의 마이페이지에는 상담 종류와 날짜만 남습니다.',
    'お名前や投稿文は保存されません。このタブのマイページには相談の種類と日時のみが残ります。',
    '不保存姓名或留言内容。此标签页的个人中心仅保留咨询类型和日期时间。',
    'Your name and message are not saved. Only the request type and date or time appear in My Page in this tab.'];
  function summarize(row, deleted = false) {
    if(!sameMember())return {ok:false};
    const receipt=window.SYIntake.record({
      id:row.previewId,route:visit?'visit':'online',
      mode:visit?'visit':row.topic==='cost'?'cost':'online',
      visitDate:visit?new Date(row.day).toISOString().slice(0,10):'',
      visitTime:visit?row.time:'',deleted
    });
    if (!receipt.ok) return receipt;
    const id = row.previewId;
    const type = historyType;
    if (deleted) {
      window.SYMember.record({id, type, deleted:true});
      return receipt;
    }
    window.SYMember.record({
      id, type,
      title:visit ? '내원상담예약' : row.topic === 'cost' ? '비용상담' : '온라인상담',
      date:visit ? new Date(row.day).toISOString().slice(0,10) : row.writtenOn,
      time:visit ? row.time : row.writtenAt, amount:null, items:[]
    });
    return receipt;
  }

  const params=new URLSearchParams(location.search);
  let editing=null, day=0;
  const board=make('section','cc-board');
  const heading=make('h2','',t(visit?'visitList':'onlineList'));
  const count=make('span','cc-len','0');
  heading.append(count);
  const feed=div('cc-posts');
  const msg=div('cc-status');msg.setAttribute('role','status');msg.tabIndex=-1;
  const disclaimer=div('cc-demo',make('strong','',t('notice')),make('span','',t('demo')));
  disclaimer.append(make('span','',[
    '이 탭의 관리자 체험판에는 글 내용 없이 접수 유형·경로와 일정만 표시됩니다.',
    'このタブの管理画面には種類・経路・日時のみ記録され、投稿内容は含まれません。',
    '本标签页管理预览仅记录申请类型、渠道及日期时间，不含帖子内容。',
    'The admin demo in this tab shows the type, source and schedule without the post text.'
  ][idx]));
  if (sameMember()) disclaimer.append(make('span','',nonSensitiveSummary[idx] || nonSensitiveSummary[0]));
  board.append(div('cc-board-head',heading,make('span','cc-lock',icon('LockKeyhole'),t('private'))),
    question(questions[visit?2:7],true),feed,msg,disclaimer);
  const hours=div('cc-hours',make('h3','',icon('Clock3'),t('time')),div('',make('span','',t('weekdays')+' 10:00 – 20:00'),make('span','',t('sat')+' 10:00 – 16:00'),make('span','',t('off'))),link('clinic-information.html',t('hours')));
  const side=div('cc-side',board,hours);
  const left=make('section','cc-panel');
  content.append(div('cc-split',left,side));
  const ms=86400000;
  const now=()=>Math.floor((Date.now()+9*3600000)/ms)*ms;
  const daysOff=new Set(['2026-12-25','2027-01-01','2027-02-05','2027-02-06','2027-02-07','2027-02-08','2027-03-01']);
  const weekday=d=>new Date(d).getUTCDay();
  const closed=d=>weekday(d)===0||daysOff.has(new Date(d).toISOString().slice(0,10));
  const allowed=d=>d>now()&&d<=now()+60*ms&&!closed(d);
  const hoursFor=d=>Array.from({length:weekday(d)===6?6:10},(_,i)=>(i+10)+':00');
  const fmt=(d,opts)=>new Intl.DateTimeFormat(lang,{timeZone:'UTC',...opts}).format(d);
  const short=d=>fmt(d,{month:'short',day:'numeric',weekday:'short'});
  const full=d=>fmt(d,{year:'numeric',month:'long',day:'numeric',weekday:'short'});
  const monthOf=(d,n=0)=>Date.UTC(new Date(d).getUTCFullYear(),new Date(d).getUTCMonth()+n,1);
  let month=monthOf(now());
  const grid=div('cc-grid');
  const label=make('h2');label.setAttribute('aria-live','polite');
  const chosen=make('span','');chosen.setAttribute('aria-live','polite');
  const back=tool(t('prevMonth'),()=>moveMonth(-1),icon('ChevronLeft'));
  const next=tool(t('nextMonth'),()=>moveMonth(1),icon('ChevronRight'));
  const compose=button('cc-primary',()=>{
    if(!allowed(day)){drawCalendar();return}
    if(!authorize('compose'))return;
    openDraft();
  },icon('PenLine'),t('write'));
  function moveMonth(n){
    month=monthOf(month,n);day=0;drawCalendar();
    if(document.activeElement===document.body)(n>0?back:next).focus({preventScroll:true});
  }
  function drawCalendar(){
    if(!visit)return;
    const today=now();
    if(day&&!allowed(day))day=0;
    month=Math.max(monthOf(today),Math.min(month,monthOf(today+60*ms)));
    const limit=monthOf(month,1);
    label.textContent=fmt(month,{year:'numeric',month:'long'});
    back.disabled=month<=monthOf(today);
    next.disabled=limit>today+60*ms;
    grid.replaceChildren();
    for(let i=0;i<7;i++)grid.append(make('span','cc-week',fmt(Date.UTC(2024,0,7+i),{weekday:'short'})));
    for(let i=0;i<weekday(month);i++)grid.append(div(''));
    for(let d=month;d<limit;d+=ms){
      const b=button('cc-day',()=>{
        day=d;
        for(const el of grid.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
        syncDate();
      },String(new Date(d).getUTCDate()));
      b.disabled=!allowed(d);
      b.setAttribute('aria-pressed',String(day===d));
      if(closed(d))b.classList.add('cc-off');
      if(d===today)b.setAttribute('aria-current','date');
      b.setAttribute('aria-label',full(d)+(d===today?' '+t('today'):'')+(closed(d)?' '+t('closed'):''));
      grid.append(b);
    }
    syncDate();
  }
  function syncDate(){
    chosen.textContent=day?full(day):t('chooseDate');
    chosen.classList.toggle('cc-chosen',!!day);
    compose.disabled=!day;
    compose.lastChild.data=t(editing?'edit':'write');
  }
  if(visit){
    left.classList.add('cc-calendar');
    left.append(div('cc-month',back,label,next),grid,
      div('cc-legend',make('span','',t('today')),make('span','',t('closed')),make('span','',t('dateHelp'))),
      div('cc-book',div('',icon('CalendarDays'),chosen),compose));
    drawCalendar();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawCalendar()});
  }

  const form=make('form','cc-form');
  form.autocomplete='off';form.noValidate=true;
  const win=make('dialog','cc-dialog');
  const formTitle=make('h2','',t(visit?'write':'formTitle'));
  formTitle.id='cc-editor-title';
  form.setAttribute('aria-labelledby',formTitle.id);
  const changeDay=button('cc-subtle',()=>{
    win.close();
    left.scrollIntoView({block:'nearest'});
    grid.querySelector('[aria-pressed=true]:enabled,button:enabled')?.focus({preventScroll:true});
  },t('dateChange'));
  const timeBox=div('cc-times');timeBox.setAttribute('role','group');timeBox.setAttribute('aria-label',t('chooseTime'));
  const dateText=make('strong');
  const topics=div('cc-topics');topics.setAttribute('role','group');topics.setAttribute('aria-label',t('topic'));
  const subject=make('input');subject.maxLength=64;subject.placeholder=t('subjectHint');subject.required=true;
  const body=make('textarea');body.maxLength=600;body.placeholder=t('messageHint');body.rows=4;body.required=true;
  const warning=make('p','cc-warning',icon('Info'),t('warning'));
  const error=make('p','cc-error');error.setAttribute('role','alert');
  const counter=make('small','','0 / 600');
  let topic=params.get('topic')==='cost'?'cost':'general';
  let time='',draftDate=0;
  const cancel=button('cc-cancel',()=>{ if(visit)win.close();resetDraft() },t('cancel'));
  const submit=make('button','cc-primary');submit.type='submit';
  const example=button('cc-subtle',()=>{
    const cost=!visit&&topic==='cost';
    subject.value=t(cost?'costExample':'otherExample');
    body.value=t(cost?'costText':'otherText');
    markInput();subject.focus();
  },t('example'));
  function markInput(){
    counter.textContent=body.value.length+' / 600';
    error.textContent='';
    example.disabled=!!(subject.value||body.value);
  }
  function markGroup(box,val){
    for(const b of box.children)b.setAttribute('aria-pressed',String(b.value===val));
    error.textContent='';
  }
  function setTopic(k){topic=k;markGroup(topics,k)}
  for(const k of ['general','cost']){
    const b=button('',()=>setTopic(k),t(k));b.value=k;topics.append(b);
  }
  function updateForm(){
    formTitle.textContent=t(visit?'write':'formTitle')+(editing?' · '+t('edit'):'');
    cancel.hidden=!visit&&!editing;
    submit.replaceChildren(icon('LockKeyhole'),t(editing?'save':'submit'));
    markInput();
    if(!visit){setTopic(topic);return}
    if(day!==draftDate)time='';
    draftDate=day;
    dateText.textContent=full(day);
    timeBox.replaceChildren(...hoursFor(day).map(value=>{
      const b=button('',()=>{time=value;markGroup(timeBox,time)},value);
      b.value=value;return b;
    }));
    markGroup(timeBox,time);
  }
  function resetDraft(){
    editing=null;time='';draftDate=0;
    subject.value='';body.value='';markInput();
    if(visit)syncDate();else updateForm();
  }
  function openDraft(){
    msg.textContent='';updateForm();
    if(visit){window.SLIMYOUNG_UI.show(win);win.scrollTop=0}
    else subject.focus();
  }
  subject.oninput=body.oninput=markInput;
  const formHead=div('cc-form-head',formTitle);
  if(visit){
    win.setAttribute('aria-labelledby',formTitle.id);
    formHead.append(tool(t('close'),()=>{win.close();resetDraft()},icon('X')));
    win.addEventListener('cancel',resetDraft);
    win.onclick=e=>{if(e.target===win){win.close();resetDraft()}};
    form.append(formHead,div('cc-date',icon('CalendarDays'),dateText,changeDay),make('span','cc-label',t('chooseTime')),timeBox);
    win.append(form);content.append(win);
  }else{
    form.append(formHead,make('span','cc-label',t('topic')),topics);
    left.append(form);
    updateForm();
  }
  form.append(
    div('cc-line',make('label','cc-label',t('subject')),example),subject,
    div('cc-line',make('label','cc-label',t('message')),counter),body,warning,error,
    div('cc-actions',cancel,submit)
  );
  subject.id='cc-subject';body.id='cc-body';
  form.querySelectorAll('.cc-line label').forEach((l,i)=>l.htmlFor=[subject,body][i].id);
  if(!owner)disclaimer.append(make('span','',(visit?
    ['예약 글쓰기를 누르면 로그인 후 선택한 날짜로 이어집니다.','予約の投稿を押すとログイン後に選択した日付で続けられます。','点击预约发帖后，请登录以继续使用所选日期。','Sign in when you start writing to keep your selected date.']:
    ['비공개 글 등록을 누르면 로그인 후 이어서 작성할 수 있도록 이 탭에 임시 보관해요.','非公開の投稿を押すと、このタブに下書きを一時保存し、ログイン後に再開できます。','点击提交私密留言后，草稿会暂存在此标签页，登录后可继续填写。','Your draft stays temporarily in this tab so you can finish it after signing in.'])[idx]));
  function draft(action){
    return {board:historyType,action,owner:owner||null,month,day,time,draftDate,topic,
      subject:subject.value,body:body.value};
  }
  function authorize(action){
    if(!gate){
      alert(['로그인 화면을 불러올 수 없어요. 새로고침 후 다시 시도해 주세요.','ログイン画面を読み込めません。再読み込みしてください。','无法加载登录页面。请刷新后重试。','Sign-in is unavailable. Please reload the page.'][idx]);
      return false;
    }
    if(!gate.require(()=>draft(action)))return false;
    // Never use a form initialized under a different identity.
    if(!sameMember()){location.reload();return false}
    return true;
  }
  function resume(saved){
    if(saved?.board!==historyType||(saved.owner&&saved.owner!==owner))return;
    subject.value=typeof saved.subject==='string'?saved.subject.slice(0,subject.maxLength):'';
    body.value=typeof saved.body==='string'?saved.body.slice(0,body.maxLength):'';
    if(visit){
      const validDay=Number.isSafeInteger(saved.day)&&saved.day%ms===0&&allowed(saved.day);
      if(validDay){
        day=saved.day;month=monthOf(day);
        draftDate=day;
        time=saved.draftDate===day&&hoursFor(day).includes(saved.time)?saved.time:'';
      }else if(Number.isSafeInteger(saved.month)&&saved.month>=monthOf(now())&&saved.month<=monthOf(now()+60*ms)){
        month=monthOf(saved.month);
      }
      drawCalendar();
      if(saved.day&&!validDay){showMessage('changeExpired');return}
      if(!day)return;
      // Back from login restores the calendar without opening a protected editor.
      if(sameMember()&&saved.action==='compose'){
        compose.focus({preventScroll:true});
        openDraft();
      }else compose.scrollIntoView({block:'nearest'});
      return;
    }
    topic=saved.topic==='cost'?'cost':'general';
    updateForm();
    if(subject.value||body.value){
      const note=make('p','cc-warning',icon('Info'),[
        '작성하던 글을 불러왔어요. 내용을 확인한 뒤 비공개 글 등록을 눌러 주세요.',
        '下書きを復元しました。内容を確認してから非公開で投稿してください。',
        '已恢复草稿。请确认内容后点击提交私密留言。',
        'Draft restored. Review your message and submit it privately when ready.'
      ][idx]);
      note.setAttribute('role','status');formHead.after(note);
      form.addEventListener('submit',()=>note.remove(),{once:true});
    }
    form.scrollIntoView({block:'nearest'});
  }
  function showMessage(k){
    msg.textContent=t(k);
    msg.focus({preventScroll:true});
    board.scrollIntoView({block:'nearest'});
  }
  function startEdit(row){
    if(!sameMember()){location.reload();return}
    resetDraft();editing=row;
    subject.value=row.subject;body.value=row.body;
    if(visit){
      day=row.day;month=monthOf(day);drawCalendar();
      if(!day){showMessage('changeExpired');left.scrollIntoView({block:'nearest'});return}
      draftDate=day;time=row.time;
    }else topic=row.topic;
    openDraft();
  }
  function drawPosts(){
    count.textContent=String(posts.length);
    feed.replaceChildren();
    if(!posts.length){
      feed.append(div('cc-empty',icon('FileLock2'),make('p','',t(visit?'emptyVisit':'emptyOnline'))));
      return;
    }
    for(const row of posts){
      const item=make('details','cc-record');
      const meta=visit?short(row.day)+' · '+row.time:t(row.topic);
      const summary=make('summary','',icon('LockKeyhole'),div('',make('small','',meta),make('strong','',row.subject)),icon('ChevronDown'));
      const actions=div('cc-post-actions');
      const edit=button('cc-subtle',()=>startEdit(row),t('edit'));
      const remove=button('cc-subtle',()=>{
        const yes=button('cc-subtle cc-remove',()=>{
          if(!sameMember()){location.reload();return}
          const receipt=summarize(row,true);
          if(!receipt.ok&&!receipt.skip){window.SYIntake.feedback(msg,receipt);return}
          if(editing===row)resetDraft();
          posts.splice(posts.indexOf(row),1);drawPosts();showMessage('deleted');
        },t('delete'));
        actions.replaceChildren(make('span','',t('confirmDelete')),button('cc-subtle',()=>{actions.replaceChildren(edit,remove);remove.focus()},t('cancel')),yes);
        yes.focus();
      },t('delete'));
      actions.append(edit,remove);
      item.append(summary,div('cc-response',make('p','',row.body),actions));feed.append(item);
    }
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!authorize(visit?'compose':'review'))return;
    const warn=(k,el)=>{error.textContent=t(k);el.focus()};
    if(visit){
      if(!allowed(day)){drawCalendar();return warn('changeExpired',changeDay)}
      if(!hoursFor(day).includes(time))return warn('needTime',timeBox.firstChild);
      if(posts.some(r=>r!==editing&&r.day===day&&r.time===time))return warn('noDup',timeBox.firstChild);
    }
    if(!subject.value.trim()||!body.value.trim())return warn('blank',!subject.value.trim()?subject:body);
    const record={subject:subject.value.trim(),body:body.value.trim(),topic,time,day};
    const key=editing?'changed':'created';

    const nextRow={...editing,...record};
    if(!editing){
      const stamp = new Date(Date.now() + 9 * 3600000).toISOString();
      Object.assign(nextRow,{previewId:window.SYIntake.nextId(),
        writtenOn:stamp.slice(0,10), writtenAt:stamp.slice(11,16)});
    }
    const receipt=summarize(nextRow);
    if(!receipt.ok&&!receipt.skip){window.SYIntake.feedback(error,receipt);return}
    if(editing)Object.assign(editing,nextRow);else posts.unshift(nextRow);
    if(visit){win.close();day=0;drawCalendar()}
    resetDraft();drawPosts();showMessage(key);
    window.SYIntake.feedback(msg,receipt);
  };
  drawPosts();
  gate?.onLeave(()=>draft(visit&&win.open?'compose':'review'));
  resume(gate?.consume());
  window.addEventListener('pagehide',()=>{
    if(win.open)win.close();
    posts.length=0;day=0;msg.textContent='';
    resetDraft();drawPosts();drawCalendar();
  });
})();

