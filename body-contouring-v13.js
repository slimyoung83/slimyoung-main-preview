/* V1.3 link adapter. Existing region selection and exact SVG geometry stay in V1.2. */
(() => {
 'use strict';
 const root=document.querySelector('.body-contouring-v13');if(!root)return;
 const links={arm:['팔','arm-liposuction.html'],abdomen:['복부','abdomen-liposuction.html'],thigh:['허벅지','thigh-liposuction.html'],calf:['종아리','calf-liposuction.html'],face:['얼굴','face-liposuction.html']};
 // Shared current-page matching also catches same-page hash links; only this page corrects their page-level state.
 document.querySelectorAll('.shared-ui a[aria-current="page"]').forEach(a=>{if(new URL(a.href).hash)a.removeAttribute('aria-current');});
 const link=document.getElementById('region-detail-link');
 root.querySelectorAll('[data-region-button]').forEach(button=>button.addEventListener('click',()=>{const item=links[button.dataset.regionButton];if(!item)return;link.href=item[1];link.replaceChildren(document.createTextNode(item[0]+' 지방흡입 상세보기 '));const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent='↗';link.append(icon);}));
})();
