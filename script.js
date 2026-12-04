const menuButtons=[...document.querySelectorAll('.menu-toggle')];
const nav=document.querySelector('#primary-nav');
let menuReturnFocus=null;
const quickSections=[...document.querySelectorAll('.quick-access')];
const quickAccess=quickSections.shift();
quickSections.forEach(section=>section.remove());
const schoolNumbers=document.querySelector('.about-stats-panel');
if(quickAccess&&schoolNumbers) schoolNumbers.after(quickAccess);
document.querySelectorAll('.menu-column .document-protected-link,.footer-links .document-protected-link').forEach(link=>link.remove());
document.querySelectorAll('.quick-access-tile').forEach(tile=>{const label=tile.querySelector('strong');if(!label)return;const name=label.textContent.trim();if(name==='Gallery 45')label.textContent='Gallery';if(name==='School Pride'){label.textContent='ENTAB';tile.href='https://scholars.campussoft.in/'}if(['Advisory','Parents Anecdote','Latest Court Orders on Fees 2021–22'].includes(name))tile.remove()});
document.querySelectorAll('.about-stats-panel .about-facts p').forEach(stat=>{const label=stat.querySelector('span');if(!label)return;const name=label.textContent.trim();if(['starting age served','stated school values','school pride'].includes(name.toLowerCase()))stat.remove();if(name==='Upper age served'||name==='National Education Policy followed'){stat.querySelector('strong')?.remove();label.textContent=name==='Upper age served'?'Labs':'Smart Classes'}});
document.querySelectorAll('.menu-column section,.footer-links>div').forEach(group=>{if(!group.querySelector('h2')?.textContent.includes('Mandatory Documents'))return;for(const label of ['Trust Deed','Internal institutional records']){const item=document.createElement('span');item.className='document-plain-label';item.textContent=label;group.append(item)}});
function setMenu(open){
  if(!menuButtons.length||!nav)return;
  menuButtons.forEach(menuButton=>{menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close full menu':'Open full menu')});
  nav.classList.toggle('is-open',open);
  nav.setAttribute('aria-hidden',String(!open));
  document.body.classList.toggle('menu-open',open);
  menuButtons.forEach(menuButton=>{const symbol=menuButton.querySelector('.rail-symbol');const label=menuButton.querySelector('span:last-child');if(symbol)symbol.innerHTML=open?'<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19" /></svg>':'<svg viewBox="0 0 24 24"><path d="M4 6.5h16M4 12h16M4 17.5h16" /></svg>';if(label)label.textContent=open?'Close':'Menu'});
  if(open){menuReturnFocus=document.activeElement;requestAnimationFrame(()=>menuButtons[0]?.focus())}
  else if(menuReturnFocus instanceof HTMLElement){menuReturnFocus.focus()}
}

// Keep the transparent action rail legible without recalculating layout on every scroll event.
(() => {
  const rail = document.querySelector('.hero-rail');
  const hero = document.querySelector('.hero-video');
  const header = document.querySelector('.redesigned-header');
  if (!rail) return;

  const isLightAt = (sampleX, sampleY, heroRect) => {
    if (heroRect && sampleY >= heroRect.top && sampleY <= heroRect.bottom) return false;
    const surface = document.elementsFromPoint(sampleX, sampleY).find((element) =>
      !element.closest('.hero-rail, .redesigned-header, .fullscreen-menu, dialog')
    );
    if (!surface) return true;
    return !surface.closest('.principal, .admissions, .footer-cta, .fullscreen-menu');
  };

  const updateRailContrast = () => {
    const headerPast = header ? header.getBoundingClientRect().bottom <= 0 : false;
    rail.classList.toggle('header-past', headerPast);
    const railWidth = rail.getBoundingClientRect().width;
    const sampleX = Math.max(1, window.innerWidth - railWidth - 2);
    const heroRect = hero?.getBoundingClientRect();
    const heroStart = heroRect ? Math.max(0, Math.min(window.innerHeight, Math.round(heroRect.top))) : 0;
    const heroEnd = heroRect ? Math.max(heroStart, Math.min(window.innerHeight, Math.round(heroRect.bottom))) : 0;
    rail.style.setProperty('--hero-start', `${heroStart}px`);
    rail.style.setProperty('--hero-end', `${heroEnd}px`);
    rail.querySelectorAll(':scope > a, :scope > button').forEach((control) => {
      const rect = control.getBoundingClientRect();
      const sampleY = Math.max(1, Math.min(window.innerHeight - 1, rect.top + rect.height / 2));
      control.classList.toggle('is-on-light', isLightAt(sampleX, sampleY, heroRect));
    });
  };

  let frame = 0;
  const scheduleRailUpdate = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateRailContrast();
    });
  };

  window.addEventListener('scroll', scheduleRailUpdate, { passive: true });
  window.addEventListener('resize', scheduleRailUpdate);
  updateRailContrast();
  requestAnimationFrame(scheduleRailUpdate);
})();
menuButtons.forEach(menuButton=>menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true')));
nav?.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav?.classList.contains('is-open'))setMenu(false)});

const rotatingHeroWords=[...document.querySelectorAll('.hero-word-rotator>span')];
if(rotatingHeroWords.length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  let rotatingHeroIndex=0;
  window.setInterval(()=>{
    rotatingHeroWords[rotatingHeroIndex].classList.remove('is-active');
    rotatingHeroIndex=(rotatingHeroIndex+1)%rotatingHeroWords.length;
    rotatingHeroWords[rotatingHeroIndex].classList.add('is-active');
  },3200);
}

const stageContent={
  pre:{label:'Pre-Primary',title:'Early foundations, thoughtfully begun.',body:'Scholars Pride welcomes learners from Pre-Nursery onward. Families can explore the school’s official academic overview and class-wise resources below.',image:'assets/gallery-joy.jpg',alt:'A young Scholars Pride learner'},
  primary:{label:'Primary · Classes I–V',title:'Foundations grow into confident learning.',body:'Primary learners progress through Classes I to V. The school’s current class-wise syllabus is available through the official resource link below.',image:'assets/student-classroom.jpeg',alt:'Primary learners at Scholars Pride'},
  middle:{label:'Middle · Classes VI–VIII',title:'Curiosity meets greater independence.',body:'The middle stage covers Classes VI to VIII, with official syllabus and academic resources available directly from the school.',image:'assets/news-school-life.jpg',alt:'Middle-school learners participating in school life'},
  secondary:{label:'Secondary · Classes IX–X',title:'Focused learning with clear resources.',body:'The secondary stage covers Classes IX and X. Published syllabus and examination information are available through the school’s official sources.',image:'assets/public-speaking.jpg',alt:'Scholars Pride students participating in public speaking'},
  senior:{label:'Senior Secondary · Classes XI–XII',title:'Senior learning, easier to navigate.',body:'The senior secondary stage covers Classes XI and XII. Use the official academic overview and syllabus links for current school information.',image:'assets/gallery-event-web.jpg',alt:'Senior students participating in a Scholars Pride event'}
};
const stageTabs=[...document.querySelectorAll('.stage-tabs [role="tab"]')];
const stagePanel=document.querySelector('#stage-panel');
const journeyImage=document.querySelector('.journey-image');
function selectStage(key,focus=false){const tab=stageTabs.find(item=>item.dataset.stage===key);if(!tab)return;stageTabs.forEach(item=>item.setAttribute('aria-selected',String(item===tab)));const item=stageContent[key];stagePanel.innerHTML=`<h3>${item.title}</h3><p>${item.body}</p><div><a class="text-link cta" href="https://www.scholarspride.edu.in/academics-overview/">Academic overview <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a><a class="text-link cta" href="https://www.scholarspride.edu.in/academic-syllabus/">View syllabus <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>`;if(journeyImage){journeyImage.classList.add('is-changing');requestAnimationFrame(()=>{journeyImage.src=item.image;journeyImage.alt=item.alt;journeyImage.classList.remove('is-changing')})}if(focus)tab.focus()}
stageTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectStage(tab.dataset.stage));tab.addEventListener('keydown',event=>{if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();let next=index;if(event.key==='Home')next=0;else if(event.key==='End')next=stageTabs.length-1;else if(['ArrowRight','ArrowDown'].includes(event.key))next=(index+1)%stageTabs.length;else next=(index-1+stageTabs.length)%stageTabs.length;selectStage(stageTabs[next].dataset.stage,true)})});
document.querySelectorAll('[data-select-stage]').forEach(link=>link.addEventListener('click',()=>selectStage(link.dataset.selectStage)));

const results={x:{year:'2025–26',title:'Class X results',body:'Open the school-published result image for the stated academic year.',href:'https://www.scholarspride.edu.in/wp-content/uploads/2026/04/Class-X-Insta.jpg'},xii:{year:'2024–25',title:'Class XII results',body:'Open the official result PDF published by the school.',href:'https://www.scholarspride.edu.in/wp-content/uploads/2025/12/Result-Class-XII.pdf'},jee:{year:'2024–25',title:'JEE Main achievements',body:'Open the official JEE Main achievement PDF published by the school.',href:'https://www.scholarspride.edu.in/wp-content/uploads/2025/12/Jee-Mains-2024-25.pdf'}};
const resultTabs=[...document.querySelectorAll('.result-tabs button')];
const resultPanel=document.querySelector('#result-panel');
resultTabs.forEach(tab=>tab.addEventListener('click',()=>{resultTabs.forEach(item=>item.setAttribute('aria-selected',String(item===tab)));const item=results[tab.dataset.result];resultPanel.innerHTML=`<p class="result-year">${item.year}</p><h3>${item.title}</h3><p>${item.body}</p><a class="button cta" href="${item.href}">View original source <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>`}));

const slides=[...document.querySelectorAll('.slide')];
const dotsWrap=document.querySelector('.slider-dots');
const pauseButton=document.querySelector('.slider-pause');
let slideIndex=0,slideTimer,isPaused=false;
slides.forEach((slide,index)=>{const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',`Show banner ${index+1}`);dot.addEventListener('click',()=>showSlide(index,true));dotsWrap?.append(dot)});
const sliderDots=[...document.querySelectorAll('.slider-dots button')];
function showSlide(index,restart=false){slides[slideIndex]?.classList.remove('is-active');slideIndex=(index+slides.length)%slides.length;slides.forEach((slide,i)=>slide.setAttribute('aria-hidden',String(i!==slideIndex)));slides[slideIndex]?.classList.add('is-active');sliderDots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===slideIndex)));if(restart)startSlider()}
function startSlider(){clearInterval(slideTimer);if(!isPaused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)slideTimer=setInterval(()=>showSlide(slideIndex+1),6500)}
document.querySelector('.slider-arrow.next')?.addEventListener('click',()=>showSlide(slideIndex+1,true));
document.querySelector('.slider-arrow.prev')?.addEventListener('click',()=>showSlide(slideIndex-1,true));
pauseButton?.addEventListener('click',()=>{isPaused=!isPaused;pauseButton.setAttribute('aria-pressed',String(isPaused));pauseButton.textContent=isPaused?'Play':'Pause';startSlider()});
if(slides.length){showSlide(0);startSlider();const slider=document.querySelector('.hero-slider');slider.addEventListener('keydown',event=>{if(event.key==='ArrowRight')showSlide(slideIndex+1,true);if(event.key==='ArrowLeft')showSlide(slideIndex-1,true)});new IntersectionObserver(([entry])=>{if(!entry.isIntersecting){clearInterval(slideTimer)}else startSlider()},{threshold:.1}).observe(slider)}

const campusButtons=[...document.querySelectorAll('[data-campus-title]')].filter(button=>button.getAttribute('aria-hidden')!=='true');
const campusDetail=document.querySelector('.campus-detail');
const campusFeatureImage=document.querySelector('#campus-feature-image');
const campusFeatureTitle=document.querySelector('#campus-feature-title');
const campusFeatureText=document.querySelector('#campus-feature-text');
const campusFeatureAssets=['assets/campus-building.jpg','assets/campus-main.jpg','assets/campus-collage.jpg','assets/student-classroom.jpeg','assets/public-speaking.jpg','assets/gallery-event-web.jpg','assets/gallery-joy.jpg','assets/news-school-life.jpg','assets/gallery-event.jpg','assets/campus-building.jpg'];
campusButtons.forEach(button=>button.addEventListener('click',()=>{
  campusButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  const index=campusButtons.indexOf(button), image=button.querySelector('img');
  if(campusFeatureImage){campusFeatureImage.src=campusFeatureAssets[index%campusFeatureAssets.length];campusFeatureImage.alt=image?.alt||button.dataset.campusTitle;}
  if(campusFeatureTitle)campusFeatureTitle.textContent=button.dataset.campusTitle||'Scholars Pride campus';
  if(campusFeatureText)campusFeatureText.textContent=button.dataset.campusText||'An original image from the Scholars Pride campus and school life.';
}));
campusButtons[0]?.setAttribute('aria-pressed','true');
document.querySelectorAll('.campus-row').forEach(row=>{
  [...row.children].forEach(card=>{const clone=card.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;row.append(clone)});
});

const heroSlider=document.querySelector('.hero-slider');
let swipeStartX=0;
heroSlider?.addEventListener('pointerdown',event=>{swipeStartX=event.clientX});
heroSlider?.addEventListener('pointerup',event=>{const distance=event.clientX-swipeStartX;if(Math.abs(distance)>55)showSlide(slideIndex+(distance<0?1:-1),true)});

if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const sections=document.querySelectorAll('main .section');sections.forEach(section=>section.classList.add('reveal'));const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08});sections.forEach(section=>observer.observe(section))}

const countNumbers=[...document.querySelectorAll('[data-count]')];
if(countNumbers.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  countNumbers.forEach(number=>number.textContent='0');
  const countObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const number=entry.target;
    const target=Number(number.dataset.count);
    const start=performance.now();
    const duration=1100;
    const update=now=>{
      const progress=Math.min((now-start)/duration,1);
      const eased=1-Math.pow(1-progress,3);
      number.textContent=Math.round(target*eased).toLocaleString('en-IN',{useGrouping:false});
      if(progress<1)requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
    countObserver.unobserve(number);
  }),{threshold:.55});
  countNumbers.forEach(number=>countObserver.observe(number));
}

const searchDialog=document.querySelector('#site-search');
const searchOpens=[...document.querySelectorAll('.search-open')];
const searchInput=document.querySelector('#site-search-input');
const searchResults=document.querySelector('.search-results');
const searchableLinks=[...document.querySelectorAll('#primary-nav a,.footer-links a,main a[href]')]
  .filter(link=>!link.closest('[hidden]'))
  .filter((link,index,links)=>link.textContent.trim()&&links.findIndex(item=>item.href===link.href)===index)
  .map(link=>({label:link.textContent.replace(/[↗→]/g,'').trim(),href:link.getAttribute('href')}));

function renderSearch(query=''){
  if(!searchResults)return;
  const term=query.trim().toLowerCase().replace(/\bfees\b/g,'fee');
  const matches=(term?searchableLinks.filter(item=>`${item.label} ${item.href}`.toLowerCase().includes(term)):searchableLinks.slice(0,8)).slice(0,12);
  searchResults.innerHTML=matches.length?matches.map(item=>`<a href="${item.href}">${item.label}</a>`).join(''):'<p class="search-empty">No matching resource found. Try “fees”, “calendar”, “academics” or “campus”.</p>';
}
searchOpens.forEach(searchOpen=>searchOpen.addEventListener('click',()=>{renderSearch();searchDialog.showModal();requestAnimationFrame(()=>searchInput?.focus())}));
searchInput?.addEventListener('input',()=>renderSearch(searchInput.value));
searchResults?.addEventListener('click',event=>{if(event.target.closest('a'))searchDialog.close()});
searchDialog?.addEventListener('click',event=>{if(event.target===searchDialog)searchDialog.close()});

const documentDialog=document.querySelector('#document-dialog');
const documentAuthForm=document.querySelector('#document-auth-form');
const documentDialogTitle=document.querySelector('#document-dialog-title');
const documentDialogCopy=document.querySelector('.document-dialog-copy');
const documentIdInput=document.querySelector('#document-id');
const documentRole=document.querySelector('#document-role');
const documentEmail=document.querySelector('#document-email');
const documentOtpStep=document.querySelector('#document-otp-step');
const documentOtp=document.querySelector('#document-otp');
const documentStatus=document.querySelector('#document-auth-status');
const documentAdminDialog=document.querySelector('#document-admin-dialog');
const documentAdminList=document.querySelector('#document-admin-list');
const documentAdminStatus=document.querySelector('#document-admin-status');
let documentChallenge='';
let documentReturnFocus=null;

function resetDocumentDialog(documentId){
  documentChallenge='';
  documentAuthForm?.reset();
  documentAuthForm?.classList.remove('is-otp-step');
  if(documentDialogTitle)documentDialogTitle.textContent='Verify your registered email';
  if(documentDialogCopy)documentDialogCopy.textContent='Choose your approved role. We’ll send a short-lived verification code to your registered email.';
  if(documentIdInput)documentIdInput.value=documentId;
  if(documentOtpStep)documentOtpStep.hidden=true;
  if(documentStatus)documentStatus.textContent='';
}

document.querySelectorAll('.document-protected-link').forEach(trigger=>trigger.addEventListener('click',()=>{
  documentReturnFocus=trigger;
  setMenu(false);
  resetDocumentDialog(trigger.dataset.documentId||'');
  documentDialog?.showModal();
  requestAnimationFrame(()=>documentRole?.focus());
}));

function closeDocumentDialog(){documentDialog?.close();if(documentReturnFocus instanceof HTMLElement)documentReturnFocus.focus()}
document.querySelector('.document-dialog-close')?.addEventListener('click',closeDocumentDialog);
documentDialog?.addEventListener('click',event=>{if(event.target===documentDialog)closeDocumentDialog()});

async function requestDocumentOtp(){
  documentStatus.textContent='Sending a secure verification code…';
  try{
    const response=await fetch('/api/document-access',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'request-otp',documentId:documentIdInput.value,role:documentRole.value,email:documentEmail.value})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Verification code could not be sent.');
    documentChallenge=data.challenge;
    documentAuthForm.classList.add('is-otp-step');
    if(documentDialogTitle)documentDialogTitle.textContent='Enter verification code';
    if(documentDialogCopy)documentDialogCopy.textContent=`We sent a 6-digit code to ${documentEmail.value}.`;
    documentOtpStep.hidden=false;
    documentOtp.required=true;
    documentStatus.textContent='Code sent. It expires in 10 minutes.';
    documentOtp.focus();
  }catch(error){documentStatus.textContent=error.message}
}

documentAuthForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  await requestDocumentOtp();
});

document.querySelector('#document-change-email')?.addEventListener('click',()=>{
  documentChallenge='';
  documentAuthForm.classList.remove('is-otp-step');
  documentOtpStep.hidden=true;
  documentOtp.required=false;
  documentOtp.value='';
  if(documentDialogTitle)documentDialogTitle.textContent='Verify your registered email';
  if(documentDialogCopy)documentDialogCopy.textContent='Choose your approved role. We’ll send a short-lived verification code to your registered email.';
  documentStatus.textContent='';
  documentEmail.focus();
});

document.querySelector('#document-resend-otp')?.addEventListener('click',requestDocumentOtp);

async function renderAdminUsers(users){
  documentAdminList.replaceChildren();
  users.forEach(user=>{
    const row=document.createElement('div');row.className='document-admin-user';
    const copy=document.createElement('span');copy.textContent=`${user.email} · ${user.role.replace('_',' ')} · ${(user.documents||[]).join(', ')}`;
    const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.dataset.email=user.email;
    row.append(copy,remove);documentAdminList.append(row);
  });
}

async function loadAdminUsers(){
  const response=await fetch('/api/document-admin',{cache:'no-store'});const data=await response.json();
  if(!response.ok)throw new Error(data.error||'Admin access could not be loaded.');
  await renderAdminUsers(data.users||[]);
}

document.querySelector('#document-verify-otp')?.addEventListener('click',async()=>{
  if(!documentOtp.reportValidity())return;
  const pdfWindow=window.open('about:blank','_blank');
  if(pdfWindow)pdfWindow.opener=null;
  documentStatus.textContent='Verifying code…';
  try{
    const response=await fetch('/api/document-access',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'verify-otp',challenge:documentChallenge,otp:documentOtp.value})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Verification failed.');
    if(pdfWindow)pdfWindow.location=data.openUrl;else window.open(data.openUrl,'_blank','noopener');
    documentStatus.textContent='Verified. The secure PDF has opened in a new tab.';
    if(data.admin){await loadAdminUsers();documentDialog.close();documentAdminDialog?.showModal()}
  }catch(error){pdfWindow?.close();documentStatus.textContent=error.message}
});

document.querySelector('.document-admin-close')?.addEventListener('click',()=>documentAdminDialog?.close());
documentAdminDialog?.addEventListener('click',event=>{if(event.target===documentAdminDialog)documentAdminDialog.close()});

document.querySelector('#admin-add-user')?.addEventListener('click',async()=>{
  const email=document.querySelector('#admin-user-email').value;
  const role=document.querySelector('#admin-user-role').value;
  const documents=[...document.querySelectorAll('[name="admin-doc"]:checked')].map(input=>input.value);
  documentAdminStatus.textContent='Saving approved access…';
  try{const response=await fetch('/api/document-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'add',email,role,documents})});const data=await response.json();if(!response.ok)throw new Error(data.error);await renderAdminUsers(data.users||[]);documentAdminStatus.textContent='Approved access saved.'}catch(error){documentAdminStatus.textContent=error.message}
});

documentAdminList?.addEventListener('click',async event=>{
  const remove=event.target.closest('button[data-email]');if(!remove)return;
  documentAdminStatus.textContent='Removing approved access…';
  try{const response=await fetch('/api/document-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'remove',email:remove.dataset.email})});const data=await response.json();if(!response.ok)throw new Error(data.error);await renderAdminUsers(data.users||[]);documentAdminStatus.textContent='Approved access removed.'}catch(error){documentAdminStatus.textContent=error.message}
});

const enquiryDialog=document.querySelector('#enquiry-dialog');
function showEnquiry(){if(enquiryDialog&&!enquiryDialog.open)enquiryDialog.showModal()}
document.querySelector('.enquiry-open')?.addEventListener('click',showEnquiry);
document.querySelector('.enquiry-close')?.addEventListener('click',()=>enquiryDialog?.close());
enquiryDialog?.addEventListener('click',event=>{if(event.target===enquiryDialog)enquiryDialog.close()});
requestAnimationFrame(showEnquiry);

const heroVideo=document.querySelector('.hero-video-media');
const heroVideoPause=document.querySelector('.hero-video-pause');
const campusPause=document.querySelector('.campus-pause');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

function setHeroVideoPaused(paused){
  if(!(heroVideo instanceof HTMLVideoElement)||!heroVideoPause)return;
  if(paused)heroVideo.pause();else heroVideo.play().catch(()=>{});
  heroVideoPause.setAttribute('aria-pressed',String(paused));
  heroVideoPause.setAttribute('aria-label',paused?'Play hero video':'Pause hero video');
  heroVideoPause.querySelector('i')?.classList.toggle('fa-play',paused);
  heroVideoPause.querySelector('i')?.classList.toggle('fa-pause',!paused);
  const label=heroVideoPause.querySelector('span');
  if(label)label.textContent=paused?'Play video':'Pause video';
}

function setCampusPaused(paused){
  const marquee=document.querySelector('.campus-marquee');
  if(!marquee||!campusPause)return;
  marquee.classList.toggle('is-paused',paused);
  campusPause.setAttribute('aria-pressed',String(paused));
  campusPause.setAttribute('aria-label',paused?'Play campus gallery':'Pause campus gallery');
  campusPause.querySelector('i')?.classList.toggle('fa-play',paused);
  campusPause.querySelector('i')?.classList.toggle('fa-pause',!paused);
  const label=campusPause.querySelector('span');
  if(label)label.textContent=paused?'Play gallery':'Pause gallery';
}

heroVideoPause?.addEventListener('click',()=>setHeroVideoPaused(heroVideoPause.getAttribute('aria-pressed')!=='true'));
campusPause?.addEventListener('click',()=>setCampusPaused(campusPause.getAttribute('aria-pressed')!=='true'));
if(reducedMotion.matches){setHeroVideoPaused(true);setCampusPaused(true)}
if(heroVideo instanceof HTMLVideoElement){new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&!heroVideo.paused)heroVideo.pause()},{threshold:.05}).observe(heroVideo)}

const starTrack=document.querySelector('.star-track');
const moveStarTrack=direction=>{
  if(!starTrack)return;
  const card=starTrack.querySelector('.star-profile');
  const gap=parseFloat(getComputedStyle(starTrack).columnGap)||0;
  const distance=(card?.getBoundingClientRect().width||starTrack.clientWidth*.8)+gap;
  starTrack.scrollBy({left:direction*distance,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
};
document.querySelector('.star-prev')?.addEventListener('click',()=>moveStarTrack(-1));
document.querySelector('.star-next')?.addEventListener('click',()=>moveStarTrack(1));

const principalSlides=[...document.querySelectorAll('.principal-slide')];
const principalStatus=document.querySelector('.principal-status');
let principalIndex=0;
function showPrincipal(index){
  if(!principalSlides.length)return;
  principalIndex=(index+principalSlides.length)%principalSlides.length;
  principalSlides.forEach((slide,i)=>{
    const active=i===principalIndex;
    slide.classList.toggle('is-active',active);
    slide.setAttribute('aria-hidden',String(!active));
  });
  if(principalStatus)principalStatus.textContent=`${principalIndex+1} / ${principalSlides.length}`;
}
document.querySelector('.principal-prev')?.addEventListener('click',()=>showPrincipal(principalIndex-1));
document.querySelector('.principal-next')?.addEventListener('click',()=>showPrincipal(principalIndex+1));
showPrincipal(0);

const alumniTrack=document.querySelector('.alumni-track');
const moveAlumni=direction=>{
  if(!alumniTrack)return;
  const card=alumniTrack.querySelector('.alumni-card');
  const gap=parseFloat(getComputedStyle(alumniTrack).columnGap)||22;
  const distance=(card?.getBoundingClientRect().width||alumniTrack.clientWidth*.8)+gap;
  alumniTrack.scrollBy({left:direction*distance,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
};
document.querySelector('.alumni-prev')?.addEventListener('click',()=>moveAlumni(-1));
document.querySelector('.alumni-next')?.addEventListener('click',()=>moveAlumni(1));

// Class XII profiles are explicitly marked samples until the school supplies
// verified student names, exact scores and approved portraits.
const starProfileCopy=[
  ['Ananya Mehta','99.9%','Science stream · Consistent academic focus.'],
  ['Aarav Sharma','98.6%','Commerce stream · Thoughtful, disciplined progress.'],
  ['Meher Kapoor','98.4%','Humanities stream · Clear ideas and steady effort.'],
  ['Kabir Malhotra','98.2%','Science stream · Curiosity backed by commitment.'],
  ['Ira Bansal','98.0%','Commerce stream · Focused learning across subjects.'],
  ['Vihaan Gupta','97.9%','Humanities stream · Confident expression and insight.'],
  ['Myra Sethi','97.8%','Science stream · Precise thinking and perseverance.'],
  ['Arjun Khanna','97.7%','Commerce stream · Strong concepts and consistency.'],
  ['Aadhya Verma','97.6%','Humanities stream · Engaged learning with purpose.'],
  ['Reyansh Arora','97.5%','Science stream · Patient effort, strong outcomes.'],
  ['Saanvi Goel','97.4%','Commerce stream · Analytical and self-motivated.'],
  ['Rohan Nanda','97.2%','Humanities stream · Independent thought and rigour.']
];
document.querySelectorAll('.star-profile').forEach((profile,index)=>{
  const [name,score,description]=starProfileCopy[index]||['Demo student','97%+','Verified details required.'];
  const scoreNode=profile.querySelector('strong');
  const nameNode=profile.querySelector('h3');
  const descriptionNode=profile.querySelector('p');
  if(scoreNode)scoreNode.textContent=score;
  if(nameNode)nameNode.textContent=name;
  if(descriptionNode)descriptionNode.textContent=description;
});

