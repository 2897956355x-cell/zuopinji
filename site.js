'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const {entries,profile}=archive
const groups=[
 ['film','影视广告','Film & Ads'],
 ['ai','AIGC 设计','AIGC'],
 ['graphic','平面设计','Graphics'],
 ['copy','广告文案','Copywriting'],
]
const studio=entries.filter(w=>w.group==='work'),detail=$('#detail'),large=$('#large')
const base=new URL('.',document.currentScript.src).href
const artworkURL=k=>base+'covers/'+k+'.webp?v=1225'
const image=k=>k.startsWith('art/')?artworkURL(k.slice(4)):base+'media/'+k+'.webp'
const video=k=>base+'films/'+k+'.mp4'
const number=n=>String(n).padStart(2,'0')
const time=d=>number(Math.floor(d/60))+':'+number(d%60)
const icon=k=>'<svg aria-hidden="true" class="'+(k==='play'?'':'line')+'"><use href="#'+k+'"/></svg>'
const fullTitle=w=>en?w.en:w.zh
const groupName=g=>g==='work'?lang('公司项目','Studio Work'):groups.find(n=>n[0]===g)[en?2:1]
const labels=(el,text)=>el.setAttribute('aria-label',text)
let en=false,folder='film',current,variant=0,slide=0,opener=null
const lang=(cn,english)=>en?english:cn
const student=()=>entries.filter(e=>e.group===folder)
const get=id=>entries.find(e=>e.id===id)
const getByClip=id=>entries.find(e=>e.videos.some(v=>v.key===id))
const fixed=$$('[data-en]')
for(const n of fixed)n.dataset.zh=n.textContent
const poster=w=>w.poster?artworkURL(w.poster):image(w.cover)
function artwork(w,hero=false){
 const img=src=>'<img draggable="false" alt="" '+(hero?(w.id==='ghost'?'fetchpriority="high"':''):'loading="lazy"')+' src="'+src+'">'
 const main=img(poster(w))
 if(w.id==='chicken')return '<span class="triptych">'+img(image('snow'))+main+img(image('snow_1'))+'</span>'
 if(w.id==='pmmi')return '<span class="doublebill">'+main+img(artworkURL(w.videos[1].poster))+'</span>'
 return main
}
function card(w,i){
 const count=w.videos.length,len=count>1?count+' '+lang('支影片','films'):count?time(w.videos[0].duration):'',
 read=w.group==='copy', t=fullTitle(w)
 const stamp=len?'<span class="length">'+icon('play')+len+'</span>':''
 let thumb=read?'<span class="cover pen"><span class="quote">“</span><span class="excerpt">'+w.note.split('\n').filter(Boolean).slice(0,3).join('\n')+'</span><em>0'+(i+1)+' ↗</em></span>':
 '<span class="cover">' +artwork(w)+'<span class="pop">'+icon(count?'play':'out')+'</span>'+stamp+'</span>'
 return '<button class="item" data-id="'+w.id+'" data-open="'+w.id+'"><span class="num">'+number(i+1)+'</span>'+thumb+'<span class="info"><strong>'+t+'</strong><span class="type">'+lang(w.type,w.kind)+'</span></span>' +stamp+'</button>'
}
function loadFolder(id){
 window.clearHover?.()
 folder=id
 $$('.folder').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===id))
 const list=student()

 $('#school').innerHTML=list.map(card).join('')
 labels($('#school'),groupName(id))
}
function populate(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title='作品集'
 labels($('#language'),lang('Switch to English','切换为中文'))
 fixed.forEach(el=>el.textContent=lang(el.dataset.zh,el.dataset.en))
 $('#email').href='mailto:'+profile.email
 $('#email').textContent=profile.email
 $('#professional').innerHTML=studio.map(card).join('')

 $('.folders').innerHTML=groups.map(([id,zh,eng],n)=>'<button aria-controls="school" data-tab="'+id+'" class="folder"><span>'+lang(zh,eng)+'</span><sup>'+number(entries.filter(w=>w.group===id).length)+'</sup></button>').join('')
 loadFolder(folder)

 window.renderLanguage?.()
}
function switchVersion(n,autoplay=true){
 const player=$('#player'), f=current.videos[n]
 if(!player||!f)return
 variant=n
 $$('.version').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 player.poster=f.poster?artworkURL(f.poster):n===0 ? poster(current) : image(f.key)
 player.style.setProperty('--shape',f.shape)
 player.src=video(f.key)
 player.setAttribute('aria-label',fullTitle(current)+' '+f.label[en?1:0])
 player.classList.toggle('vertical',f.shape<1)
 player.load()
 if(autoplay)player.play().catch(()=>{})
}
function stop(){
 const p=$('#player')
 if(p){p.ontimeupdate=null;p.onseeked=null;p.pause();p.removeAttribute('src');p.load()}
}
function buttons(w){
 const lib=entries.filter(e=>e.group===w.group),i=lib.indexOf(w),next=lib[(i+1)%lib.length],prev=lib[(i+lib.length-1)%lib.length]
 return '<div class="pager"><button class="prev" data-open="'+prev.id+'">'+icon('right')+'<span>'+lang('上一件','Previous')+'</span></button><button data-open="'+next.id+'"><span>'+lang('下一件','Next')+' · '+fullTitle(next)+'</span>'+icon('right')+'</button></div>'
}
function mount(){
 detail.scrollTop=0
 if(!detail.open){detail.showModal();window.openFromCard?.()}
 detail.scrollTop=0
 $('#detail [data-close]').focus({preventScroll:true})
}
function fileLink(id,replace=false){
 const hash='#work/'+id
 if(location.hash!==hash)history[replace?'replaceState':'pushState']({piece:true},'',hash)
}
function openProject(id,viaLink=false){
 const isReel=id==='reel',w=get(id)
 if(!isReel&&!w)return
 window.clearHover?.()
 if(!viaLink)fileLink(id,detail.open)
 if(!detail.open)opener=document.activeElement
 if(large.open)large.close()
 stop()
 if(isReel){openReel(!viaLink);return}
 current=w;slide=0
 const isText=w.group==='copy',n=w.videos.length
 $('#breadcrumb').textContent=groupName(w.group)+'   /   '+lang(w.type,w.kind)
 detail.className=isText?'reading':''
 const title='<h2 id="title">'+fullTitle(w)+'</h2>'
 let stage='',versions=''
 if(n){
  if(n>1)versions='<div class="versions">'+w.videos.map((f,i)=>'<button class="version" data-version="'+i+'">'+f.label[en?1:0]+'<span>'+time(f.duration)+'</span></button>').join('')+'</div>'
  stage='<div class="screen"><video id="player" playsinline controls preload="metadata"></video></div>'
 }else if(!isText){
  stage='<div class="still"><button class="prev round" data-shift="-1" aria-label="上一张 Previous">'+icon('right')+'</button><button class="expand" data-zoom aria-label="放大 Zoom"><img alt=""><i>'+icon('corner')+'</i></button><button class="round" data-shift="1" aria-label="下一张 Next">'+icon('right')+'</button></div>'
 }
 const meta='<div class="meta">'+(w.role?'<p>'+lang(w.role,w.credit)+'</p>':'')+(w.award?'<p class="award">✳ '+lang(w.award,w.prize)+'</p>':'')+'</div>'
 const copy='<div class="story">'+title+meta+'<p class="note" '+(isText?'lang="zh-CN"':'')+'>'+lang(w.note,w.description)+'</p></div>'
 const thumbs=isText?'':'<div class="photo-index"><span>'+lang(n?'剧照与设计稿':'图集',n?'Frames & artwork':'Gallery')+'</span><span id="position"></span></div><div class="thumbnails">'+w.images.map((k,i)=>'<button data-index="'+i+'" aria-label="'+lang('图片 ','Image ')+(i+1)+'"><img class="'+(k.startsWith("art/")?"poster-thumb":"")+'" src="'+image(k)+'" loading="lazy" alt=""></button>').join('')+'</div>'
 $('#body').innerHTML=versions+stage+(n||isText?copy+thumbs:thumbs+copy)+buttons(w)
 mount()
 if(!isText)showImage(0)
 if(n)switchVersion(0,!viaLink)
}
function openReel(auto){
 current=null;detail.className='preview'
 $('#breadcrumb').textContent=lang('公司项目   /   无声混剪 · 00:30','Studio Work   /   Silent montage · 00:30')
 $('#body').innerHTML='<div class="screen"><video id="player" src="'+video('preview')+'" controls playsinline poster="'+image('c06')+'"></video></div><div class="now"><div><small>'+lang('当前画面','Now showing')+'</small><h2 id="title"></h2></div><button id="original">'+lang('观看全片','Full film')+' '+icon('out')+'</button></div>'
 const p=$('#player'),refresh=()=>{
 if(!p.isConnected||!$('#original'))return
 let key=archive.reel.filter(c=>c[1]<=p.currentTime).at(-1)[0],w=getByClip(key)
 $('#title').textContent=fullTitle(w);$('#original').dataset.open=w.id
 }
 p.ontimeupdate=p.onseeked=refresh
 refresh();mount()
 if(auto)p.play().catch(()=>{})
}
function closeProject(){
 if(large.open)large.close()
 if(!detail.open)return
 stop();detail.close();$('#body').replaceChildren()
 if(opener?.isConnected)opener.focus?.({preventScroll:true})
 current=null
}
function dismiss(){
 if(large.open){large.close();return}
 if(history.state?.piece){history.back();return}
 history.replaceState(null,'',location.pathname+location.search+(current?.group&&current.group!=='work'?'#campus':'#studio'))
 closeProject()
}
function locationChanged(){
 const name=location.hash.slice(6)
 if(location.hash.startsWith('#work/')&&(name==='reel'||get(name))){
   const g=get(name)?.group
   if(g&&g!=='work'&&folder!==g)loadFolder(g)
   openProject(name,true)
 }else closeProject()
}
function showImage(i){
 if(!current?.images?.length)return
 const n=current.images.length
 slide=(i+n)%n
 const src=image(current.images[slide]),pos=number(slide+1)+' / '+number(n)
 const active=$('.expand img')
 if(active){active.src=src;active.alt=fullTitle(current)+' '+pos}
 $('#position').textContent=pos
 $$('.thumbnails button').forEach((e,j)=>e.setAttribute('aria-pressed',j===slide))
 $$('.still .round,#large [data-shift]').forEach(e=>e.hidden=n<2)
 const strip=$('.thumbnails'),item=$('[data-index="'+slide+'"]')
 strip.scrollLeft=item.offsetLeft-strip.clientWidth*.5+item.offsetWidth*.5
 if(large.open){
  $('.zoom img').src=src;$('.zoom img').alt=fullTitle(current)
  $('#count').textContent=pos;scale(false)
 }
}
function scale(on){
 $('.zoom').classList.toggle('fit',!on)
 $('#scale').textContent=on?lang('适应屏幕','Fit'):'100%'
 $('.zoom').scrollTo(0,0)
}
function enlarge(i=slide){
 if(!large.open)large.showModal()
 showImage(i)
}
document.addEventListener('click',evt=>{
 const el=evt.target.closest('button')
 if(!el){if([large,detail].includes(evt.target)&&evt.clientX!==0){const r=evt.target.getBoundingClientRect();if(evt.clientX<r.left||evt.clientX>r.right||evt.clientY<r.top||evt.clientY>r.bottom)dismiss()}return}
 const d=el.dataset
 if(d.open)return openProject(d.open)
 if(d.tab)return loadFolder(d.tab)
 if(d.view){window.clearHover?.();$('#professional').classList.toggle('list',d.view==='list');$$('[data-view]').forEach(e=>e.setAttribute('aria-pressed',e===el));return}
 if('close' in d)return dismiss()
 if('index' in d){if(current.videos.length||Number(d.index)===slide){$('#player')?.pause();enlarge(+d.index)}else showImage(+d.index);return}
 if('shift' in d)return showImage(slide+Number(d.shift))
 if('zoom' in d)return enlarge()
 if('version' in d)return switchVersion(+d.version)
 if(el.id==='scale')scale($('.zoom').classList.contains('fit'))
 if(el.id==='language'){en=!en;populate()}
})
for(const d of [detail,large])d.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
window.addEventListener('keydown',ev=>{
 if(ev.target?.tagName==='VIDEO'||!current||!detail.open)return
 if((large.open||!current.videos.length)&&['ArrowLeft','ArrowRight'].includes(ev.key))showImage(slide+(ev.key==='ArrowLeft'?-1:1))
})
$('.zoom img').onclick=()=>scale($('.zoom').classList.contains('fit'))
let start
document.addEventListener('touchstart',e=>{start=e.touches.length===1&&e.target.closest('.expand,.zoom.fit')?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!start)return
 const p=e.changedTouches[0],dx=p.clientX-start.clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>1.6*Math.abs(p.clientY-start.clientY))showImage(slide+(dx<0?1:-1))
 start=null
},{passive:true})
let timer
$('#copy').onclick=async function(){
 try{await navigator.clipboard.writeText(profile.email);this.textContent=lang('已复制','Copied')}
 catch{let r=document.createRange();r.selectNodeContents($('#email'));const s=getSelection();s.removeAllRanges();s.addRange(r)
 const ok=document.execCommand('copy');this.textContent=ok?lang('已复制','Copied'):lang('请手动复制','Copy manually')}
 clearTimeout(timer);timer=setTimeout(()=>this.textContent=lang('复制邮箱','Copy email'),2100)
}
function onScroll(){
 $('header').classList.toggle('compact',scrollY>80)
 let hash=''
 for(let a of $$('nav a'))if($(a.hash).getBoundingClientRect().top<innerHeight*.39)hash=a.hash
 for(let a of $$('nav a'))a.classList.toggle('active',hash===a.hash)
}
window.addEventListener('hashchange',locationChanged)
window.addEventListener('scroll',onScroll,{passive:true})
populate()
locationChanged()
onScroll()
