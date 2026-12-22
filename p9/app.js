import {design,wallDistance} from './screen.js?v=df4299136';
import {vectors,createRenderer,image} from './engine.js?v=df4299136';
const $=s=>document.querySelector(s);
const el=$('#stage'),panel=$('#panel'),space=$('#space'),rail=$('#rail');
const rad=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
import {schemes,finishes,views,photo,selectedURL,millimetres} from './meta.js?v=df4299136';
const cameras={
 front:[0,-5.38,0,1.27,73,1.2],
 entry:[0,-2.58,0,1.7,85,.2],
 angle:[2.24,-3.97,.441,1.05,79,1.4],
 curve:[-2.67,-2.88,.059,1.36,74,.8],
 detail:design.symmetric?[-2.25,.44,-1.46,1.405,42,-1]:[-1.59,-.52,-.87,.558,42,-1],
 bar:{A:[1.09,.694,-1.04,1.108,95,-2],B:[.642,.528,-1.174,1.601,95,-2],C:[1.124,-.952,-.049,1.51,82,-1]}[design.layout],
 inside:{A:[-1.42,2.15,1.09,2.066,91,-2],B:[-.593,2.79,1.14,1.435,95,-2],C:[-.893,3.18,.038,1.5,98,-2]}[design.layout],
 back:[2.256,2.543,-.46,3.6,77,1],
 shelf:[1.89,3.183,3.2,1.692,86,1.5],
 wall:[-1.884,.222,-3.235,2.156,81,1.5],
 aisle:[2.07,-.132,2.22,3.23,82,-1]
};
const points=Object.entries(cameras).map(([id,[x,y,tx,ty,fov,pitch]],i)=>({id,name:views[id],x,y,yaw:Math.atan2(tx-x,ty-y),pitch:pitch*rad,fov,i}));
const srcFor=(key,part='')=>photo(design.layout,design.finish,key,part==='t-');
const homeURL=new URL(location.href);homeURL.hash='';homeURL.search='';
const shade=()=>schemes[design.layout];
const describe=()=>design.layout+' · '+shade().title+' — '+finishes[design.finish];
function syncLink(shot){
 const key=shot||points[active].id;
 $('#photos').href=selectedURL('./photos.html',design.layout,design.finish,key,'grid');
 document.title='SANS · '+describe()+' | 더현대 서울';
 const url=selectedURL(homeURL,design.layout,design.finish,key==='front'?'':key);
 if(location.href!==url)try{history.replaceState(null,'',url)}catch(e){/* Local browsers can restrict search updates. */}
}
let renderer;
try{renderer=createRenderer(el)}catch(e){$('#loading').innerHTML='<p>화면을 다시 불러와 주세요.</p>';throw e}
const eye=[0,-5.38,1.49],keys=new Set(),touch=new Map(),thumbs=[],pins=[],spots=[],joystick=[0,0],look=[0,0];
let active=0,free=false,yaw=0,pitch=0,fov=73,request=0,sel=0,fr=[1,1],viewW,viewH,zoom=0,first=true,frame=0,last=0,noticeTimer,hideHint,loading=false;
const pad=i=>String(i+1).padStart(2,'0');
function msg(t,ms=2100){
 clearTimeout(noticeTimer);$('#notice').textContent=t;$('#notice').classList.add('show');noticeTimer=setTimeout(()=>$('#notice').classList.remove('show'),ms)
}
let quality=1,settle=0,slowFrames=0;
function updateSize(){
 const r=el.getBoundingClientRect();viewW=r.width;viewH=r.height;
 const scale=renderer.software?Math.min(1,850/Math.max(viewW,viewH)):Math.min(devicePixelRatio,2,Math.sqrt((free?2900000:5300000)/(viewW*viewH)));
 const factor=scale*(free?quality:1);
 const w=Math.max(1,Math.round(factor*viewW)),h=Math.max(1,Math.round(factor*viewH));
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 repaint()
}
function repaint(){if(!frame)frame=requestAnimationFrame(render)}
function near(){return points.reduce((a,b)=>distance(a)<distance(b)?a:b)}
function distance(p){return Math.hypot(p.x-eye[0],p.y-eye[1])}
// Keep a manual fold independent of temporary hiding during a walk.
const dock=$('#dock'),fold=$('#fold');
let folded=false,walkingNow=false,revealTimer=0,highlight=-1;
function syncDock(){
 const hidden=folded||walkingNow;
 dock.classList.toggle('hidden-rail',hidden);
 rail.inert=hidden;
 fold.setAttribute('aria-expanded',String(!hidden));
 fold.setAttribute('aria-label',hidden?'사진 펼치기':'사진 접기');
 fold.title=fold.getAttribute('aria-label')
}
function trackWalk(moving){
 if(moving===walkingNow)return;
 walkingNow=moving;
 fold.disabled=moving;
 clearTimeout(revealTimer);
 if(moving)syncDock();
 else revealTimer=setTimeout(syncDock,640)
}
const moveKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
function revealIfStopped(){
 if(walkingNow&&!tour&&!goal&&!joystick[0]&&!joystick[1]&&!moveKeys.some(k=>keys.has(k)))trackWalk(false)
}
fold.onclick=()=>{
 folded=!dock.classList.contains('hidden-rail');
 clearTimeout(revealTimer);
 syncDock()
};
function markPoint(index,scroll=false){
 if(index!==highlight){
  if(highlight>=0)thumbs[highlight].removeAttribute('aria-current');
  if(index>=0)thumbs[index].setAttribute('aria-current','true');
  highlight=index
 }
 if(scroll&&index>=0){
  const e=thumbs[index];
  rail.scrollTo({left:e.offsetLeft+e.clientWidth/2-rail.clientWidth/2,behavior:first||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}
function place(i,keep){
 const p=points[i];
 if(!first)rest();
 active=i;
 syncLink(p.id);
 eye[0]=p.x;eye[1]=p.y;
 if(!keep){yaw=p.yaw;pitch=p.pitch;fov=p.fov}
 $('h1').textContent=free?'자유 이동':p.name;
 $('#index').innerHTML=pad(i)+'<i></i><span>'+pad(points.length-1)+'</span>';
 $('#notice').classList.remove('show');markPoint(i,true);updateSize()
}
function hideTips(){$('#hint').classList.remove('show');clearTimeout(hideHint)}
function hint(text,duration){
 hideTips();$('#hint span').textContent=text;$('#hint').classList.add('show');hideHint=setTimeout(hideTips,duration)
}
async function visit(i,keep=false){
 hideTips();
 if(free){place(i,keep);return}
 const t=++request,p=points[i];loading=true;
 let preview;
 const busy=setTimeout(()=>{if(request===t&&loading)msg('시점을 불러오는 중…',3000)},650);
 try{
  const src=srcFor(p.id);
  const full=image(src).catch(()=>null);
  preview=await full;
  if(t!==request)return;if(!preview)throw Error(p.id);
  renderer.setPhoto(preview);loading=false;clearTimeout(busy);place(i,keep);
  el.classList.add('loaded');$('#loading').classList.add('off');
  if(first){first=false;hint('이 기기에서는 하단 사진으로 이동하세요',3700)}
  const photo=await full;
  if(t===request&&photo&&photo!==preview){renderer.setPhoto(photo);repaint()}
 }catch(e){
  clearTimeout(busy);loading=false;$('#loading').classList.add('off');msg('시점을 불러오지 못했습니다. 다시 선택해 주세요.');console.error(e)
 }
}
async function start(){
 loading=true;
 if(!renderer.software){
  try{await renderer.setup();free=true}
  catch(error){console.warn('Using photographic views',error)}
 }
 loading=false;
 if(!free){
  $('#routes').hidden=true;
  document.querySelectorAll('.walk-tip').forEach(e=>e.hidden=true);
  jump();return
 }
 space.classList.add('walking');
 jump();first=false;
 el.classList.add('loaded');$('#loading').classList.add('off');
 if(points[active].id==='front')msg(matchMedia('(pointer: coarse)').matches?'왼쪽 원으로 걷고 오른쪽 원으로 둘러보세요':'W A S D 또는 방향키로 걷고 드래그로 둘러보세요',3000)
}
// Camera, plan and collision coordinates all share the STEP origin, in metres.
for(const line of document.querySelectorAll('.screen-path'))line.setAttribute('d',design.paths.map(p=>'M'+p.map(([x,y])=>x.toFixed(4)+' '+y.toFixed(4)).join('L')).join(' '));
const mini=$('#miniSvg'),marker=$('#miniEye'),beam=$('#beam'),miniPlace=$('#miniPlace');
for(const layer of document.querySelectorAll('.base-path'))layer.setAttribute('d',design.outlines.map(p=>'M'+p.map(q=>q.join(' ')).join('L')+'Z').join(''));
for(const layer of document.querySelectorAll('.tower-path'))layer.setAttribute('d',design.towers.map(([x,y])=>'M'+(x-.14)+' '+y+'a.14 .14 0 1 0 .28 0a.14 .14 0 1 0 -.28 0').join(''));
function updateLocation(){
 const [x,y]=eye;
 const height=Math.max(7.35,5.75-y,2*(Math.abs(x)+.85)/1.15);
 const width=height*1.15,angle=yaw/rad;
 mini.setAttribute('viewBox',[-width*.5,-4.88-clamp(y-1.,0,1)*.83,width,height].join(' '));
 marker.setAttribute('transform','translate('+x+' '+(-y)+') rotate('+angle+') scale('+height/7.35+')');
 const a=Math.atan(fr[0]),sx=2.1*Math.sin(a),sy=-2.1*Math.cos(a);
 beam.setAttribute('d','M0 0L'+(-sx)+' '+sy+'A2.1 2.1 0 0 1 '+sx+' '+sy+'Z');
 const label=free?near().name:points[active].name;
 if(miniPlace.textContent!==label){miniPlace.textContent=label;$('#photos').href=selectedURL('./photos.html',design.layout,design.finish,free?near().id:points[active].id,'grid')}
 if(free){
  const point=near();
  markPoint(distance(point)<.42?point.i:-1);
  if($('h1').textContent!==label)$('h1').textContent=label
 }
}
// The two guided walks use the same footprints, boundaries and camera as manual walking.
const [loop,cut]=design.routes;
const tours=[loop,cut];
const lineFor=path=>'M'+path.map(p=>p.join(' ')).join('L');
let tour=null;
function resetRoute(){
 goal=null;tour=null;
 $('#stopWalk').hidden=true;
 $('#guide').setAttribute('d','')
}
function startRoute(i){
 if(!free)return;
 if(panel.open)panel.close();
 rest();hideTips();$('#notice').classList.remove('show');
 const path=tours[i];
 [eye[0],eye[1]]=path[0];tour={path,k:1};
 yaw=Math.atan2(path[1][0]-eye[0],path[1][1]-eye[1]);pitch=-.12;fov=95;
 $('#guide').setAttribute('d',lineFor(path));
 $('#stopWalk').hidden=false;
 $('#stopWalk').textContent=(i?'중앙':'외곽')+' 동선 걷기 정지';
 updateSize();
}
// Keep walking to the exit, looking back at the interior on the last stretch.
function finishLook(dt){
 const s=tour.look;
 s.t=Math.min(1,s.t+dt/2.25);
 const q=s.t*s.t*(3-2*s.t);
 yaw=s.start+s.delta*q;
 pitch=-.12+.081*q;
 if(s.t===1&&tour.k>=tour.path.length)resetRoute();
 return true
}
function follow(dt){
 let {path,k}=tour;
 if(k>=path.length)return finishLook(dt);
 let dx=path[k][0]-eye[0],dy=path[k][1]-eye[1],d=Math.hypot(dx,dy);
 if(d<.001){
  tour.k++;
  return true;
 }
 let t=Math.min(d,dt*.99)/d;
 let x=eye[0]+t*dx,y=eye[1]+t*dy;
 if(blocked(x,y)){resetRoute();return false}
 let target=path[k],ahead=.78-d;
 for(let j=k+1;j<path.length&&ahead>0;j++){
  let next=path[j],len=Math.hypot(next[0]-target[0],next[1]-target[1]);
  target=next.map((v,b)=>target[b]+(v-target[b])*Math.min(1,ahead/len));
  ahead-=len;
 }
 const delta=Math.atan2(target[0]-eye[0],target[1]-eye[1])-yaw;
 eye[0]=x;eye[1]=y;
 if(!tour.look){
  let left=d;
  for(let j=k+1;left<1.85&&j<path.length;j++)left+=Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]);
  if(left<1.85){
   const [lastX,lastY]=path[path.length-1];
   const turn=Math.atan2(-lastX,1.58-lastY)-yaw;
   tour.look={start:yaw,delta:Math.atan2(Math.sin(turn),Math.cos(turn)),t:0};
  }
 }
 if(tour.look)return finishLook(dt);
 yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt));
 return true
}
$('#stopWalk').onclick=()=>{rest();repaint()};
$('#outerWalk').onclick=()=>startRoute(0);
$('#innerWalk').onclick=()=>startRoute(1);
$('#outerLine').setAttribute('d',lineFor(loop));
$('#innerLine').setAttribute('d',lineFor(cut));
function blocked(x,y){
 if(Math.abs(x)>4.45||y< -5.65||y>3.45)return true;
 if(y>-.19&&Math.abs(x)>2.9)return true;
 if(y>-.19&&y<.33&&Math.abs(x)>2.20)return true;
 if(y>-.05 && y<3.02 && wallDistance(x,y)<.20)return true;
 return false
}

let goal=null;
function targetAt(x,y){
 resetRoute();
 const dx=(2*x/viewW-1)*fr[0],dy=(1-2*y/viewH)*fr[1],m=vectors(yaw,pitch);
 const dz=m[5]*dy+m[8];
 if(dz>=-.05){msg('바닥을 두 번 눌러 이동할 수 있습니다.');return}
 const d=-eye[2]/dz;
 goal=[eye[0]+d*(m[0]*dx+m[3]*dy+m[6]),eye[1]+d*(m[1]*dx+m[4]*dy+m[7])];
 repaint()
}
el.ondblclick=e=>{if(free)targetAt(e.clientX,e.clientY)};
function move(dt){
 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 let vx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joystick[0],vy=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+joystick[1];
 if(vx||vy)resetRoute();
 if(tour)return follow(dt);
 if(goal){
   const a=goal[0]-eye[0],b=goal[1]-eye[1],d=Math.hypot(a,b);
   if(d<.012){goal=null;
    return !!goal
   }
   const x=eye[0]+a*Math.min(1,1.75*dt/d),y=eye[1]+b*Math.min(1,1.75*dt/d);
   if(blocked(x,y)){resetRoute();return false}
   eye[0]=x;eye[1]=y;return true
 }
 if(!vx&&!vy)return false;
 const len=Math.max(1,Math.hypot(vx,vy));const step=(keys.has('ShiftLeft')?2.25:1.25)*dt/len;
 const x=eye[0]+(vx*Math.cos(yaw)+vy*Math.sin(yaw))*step;
 const y=eye[1]+(vy*Math.cos(yaw)-vx*Math.sin(yaw))*step;
 if(!blocked(x,eye[1]))eye[0]=x;
 if(!blocked(eye[0],y))eye[1]=y;
 return true
}
function render(now){
 frame=0;
 // Substep elapsed time for consistent walking speed and reliable collision at low FPS.
 const dt=last?clamp((now-last)/1000,0,.28):.016;
 last=now;
 let moving=false;
 if(free){
  const pan=look[0]+Number(keys.has('KeyL'))-Number(keys.has('KeyJ'));
  const tilt=look[1]+Number(keys.has('KeyI'))-Number(keys.has('KeyK'));
  const looking=pan!==0||tilt!==0;
  if(looking){
   if(tour)resetRoute();
   const speed=Math.min(1.1,fov/86);
   yaw+=clamp(pan,-1,1)*1.88*dt*speed;
   pitch=clamp(pitch+clamp(tilt,-1,1)*1.21*dt*speed,-1.55,1.55)
  }
  const xBefore=eye[0],yBefore=eye[1];
  const steps=Math.max(1,Math.ceil(dt/.022));
  for(let k=0;k<steps;k++)moving=move(dt/steps)||moving;
  trackWalk(!!tour||eye[0]!==xBefore||eye[1]!==yBefore);
  if(moving||looking){
   moving=true;
   clearTimeout(settle);
   if(dt>.052 && ++slowFrames>=3 && quality>.76){quality=Math.max(.76,quality*.84);slowFrames=0;updateSize()}
   repaint()
  }else if(quality!==1){
   clearTimeout(settle);settle=setTimeout(()=>{quality=1;slowFrames=0;updateSize()},180)
  }
 }
 if(!moving)last=0;
 const aspect=viewW/viewH;
 // Keep the two merchandise walls visible on first entry in portrait view.
 const extra=active===0 ? clamp(2*Math.atan(.68/aspect)/rad-points[0].fov,0,44)*clamp((-eye[1]-1)/3,0,1) : 0;
 const fraction=Math.min((fov-35)/(points[0].fov-35),(114-fov)/(114-points[0].fov));
 const scale=Math.tan((fov+extra*fraction)*.5*rad);
 fr=[scale*Math.min(1,aspect),scale*Math.min(1,1/aspect)];
 const basis=vectors(yaw,pitch);
 renderer.draw(eye,basis,fr,free);
 updateLocation();

}
function rotate(x,y){
 if(tour)resetRoute();
 yaw-=x*Math.min(1.2,fov/86)*3.2/Math.max(viewW,viewH);pitch=clamp(pitch+y*Math.min(1.2,fov/86)*3.2/Math.max(viewW,viewH),-1.55,1.55);repaint()
}
function pinch(){const [a,b]=touch.values();return Math.hypot(a.x-b.x,a.y-b.y)}
el.addEventListener('pointerdown',e=>{
 hideTips();el.setPointerCapture(e.pointerId);touch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touch.size===2)zoom=pinch()
});
el.addEventListener('pointermove',e=>{
 const p=touch.get(e.pointerId);if(!p)return;
 const x=e.clientX-p.x,y=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(touch.size===1)rotate(x,y);
 if(touch.size===2){const d=pinch();fov=clamp(fov+(zoom-d)*.17,35,114);zoom=d;repaint()}
});
for(const k of ['pointerup','lostpointercapture','pointercancel'])el.addEventListener(k,e=>touch.delete(e.pointerId));
el.addEventListener('wheel',e=>{e.preventDefault();hideTips();fov=clamp(fov+e.deltaY*.039,35,114);repaint()},{passive:false});
// One captured pointer per stick, so lifting a thumb never cancels the other.
function stick(base,axis){
 let pointer=null;
 const knob=base.firstElementChild;
 function steer(e){
  if(pointer!==e.pointerId)return;
  const b=base.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const length=Math.hypot(x,y),travel=b.width*.289;
  const amount=clamp((length/travel-.12)/.88,0,1);
  const scale=amount*(.42+.58*amount)/(length||1);
  axis[0]=x*scale;axis[1]=-y*scale;
  const d=Math.min(1,travel/(length||1));
  knob.style.transform='translate('+x*d+'px,'+y*d+'px)';repaint()
 }
 function release(e){
  if(pointer===null||(e&&pointer!==e.pointerId))return;
  pointer=null;axis[0]=axis[1]=0;knob.style.transform='';base.classList.remove('held');revealIfStopped();repaint()
 }
 base.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  e.preventDefault();pointer=e.pointerId;base.setPointerCapture(pointer);base.classList.add('held');
  $('#notice').classList.remove('show');steer(e)
 };
 base.onpointermove=steer;
 base.onpointercancel=base.onlostpointercapture=base.onpointerup=release;
 base.oncontextmenu=e=>e.preventDefault();
 return release
}
const stopMove=stick($('#joy'),joystick),stopLook=stick($('#look'),look);
function rest(){resetRoute();stopMove();stopLook();keys.clear();touch.clear();trackWalk(false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)rest()});
function full(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>msg('브라우저에서 전체 화면을 사용할 수 없습니다.'));
 else space.classList.toggle('clean')
}
document.onfullscreenchange=()=>{$('#full use').setAttribute('href',document.fullscreenElement?'#i-exit':'#i-full');updateSize()};
if(!document.fullscreenEnabled)$('#full').style.display='none';
function selectSpot(n){sel=n;spots.forEach((e,k)=>e.classList.toggle('on',k===n));$('#selection').innerText=pad(n)+'   '+points[n].name}
function popup(map){
 if(panel.open){panel.close();return}
 rest();hideTips();$('h2').textContent=map?'평면도':'조작 방법';$('#mapbody').hidden=!map;$('#tips').hidden=map;
 if(map){selectSpot(free?near().i:active);
 const c=$('#compass');c.style.left=clamp((200+eye[0]*42)/4,3,97)+'%';c.style.top=clamp((204-eye[1]*42)/4.6,3,97)+'%';c.style.transform='translate(-50%,-50%) rotate('+yaw+'rad)'+(free?'':' translateY(-20px)');c.style.background='#007765';
 }
 panel.showModal();if(map)fanSpots()
}
function button(parent,label,inner,fn){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.title=label;b.innerHTML=inner;b.onclick=fn;parent.append(b);return b
}
for(const p of points){
 const i=p.i;
 thumbs.push(button(rail,p.name,'<img src="'+srcFor(p.id,'t-')+'" alt="">',()=>visit(i)));
 let pin=button($('#pins'),p.name+' 이동','<i><svg><use href="#i-up"/></svg></i><span>'+p.name+'</span>',()=>visit(i));pin.title='';pin.style.display='none';pins.push(pin);
 let b=button($('#plan'),p.name,String(i+1),()=>selectSpot(i));b.style.left=(200+p.x*42)/4+'%';b.style.top=(204-p.y*42)/4.6+'%';spots.push(b)
}
// Preserve exact camera points even when two numbered markers need separation.
function fanSpots(){
 const map=$('#plan'), width=map.clientWidth, height=map.clientHeight;
 if(!width||!height)return;
 const diameter=spots[0].clientWidth+7,edge=diameter*.5;
 const v=points.map(p=>[(200+p.x*42)*width/400,(204-p.y*42)*height/460]);
 const anchors=v.map(p=>p.slice());
 for(let n=0;n<22;n++)for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){
  const a=v[i],b=v[j],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||.001;
  if(l>=diameter)continue;
  const m=(diameter-l)*.51/l;
  for(const [p,s] of [[a,-m],[b,m]]){
   p[0]=clamp(p[0]+dx*s,edge,width-edge);
   p[1]=clamp(p[1]+dy*s,edge,height-edge)
  }
 }
 const leaders=[];
 spots.forEach((b,i)=>{
  const [x,y]=v[i],a=anchors[i];
  b.style.left=x+'px';b.style.top=y+'px';
  if(Math.hypot(x-a[0],y-a[1])>.5)leaders.push('M'+a[0]*400/width+' '+a[1]*460/height+'L'+x*400/width+' '+y*460/height);
 });
 $('#leaders').setAttribute('d',leaders.join(' '));
}
new ResizeObserver(fanSpots).observe($('#plan'));
$('#mini').onclick=()=>popup(true);
$('#help').onclick=()=>popup(false);$('#map').onclick=()=>popup(true);$('#close').onclick=()=>panel.close();
$('#toView').onclick=()=>{panel.close();visit(sel)};
panel.addEventListener('click',e=>{if(e.target!==panel)return;let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()});
$('#full').onclick=full;$('#home').onclick=()=>visit(0);
window.addEventListener('keydown',e=>{
 if((first&&loading)||e.metaKey||e.altKey||e.ctrlKey||panel.open)return;
 if(free&&['KeyI','KeyJ','KeyK','KeyL'].includes(e.code)){e.preventDefault();keys.add(e.code);repaint();return}
 if(moveKeys.includes(e.code)||e.code==='ShiftLeft'){
  e.preventDefault();keys.add(e.code);if(!free&&!loading&&e.code!=='ShiftLeft'){
   if(!e.repeat)visit((active+(['KeyW','KeyD','ArrowUp','ArrowRight'].includes(e.code)?1:points.length-1))%points.length)
  }
  repaint();return
 }
 if(e.repeat)return;
 if(e.code==='Escape'&&tour){rest();repaint();return}
 if(e.code==='KeyM')popup(true);if(e.code==='KeyF')full();
 if(e.code==='KeyH')popup(false);
 if(/^[1-9]$/.test(e.key))visit(Number(e.key)-1)
});
window.addEventListener('keyup',e=>{keys.delete(e.code);revealIfStopped()});window.addEventListener('blur',rest);
window.addEventListener('resize',updateSize);el.addEventListener('webglcontextlost',e=>e.preventDefault());el.addEventListener('webglcontextrestored',()=>location.reload());
rail.addEventListener('wheel',e=>{if(rail.scrollWidth>rail.clientWidth){rail.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
const layoutButtons=[],finishButtons=[];
for(const [id,info] of Object.entries(schemes)){
 const b=button($('#layouts'),id+' '+info.title,'<b>'+id+'</b><span>'+info.title+'</span>',()=>{
  if(id!==design.layout)location.assign(selectedURL(homeURL,id,design.finish,points[active].id))
 });
 b.dataset.key=id;b.setAttribute('aria-pressed',String(id===design.layout));layoutButtons.push(b)
}
for(const [id,name] of Object.entries(finishes)){
 const b=button($('#tones'),name,'<i class="sample '+id+'"></i><span>'+name+'</span>',()=>{
  if(design.finish===id)return;
  design.finish=id;reflectFinish();
  if(!free&&!first)visit(active,true);
  else repaint();
  msg(describe(),1350);
 });
 b.dataset.key=id;finishButtons.push(b)
}
function reflectFinish(){
 if(!first)syncLink();
 finishButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===design.finish)));
 $('#poster').style.backgroundImage='url('+srcFor('front','t-')+')';
 thumbs.forEach((b,j)=>b.querySelector('img').src=srcFor(points[j].id,'t-'))
}
const desc=shade();
$('#measures').innerHTML=['양옆',desc.axis,'후면'].map((label,j)=>'<span>'+label+' <b>'+millimetres(desc.dist[j])+'</b></span>').join('')+'<small>mm</small>';
reflectFinish();
function jump(){const key=location.hash.slice(1);const n=points.findIndex(p=>p.id===key);visit(Math.max(n,0))}
start().then(()=>window.addEventListener('hashchange',jump));
