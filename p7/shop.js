import {design} from './screen.js?v=p710';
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
 for(let x of [-3.4,2.6])block(x,0,0,.8,.114,3.35,3,silver);
 block(-3.4,0,3.35,6.8,.118,.350,3,silver);
 quad([2.6625,-.006,1.595],[3.3375,-.006,1.595],[3.3375,-.006,1.755],[2.6625,-.006,1.755],11,[.025,.021,.019]);
 // Continuous oak floor and the illuminated ceiling
 block(-3.4,0,-.042,6.8,3.45,.042,1,[.173,.173,.178]);
 block(-3.4,.11,3.357,6.8,3.19,.08,0,black);
 block(-3.14,.106,3.35,6.28,.196,.025,3,[.40,.347,.287]);
 quad([-3.1,.30,3.35],[3.1,.30,3.35],[3.1,2.9,3.35],[-3.1,2.9,3.35],9);
 // Concealed right-hinged leaf and the existing 700 mm opening.
 block(2.402,2.9,.004,.696,.045,2.196,23,zinc);
 for(const y of [2.896,2.945])block(2.416,y,.925,.010,.004,.115,24,black);
 block(2.4,2.9,2.202,.70,.4,1.498,3,zinc);
 block(3.1,2.9,0,.3,.4,3.7,25,[.42,.45,.45]);
 // Stock room. Back of casework at 3300, inside face of wall at 4200.
 block(-3.4,3.172,0,5.799,.128,3.7,25,[.32,.325,.33]);
 block(-3.4,2.9,0,.3,.28,3.7,25,ebony);
 block(2.393,2.9006,0,.008,.398,2.201,25,[.38,.39,.4]);

 block(-3.4,3.3,-.013,6.8,.9,.014,26,[.26,.265,.28]);
 block(-3.44,4.2,0,6.88,.04,3.7,25,[.64,.65,.655]);
 for(const x of [-3.44,3.4])block(x,3.3,0,.04,.9,3.7,25,[.61,.62,.625]);
 block(-3.4,3.297,3.697,6.8,.94,.03,25,[.29,.288,.28]);
 block(-3.4,4.187,0,6.8,.013,.084,4,ebony);
 for(let j=-2;j<=2;j++)block(1.33*j-.528,3.73,3.665,1.056,.045,.032,5,cream);
 block(2.401,2.889,0,.698,.051,.003,12,steel);
 block(2.402,3.279,0,.696,.018,.002,12,steel);
 for(let i=0;i<4;i++){
  const z=.116+i*.42;
  block(2.171,3.322,z,.018,.24,.013,4,black)
 }
 // Illustrative shallow stock shelving, clear of the doorway and the swing.
 for(let bay=0;bay<5;bay++){
  const x=-3.30+1.10*bay;
  for(const a of [x,x+1.068])block(a,3.31,.004,.018,.269,2.244,25,ebony);
  for(let row=0;row<=5;row++){
   const z=.108+row*.42;
   block(x,3.31,z,1.086,.27,.02,25,[.28,.285,.29]);
   if(row===5)continue;
   for(let col=0;col<3;col++){
    if((bay*5+row*3+col)%7===0)continue;
    const a=x+.04+col*.344,h=(row+col+bay)%3===0?.334:.26;
    block(a,3.333,z+.02,.322,.225,h,25,[.63,.572,.477]);
    block(a+.143,3.558,z+.02,.036,.001,h,25,[.49,.437,.364]);
    block(a,3.559,z+h-.013,.322,.001,.002,4,[.14,.12,.1]);
    const P=(u,v)=>[a+u,3.5604,z+v];
    quad(P(.214,.113),P(.084,.113),P(.084,.143),P(.214,.143),11,[.115,.11,.098]);
   }
  }
 }
 for(let x of [-3.4,3.1])block(x,.114,0,.30,.02,3.35,x<0?0:3,x<0?oak:zinc);
 function shelving(k){
  const rear=k===6,left=k===7,right=k===8;
  const start=rear?-3.1:.134,end=rear?2.4:2.9,step=rear?.336:left?.168:.245,rows=rear?7:left?13:10;
  let dep=rear?.26:.286;
  const point=(u,z,d)=>rear?[u,2.9+d,z]:left?[-3.1-d,u,z]:[3.1+d,3.034-u,z];
  const uv=(u,z)=>[.5+(u-(rear?-.35:1.517))/(rear?5.61:2.836),.5+(1.675-z)/(rear?2.56938:2.543892)];
  function face(a,b,c,d,y,m=k,h=white){
   quad(point(a,c,y),point(b,c,y),point(b,d,y),point(a,d,y),m,h,[uv(a,c),uv(b,c),uv(b,d),uv(a,d)])
  }
  function body(a,b,z,v,y,t,m,h){
   let p=point(a,z,y);
   if(rear)block(...p,b-a,t,v-z,m,h);
   else if(left)block(p[0]-t,a,z,t,b-a,v-z,m,h);
   else block(p[0],3.034-b,z,t,b-a,v-z,m,h)
  }
  const mat=right?3:0,col=right?zinc:ebony;
  body(start,end,0,.447,0,dep,mat,col);
  body(start,end,2.903,3.35,0,dep,mat,col);
  body(start,end,.447,2.903,dep,.012,right?22:4,right?mint:black);
  for(let row=0;row<rows;row++){
   const bag=!right&&row===rows-1;
   let n=rear?22:bag?11:left?25:13,t=right?.010:.016,s=(end-start-t)/n;
   let z=.447+row*step,base=z+(right?.006:.016),top=base+(bag?.408:step-(right?.006:.016));
   body(start,end,z,base,0,dep,right?22:0,right?[.405,.62,.59]:oak);
   if(row===rows-1)body(start,end,top,2.903,0,dep,right?22:0,right?[.405,.62,.59]:oak);
   for(let i=0;i<=n;i++){
    let a=start+s*i,b=a+t;
    body(a,b,base,top,left&&!bag?.014:0,dep-(left&&!bag?.014:0),right?22:19,right?[.57,.786,.76]:oak);
    if(i===n)break;
    let c=a+s,u=(b+c)*.5;
    if(right){
     // WebGL draws freestanding jars and 65 separate frosted doors here.
     continue
    }
    face(b,c,base,top,dep-.001,0,ebony);
    if(!bag){
     // A single round, rear-recessed LED behind each product.
     const r=rear?.058:.03,h=base+(rear?.117:.048);
     for(let t=0;t<12;t++){
      let P=q=>point(u+r*Math.cos(q*PI/6),h+r*Math.sin(q*PI/6),dep-.0013);
      const o=point(u,h,dep-.0013);
      quad(P(t),P(t+1),o,o,5,[1,.897,.706])
     }
     // Reproduce the LED falloff on each vertical divider in the walking shader.
     for (let t of [-1,1]){
      const at=t<0?b+.00055:c-.00055,near=rear?.001:.015;
      quad(point(at,base,near),point(at,base,dep-.002),point(at,top,dep-.002),point(at,top,near),rear?21:20,oak);
     }
    }
    if(bag){
     quad(point(u-.115,base,.023),point(u+.115,base,.023),point(u+.115,base+.350,.071),point(u-.115,base+.350,.071),k,white,[uv(u-.115,base),uv(u+.115,base),uv(u+.115,base+.35),uv(u-.115,base+.35)]);
     face(u-.115,u+.115,base+.35,top,.071);
     for(let f of [-1,1]){
      let x=u+f*.115;
      quad(point(x,base,.023),point(x,base,.121),point(x,base+.35,.072),point(x,base+.35,.071),4,[.78,.78,.76]);
     }
    }else if(left){
     const form=[[0,.036],[.006,.0415],[.078,.0415],[.088,.040],[.099,.034],[.109,.0225],[.114,.0136],[.118,.0136],[.118,.0153],[.131,.0153],[.133,.0133],[.133,0]];
     const tint=row<4?[.085,.305,.155]:row<8?[.53,.028,.067]:[.93,.699,.053];
     for(let j=1;j<form.length;j++){
      const [lo,r]=form[j-1],[hi,R]=form[j];
      const P=(s,z,d)=>point(u+d*Math.sin(s),base+z,.049-d*Math.cos(s));
      const M=(s,z,d)=>uv(u+d*Math.sin(s)*.958,base+Math.max(.001,Math.min(.132,z)));
      for(let l=-5;l<5;l++){
       const a=l*PI/10,b=(l+1)*PI/10;
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),k,white,[M(a,lo,r),M(b,lo,r),M(b,hi,R),M(a,hi,R)])
      }
      for(let l=0;l<4;l++){
       const a=PI*.5+l*PI/4,b=a+PI/4;
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),j>7?12:4,j>7?steel:tint)
      }
     }
    }else{
     const profile=[[.0001,.102],[.006,.103],[.227,.102],[.232,.105],[.243,.092],[.251,.076],[.256,.077],[.289,.077],[.301,.069],[.303,0]];
     const sideCol=row<2?[.48,.61,.465]:row<4?[.43,.586,.557]:[.53,.64,.60];
     for(let j=1;j<profile.length;j++){
      let [lo,r]=profile[j-1],[hi,R]=profile[j];
      for(let l=-10;l<10;l++){
       const a=l*PI/20,b=(l+1)*PI/20;
       let P=(s,z,d)=>point(u+d*Math.sin(s),base+z,.129-d*Math.cos(s));
       let M=(s,z,d)=>uv(u+d*Math.sin(s)*.992,base+z);
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),k,white,[M(a,lo,r),M(b,lo,r),M(b,hi,R),M(a,hi,R)]);
      }
      for(let l=0;l<5;l++){
       const a=PI*.5+l*PI/5,b=a+PI/5;
       let P=(s,z,d)=>point(u+d*Math.sin(s),base+z,.129-d*Math.cos(s));
       quad(P(a,lo,r),P(b,lo,r),P(b,hi,R),P(a,hi,R),4,sideCol)
      }
     }
    }
   }
  }
 }
 shelving(6);shelving(7);shelving(8);

 // Frames are genuine empty apertures. Only the suspended squares receive artwork.
 const brown=[.282,.201,.152],gold=[.66,.476,.298],ivory=[1,.913,.75];
 function prism(v,id,tint) {
  for(let f of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])quad(...f.map(i=>v[i]),id,tint);
 }
 const pmma=[];
 for(let [x,y,z,b,d,h,a,kind,num] of design.boxes){
  const P=(u,v,t)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),z+t];
  const v=[-d/2,d/2].flatMap(q=>[P(-b/2,q,-h/2),P(b/2,q,-h/2),P(b/2,q,h/2),P(-b/2,q,h/2)]);
  if(kind==='opal'){pmma.push([v,num]);continue}
  const trim=kind==='lip',vertical=kind==='post'||kind==='stile';
  prism(v,trim?29:vertical?30:27,trim?gold:brown);
 }
 for(const [k,z,d,h,kind] of design.beams){
  const path=design.paths[k];
  let prev;
  for(let i=0;i<path.length;i++){
   let [x,y]=path[i],[a,b]=path[Math.max(0,i-1)],[u,v]=path[Math.min(path.length-1,i+1)],r=d*.5/Math.hypot(u-a,v-b);
   const section=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[x-(v-b)*r*s,y+(u-a)*r*s,z+t*h*.5]);
   if(prev)for(let j=0;j<4;j++){let l=(j+1)%4;quad(prev[j],section[j],section[l],prev[l],27,kind==='foot'?black:brown)}
   if(!i||i===path.length-1)quad(...section,27,brown);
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
