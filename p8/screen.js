// SANS lettering, first and last disconnected terminals. Exterior cubic spans from assets/sans.svg.
// +Y points into the shop. Arc length is divided into equal bays, not equal Bezier parameters.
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
  return [(k?.115:-.115)+scale*(a[0]+(b[0]-a[0])*t-origin[0]),(k?2.635:.27)-scale*(a[1]+(b[1]-a[1])*t-origin[1])];
 });
}
const paths=contours.map(sample);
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
for(const y of [.51,1.49,2.40,3.17])for(const x of [-2.47,-1.25,0,1.25,2.47]){
 pins.push([x,y,3.35]);
 if((Math.abs(x)===1.25&&y!==1.49)||(Math.abs(x)===2.47&&y===1.49))pins.push([x+(x<0?.135:-.135),y,3.35]);
}

// Cabinet faces follow offset normals of the logo. Keep the terminal curl clear of the end panel.
const sweeps=[], towers=[], outlines=[];
paths.forEach((path,w)=>{
 function point(i,off){
  const a=path[Math.max(i-5,0)],b=path[Math.min(i+5,segments)];
  const v=angle(a,b)+(w?-1:1)*Math.PI/2;
  return [path[i][0]+off*Math.cos(v),path[i][1]+off*Math.sin(v),v];
 }
 const start=w?5:4, end=w?116:109;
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
 strip(.055,.51,.093,.845,'graphite',start+1,end-1);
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
 for(const i of (w?[29,87]:[30,83])){
  const [x,y,v]=point(i,.309);
  towers.push([x,y,v+Math.PI/2]);
 }
});
const racks=[],poles=[],jars=[],bottles=[];
const bay=.866, y0=.16;
for(const side of [-1,1]){
 const slab=(x,y,z,w,d,h,kind)=>racks.push([side*x,y,z,w,d,h,kind]);
 slab(3.399,1.892,1.675,.002,3.516,3.35,'joint');
 for(let j=0;j<32;j++)slab(3.39,1.892,.724+j*.084,.016,3.51,.081,'plaster');
 slab(3.279,1.892,.052,.241,3.51,.104,'foot');
 slab(3.26,1.892,.407,.272,3.51,.606,'graphite');
 for(let j=0;j<8;j++)slab(3.118,y0+bay*(j+.5)/2,.403,.018,bay/2-.003,.585,'door');
 for(let j=0;j<=4;j++)poles.push([side*3.121,y0+bay*j,0,2.998,.014]);
 for(let j=0;j<=8;j++){
  const z=.73+j*.283;
  slab(3.251,1.892,z-.009,.296,3.51,.018,'top');
  slab(3.102,1.892,z-.008,.004,3.51,.009,'post');
  if(j==8)break;
  for(let k=0;k<4;k++){
   const mid=y0+(k+.5)*bay;
   if(side===1)for(let m=0;m<3;m++)jars.push([3.228,mid+(m-1)*.174,z,j,k*3+m]);
   if(side===-1)for(let m=0;m<6;m++)bottles.push([-3.194,mid+(m-2.5)*.103+(m<3?-.033:.033),z,[0,1,2,4,5,8,9,10][j],k*6+m]);
  }
 }
}
const routes=[
 [[1.58,-.32],[1.66,.35],[2.41,1.06],[2.49,2.12],[2.26,2.89],[1.73,3.12],[.01,3.12],[-1.36,2.98],[-2.32,2.34],[-2.49,1.34],[-2.3,.79],[-1.8,-.27]],
 [[1.66,.35],[.86,.93],[.0,1.43],[-.83,1.99],[-1.52,2.41],[-1.99,2.43],[-2.32,2.34]]
];
export const design={paths,boxes,beams,pins,pitch,h,n,frame,pane,depth,sweeps,towers,outlines,racks,poles,jars,bottles,routes};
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
