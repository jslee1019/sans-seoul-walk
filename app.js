import {vectors,createRenderer,image} from './engine.js?v=r6b';
const $=s=>document.querySelector(s);
const el=$('#stage'),panel=$('#panel'),space=$('#space'),rail=$('#rail');
const rad=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const points=[
 ['front','매장 정면',0,-4.28,0,3,87,[2,4,8,1]],
 ['angle','파사드',2.94,-3.11,-37,3,85,[0,2,8]],
 ['bar','바 앞',0,-.52,0,2,100,[3,4,8,0]],
 ['tray','원물 트레이',-1.16,-.06,-14,-30,93,[4,2,0]],
 ['left','왼쪽 입구',-2.03,.18,-44,3,92,[5,3,2,0]],
 ['box','부스터 보틀',-2.18,1.93,-89,-4,108,[4,6]],
 ['tin','틴케이스',0,1.85,0,-3,102,[5,7]],
 ['jar','원물장',2.18,1.93,88,2,90,[8,6]],
 ['right','오른쪽 입구',2.03,.18,41,0,92,[2,7,0,1]]
].map(([id,name,x,y,yaw,pitch,fov,links],i)=>({id,name,x,y,yaw:yaw*rad,pitch:pitch*rad,fov,links,i}));

let wood=new URLSearchParams(location.search).get('finish')==='wood';
const srcFor=(key,part='')=>'./assets/'+(wood?'wood-':'')+part+key+'.webp';
let renderer;
try{renderer=createRenderer(el)}catch(e){$('#loading').innerHTML='<p>화면을 다시 불러와 주세요.</p>';throw e}
if(renderer.software){$('#mode').style.display='none';$('#tips div:nth-child(3)').hidden=true;$('#tips div:nth-child(4)').hidden=true}
const eye=[0,-4.28,1.55],keys=new Set(),touch=new Map(),thumbs=[],pins=[],spots=[],joystick=[0,0];
let active=0,free=false,yaw=0,pitch=0,fov=87,request=0,sel=0,fr=[1,1],viewW,viewH,zoom=0,first=true,frame=0,last=0,noticeTimer,hideHint,loading=false;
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
function label(){
 const p=points[active];
 space.classList.toggle('walking',free);
 $('h1').textContent=free?'자유 이동':p.name;
 $('#index').innerHTML=free?'WALK':pad(active)+'<i></i><span>'+pad(points.length-1)+'</span>';
 $('#mode span').textContent=free?'360° 보기':'자유 이동';
 $('#mode use').setAttribute('href',free?'#i-orbit':'#i-walk');
 thumbs.forEach((e,i)=>e.setAttribute('aria-current',String(!free&&i===active)));
 if(!free){let e=thumbs[active];rail.scrollTo({left:e.offsetLeft+e.clientWidth/2-rail.clientWidth/2,behavior:first?'instant':'smooth'})}
}
function hideTips(){$('#hint').classList.remove('show');clearTimeout(hideHint)}
function hint(text,duration){
 hideTips();$('#hint span').textContent=text;$('#hint').classList.add('show');hideHint=setTimeout(hideTips,duration)
}
async function visit(i,keep=false){
 const t=++request,p=points[i];loading=true;hideTips();
 let preview;
 const busy=setTimeout(()=>{if(request===t&&loading)msg('시점을 불러오는 중…',3000)},650);
 try{
  const src=srcFor(p.id);
  const full=image(src).catch(()=>null);
  preview=await image(srcFor(p.id,'s-')).catch(()=>null)||await full;
  if(t!==request)return;if(!preview)throw Error(p.id);
  rest();opening=doorGoal=doorAngle=0;renderer.setPhoto(preview);free=false;active=i;
  const hash=i?'#'+(p.id==='box'?'booster':p.id):'';
  if(location.hash!==hash) history.replaceState(null,'',location.pathname+location.search+hash);
  eye[0]=p.x;eye[1]=p.y;
  if(!keep){yaw=p.yaw;pitch=p.pitch;fov=p.fov}
  loading=false;clearTimeout(busy);$('#notice').classList.remove('show');label();updateSize();
  el.classList.add('loaded');$('#loading').classList.add('off');
  if(first){first=false;hint('드래그하여 둘러보기',3700)}
  const photo=await full;
  if(t===request&&photo&&photo!==preview){renderer.setPhoto(photo);repaint()}
 }catch(e){
  clearTimeout(busy);loading=false;$('#loading').classList.add('off');msg('시점을 불러오지 못했습니다. 다시 선택해 주세요.');console.error(e)
 }
}
async function walk(){
 if(free||renderer.software)return;
 const t=++request;
 hideTips();loading=true;
 const timer=setTimeout(()=>{if(t===request)msg('공간을 준비하는 중…')},300);
 try{
  await renderer.setup();
  if(t!==request)return;
  free=true;el.classList.add('loaded');$('#loading').classList.add('off');loading=false;$('#notice').classList.remove('show');fov=83;label();updateSize();
  msg(matchMedia('(pointer: coarse)').matches?'왼쪽 조이스틱으로 걷고 화면을 밀어 둘러보세요':'W A S D 또는 방향키로 걷고 드래그로 둘러보세요',3000)
 }catch(e){console.error(e);loading=false;msg('자유 이동을 불러오지 못했습니다. 360° 보기를 이용해 주세요.');if(first)visit(0)}
 finally{clearTimeout(timer)}
}
function toggle(){free?visit(near().i,true):walk()}
// Camera, plan and collision coordinates all share the STEP origin, in metres.
const mini=$('#miniSvg'),marker=$('#miniEye'),beam=$('#beam'),miniPlace=$('#miniPlace'),access=$('#access'),leaf=$('#miniLeaf');
let opening=0,doorGoal=0,doorAngle=0,route=[],arrival=null,turn=null;
const atDoor=()=>Math.hypot(eye[0]-2.75,eye[1]-2.945)<1.57;
const facesDoor=()=>{
 const dx=2.75-eye[0],dy=2.945-eye[1];
 return dx*Math.sin(yaw)+dy*Math.cos(yaw)>.59*Math.hypot(dx,dy)
};
const inStore=()=>eye[1]>3.3;
const inSweep=()=>eye[1]>2.745 && eye[0]<3.23 && Math.hypot(eye[0]-3.098,eye[1]-2.945)<.884;
const swinging=()=>opening!==doorGoal;
function updateLocation(){
 const [x,y]=eye;
 const height=Math.max(7.35,5.75-y,2*(Math.abs(x)+.85)/1.15);
 const width=height*1.15,angle=yaw/rad;
 mini.setAttribute('viewBox',[-width*.5,-4.88-clamp(y-1.,0,1)*.83,width,height].join(' '));
 marker.setAttribute('transform','translate('+x+' '+(-y)+') rotate('+angle+') scale('+height/7.35+')');
 const a=Math.atan(fr[0]),sx=2.1*Math.sin(a),sy=-2.1*Math.cos(a);
 beam.setAttribute('d','M0 0L'+(-sx)+' '+sy+'A2.1 2.1 0 0 1 '+sx+' '+sy+'Z');
 const rotation='rotate('+(-doorAngle/rad)+' 3.098 2.945)';
 leaf.setAttribute('transform',rotation);$('#planLeaf').setAttribute('transform',rotation);
 const label=free?(inStore()?'창고':y>2.9?'창고 출입구':atDoor()&&x>2.38&&(facesDoor()||y>2.55)?'창고 앞':near().name):points[active].name;
 if(miniPlace.textContent!==label)miniPlace.textContent=label;
 if(free){
  const title=inStore()?'창고':'자유 이동';
  if($('h1').textContent!==title)$('h1').textContent=title
 }
 access.hidden=!free||((!atDoor()||!facesDoor())&&!inStore())||!!arrival||!!turn;
 const showClose=doorGoal===1;
 $('#door').hidden=!atDoor()||inSweep();
 $('#door span').textContent=showClose?'문 닫기':'창고 문 열기';
 $('#pass').hidden=(!showClose&&!inStore())||swinging();
 $('#pass').textContent=inStore()?'매장으로 나가기':'창고 들어가기';
 if($('#pass').hidden&&$('#door').hidden)access.hidden=true;
}
function setDoor(value){
 if(!free||(!atDoor()&&!inStore())||arrival)return;
 if(inSweep()){msg('문이 움직일 수 있게 한 걸음 물러나세요');return}
 doorGoal=value;hideTips();$('#notice').classList.remove('show');
 repaint()
}
function resetRoute(){route=[];arrival=null;goal=null;turn=null}
function passDoor(){
 if(!free||swinging()||arrival)return;
 const inside=inStore();
 if(!doorGoal&&!inside)return;
 rest();setDoor(1);
 arrival=inside?Math.PI:-Math.PI/2;
 // Align with the narrow reveal before crossing it. Stay in the aisle behind the shelves.
 if(inside){
  if(eye[0]>2.90)route.push([eye[0],3.91]);
  route.push([2.72,3.88],[2.72,2.13])
 }else{
  if(eye[1]<1.72)route.push([eye[0],1.82]);
  if(eye[1]<2.74)route.push([2.72,2.50]);
  route.push([2.72,3.88])
 }
 goal=route.shift();repaint()
}
function tickDoor(dt){
 if(swinging()){
  opening+=clamp(doorGoal-opening,-dt/.67,dt/.67);
  doorAngle=Math.PI*.5*opening*opening*(3-2*opening);
  repaint()
 }
 if(turn){
  turn.t=Math.min(1,turn.t+dt/.62);
  const v=turn.t*turn.t*(3-2*turn.t);
  yaw=turn.from+v*turn.by;pitch=turn.pitch*(1-v)-.07*v;
  if(turn.t===1)turn=null;
  repaint()
 }
}
async function storageEntry(){
 if(renderer.software)return;
 rest();if(!free)await walk();if(!free)return;
 eye[0]=2.72;eye[1]=1.52;yaw=0;pitch=-.17;fov=94;
 $('#notice').classList.remove('show');hideTips();
 if(location.hash!=='#storage')history.replaceState(null,'',location.pathname+location.search+'#storage');
 updateSize()
}
function blocked(x,y){
 if(x>4.45||x< -4.45||y< -5.65||y>4.035)return true;
 if(y>2.695){
  if(y>=3.46){
   if(Math.abs(x)>3.225||x<2.37&&y<3.737)return true
  }else if(x<2.555||x>2.90||opening<1||swinging())return true;
  // Right-hinged leaf. Test the visitor's radius against the rotated door itself.
  const u=x-3.098,v=y-2.945,c=Math.cos(doorAngle),s=Math.sin(doorAngle);
  const a=u*c-v*s,b=u*s+v*c;
  if(Math.hypot(a-clamp(a,-.696,0),b-clamp(b,-.045,0))<.147)return true;
  if(swinging()&&y<3.83&&x>2.23)return true;
  return false
 }
 if(y>-.19&&Math.abs(x)>2.9)return true;
 if(y>-.19&&y<.33&&Math.abs(x)>2.4)return true;
 if(y>.51&&y<1.69&&Math.abs(x)<2.24)return true;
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
 if(arrival!==null&&swinging())return true;
 if(goal){
   const a=goal[0]-eye[0],b=goal[1]-eye[1],d=Math.hypot(a,b);
   if(d<.012){
    goal=route.shift()||null;
    if(!goal&&arrival!==null){
     turn={from:yaw,by:Math.atan2(Math.sin(arrival-yaw),Math.cos(arrival-yaw)),t:0,pitch};
     arrival=null
    }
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
  tickDoor(dt);
  const steps=Math.max(1,Math.ceil(dt/.022));
  for(let k=0;k<steps;k++)moving=move(dt/steps)||moving;
  if(moving){
   clearTimeout(settle);
   if(dt>.052 && ++slowFrames>=3 && quality>.76){quality=Math.max(.76,quality*.84);slowFrames=0;updateSize()}
   repaint()
  }else if(quality!==1){
   clearTimeout(settle);settle=setTimeout(()=>{quality=1;slowFrames=0;updateSize()},180)
  }
 }
 if(!moving&&!turn&&!swinging())last=0;
 const aspect=viewW/viewH;
 // Keep the two merchandise walls visible on first entry in portrait view.
 const extra=!free && active===0 ? clamp(2*Math.atan(.59/aspect)/rad-points[0].fov,0,26) : 0;
 const fraction=Math.min((fov-35)/(points[0].fov-35),(114-fov)/(114-points[0].fov));
 const scale=Math.tan((fov+extra*fraction)*.5*rad);
 fr=[scale*Math.min(1,aspect),scale*Math.min(1,1/aspect)];
 const basis=vectors(yaw,pitch);
 renderer.draw(eye,basis,fr,free,wood,doorAngle);
 updateLocation();
 let used=[];
 const p=points[active];
 for(const e of pins)e.style.display='none';
 if(!free)for(const index of p.links){
  const a=points[index],btn=pins[index],dx=a.x-eye[0],dy=a.y-eye[1];
  const z=active===0?-1.224:-1.38;
  const dp=k=>basis[k]*dx+basis[k+1]*dy+basis[k+2]*z;
  let d=dp(6);if(d<=.12)continue;
  let x=viewW*(.5+dp(0)/d/(2*fr[0])),y=viewH*(.5-dp(3)/d/(2*fr[1]));
  if((x>viewW-(viewW<620?144:222)&&y<(viewW<620?205:294))||x<27||x>viewW-27||y<76||y>viewH-(viewW<=930&&viewH>540?148:89)||used.some(([xx,yy])=>Math.hypot(x-xx,y-yy)<58))continue;
  used.push([x,y]);btn.style.display='flex';btn.style.transform='translate3d('+(x-25)+'px,'+(y-25)+'px,0)'
 }
}
function rotate(x,y){
 turn=null;
 yaw-=x*Math.min(1.2,fov/86)*3.2/Math.max(viewW,viewH);pitch=clamp(pitch+y*Math.min(1.2,fov/86)*3.2/Math.max(viewW,viewH),-1.55,1.55);repaint()
}
// Pick the actual moving leaf, also on touch screens.
let tap=null;
el.addEventListener('pointerdown',event=>{tap=event.isPrimary&&free?[event.clientX,event.clientY]:null});
el.addEventListener('pointerup',event=>{
 if(!tap||!free||!atDoor()||swinging()||Math.hypot(event.clientX-tap[0],event.clientY-tap[1])>6)return;
 const [x,y]=tap;tap=null;
 const u=(2*x/viewW-1)*fr[0],v=(1-2*y/viewH)*fr[1],m=vectors(yaw,pitch);
 const dir=i=>u*m[i]+v*m[3+i]+m[6+i];
 const c=Math.cos(doorAngle),s=Math.sin(doorAngle);
 const t=((3.098-eye[0])*s+(2.945-eye[1])*c-.0225)/(s*dir(0)+c*dir(1));
 const w=(eye[0]+t*dir(0)-3.098)*c-(eye[1]+t*dir(1)-2.945)*s,h=eye[2]+t*dir(2);
 if(t>0&&t<1.85&&w<=0&&w>=-.696&&h>.004&&h<2.2)setDoor(1-doorGoal)
});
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
const joy=$('#joy');
function steer(e){
 if(!joy.hasPointerCapture(e.pointerId))return;
 const b=joy.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2;
 const m=Math.max(32,Math.hypot(x,y));joystick[0]=x/m;joystick[1]=-y/m;
 joy.firstElementChild.style.transform='translate('+x/m*30+'px,'+y/m*30+'px)';repaint()
}
function rest(){resetRoute();joystick[0]=joystick[1]=0;joy.firstElementChild.style.transform='';keys.clear();touch.clear()}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);steer(e)};joy.onpointermove=steer;joy.onlostpointercapture=rest;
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
 panel.showModal()
}
function button(parent,label,inner,fn){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.title=label;b.innerHTML=inner;b.onclick=fn;parent.append(b);return b
}
for(const p of points){
 const i=p.i;
 thumbs.push(button(rail,p.name,'<img src="'+srcFor(p.id,'t-')+'?v=r6b" alt="">',()=>visit(i)));
 let pin=button($('#pins'),p.name+' 이동','<i><svg><use href="#i-up"/></svg></i><span>'+p.name+'</span>',()=>visit(i));pin.title='';pin.style.display='none';pins.push(pin);
 let b=button($('#plan'),p.name,String(i+1),()=>selectSpot(i));b.style.left=(200+p.x*42)/4+'%';b.style.top=(204-p.y*42)/4.6+'%';spots.push(b)
}
$('#mini').onclick=()=>popup(true);
$('#door').onclick=()=>setDoor(1-doorGoal);
$('#pass').onclick=passDoor;
$('#toStorage').onclick=()=>{panel.close();storageEntry()};
if(renderer.software){$('#toStorage').hidden=true;$('#stockTip').hidden=true;$('#tips div:last-child').hidden=true}
$('#help').onclick=()=>popup(false);$('#map').onclick=()=>popup(true);$('#close').onclick=()=>panel.close();
$('#toView').onclick=()=>{panel.close();visit(sel)};
panel.addEventListener('click',e=>{if(e.target!==panel)return;let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()});
$('#full').onclick=full;$('#mode').onclick=toggle;$('#home').onclick=()=>visit(0);
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||panel.open)return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft'].includes(e.code)){
  e.preventDefault();keys.add(e.code);if(!free&&!loading&&e.code!=='ShiftLeft'){
   if(renderer.software){if(!e.repeat)visit((active+(['KeyW','KeyD','ArrowUp','ArrowRight'].includes(e.code)?1:8))%9)}
   else walk()
  }
  repaint();return
 }
 if(e.repeat)return;
 if(e.code==='KeyE'&&atDoor())setDoor(1-doorGoal);
 if(e.code==='KeyM')popup(true);if(e.code==='KeyF')full();
 if(e.code==='Escape'&&free)toggle();if(e.code==='KeyH')popup(false);
 if(/^[1-9]$/.test(e.key))visit(Number(e.key)-1)
});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',rest);
window.addEventListener('resize',updateSize);el.addEventListener('webglcontextlost',e=>e.preventDefault());el.addEventListener('webglcontextrestored',()=>location.reload());
rail.addEventListener('wheel',e=>{if(rail.scrollWidth>rail.clientWidth){rail.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
function reflectFinish(){
 for(const b of document.querySelectorAll('#finishes button'))b.setAttribute('aria-pressed',String((b.dataset.finish==='wood')===wood));
 $('#poster').style.backgroundImage='url('+srcFor('cover')+'?v=r6b)';
 thumbs.forEach((b,j)=>b.querySelector('img').src=srcFor(points[j].id,'t-')+'?v=r6b')
}
reflectFinish();
for(const b of document.querySelectorAll('#finishes button'))b.onclick=()=>{
 const next=b.dataset.finish==='wood';if(next===wood||loading)return;
 wood=next;
 const url=new URL(location.href);url.searchParams.set('finish',wood?'wood':'steel');
 history.replaceState(null,'',url);reflectFinish();
 if(free)repaint();else visit(active,true)
};
function jump(){const key=location.hash.slice(1);if(key==='storage'&&!renderer.software){storageEntry();return}const n=points.findIndex(p=>p.id===(key==='booster'?'box':key));visit(Math.max(n,0))}
window.addEventListener('hashchange',jump);
updateSize();jump();
