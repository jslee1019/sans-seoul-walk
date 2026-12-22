import {schemes,finishes,views,photo,planFor,selectedURL,millimetres} from './meta.js?v=ae7b2300c';
const $=s=>document.querySelector(s);
const query=new URLSearchParams(location.search);
const keys=Object.keys(views);
const parse=(v,choices,defaultKey)=>Object.keys(choices).includes(v)?v:defaultKey;
let layout=parse(query.get('layout'),schemes,'A'),finish=parse(query.get('finish'),finishes,'steel');
const modeNames=['grid','single','compare','plan'];
let mode=modeNames.includes(query.get('mode'))?query.get('mode'):'grid';
let key=parse(location.hash.slice(1),views,'entry');
const cards=[],steps=[],state=()=>layout+' · '+schemes[layout].title+' / '+finishes[finish];
const cardTitle=(l,f)=>l+' '+schemes[l].title+' · '+finishes[f];
const root=new URL(location.href);root.search='';root.hash='';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function pic(img,path,label){
 if(img.getAttribute('src')!==path)img.src=path;
 img.alt=label
}
function button(parent,html,label,onClick){
 const b=document.createElement('button');b.type='button';b.innerHTML=html;
 b.setAttribute('aria-label',label);b.onclick=onClick;parent.appendChild(b);return b
}
for(const b of document.querySelectorAll('#modes button'))b.onclick=()=>{mode=b.dataset.mode;paint()};
for(const [l,info] of Object.entries(schemes)){
 const b=button($('#schemes'),'<b>'+l+'</b><span>'+info.title+'</span>',l+' '+info.title,()=>{layout=l;paint()});
 b.dataset.key=l;
}
for(const [f,name] of Object.entries(finishes)){
 const b=button($('#finishes'),'<i class="sample '+f+'"></i><span>'+name+'</span>',name,()=>{finish=f;paint()});
 b.dataset.key=f;
 for(const l of Object.keys(schemes)){
  const card=button($('#grid'),'<div class="imageBox"><img alt=""><svg aria-hidden="true"><use href="#full"/></svg></div><div class="caption"><span><b>'+l+'</b>'+schemes[l].title+'</span><span><i class="sample '+f+'"></i>'+name+'</span></div>',cardTitle(l,f)+' 크게 보기',()=>{
   layout=l;finish=f;mode='single';paint()
  });
  card.className='card';card.dataset.id=l+'_'+f;
  cards.push({l,f,card,img:card.querySelector('img')});
 }
}
for(const [v,name] of Object.entries(views)){
 const b=button($('#strip'),'<img alt="">'+name,name,()=>{key=v;paint()});
 b.dataset.view=v;steps.push({b,img:b.querySelector('img'),v})
}
const step=n=>{
 const items=mode==='plan'?Object.keys(schemes):keys;
 const i=items.indexOf(mode==='plan'?layout:key),value=items[(i+n+items.length)%items.length];
 if(mode==='plan')layout=value;else key=value;
 paint()
};
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#strip').onwheel=e=>{if($('#strip').scrollWidth>$('#strip').clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){$('#strip').scrollLeft+=e.deltaY;e.preventDefault()}};
$('#showTop').onclick=()=>{mode='single';key='high';paint()};
$('#range').oninput=e=>{
 const v=+e.target.value;
 $('.split').style.setProperty('--at',v+'%');
 $('#range').setAttribute('aria-valuetext','스테인리스 '+v+'%, 블랙우드 '+(100-v)+'%');
 $('.left').hidden=v<20;
 $('.right').hidden=v>80
};
const light=$('#lightbox');
function expand(){
 const image=mode==='plan'?$('#planImage'):$('#mainImage');
 pic($('#expanded'),image.getAttribute('src'),image.alt);
 $('#pan').classList.remove('large');light.showModal()
}
$('#big').onclick=$('#planButton').onclick=$('#zoom').onclick=expand;
function planDetail(id,label){
 pic($('#expanded'),planFor(id),label);
 $('#pan').classList.remove('large');light.showModal()
};
$('#heightStudy').onclick=()=>planDetail('datum','양쪽 선반과 중앙 상판, 후면 틴케이스 높이 비교');
$('#deltaStudy').onclick=()=>planDetail('delta','A안 변경 전후 통로의 최소 폭 비교');
$('#dismiss').onclick=()=>light.close();
$('#pan').onclick=e=>{
 const pan=$('#pan'),img=$('#expanded');
 if(e.target!==img){light.close();return}
 const box=img.getBoundingClientRect(),rx=(e.clientX-box.x)/box.width,ry=(e.clientY-box.y)/box.height;
 if(pan.classList.toggle('large')){
  pan.scrollTo(img.offsetWidth*rx-pan.clientWidth/2,img.offsetHeight*ry-pan.clientHeight/2)
 }
};
document.addEventListener('keydown',e=>{
 if(light.open||e.altKey||e.ctrlKey||e.metaKey||e.target.id==='range')return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);return}
 if(e.key==='Escape'){mode='grid';paint()}
});
function paint(){
 const plan=mode==='plan',grid=mode==='grid',single=mode==='single';
 const d=schemes[layout];
 const idx=plan?Object.keys(schemes).indexOf(layout):keys.indexOf(key);
 const current=photo(layout,finish,key);
 document.title='SANS · '+(plan?'평면도 '+layout:grid?'공간 비교 · '+views[key]:state()+' · '+views[key]);
 $('#announce').textContent=document.title;
 $('#num').textContent=String(idx+1).padStart(2,'0')+' / '+(plan?'03':'12');
 $('#title').textContent=plan?'배치와 동선':views[key];
 $('#prev').setAttribute('aria-label',plan?'이전 배치':'이전 시점');
 $('#next').setAttribute('aria-label',plan?'다음 배치':'다음 시점');
 document.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 for(const m of modeNames)$('#'+m).hidden=m!==mode;
 $('#choices').hidden=grid;
 $('#finishes').hidden=!single;
 $('#overview').hidden=!grid;
 $('#zoom').hidden=$('#download').hidden=!plan&&!single;
 $('#strip').hidden=plan;
 $('#story').hidden=grid||plan;
 if(!grid&&!plan){
  $('#story h3').textContent=layout+'   '+d.title+(single?'   /   '+finishes[finish]:'');
  $('#story p').textContent=d.tag;
  $('.compactData').innerHTML=['양옆 각',d.axis,'후면'].map((s,j)=>'<div><span>'+s+'</span><strong>'+millimetres(d.dist[j])+' <small>mm</small></strong></div>').join('');
  $('#gesture').textContent=single?'사진을 눌러 크게 볼 수 있습니다.':'경계선을 좌우로 움직여 두 소재를 비교하세요.'
 }
 document.querySelectorAll('#schemes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===layout)));
 document.querySelectorAll('#finishes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===finish)));
 if(grid){
  for(const {l,f,img} of cards){
   const file=photo(l,f,key),small=file.replace('.webp','_grid.webp');
   const width=({entry:2400,front:2400,angle:2240,high:2240,bar:2112,curve:2112})[key]||2048;
   if(img.getAttribute('src')!==small){
    img.sizes='(max-width:740px) 47vw, (orientation:portrait) and (max-width:1030px) 46vw, 31vw';
    img.srcset=small+' 960w, '+file+' '+width+'w';
   }
   pic(img,small,cardTitle(l,f)+' · '+views[key])
  }
 }else if(single){
  pic($('#mainImage'),current,cardTitle(layout,finish)+' · '+views[key])
 }else if(mode==='compare'){
  pic($('#metal'),photo(layout,'steel',key),views[key]+' · '+finishes.steel);
  pic($('#timber'),photo(layout,'wood',key),views[key]+' · '+finishes.wood);
 }else{
  pic($('#planImage'),planFor(layout),layout+' '+d.title+' 평면도');
  $('aside h2').textContent=layout+' · '+d.title;
  $('#text').textContent=d.tag;
  $('#data').innerHTML=[['원액기둥',d.configuration],['좌우 통로 각',d.dist[0]],[d.axis,d.dist[1]],['후면 통로',d.dist[2]],['공통 상판 높이',900],['가벽 높이','2,600 mm · 10단']].map(([label,value])=>'<dt>'+label+'</dt><dd>'+(typeof value==='number'?millimetres(value)+' mm':value)+'</dd>').join('');
  $('#deltaStudy').hidden=layout!=='A';
  $('#plan').scrollTop=0;
 }
 if(!plan){
  for(const {b,img,v} of steps){
   pic(img,photo(layout,finish,v,true),'');
   b.setAttribute('aria-current',String(v===key));
  }
  const b=steps[keys.indexOf(key)].b,nav=$('#strip'),r=b.getBoundingClientRect(),s=nav.getBoundingClientRect();
  if(r.left<s.left+1||r.right>s.right-1)nav.scrollBy({left:(r.left+r.right-s.left-s.right)/2,behavior:reduced?'instant':'smooth'});
 }
 $('#walk').href=selectedURL('./index.html',layout,finish,key==='high'||plan?'entry':key);
 $('#download').href=plan?planFor(layout):current;
 $('#download').download='SANS_'+layout+'_'+(plan?'plan.png':finish+'_'+key+'.webp');
 const href=selectedURL(root,layout,finish,key,mode);
 if(location.href!==href)try{history.replaceState(null,'',href)}catch(e){}
}
window.addEventListener('hashchange',()=>{key=parse(location.hash.slice(1),views,'entry');paint()});
paint();
