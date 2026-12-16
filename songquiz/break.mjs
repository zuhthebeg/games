// Only the DJ page loads the H5 SDK. Missing SDK / no fill must not block a room.
export function initBreak(){
  let ready=false
  const queue=window.adsbygoogle=window.adsbygoogle||[]
  const script=document.createElement('script')
  script.crossOrigin='anonymous'
  script.async=true
  script.dataset.adClient='ca-pub-6634731722045607'
  script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+script.dataset.adClient
  try{
    queue.push({sound:'on',onReady:()=>{ready=true}})
    document.head.append(script)
  }catch{}
  return done=>{
    if(!ready||document.hidden){done();return}
    let finished=false
    function finish(){if(!finished){finished=true;done()}}
    try{
      window.adsbygoogle.push({type:'next',name:'music-buzzer-halftime',
        beforeAd:()=>{},afterAd:finish,adBreakDone:finish})
    }catch{finish()}
  }
}
