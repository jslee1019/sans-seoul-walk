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
  return [(k?-.24:.24)+scale*(a[0]+(b[0]-a[0])*t-origin[0]),(k?2.065:.245)-scale*(a[1]+(b[1]-a[1])*t-origin[1])];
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
     put(0,.006*side,(pane-stop)*sign/2,pane-2*stop,.004,stop,'lip');
    }
   }
   put(0,0,0,pane,depth,pane,'opal',id);
  }
 }
});
const pins=[];
for(const y of [.51,1.49,2.55])for(const x of [-2.47,-1.25,0,1.25,2.47]){
 pins.push([x,y,3.35]);
 if((Math.abs(x)===1.25&&y!==1.49)||(Math.abs(x)===2.47&&y===1.49))pins.push([x+(x<0?.135:-.135),y,3.35]);
}
export const design={paths,boxes,beams,pins,pitch,h,n,frame,pane,depth};
export function wallDistance(x,y){
 let d=Infinity;
 for(const path of paths)for(let i=0;i<segments;i+=4){
  const [a,b]=path[i],[u,v]=path[i+4],dx=u-a,dy=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
  d=Math.min(d,(x-a-dx*t)**2+(y-b-dy*t)**2);
 }
 return Math.sqrt(d);
}
