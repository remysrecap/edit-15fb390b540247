// Welcome screen is interactive before the catalog and photo bundles arrive.
(()=>{
 if(!document.documentElement)return;
 const profile=document.getElementById('profile'),loading=document.getElementById('galleryLoading');
 const key='edit-15fb390b540247-profile';
 const startup=window.galleryStartup={};
 try{startup.name=sessionStorage.getItem(key)||localStorage.getItem(key)}catch{}
 const known=()=>['Mike','Gabby'].includes(startup.name);
 function choose(e){
  const name=e.target.closest('[data-user]')?.dataset.user;
  if(!['Mike','Gabby'].includes(name))return;
  e.stopPropagation();
  startup.name=name;
  try{sessionStorage.setItem(key,name);localStorage.setItem(key,name)}catch{}
  profile.close();
 }
 function guard(e){if(!known())e.preventDefault()}
 const cancel=()=>{
  profile.removeEventListener('click',choose);
  profile.removeEventListener('cancel',guard);
 };
 function slow(){
  document.getElementById('loadingMessage').textContent='Still loading your collection';
  const retry=document.getElementById('loadRetry');
  retry.href='./?refresh='+Date.now()+location.hash;
  retry.hidden=false;
 }
 const timer=setTimeout(slow,12000);
 startup.done=()=>{
  clearTimeout(timer);
  cancel();
  document.documentElement.removeAttribute('data-starting');
  loading.inert=true;
  loading.classList.add('complete');
  setTimeout(()=>loading.remove(),250);
  delete window.galleryStartup;
 };
 profile.addEventListener('click',choose);
 profile.addEventListener('cancel',guard);
 if(!known())profile.showModal();
})();
