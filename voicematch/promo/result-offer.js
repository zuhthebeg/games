// Arm only on new analysis, never on result restoration or locale changes.
(()=>{
  const byId=id=>document.getElementById(id);
  const modal=byId('result-offer'),video=byId('offer-video'),cta=byId('offer-go');
  if(!modal || typeof modal.showModal!=='function')return;
  const key='vm:next-offer';
  let memory='animal',armed=false,lastY=0,until=0,touchY=null;
  const read=()=>{try{return localStorage.getItem(key)||memory}catch{return memory}};
  const save=next=>{memory=next;try{localStorage.setItem(key,next)}catch{}};
  const copy={
    ko:['동물상 판독기','내 여행 연감 만들기','다시 보지 않기','닫기','AI 인물 · 변신 예시','가상 여행 기록'],
    en:['Find my animal face','Make my travel yearbook','Don’t show again','Close','AI portrait · demo','Sample trips'],
    tw:['測測我的動物臉','製作我的旅行年鑑','不再顯示','關閉','AI 人像變身範例','旅行紀錄範例'],
    ja:['動物顔を診断する','旅の記録をまとめる','今後表示しない','閉じる','AI人物の変身例','旅行記録の例'],
    es:['Ver mi cara animal','Crear mi diario de viajes','No volver a mostrar','Cerrar','Ejemplo con retrato de IA','Viajes de ejemplo'],
    pt:['Ver meu animal','Criar meu diário de viagem','Não mostrar novamente','Fechar','Exemplo com rosto de IA','Viagens de exemplo'],
    id:['Cek wajah hewanku','Buat jurnal perjalananku','Jangan tampilkan lagi','Tutup','Contoh wajah AI','Contoh perjalanan']
  };
  const blocked=()=>document.hidden||byId('s-result').classList.contains('hidden')||
    document.querySelector('#lb-modal,#al-modal,#reward-modal,.ft-modal:not(.hidden),dialog[open]')||
    document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  function open(){
    if(!armed||read()==='off'||blocked())return;
    const travel=read()==='travel',lang=LANG;
    const strings=copy[lang]||copy.en;
    const dest=new URL(byId(travel?'xpromo2':'xpromoAnimal').href);
    dest.searchParams.set('utm_source','voicematch');
    dest.searchParams.set('utm_medium','result_video');
    cta.href=dest.href;cta.textContent=strings[travel?1:0]+' ↗';
    byId('offer-dismiss').textContent=strings[2];
    byId('offer-close').setAttribute('aria-label',strings[3]);
    byId('offer-demo').textContent=strings[travel?5:4];
    byId('offer-title').textContent=byId(travel?'xpromo2-t':'animal-title').textContent;
    const locale=['ko','ja','tw'].includes(lang)?lang:'en';
    const file=travel?'travel':'fox-'+locale;
    video.src='/voicematch/promo/'+file+'.mp4';
    video.poster='/voicematch/promo/'+(travel?'travel':'fox')+'.webp';
    video.muted=true;
    modal.showModal();armed=false;save(travel?'animal':'travel');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});
  }
  const close=()=>{if(modal.open)modal.close()};
  byId('offer-close').onclick=close;
  byId('offer-dismiss').onclick=()=>{save('off');close()};
  cta.addEventListener('click',close);
  modal.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load()});
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  window.addEventListener('storage',e=>{if(e.key===key&&e.newValue==='off'){armed=false;close()}});
  window.addEventListener('pagehide',()=>{armed=false;close()});
  window.vmResultOffer=ready=>{
    armed=ready&&read()!=='off';until=0;touchY=null;lastY=scrollY;
    if(!ready)close();
  };
  function intent(e,down){
    if(!armed||!e.isTrusted)return;
    until=down&&!blocked()?performance.now()+1800:0;
  }
  window.addEventListener('wheel',e=>intent(e,e.deltaY>0),{passive:true});
  window.addEventListener('touchstart',e=>{touchY=e.touches[0]?.clientY;until=0},{passive:true});
  window.addEventListener('touchmove',e=>{
    const y=e.touches[0]?.clientY;
    if(touchY!=null)intent(e,y<touchY);
    touchY=y;
  },{passive:true});
  window.addEventListener('keydown',e=>intent(e,!e.target.closest?.('button,summary,a,input,select,textarea,[contenteditable=true]')&&['End','ArrowDown','PageDown',' '].includes(e.key)&&!e.shiftKey));
  window.addEventListener('scroll',()=>{
    if(!armed)return;
    const down=scrollY>lastY;lastY=scrollY;
    if(!down||performance.now()>until)return;
    const page=document.scrollingElement;
    if(scrollY>0&&page.scrollHeight-page.clientHeight-scrollY<=8)open();
  },{passive:true});
})();
