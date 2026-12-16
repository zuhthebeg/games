import {messages} from './messages.mjs?v=2'
const options=['ko','en','zh-TW']
const url=new URL(location.href)
let preferred=url.searchParams.get('lang')
try{preferred ||= localStorage.getItem('flagtrip_lang')||localStorage.getItem('portal_lang')}catch{}
const language=String(preferred||navigator.language||'en').toLowerCase()
export const locale=language.startsWith('zh')?'zh-TW':language.startsWith('ko')?'ko':'en'
const index=options.indexOf(locale)
export const t=(k,...args)=>(messages[k]?.[index]||k).replace(/\{(\d+)\}/g,(_,n)=>args[n])
document.documentElement.lang=locale
const picker=document.getElementById('lang')
picker.value=locale
picker.setAttribute('aria-label',['언어','Language','語言'][index])
picker.onchange=()=>{
 const next=new URL(location.href)
 next.searchParams.set('lang',picker.value)
 location.replace(next)
}
if(url.searchParams.has('lang')){
 try{localStorage.setItem('flagtrip_lang',locale);url.searchParams.delete('lang');history.replaceState(null,'',url)}catch{}
}
for(const el of document.querySelectorAll('[data-text]'))el.textContent=t(el.dataset.text)
for(const el of document.querySelectorAll('[data-label]'))el.setAttribute('aria-label',t(el.dataset.label))
const desc=document.querySelector('meta[name="description"]')
if(desc)desc.content=t('desc')
