// SANS lettering, first and last disconnected terminals. Exterior cubic spans from assets/sans.svg.
// +Y points into the shop. Arc length is divided into equal bays, not equal Bezier parameters.
const selected = new URLSearchParams(globalThis.location?.search || '');
const layout = ['A','B','C'].includes(selected.get('layout')) ? selected.get('layout') : 'A';
const finish = selected.get('finish')==='wood'?'wood':'steel';
const contours=[
 [[[5.0002,131.8785],[5.8962,174.4265],[43.6982,194.1735],[83.5822,197.5915]],
 [[83.5822,197.5915],[88.2952,197.9955],[92.8382,199.2005],[97.9982,198.0135]]],
 [[[760.8038,5.2102],[804.0588,5.0002],[849.8668,18.8682],[850.6988,67.0662]]]
];
const n=10, h=2.6, base=.120, crown=.020, length=2.46;
const pitch=(h-base-crown)/n, steps=12, segments=n*steps;
const frame=.190, rim=.010, pane=frame-2*rim, stop=.003, depth=.008;
function sample(curve,k) {
 let lut=[],total=0,prev;
 for(const b of curve)for(let i=prev?1:0;i<=800;i++){
  const t=i/800,s=1-t,p=[0,1].map(j=>s**3*b[0][j]+3*t*s*s*b[1][j]+3*t*t*s*b[2][j]+t**3*b[3][j]);
  if(prev)total+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
  lut.push([...p,total]);prev=p;
 }
 const scale=length/total,origin=k?lut[0]:prev;
 return Array.from({length:segments+1},(_,i)=>{
  let u=total*(i/segments),idx=Math.max(1,lut.findIndex(a=>a[2]>=u)),a=lut[idx-1],b=lut[idx],t=(u-a[2])/(b[2]-a[2]);
  return [(k?-.150:.141)+scale*(a[0]+(b[0]-a[0])*t-origin[0]),(k?2.616:.43)-scale*(a[1]+(b[1]-a[1])*t-origin[1])];
 });
}
const symmetric=layout!=='A', island=layout==='C';
const centre=island?1.54:1.49, span=(island?95:90)*Math.PI/180, radius=length/span, extent=island?1.65:1.54;
function arch(_,w){
 return Array.from({length:segments+1},(__,i)=>{
  const a=(i/segments-.5)*span;
  return [(w?1:-1)*(extent-radius*(1-Math.cos(a))),centre-radius*Math.sin(a)];
 });
}
const paths=contours.map(symmetric?arch:sample);
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const beams=[],boxes=[];
const originals=[
 [2,0],[12,3],[19,1],[9,5],[24,0],[8,2],
 [24,2],[7,1],[16,4],[3,2],[10,0],[21,5],
 [22,10],[5,1],[9,1],[13,4],[26,2],[4,2],
 [2,2],[28,8],[21,0],[17,9],[5,0],[12,1],
 [10,4],[20,2],[14,0],[3,5],[18,1],[11,9],
 [11,2],[19,0],[4,7],[25,3],[23,4],[15,2],
 [0,3],[18,2],[7,0],[11,11],[29,0],[22,1],
 [16,0],[25,1],[14,9],[1,2],[19,4],[22,0],
 [9,3],[8,1],[3,8],[6,2],[5,9],[23,0],
 [20,11],[15,10],[17,2],[0,0],[14,1],[7,7],
 [8,7],[16,10],[10,6],[20,1],[11,3],[26,6],
 [1,0],[24,5],[6,11],[14,3],[7,10],[29,1]
];
// Keep the original 72 illustrations in their relative positions. Draw new cells
// without replacement from the same SANS 31 x 13 artwork.
const art=originals.map(([x,y])=>y*31+x),remaining=Array.from({length:403},(_,i)=>i).filter(i=>!art.includes(i));
let seed=571;
for(let j=remaining.length-1;j>0;j--){
 seed=seed*16807%2147483647;
 const k=seed%(j+1);
 [remaining[k],remaining[j]]=[remaining[j],remaining[k]];
}
const originalPosition=[0,2,4,5,7,9];
paths.forEach((path,w)=>{
 const beam=(z,d,height,kind)=>beams.push([w,z,d,height,kind]);
 beam(.012,.073,.024,'foot');beam(.062,.099,.076,'skirt');
 for(let j=0;j<=n;j++)beam(base+j*pitch,j===n?.095:.059,j===0||j===n?.04:.022,'rail');
 for(let j=0;j<=n;j++){
  const i=j*steps,a=path[i],rot=angle(path[Math.max(0,i-1)],path[Math.min(i+1,segments)]);
  const end=j===0||j===n;
  boxes.push([...a,1.33,end?.034:.024,end?.09:.065,2.54,rot,'post',-1,w]);
  if(j===n)break;
  const b=path[i+steps],cx=(a[0]+b[0])*.5,cy=(a[1]+b[1])*.5,th=angle(a,b),c=Math.cos(th),s=Math.sin(th),half=Math.hypot(a[0]-b[0],a[1]-b[1])/2;
  for(let r=0;r<n;r++){
   const row=originalPosition.indexOf(n-1-r),col=originalPosition.indexOf(j);
   const z=base+pitch*(r+.5),id=row>=0&&col>=0?art[36*w+6*row+col]:remaining.pop();
   const put=(u,v,f,b,d,t,kind,num=-1)=>boxes.push([cx+c*u-s*v,cy+s*u+c*v,z+f,b,d,t,th,kind,num,w]);
   // Clear reveals around a square cassette. Only its 8 mm acrylic insert is printed.
   for(const sign of [-1,1]){
    put(sign*(half+frame/2-.005)/2,0,0,half-frame/2-.005,.018,.011,'tenon');
    put((frame-rim)*sign/2,0,0,rim,.033,frame,'stile');
    put(0,0,(frame-rim)*sign/2,pane,.033,rim,'sill');
    for(const side of [-1,1]){
     put((pane-stop)*sign/2,.006*side,0,stop,.004,pane,'lip');
     put(0,.006*side,(pane-stop)*sign/2,pane-2*stop,.004,stop,'led');
    }
   }
   put(0,0,0,pane,depth,pane,'opal',id);
  }
 }
});
const pins=[];
for(const y of [.57,1.54,2.61,3.28])for(const x of [-2.39,-1.18,0,1.18,2.39]){
 if(y===3.28&&Math.abs(x)===2.39)continue;
 pins.push([x,y,3.35]);
 if(Math.abs(x)===1.18&&y!==3.28)pins.push([x+(x<0?.115:-.115),y,3.35]);
}
// Cabinet faces follow offset normals of the logo. Keep the terminal curl clear of the end panel.
const sweeps=[], towers=[], outlines=[];
paths.forEach((path,w)=>{
 if(island)return;
 function point(i,off){
  const a=path[Math.max(i-5,0)],b=path[Math.min(i+5,segments)];
  const v=angle(a,b)+(w?-1:1)*Math.PI/2;
  return [path[i][0]+off*Math.cos(v),path[i][1]+off*Math.sin(v),v];
 }
 const start=symmetric?5:w?5:4, end=symmetric?115:w?116:109;
 function strip(lo,hi,z0,z1,kind,first=start,last=end){
  const sections=[];
  for(let i=first;i<=last;i++){
   let a=point(i,lo).slice(0,2),b=point(i,hi).slice(0,2);
   if(w)[a,b]=[b,a];
   sections.push([[...a,z0],[...b,z0],[...b,z1],[...a,z1]]);
  }
  sweeps.push({w,kind,sections});
  if(kind==='top')outlines.push(sections.map(p=>p[0].slice(0,2)).concat(sections.map(p=>p[1].slice(0,2)).reverse()));
 }
 strip(.081,.454,0,.093,'foot',start+2,end-2);
 strip(.055,.51,.093,.845,'carcass',start+1,end-1);
 strip(.057,.492,.845,.868,'foot',start+1,end-1);
 strip(.049,.538,.868,.9,'top');
 for(let j=0;j<4;j++){
  let a=Math.round(start+1+(end-start-2)*j/4),b=Math.round(start+1+(end-start-2)*(j+1)/4);
  strip(.509,.514,.101,.841,'door',a,b);
  if(j) {
   const [x,y,v]=point(a,.514);
   boxes.push([x,y,.471,.003,.002,.74,v-Math.PI/2,'foot',-1,w]);
  }
 }
 for(const i of (symmetric?(w?[96,24]:[24,96]):w?[29,87]:[30,83])){
  const [x,y,v]=point(i,symmetric?.349:.309);
  towers.push([x,y,v+Math.PI/2]);
 }
});
// A single cylindrical cabinet with radial service faces and four inward mounting posts.
const discs=[];
if(island){
 const ring=(r,z0,z1,k)=>discs.push([0,centre,r,z0,z1,k]);
 ring(.462,0,.093,'foot');
 ring(.525,.093,.845,'door');
 ring(.50,.845,.868,'foot');
 ring(.55,.868,.9,'top');
 outlines.push(Array.from({length:192},(_,i)=>[.55*Math.cos(i*Math.PI/96),centre+.55*Math.sin(i*Math.PI/96)]));
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  boxes.push([.525*Math.cos(a),centre+.525*Math.sin(a),.47,.004,.003,.742,a,'foot',-1,0]);
 }
 for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  towers.push([.228*dx,centre+.228*dy,Math.atan2(dx,-dy)]);
 }
}
// Three elevations share a facade line at 900, 1300, 1700 and 2600 mm.
// Bottom: 4 x 200 half-bays. Upper: 3 x 300; rear 400+400+400+500.
const racks=[],poles=[],jars=[],bottles=[],tins=[],bags=[],lights=[];
const shelves=[.9,1.1,1.3,1.5,1.7,2,2.3,2.6],casework=[.9,1.3,1.7,2.1,2.6];
const y0=.134, bay=(3.65-y0)/4, run=4*bay, midWall=y0+run*.5;
const groupPalette=[[0,3,6,9],[4,5,8,10],[2,11,1,7]];
for(const side of [-1,1]){
 const slab=(x,y,z,w,d,h,kind)=>racks.push([side*x,y,z,w,d,h,kind]);
 const plane=(x,z,w,h,kind)=>slab(x,midWall,z,w,run,h,kind);
 plane(3.388,1.742,.024,1.73,'plaster');
 plane(3.28,.0465,.24,.093,'foot');
 plane(3.27,.469,.26,.752,'graphite');
 plane(3.277,.8565,.246,.023,'foot');
 for(let j=0;j<8;j++)slab(3.131,y0+bay*(j+.5)/2,.469,.018,bay/2-.004,.75,'door');
 plane(3.25,.884,.30,.032,'top');
 plane(3.249,2.591,.298,.018,'top');
 plane(3.27,2.619,.26,.038,'foot');
 plane(3.259,2.995,.282,.714,'upper');
 slab(3.256,3.664,1.741,.288,.028,1.682,'post');
 for(let j=0;j<=4;j++){
  const y=y0+.011+(run-.022)*j/4;
  if(j===0||j===4)slab(3.247,y,1.741,.262,.022,1.682,'post');
  else poles.push([side*3.135,y,.9,1.685,.009]);
 }
 for(let j=0;j<7;j++){
  const z=shelves[j];
  if(j)plane(3.253,z-.008,.278,.016,'top');
  lights.push([side*3.146,midWall,shelves[j+1]-(j===6?.033:.021),side*3.292,midWall,z+.016,run-.07,j<4?8:15]);
  for(let k=0;k<4;k++){
   const mid=y0+(k+.5)*bay;
   if(j>=4){
    // Each group presents a single family of preserves.
    const fruit=groupPalette[j-4][k];
    for(let m=-1;m<=1;m++)jars.push([side*3.237,mid+m*.167,z,0,fruit]);
   }else{
    const r=[0,4,8,1][j];
    for(let m=-2;m<=2;m++)bottles.push([side*3.207,mid+m*.098,z,r,k*5+m+2]);
   }
  }
 }
}
const rear=(x,y,z,w,d,h,kind)=>racks.push([x,y,z,w,d,h,kind]);
const back=(y,z,d,h,kind)=>rear(0,y,z,6.8,d,h,kind);
back(4.026,1.74,.048,1.736,'plaster');
back(3.884,.0465,.332,.093,'foot');
back(3.87,.469,.36,.752,'graphite');
back(3.873,.8565,.354,.023,'foot');
for(let j=0;j<14;j++)rear(-3.1+(j+.5)*6.2/14,3.681,.469,6.2/14-.004,.018,.75,'door');
back(3.85,.884,.4,.032,'top');
back(3.85,2.591,.4,.018,'top');
back(3.87,2.619,.36,.038,'foot');
back(3.859,2.995,.382,.714,'upper');
for(let j=0;j<=7;j++){
 const x=(j-3.5)*6.2/7;
 if(j===0||j===7)rear(x,3.84,1.741,.022,.35,1.682,'post');
 else poles.push([x,3.687,.9,1.685,.009]);
}
for(let i=0;i<4;i++){
 const z=casework[i];
 if(i)for(let j of [-1,1])rear(j*1.77,3.857,z-.008,2.66,.386,.016,'top');
 for(let j of [-1,1])lights.push([1.77*j,3.688,casework[i+1]-(i===3?.033:.021),1.77*j,3.905,z+.03,2.60,i===3?6.5:10.6]);
 for(let j=0;j<7;j++)for(let m=-1;m<=1;m++){
  if(j===3)continue;
  const x=(j-3)*(6.2/7)+m*.247;
  if(i===3)bags.push([x,3.819,z,6,j*3+m+1]);
  else tins.push([x,3.838,z,2*i,j*3+m+1]);
 }
}
rear(0,3.846,1.741,.875,.312,1.682,'panel');
const loop=[[1.76,-.33],[1.84,.29],[2.27,1.05],[2.35,1.72],[2.21,2.43],[1.82,2.9],[1.29,3.086],[0,3.11],[-1.29,3.086],[-1.82,2.9],[-2.21,2.43],[-2.35,1.72],[-2.27,1.05],[-1.84,.29],[-1.76,-.33]];
const cuts={
 A:[[1.54,-.33],[1.28,.43],[.69,1.014],[-.07,1.518],[-.78,2.02],[-1.39,2.43],[-2.16,2.23],[-2.34,1.46],[-2.14,.77],[-1.76,-.33]],
 B:[[.08,-.33],[.01,.36],[-.29,.99],[-.33,1.74],[.07,2.35],[.38,2.89],[.08,3.12],[-1.23,3.14],...loop.slice(9)],
 C:[[0,-.33],[-.07,.28],[-.51,.64],[-.944,1.05],[-1.065,1.54],[-.944,2.03],[-.51,2.44],[0,2.6],[.51,2.44],[.944,2.03],[1.065,1.54],[.944,1.05],[.51,.64],[.07,.28],[0,-.33]]
};
const routes=[loop,cuts[layout]];
export const design={layout,finish,island,symmetric,radius,centre,paths,boxes,beams,pins,pitch,h,n,frame,pane,depth,sweeps,towers,outlines,racks,poles,jars,bottles,tins,bags,lights,shelves,casework,discs,routes};
export function wallDistance(x,y){
 let d=Infinity;
 for(const path of [...paths,...outlines]){
  let closed=outlines.includes(path),inside=false;
  for(let i=0;i<path.length-(closed?0:1);i++){
   const [a,b]=path[i],[u,v]=path[(i+1)%path.length],dx=u-a,dy=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
   if(closed&&(b>y)!=(v>y)&&x<a+(y-b)*dx/dy)inside=!inside;
   d=Math.min(d,Math.hypot(x-a-dx*t,y-b-dy*t)-(closed?0:.05));
  }
  if(inside)return 0;
 }
 return d;
}
