import {design} from './screen.js?v=ae7b2300c';
// Coordinates in metres, x to the right, y into the space, z up.
export function build(){
 // Separate staging buffers keep the phone's peak upload size bounded.
 function stream(capacity){
  return {v:new Float32Array(capacity*9),n:0,add(p,t,k,c){
   if(this.n+9>this.v.length){const a=new Float32Array(this.v.length*2);a.set(this.v);this.v=a}
   const v=this.v,i=this.n;this.n+=9;
   v[i]=p[0];v[i+1]=p[1];v[i+2]=p[2];v[i+3]=t[0];v[i+4]=t[1];v[i+5]=k;
   v[i+6]=c[0];v[i+7]=c[1];v[i+8]=c[2]
  }}
 }
 const opaque=stream(415000),white=[1,1,1],oak=[.141,.144,.151],ebony=[.093,.099,.112],black=[.038,.039,.043],zinc=[.69,.72,.75],silver=[.80,.807,.82],mint=[.73,.925,.898],cream=[1,.923,.808],steel=[1,.976,.931],PI=Math.PI;

 const rect=[[0,1],[1,1],[1,0],[0,0]];
 function quad(a,b,c,d,k,col=white,map=rect){
  let pos=[a,b,c,d];
  for(let j=0;j<4;j++){
   const p=pos[j],t=map[j];opaque.add(p,t,k,col);
  }
 }
 function block(x,y,z,w,d,h,k=0,color=oak){
  let a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z],A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],E=[x,y+d,z+h];
  for(let f of [[a,b,B,A],[b,c,C,B],[c,e,E,C],[e,a,A,E],[A,B,C,E],[a,b,c,e]])quad(...f,k,color)
 }
 function tube(x,y,z,r,h,k,col=steel,n=40,rt=r){
  let base=[x,y,z],top=[x,y,z+h];
  for(let j=0;j<n;j++){
   let a=j*PI*2/n,b=(j+1)*PI*2/n;
   let p=(t,d,l)=>[x+d*Math.cos(t),y+d*Math.sin(t),z+l];
   const v=p(a,r,0),w=p(b,r,0),A=p(a,rt,h),B=p(b,rt,h);
   quad(v,w,B,A,k,col);
   quad(A,B,top,top,k,col);quad(v,w,base,base,k,col)
  }
 }
 // Neutral surrounds and stainless portal
 block(-10.1,-6.32,-.08,20.2,6.32,.08,2,[.594,.556,.532]);
 block(-10.1,-6.34,0,20.2,.08,3.71,17,[.46,.424,.411]);
 for(let x of [-10.1,10])block(x,-6.3,0,.10,6.34,3.7,17,[.28,.24,.20]);
 for(let i=-9;i<=9;i++){
  block(i-.014,-6.259,0,.028,.006,3.7,5,cream);
  block(i-.014,-6.25,3.68,.028,5.66,.02,4,black)
 }
 block(-10.1,-6.32,3.7,20.2,6.33,.1,17,[.48,.447,.405]);
 for(let x of [-10.,3.4])block(x,.004,0,6.6,.1,3.72,4,[.12,.106,.092]);
 for(let x of [-3.4,2.4])block(x,0,0,1.,.114,3.35,3,silver);
 block(-3.4,0,3.35,6.8,.118,.350,3,silver);
 quad([2.5625,-.006,1.595],[3.2375,-.006,1.595],[3.2375,-.006,1.755],[2.5625,-.006,1.755],11,[.025,.021,.019]);
 // Honed stone floor and pin-lit ceiling
 block(-3.4,0,-.042,6.8,4.05,.042,1,[.56,.535,.507]);
 block(-3.4,.11,3.357,6.8,3.94,.08,0,black);
 block(-3.14,.106,3.35,6.28,.196,.025,3,[.40,.347,.287]);
 quad([-3.4,.30,3.35],[3.4,.30,3.35],[3.4,3.65,3.35],[-3.4,3.65,3.35],9);
 block(-3.41,.114,0,.021,3.94,3.40,4,black);
 block(3.389,.114,0,.021,3.94,3.40,4,black);
 block(-3.4,4.04,0,6.8,.02,3.40,4,black);
 for(const x of [-3.4,3.1])block(x,.114,0,.30,.02,3.35,3,silver);
 if(!design.island){
  const left=.239625,lo=1.6832,hi=1.7968;
  quad([-left,3.688,lo],[left,3.688,lo],[left,3.688,hi],[-left,3.688,hi],11,[.025,.021,.019])
 }
 // Elevations baked straight from these stands. One texture covers each product family.
 const tinUV=(dx,z)=>[.5+dx/.3625,.5+(1.75-z)/1.74];
 for(const [u,y,base] of design.bags){
  const l=u-.115,r=u+.115,back=y+.097,H=base+.35;
  const point=(x,z,q)=>[x,q,z];
  quad(point(l,base,y),point(r,base,y),point(r,H,y+.047),point(l,H,y+.047),6,white,
   [tinUV(-.115,base+.001),tinUV(.115,base+.001),tinUV(.115,H-.0008),tinUV(-.115,H-.0008)]);
  quad([l,back,base],[r,back,base],[r,y+.052,H],[l,y+.052,H],4,[.77,.73,.69]);
  for(const x of [l,r]){
   quad([x,y,base],[x,back,base],[x,y+.052,H],[x,y+.047,H],4,[.65,.636,.612]);
   quad([x,y,base],[x,y+.046,H],[x+(x===l?.009:-.009),y+.046,H],[x+(x===l?.009:-.009),y,base],4,[.79,.77,.72]);
  }
  for(let j=0;j<20;j++){
   let t=j*PI/20,b=t+PI/20;
   const P=(a,f)=>[u+(.037+f)*Math.cos(a),y+.0474,H+(.05+f)*Math.sin(a)];
   quad(P(t,-.002),P(t,.002),P(b,.002),P(b,-.002),4,[.145,.139,.128]);
  }
 }
 for(const [u,y,base,row] of design.tins){
  const profile=[[.0001,.100],[.006,.104],[.226,.1045],[.232,.105],[.243,.092],[.251,.076],[.256,.077],[.289,.077],[.299,.069],[.302,0]];
  const sideCol=row<2?[.48,.61,.465]:row<4?[.43,.586,.557]:[.53,.64,.60];
  for(let j=1;j<profile.length;j++){
   const [lo,r]=profile[j-1],[hi,R]=profile[j];
   const P=(s,z,d)=>[u+d*Math.sin(s),y-d*Math.cos(s),base+z];
   const M=(s,z,d)=>tinUV(d*Math.sin(s)*.975,base+Math.max(.0016,Math.min(.299,z)));
   for(let l=-12;l<12;l++){
    const a=l*PI/24,b=(l+1)*PI/24;
    quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),6,white,[M(a,lo,r),M(b,lo,r),M(b,hi,R),M(a,hi,R)]);
   }
   for(let l=0;l<10;l++){
    const a=PI*.5+l*PI/10,b=a+PI/10;
    quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),4,sideCol)
   }
  }
 }
 for(const [x,u,base,row,i] of design.bottles){
  const k=7,face=x<0?1:-1,point=(a,z,d)=>[x+face*(.049-d),u+face*(a-u),z];
  const uv=(a,z)=>[.5+(a-u)/.1575,.5+(1.31-z)/.84];
     const form=[[0,.036],[.006,.0415],[.078,.0415],[.088,.040],[.099,.034],[.109,.0225],[.114,.0136],[.118,.0136],[.118,.0153],[.131,.0153],[.133,.0133],[.133,0]];
     const tint=row<4?[.085,.305,.155]:row<8?[.53,.028,.067]:[.93,.699,.053];
     for(let j=1;j<form.length;j++){
      const [lo,r]=form[j-1],[hi,R]=form[j];
      const P=(s,z,d)=>point(u+d*Math.sin(s),base+z,.049-d*Math.cos(s));
      const M=(s,z,d)=>uv(u+d*Math.sin(s)*.958,base+Math.max(.001,Math.min(.132,z)));
      for(let l=-8;l<8;l++){
       const a=l*PI/16,b=(l+1)*PI/16;
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),k,white,[M(a,lo,r),M(b,lo,r),M(b,hi,R),M(a,hi,R)])
      }
      for(let l=0;l<6;l++){
       const a=PI*.5+l*PI/6,b=a+PI/6;
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),j>7?12:4,j>7?steel:tint)
      }
     }
 }
 const surfaces={top:[27,silver],post:[30,silver],door:[32,silver],carcass:[32,silver],panel:[32,silver],upper:[32,silver],graphite:[4,black],foot:[4,black],plaster:[33,[.85,.826,.783]]};
 for(const [x,y,z,w,d,h,m] of design.racks)block(x-w/2,y-d/2,z-h/2,w,d,h,...surfaces[m]);
 for(const [x,y,z,h,r] of design.poles)tube(x,y,z,r,h,30,silver,24);
 for(const [x,y,r,z0,z1,k] of design.discs)tube(x,y,z0,r,z1-z0,...surfaces[k],192);
 for(const {kind,sections} of design.sweeps){
  quad(...sections[0],...surfaces[kind]);quad(...sections.at(-1),...surfaces[kind]);
  for(let i=1;i<sections.length;i++)for(let j=0;j<4;j++){
   let k=(j+1)%4,a=sections[i-1],b=sections[i];
   quad(a[j],a[k],b[k],b[j],...surfaces[kind])
  }
 }
 for(const [cx,cy,yaw] of design.towers){
  const x=0,start=opaque.n,cos=Math.cos(yaw),sin=Math.sin(yaw);
  // P6 stand, upper lighting head, outlet and coil
  tube(x,1.245,.9,.0254,1.623,12);
  tube(x,1.245,.9,.05,.007,12);
  tube(x,1.245,2.501,.026,.022,12);
  block(x-.008,1.057,2.483,.016,.188,.016,12,steel);
  tube(x,1.06,2.426,.027,.084,12);
  tube(x,1.06,2.424,.022,.002,5,white);
  for(let z of [1.135,2.26])tube(x,1.245,z-.02,.040,.04,12);
  block(x-.009,1.056,1.126,.018,.189,.018,12,steel);
  tube(x,1.056,1.277,.008,.026,12);
  tube(x,1.06,1.30,.012,.114,12);
  tube(x,1.06,1.393,.084,.009,4,black);
  for(const z of [1.792,2.096])block(x-.15,1.044,z-.011,.022,.032,.023,12,steel);
  for(let i=start;i<opaque.n;i+=9){
   let x=opaque.v[i],y=opaque.v[i+1]-1.06;
   opaque.v[i]=cx+x*cos-y*sin;opaque.v[i+1]=cy+x*sin+y*cos;
  }
 }
 // Frames are genuine empty apertures. Only the suspended squares receive artwork.
 const brushed=silver,polished=silver,ivory=[1,.913,.75];
 function prism(v,id,tint) {
  for(let f of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])quad(...f.map(i=>v[i]),id,tint);
 }
 const pmma=[];
 for(let [x,y,z,b,d,h,a,kind,num] of design.boxes){
  const P=(u,v,t)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),z+t];
  const v=[-d/2,d/2].flatMap(q=>[P(-b/2,q,-h/2),P(b/2,q,-h/2),P(b/2,q,h/2),P(-b/2,q,h/2)]);
  if(kind==='opal'){pmma.push([v,num]);continue}
  if(kind==='led'){prism(v,31,ivory);continue}
  if(kind==='foot'){prism(v,4,black);continue}
  const trim=kind==='lip',vertical=kind==='post'||kind==='stile';
  prism(v,trim?29:vertical?30:27,trim?polished:brushed);
 }
 for(const [k,z,d,h,kind] of design.beams){
  const path=design.paths[k];
  let prev;
  for(let i=0;i<path.length;i++){
   let [x,y]=path[i],[a,b]=path[Math.max(0,i-1)],[u,v]=path[Math.min(path.length-1,i+1)],r=d*.5/Math.hypot(u-a,v-b);
   const section=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[x-(v-b)*r*s,y+(u-a)*r*s,z+t*h*.5]);
   if(prev)for(let j=0;j<4;j++){let l=(j+1)%4;quad(prev[j],section[j],section[l],prev[l],kind==='foot'?4:27,kind==='foot'?black:brushed)}
   if(!i||i===path.length-1)quad(...section,27,brushed);
   prev=section;
  }
 }
 for(const [x,y,z] of design.pins){
  tube(x,y,z-.004,.033,.004,12,steel,24);
  tube(x,y,z-.006,.026,.002,4,black,24);
  tube(x,y,z-.007,.017,.001,5,ivory,24);
 }
 const solid=opaque.n/6;
 // Last pass reads a diffuse snapshot of what is really behind each PMMA sheet.
 for(const [n,[v]] of pmma.entries()){
  const cell=[n%10,Math.floor(n/10)%10,Math.floor(n/100)];
  quad(...v.slice(0,4),28,cell);
  quad(...v.slice(4,8),28,cell);
 }

 const n=opaque.n;
 const vertices=opaque.v.subarray(0,n),indices=new Uint32Array(n/6);
 for(let i=0,j=0;i<indices.length;i+=6,j+=4){
  indices[i]=j;indices[i+1]=j+1;indices[i+2]=j+2;
  indices[i+3]=j;indices[i+4]=j+2;indices[i+5]=j+3
 }
 return {vertices,indices,solid}
}
