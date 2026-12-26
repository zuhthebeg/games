import {language} from './lang.mjs?v=chorus1'
const url=new URL(location.href)
let code=url.searchParams.get('lang')
try{code ||= localStorage.getItem('buzzer_lang')||localStorage.getItem('portal_lang')}catch{}
export const {t,canonical,choose,relay,lang}=language(code||navigator.language)
document.documentElement.lang=lang
const home=document.querySelector('.home')
document.title=t('뮤직버저')+' · '+t(home?'30초 노래 맞히기':'대결')
const picker=document.createElement('select')
picker.id='lang'
picker.setAttribute('aria-label','Language')
for(const [v,name] of [['ko','한국어'],['en','English'],['zh-TW','繁體中文']])picker.add(new Option(name,v))
picker.value=lang
try{if(url.searchParams.has('lang'))localStorage.setItem('buzzer_lang',lang)}catch{}
if(!home&&url.searchParams.has('lang')){
 url.searchParams.delete('lang')
 history.replaceState(null,'',url)
}
picker.onchange=()=>{
 try{localStorage.setItem('buzzer_lang',picker.value)}catch{}
 url.searchParams.set('lang',picker.value)
 location.replace(url.href)
}
for(const el of document.querySelectorAll('p,small,button,h2,label,.tag,#info,.cta')){
 if(!el.children.length)el.textContent=t(el.textContent)
}
for(const attr of ['alt','placeholder','aria-label']){
 for(const el of document.querySelectorAll('['+attr+']'))el.setAttribute(attr,t(el.getAttribute(attr)))
}
if(home){
 document.querySelector('h1').innerHTML=choose('뮤직<span>버저</span>','Music <span>Buzzer</span>','音樂<span>搶答</span>')
 document.querySelector('a.cta').href='room.html?lang='+lang
}else{
 document.querySelector('header a').textContent='♫ '+t('뮤직버저')
 document.querySelector('#topic').value=t('타이틀곡')
}
document.querySelector('header').append(picker)
