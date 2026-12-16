import {scenes,monthAt,illustration} from './seasons.mjs?v=1'

const preview = new URLSearchParams(location.search).get('month')
const root = document.documentElement
const scene = document.querySelector('#landscape')
function refresh() {
  const m = monthAt(new Date(), preview)
  const [names,sky,horizon,,,accent,fill,ground] = scenes[m-1]
  if (root.dataset.month !== String(m)) {
    root.dataset.month = m
    for(const [name,value] of Object.entries({sky,horizon,primary:accent,'primary-fill':fill,ground})){
      root.style.setProperty('--'+name,value)
    }
    scene.innerHTML = illustration(m)
    document.querySelector('meta[name="theme-color"]').content = sky
  }
  const lang = root.lang==='ko'?0:root.lang.startsWith('zh')?2:1
  document.querySelector('#monthName').textContent = lang===1
    ? new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(2020,m-1,1)) : m+(lang===0?'월':'月')
  document.querySelector('#sceneName').textContent = names[lang]
}
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']})
window.addEventListener('pageshow',refresh)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
// Recheck at midnight, even on a TV that stays on the same page.
function schedule() {
  refresh()
  const day = 86400000
  setTimeout(schedule, day - (Date.now()+9*3600000)%day + 50)
}
schedule()
