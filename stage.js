'use strict'
;(()=>{
 const stage=$('.stage'),home=$('#home'),deck=$('#deck'),name=$('.identity'),label=$('.chapter-label'),caption=$('.caption'),short=$('#shortlist'),ring=$('#vortex'),scroll=$('.scroll'),tip=$('.dragtip'),meter=$('.meter'),controls=$('.controls'),reel=$('#reel')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)')
 const grid=$("#studio"),gallery=$("#professional")
 const N=studio.length,clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x)),mod=x=>((x%N)+N)%N,wrap=x=>mod(x+N/2)-N/2
 const ease=x=>x*x*(3-2*x),step=(a,b,x)=>ease(clamp((x-a)/(b-a))),lerp=(a,b,k)=>a+(b-a)*k
 const cards=studio.map((w,i)=>{
   const b=document.createElement('button')
   b.className='panel';b.dataset.open=w.id
   b.innerHTML=artwork(w,true)+'<span class="pop">'+icon('play')+'</span>'
   deck.append(b)
   return b
 })
 meter.lastElementChild.textContent=number(N)
 // The grid is visible through the aperture before the outer circle clears.
 const mosaic=document.createElement('div')
 mosaic.className='mosaic'
 const tiles=cards.map(b=>{
   const tile=b.cloneNode(true)
   tile.tabIndex=-1
   tile.className='tile'
   tile.querySelector('.pop').remove()
   mosaic.append(tile)
   return tile
 })
 stage.insertBefore(mosaic,deck)
 let width,height,size,portrait,progress=0,chosen=0,position=0,goal=0,auto=0,active=-1,last=0,frame=0,drag=null,ignore=0,px=0,py=0,tx=0,ty=0
 let layout=[],prevView="",intro=performance.now(),hover=null,hoverTimer,hoverVideo,origin=null
 const run=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 function measure(){
   const gr=grid.getBoundingClientRect()
   layout=Array.from(gallery.querySelectorAll('.cover'),el=>{
     const r=el.getBoundingClientRect()
     return {x:r.left+r.width/2,y:r.top-gr.top+r.height/2,width:r.width}
   })
   run()
 }
 new ResizeObserver(measure).observe(gallery)
 document.fonts.ready.then(measure)
 function resize(){
   width=stage.clientWidth;height=stage.clientHeight;portrait=width<=height
   scrollUnit=Math.max(1,(home.offsetHeight-height)/4)
   size=portrait?Math.min(width*.77,height*.54):Math.min(width*.354,height*.592)
   for(const el of [...cards,...tiles,...layers.flat()])el.style.width=size+'px'
   measure()
 }
 function captionFor(i,force=false){
   if(i===active&&!force)return
   active=i
   const w=studio[i]
   nowPlaying.textContent='FILM   '+number(i+1)+'  /  '+number(N)
   filmTitle.textContent=fullTitle(w)
   duration.textContent=w.videos.length>1?lang(w.videos.length+' 支影片',w.videos.length+' films'):time(w.videos[0].duration)
   if(!reduce.matches&&!force)slate.animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:415,easing:'cubic-bezier(.23,.76,.31,1)'})
   caption.dataset.open=w.id
   caption.firstElementChild.textContent=fullTitle(w)
   if(!reduce.matches&&!force)caption.firstElementChild.animate([{opacity:.12,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
   meter.firstElementChild.textContent=number(i+1)
   meter.style.setProperty('--percent',(i+1)/N)
   Array.from(short.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 }
 window.renderLanguage=()=>{
   cards.forEach((b,i)=>{for(const el of [b,tiles[i]])labels(el,lang('播放 ','Play ')+fullTitle(studio[i]))})
   short.innerHTML=studio.map((w,i)=>'<button data-go="'+i+'"><small>'+number(i+1)+'</small><span>'+fullTitle(w)+'</span></button>').join('')
   captionFor(Math.max(active,0),true)
   run()
 }
 function hide(el,alpha){
   el.style.opacity=alpha
   el.style.visibility=alpha<.015?'hidden':'visible'
   el.style.pointerEvents=alpha>.52?'auto':'none'
 }
 // All motion is reversible. Scroll remains native, only the camera is damped.
 const tau=Math.PI*2,deg=180/Math.PI,pi=Math.PI
 const smooth=(from,to,x)=>{const z=clamp((x-from)/(to-from));return z*z*z*(10+z*(-15+z*6))}
 const spring=(state,target,frequency,dt)=>{
   const gap=state.x-target,impulse=state.v+frequency*gap,p=Math.exp(-frequency*dt)
   state.x=target+(gap+impulse*dt)*p
   state.v=(state.v-impulse*frequency*dt)*p
   if(Math.abs(state.x-target)<.00003&&Math.abs(state.v)<.001){state.x=target;state.v=0}
   return state.x
 }
 const camera={x:0,v:0},track={x:0,v:0}
 let scrollUnit=0,initialized=false,rest=0,lean=0,spinClock=0,activeCue=-1,cuedAt=0
 const shade=document.createElement('div')
 shade.className='iris'
 const tunnel=document.createElement('div')
 tunnel.className='tunnel'
 tunnel.setAttribute('aria-hidden','true')
 const layers=[0,1].map(row=>studio.map((w,i)=>{
   const el=document.createElement('img')
   el.decoding='async';el.draggable=false;el.alt=''
   el.src=image(w.images?.[row+1]||w.cover)
   tunnel.append(el)
   return el
 }))
 stage.insertBefore(shade,deck);stage.insertBefore(tunnel,deck)
 const slate=document.createElement('div')
 slate.className='film-note'
 slate.innerHTML='<span class="take"><i></i><b></b></span><span class="film-title"></span><span class="duration"></span>'
 label.append(slate)
 const nowPlaying=slate.querySelector('b'),filmTitle=slate.querySelector('.film-title'),duration=slate.querySelector('.duration')
 const kicker=name.querySelector('p'),wordmark=name.querySelector('h1')
 const reelType=ring.querySelector('em'),reelSwitch=ring.querySelector('i'),reelTime=ring.querySelector('small')
 const shotData={
   ghost:['c06',25],banquet:['c12',43],drop:['c09',30.5],overwatch:['c13',71],delta:['c14',97],pmmi:['c02',2],
   hearth:['c10',8],hex:['c03',14],chicken:['c01',6],festival:['c08',14],flash:['c05',.9]
 }
 let scene=null
 function dismissScene(){
   activeCue=-1
   if(!scene)return
   const old=scene
   scene=null
   slate.classList.remove('live')
   old.pause();old.classList.remove('ready')
   setTimeout(()=>{old.remove();old.removeAttribute('src');old.load()},320)
 }
 function cue(i){
   const w=studio[i]
   if(!w||scene||detail.open||reduce.matches||document.hidden||!w.videos.length)return
   const [key,startAt]=shotData[w.id]||[w.videos[0].key,1]
   const clip=scene=document.createElement('video')
   clip.setAttribute('aria-hidden','true')
   clip.className='hoverfilm inset-shot'
   clip.setAttribute('muted','');clip.muted=true
   clip.playsInline=true;clip.disablePictureInPicture=true
   clip.preload='metadata'
   cards[i].append(clip)
   clip.onloadedmetadata=()=>{
     if(clip!==scene)return
     clip.currentTime=Math.min(startAt,Math.max(0,clip.duration-3))
     clip.play().catch(()=>{if(clip===scene)clip.classList.remove('ready')})
   }
   clip.onplaying=()=>{
     if(clip!==scene)return
     clip.classList.add('ready');slate.classList.add('live')
   }
   clip.ontimeupdate=()=>{
     if(clip!==scene)return
     if(clip.currentTime>=startAt+5.4){
       clip.classList.remove('ready')
       if(clip.currentTime>=startAt+6){clip.pause();slate.classList.remove('live')}
     }
   }
   clip.src=video(key)
 }
 function preview(t,now,center){
   const locked=t>.875&&t<1.865&&Math.abs(wrap(chosen-center))<.103
   if(!locked||drag||detail.open||document.hidden||reduce.matches){
     if(scene||activeCue!==-1)dismissScene()
     return
   }
   if(activeCue!==center){
     dismissScene();clearHover();activeCue=center;cuedAt=now
   }
   if(!scene&&now-cuedAt>435&&Math.abs(camera.v)<.36)cue(center)
   else if(!scene)run()
 }
 function renderDepth(t,turn,R,dx,dy){
   const inLight=step(2.27,2.83,t),outLight=1-step(3.16,3.61,t)
   const glow=inLight*outLight
   shade.style.opacity=glow
   shade.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+(1+step(2.99,3.49,t)*2.1)+')'
   tunnel.style.visibility=glow>0?'visible':'hidden'
   if(!glow)return
   for(let j=0;j<2;j++){
     const appear=step(2.29+.08*j,2.83+.04*j,t)
     const travel=step(2.87+j*.09,3.51+j*.065,t)
     const radius=R*(j?.404:.647)*(.33+.67*appear)*Math.exp(travel*1.18)
     const rot=turn*(j?.42:.72)-.7*j+.29+travel*(j?.67:1)
     const alpha=appear*(1-step(3.205+.062*j,3.45+.038*j,t))*(j?.34:.65)
     for(let i=0;i<N;i++){
       const b=layers[j][i],a=i*tau/N+rot
       const x=width/2+dx*(j+1.3)+Math.sin(a)*radius,y=height/2+dy*(j+1.3)+Math.cos(a)*radius
       const z=radius*(.583-.015*j)*Math.min(1,9/N)/size
       b.style.transform=place(x,y,z,-a*deg,0,27+6*j)
       b.style.opacity=alpha*(.86+.14*Math.cos(a))
     }
   }
 }
 function place(x,y,z,rz,ry,rx=0){
   return 'translate3d('+(x-size*.5)+'px,'+(y-size*9/32)+'px,0) perspective('+size*2.3+'px) rotateZ('+rz+'deg) scale('+z+') rotateY('+ry+'deg) rotateX('+rx+'deg)'
 }
 function resolveGrid(t,raw){
   const show=t>3.06
   mosaic.style.display=show?'block':'none'
   if(!show)return
   const w=width,h=height,s=size
   for(let i=0;i<N;i++){
     const target=layout[i]
     if(!target)continue
     const row=i<3?0:i<5?1:2+Math.floor((i-5)/3),col=i<3?i:i<5?i-2.5:(i-5)%3
     const delay=Math.hypot(row-1.5,col-1)
     const spread=step(3.105+delay*.045,3.512+delay*.026,t)
     const dock=smooth(3.414+(row+col)*.009,3.926,t)
     const block=Math.min(w*.30,h*.38)*(.24+.76*spread)
     const x=w/2+(col-1)*block*1.034,y=h/2+(row-1.5)*block*.601
     const xx=lerp(x,target.x,dock)
     const yy=lerp(y,target.y,dock)+smooth(3.627,3.932,t)*(4-raw)*scrollUnit
     const zoom=lerp(block,target.width,dock)/s
     const b=tiles[i],alpha=spread*(1-step(3.94,3.985,t))
     b.style.transform=place(xx,yy,zoom,(1-spread)*((col-1)*9-(row-1.5)*5),(1-spread)*18*(1-col),(1-spread)*(row-1.5)*14)
     b.style.opacity=alpha;b.style.pointerEvents=alpha>.52?'auto':'none'
   }
 }
 function draw(now){
   frame=0
   if(!height||!width||document.hidden||detail.open)return
   const dt=last&&now-last<78?clamp((now-last)/1000,.001,.047):.015
   last=now
   const w=width,h=height,s=size,r=reduce.matches
   const raw=r?0:clamp(scrollY/scrollUnit,0,4)
   if(!initialized||r){camera.x=raw;camera.v=0;initialized=true}
   const goalDiff=Math.abs(raw-camera.x)
   const follow=spring(camera,raw,18.8+Math.min(goalDiff*12,12),dt)
   // The last few pixels meet the live library at its measured scroll position.
   const t=progress=clamp(lerp(follow,raw,step(3.58,4,raw)),0,4)
   const mode=r?'simple':t>=3.985?'end':t>3?'landing':'live'
   if(mode!==prevView){home.dataset.mode=prevView=mode}
   grid.style.opacity=r||mode==='end'?1:step(3.68,3.935,t)
   gallery.style.opacity=r||mode==='end'?1:step(3.81,3.979,t)
   if(mode==='end'){
     if(scene)dismissScene()
     camera.x=raw;camera.v=0;last=0;return
   }
   const elapsed=now-intro,entering=!r&&elapsed<1310&&t<.48
   if(drag||r){track.x=r?goal:position;track.v=0}
   else spring(track,goal,15.9+Math.min(4,Math.abs(track.x-goal)*1.65),dt)
   position=track.x
   const k=1-Math.exp(-dt*9)
   px=lerp(px,tx,k);py=lerp(py,ty,k)
   lean=lerp(lean,clamp(camera.v,-2.2,2.2),k)
   const moving=drag?.moved||Math.abs(camera.v)>.04||Math.abs(track.v)>.18||goalDiff>.0015
   stage.classList.toggle('in-motion',!!moving)
   const canRest=!r&&t>2.18&&t<3.54&&!detail.open
   rest=lerp(rest,canRest&&!ring.matches(':hover')&&!deck.querySelector('.panel:hover')?1:0,k)
   spinClock+=rest*dt*.19
   if(entering||(!drag&&track.x!==goal)||camera.x!==raw||Math.abs(px-tx)+Math.abs(py-ty)>.001||Math.abs(lean)>.001||canRest)run()
   const axis=step(0,.54,t)
   const coil=step(2.14,2.865,t)
   auto=step(1.032,1.389,t)+step(1.425,1.794,t)
   chosen=position+auto
   const center=mod(Math.round(chosen))
   captionFor(center)
   preview(t,now,center)
   const showname=1-step(.261,.665,t),focus=step(.565,.94,t)*(1-step(1.789,2.06,t))
   const showcaption=1-step(.012,.357,t)+(portrait?focus:0)
   name.style.opacity=showname;stage.classList.toggle('top',t<.184)
   name.style.transform='translate3d('+(-px*5-(1-showname)*w*.086)+'px,'+((showname-1)*h*.126-py*4)+'px,0)'
   wordmark.style.transform='scale('+(1-.157*axis)+')'
   kicker.style.opacity=1-step(.055,.335,t)
   hide(label,focus);hide(short,focus)
   const playAlpha=step(1.949,2.244,t)*(1-step(3.016,3.32,t))
   hide(ring,playAlpha)
   const float=1-step(2.291,2.712,t),lift=(portrait?.195:.209)*h
   ring.style.transform='translate3d(0,'+(-lift*float+(1-playAlpha)*h*.034)+'px,0) scale('+(1+.515*step(3.02,3.31,t))+')'
   reelType.style.transform='scale('+(1+float*(portrait?1.24:1.05))+')'
   reelSwitch.style.transform='translateY('+(-float*h*.035)+'px)'
   reelTime.style.transform='translateY('+(float*h*.034)+'px)'
   reelTime.style.letterSpacing=(.035+.15*float)+'em'
   label.style.transform='translate3d('+((focus-1)*62)+'px,'+((1-focus)*18)+'px,0)'
   short.style.transform='translate3d('+((1-focus)*50)+'px,0,0)'
   hide(caption,showcaption)
   const cy=(portrait?.52:.558)*h,baseY=cy+s*.28125+clamp(h*.055,24,78)
   caption.style.top=(portrait?lerp(baseY,.732*h,axis):baseY)+'px'
   const currLink=r||t>=2.37?'#studio':t<.8?'#focus':'#orbit'
   if(scroll.getAttribute('href')!==currLink)scroll.href=currLink
   const fade=1-step(1.919,2.278,t)
   hide(reel,fade*(1-step(.28,.75,t)));hide(controls,fade);hide(scroll,1-step(3,3.295,t))
   const toCorner=portrait?0:step(2.23,2.6,t)
   scroll.style.transform='translate3d('+((w*.444-62)*toCorner)+'px,0,0)'
   const instruction=t>=2.37||r?lang('公司项目','Studio work'):lang('向下滚动','Scroll to explore')
   if(scroll.firstElementChild.textContent!==instruction)scroll.firstElementChild.textContent=instruction
   const R=Math.min(w*(portrait?.373:.396),h*(portrait?.346:.455))
   const turn=-1.46*step(2.19,2.997,t)-1.49*step(2.751,3.571,t)+.38*Math.sin(spinClock)+px*.042
   const drawX=px*w*.014*coil,drawY=py*h*.01*coil
   renderDepth(t,turn,R,drawX,drawY)
   resolveGrid(t,raw)
   const front=Math.exp(step(2.951,3.549,t)*1.28)
   for(let i=0;i<N;i++){
     const card=cards[i],d=wrap(i-chosen),a=Math.abs(d),dir=Math.sign(d),f=Math.min(a,1),after=Math.max(0,a-1)
     const late=d*.0205,along=step(.017+late,.503+late,t)
     const head=1-step(.01,.52,t)
     const open=step(.373+late,.94+late,t)
     const flat=step(1.798-late*.52,2.237-late*.52,t)
     // Start on a bowed track. Unspool on a slant before opening into two banks.
     const arcX=dir*s*(f*.929+after*.606),arcY=cy-h/2+s*(f*.074+after*.154)
     const arcSize=s*(1-f*.192-Math.min(2.2,after)*.163)
     const stripWidth=portrait?Math.min(w*.306,h*.29):Math.min(.158*w,.248*h)
     const path=d*stripWidth*1.055
     const swing=Math.sin(Math.PI*along)
     let x=lerp(arcX,path,along)+swing*s*.217
     let y=lerp(arcY,-path*.207,along)-swing*h*.066
     let scale=lerp(arcSize,stripWidth,along)
     let yaw=lerp(dir*(f*31+after*10),-5,along)+swing*12
     let tilt=lerp(dir*(f*5.2+after*6),-11.6,along)-swing*5
     let pitch=-6*swing
     if(entering){
       const u=clamp((elapsed-63*Math.min(3,a)-30*d)/945)
       const wave=(1-u)**4*head
       y+=wave*h*.55;x-=wave*s*.62;tilt-=wave*22;scale*=1-.34*wave
     }
     // Pull each film forward along a continuous path, then return it to the far bank.
     const near=1-step(0,.982,a),rise=1-(1-f)**1.62
     const anchor=portrait?Math.min(w*.774,h*.595):Math.min(w*.377,h*.717)
     const sizes=Math.min(w*(portrait?.325:.174),h*.333)
     const fx=dir*(portrait?w*(.366*rise+.068*after):w*(.197*rise+.07*after))
     const fy=-dir*h*(portrait?.143*rise+.069*after:.161*rise+.059*after)
     const tyaw=(1-near)*(d<0?-55:34)
     const ttilt=(1-near)*(d<0?22:12)
     x=lerp(x,fx,open);y=lerp(y,fy,open)
     scale=lerp(scale,lerp(sizes*(1-.094*after),anchor,near),open)
     yaw=lerp(yaw,tyaw,open)-17*Math.sin(open*pi)*dir
     tilt=lerp(tilt,ttilt,open)+5*Math.sin(open*pi)*dir
     pitch=lerp(pitch,-dir*(1-near)*11,open)
     // Bend an open strip into a ring. Every normal follows the same curve as its centre.
     const bend=smooth(2.13+late*.5,2.861+late*.48,t)
     const radius=R*front
     const spacing=Math.min(w*(portrait?.258:.154),h*.24)
     const angle=d*tau/N*bend
     const reach=lerp(spacing*1.034*N/tau,radius,bend)
     const curveX=reach*(d*tau/N)*(Math.abs(angle)>.0001?Math.sin(angle)/angle:1)
     const curveY=radius*(Math.cos(angle)-1+bend)+h*.051*(1-bend)
     const turnAngle=turn*coil
     const roll=Math.cos(turnAngle),twist=Math.sin(turnAngle)
     const rx=curveX*roll+curveY*twist,ry=curveY*roll-curveX*twist
     x=lerp(x,rx,flat);y=lerp(y,ry,flat)
     const blossom=lerp(spacing*(.962+.041*Math.min(3,a)),radius*.59*Math.min(1,9/N),bend)
     scale=lerp(scale,blossom,flat)
     yaw=lerp(yaw,clamp(-d*9,-33,33)*(1-bend),flat)
     pitch=lerp(pitch,25*bend,flat)
     tilt=lerp(tilt,-(angle+turnAngle)*deg,flat)
     if(!r){
       const force=lean*(1-coil)
       x+=px*s*.014*(1+a*.45)*(1-coil)+drawX
       y+=py*s*.012*(1+a*.45)*(1-coil)+drawY
       yaw+=(px*2.65+force*3.8)*(1-coil)
       pitch-=py*1.9*(1-coil)
       tilt-=force*1.4
     }
     const alpha=lerp(1-step(N/2-.43,N/2,a),1,coil)*(1-step(3.304,3.545,t))
     const shown=alpha>.001&&Math.abs(x)<w*.5+scale*.8&&Math.abs(y)<h*.5+scale*.8
     card.style.visibility=shown?'visible':'hidden'
     card.style.opacity=alpha
     card.style.pointerEvents=t>3.38||alpha<.24?'none':'auto'
     const ti=(t<3.36&&(center===i||coil===1))?0:-1
     if(card.tabIndex!==ti)card.tabIndex=ti
     card.style.zIndex=String(100-Math.round(a*10))
     if(shown)card.style.transform=place(x+w/2,y+h/2,scale/s,tilt,yaw,pitch)
   }
 }
 function move(delta){
   clearHover();stage.classList.add("used")
   goal=Math.round(goal+delta)
   run()
 }
 window.addEventListener('resize',resize)
 reduce.addEventListener('change',resize)
 window.addEventListener('scroll',()=>{clearHover();run()},{passive:true})
 stage.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-move'))move(+b.dataset.move)
   if(b.hasAttribute('data-go')){clearHover();if(+b.dataset.go===active){openProject(studio[active].id);return}goal+=wrap(+b.dataset.go-goal-auto);run()}
 })
 window.addEventListener('keydown',e=>{
   if(detail.open||large.open||progress>2.15||scrollY>home.offsetHeight-height*.6||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();move(e.key==='ArrowLeft'?-1:1)
 })
 deck.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||progress>2.15)return
   clearHover()
   drag={id:e.pointerId,start:position,x:e.clientX,y:e.clientY,t:e.timeStamp,last:e.clientX,v:0,moved:false}
 })
 deck.addEventListener('dragstart',e=>e.preventDefault())
 deck.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved){
     if(Math.abs(dx)<6)return
     if(e.pointerType!=='mouse'&&Math.abs(dx)<Math.abs(dy)){drag=null;return}
     drag.moved=true;stage.classList.add("used")
     deck.setPointerCapture(e.pointerId);deck.classList.add('moving')
   }
   if(e.pointerType==='touch')tip.style.visibility='hidden'
   else{tip.style.visibility='visible';tip.style.transform='translate('+e.clientX+'px,'+(e.clientY-36)+'px)'}
   drag.v=(e.clientX-drag.last)/Math.max(8,e.timeStamp-drag.t)
   drag.t=e.timeStamp;drag.last=e.clientX
   position=goal=drag.start-dx/(size*(portrait?.83:.72));track.x=position;track.v=0;run()
 })
 function finish(e){
   if(e.type==="lostpointercapture" && e.target!==deck)return
   if(!drag||e.pointerId!==drag.id)return
   if(drag.moved){
     const speed=e.timeStamp-drag.t<100?drag.v:0
     let next=Math.round(position-clamp(speed*.29,-.8,.8))
     if(Math.abs(e.clientX-drag.x)>Math.min(60,size*.18)&&next===Math.round(drag.start))next-=Math.sign(e.clientX-drag.x)
     track.x=position;track.v=clamp(-speed*1000/(size*(portrait?.83:.72)),-3.8,3.8)
     goal=next
     ignore=performance.now()+260
     deck.classList.remove('moving')
   }
   drag=null;run()
 }
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,finish)
 deck.addEventListener('click',e=>{if(e.detail&&performance.now()<ignore){e.preventDefault();e.stopPropagation()}},true)
 stage.addEventListener('pointermove',e=>{
   if(!fine.matches||reduce.matches||drag)return
   tx=2*e.clientX/width-1;ty=2*e.clientY/height-1;run()
 })
 stage.addEventListener('pointerleave',()=>{tx=ty=0;run()})
 function clearHover(){
   clearTimeout(hoverTimer);hover=null
   if(hoverVideo){const v=hoverVideo;hoverVideo=null;v.pause();v.remove();v.removeAttribute('src');v.load()}
 }
 window.clearHover=()=>{clearHover();dismissScene()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearHover();dismissScene()}else{last=0;run()}})
 new MutationObserver(()=>{if(detail.open){dismissScene();clearHover()}else{last=0;run()}}).observe(detail,{attributes:true,attributeFilter:['open']})
 document.addEventListener('pointermove',e=>{
   if(!fine.matches||reduce.matches||drag||detail.open||e.pointerType!=='mouse')return
   const b=e.target.closest('.panel,.item')
   if(b===hover)return
   clearHover()
   if(!b||b.matches('.panel')&&(progress>.52||stage.classList.contains("in-motion")))return
   const entry=get(b.dataset.open),file=entry?.videos[0]
   if(!file)return
   hover=b
   hoverTimer=setTimeout(()=>{
     if(!b.isConnected||!b.matches(':hover')||detail.open||drag||hover!==b)return
     const v=hoverVideo=document.createElement('video')
     v.className='hoverfilm';v.muted=true;v.loop=true;v.playsInline=true
     v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true
     ;(b.querySelector('.cover')||b).append(v)
     v.onloadedmetadata=()=>{if(v===hoverVideo)v.currentTime=Math.min(v.duration*.155,8.2)}
     v.onplaying=()=>{if(v===hoverVideo)v.classList.add('ready')}
     v.src=video(file.key);v.play().catch(()=>{})
   },620)
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',clearHover)
 window.addEventListener('blur',clearHover)
 document.addEventListener('click',e=>{
   const launch=e.target.closest('[data-open]')
   origin=launch&&!detail.open?(launch.querySelector('.cover')||launch).getBoundingClientRect():null
 },true)
 window.openFromCard=()=>{
   if(!origin||reduce.matches)return
   const dx=origin.x+origin.width/2-width/2,dy=origin.y+origin.height/2-height/2
   const z=clamp(origin.width/detail.offsetWidth,.26,.78)
   detail.animate([{opacity:.1,transform:'translate('+dx+'px,'+dy+'px) scale('+z+')'},{opacity:1,transform:'none'}],{duration:465,easing:'cubic-bezier(.19,.85,.27,1)'})
   origin=null
 }
 resize();window.renderLanguage()
})()

