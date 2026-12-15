/* Common explanatory sequence; region-specific surgery copy stays in each page. */
(() => {
  'use strict';
  const defaultSteps=[
    {id:'structure',title:'수술 전 피부와 지방층',text:'피부 아래 피하지방과 근막, 근육의 관계를 살펴봅니다. 실제 조직의 두께와 비율은 개인마다 다릅니다.'},
    {id:'preparation',title:'용액 주입',text:'지방흡입에서 사용하는 용액 준비 과정을 개념적으로 살펴봅니다. 실제 용액과 적용 방식은 개인의 진료 계획에 따라 안내합니다.'},
    {id:'aspiration',title:'지방흡입 과정',text:'캐뉼라가 피하지방층에 접근해 지방을 흡입하는 원리를 보여줍니다. 기구 선택과 적용 범위는 개별 진료에서 확인합니다.'},
    {id:'change',title:'지방층 변화',text:'지방층의 양과 형태가 달라지는 개념을 살펴봅니다. 실제 변화와 회복 양상에는 개인차가 있으며 이 모형은 결과를 보장하지 않습니다.'}
  ];
  const mounted=new WeakSet();
  function mount(root){
    if(!root||mounted.has(root))return;mounted.add(root);root.classList.add('sy-lipo-story');
    const content=root.dataset.principleConfig?JSON.parse(root.dataset.principleConfig):null;
    const steps=content?.steps||defaultSteps,imageBase=content?.imageBase||'assets/images/shared-lipo/';
    const stage=document.createElement('div');stage.className='sy-lipo-stage';const figure=document.createElement('figure');figure.className='sy-lipo-figure';
    const media=document.createElement('div');media.className='sy-lipo-media';
    steps.forEach((s,i)=>{const img=new Image();img.src=`${imageBase}${s.id}.webp`;img.width=1536;img.height=1024;img.alt=s.alt||`${s.title} — 사각 피부 단면의 AI 3D 설명용 모형`;img.loading='lazy';img.decoding='async';img.className=i===0?'is-active':'';img.setAttribute('aria-hidden',String(i!==0));media.append(img);});
    const caption=document.createElement('figcaption');caption.textContent=content?.caption||'지방흡입 원리 설명용 3D 이미지';figure.append(media,caption);
    const copy=document.createElement('div');copy.className='sy-lipo-copy';const tabs=document.createElement('div');tabs.className='sy-lipo-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',content?.label||'지방흡입 원리 단계');
    const panel=document.createElement('div');panel.className='sy-lipo-panel';panel.id='sy-lipo-panel';panel.setAttribute('role','tabpanel');panel.tabIndex=0;const h=document.createElement('h3'),p=document.createElement('p');panel.append(h,p);
    let current=-1,manualScroll=null,frame=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function select(index,manual=false){if(manual)manualScroll=scrollY;if(index===current)return;current=index;root.dataset.step=String(index+1);[...tabs.children].forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});[...media.children].forEach((img,i)=>{img.classList.toggle('is-active',i===index);img.setAttribute('aria-hidden',String(i!==index));});h.textContent=steps[index].title;p.textContent=steps[index].text;panel.setAttribute('aria-labelledby',tabs.children[index].id);}
    steps.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.id=`sy-lipo-tab-${s.id}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.textContent=`0${i+1}  ${s.title}`;b.addEventListener('click',()=>select(i,true));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(i+1)%steps.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(i-1+steps.length)%steps.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=steps.length-1;else return;e.preventDefault();select(next,true);tabs.children[next].focus();});tabs.append(b);});
    copy.append(tabs,panel);stage.append(figure,copy);root.append(stage);select(0);
    function update(){frame=false;if(reduced.matches||matchMedia('(max-width:1199px)').matches)return;if(manualScroll!==null){if(Math.abs(scrollY-manualScroll)<40)return;manualScroll=null;}const rect=root.getBoundingClientRect(),travel=Math.max(1,root.offsetHeight-stage.offsetHeight),progress=Math.max(0,Math.min(1,(110-rect.top)/travel));select(Math.min(steps.length-1,Math.floor(progress*steps.length)));}
    addEventListener('scroll',()=>{if(!frame){frame=true;requestAnimationFrame(update);}},{passive:true});addEventListener('resize',update);reduced.addEventListener('change',update);
  }
  window.SLIMYOUNG_LIPO_PRINCIPLE=Object.freeze({steps:defaultSteps,mount});
  document.querySelectorAll('[data-lipo-principle]').forEach(mount);
})();
