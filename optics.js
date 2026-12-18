import {fillings,shapes} from './preserves.js?v=r6b';

// Shared, indexed meshes in millimetres. Transform once per instance at draw time.
const {sin,cos,PI,hypot}=Math,TAU=2*PI;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const unit=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)};
const metal=1,fluid=2,core=3,vessel=4,pipe=5,crystal=6,fruit=7,seal=8;
class Mesh{
 v=[];i=[];
 vertex(p,n,m,col=[1,1,1]){this.v.push(...p,...n,...col,m)}
 skin(start,rows,sides){
  for(let r=0;r<rows-1;r++)for(let s=0;s<sides;s++){
   const a=start+r*sides+s,b=start+r*sides+(s+1)%sides;
   this.i.push(a,b,b+sides,a,b+sides,a+sides)
  }
 }
 // Radius and optional corner radius allow the jar to transition from rounded square to circular.
 profile(points,sides,m,tint){
  const start=this.v.length/10;
  points.forEach(([z,r,corner],i)=>{
   const [z0,r0]=points[Math.max(0,i-1)],[z1,r1]=points[Math.min(points.length-1,i+1)];
   for(let j=0;j<sides;j++){
    let a=TAU*j/sides,dx=0,dy=0;
    if(corner!=null){
     const group=sides/4,sector=Math.floor(j/group);
     a=PI*.5*(sector+j%group/(group-1));
     dx=sector===0||sector===3?1:-1;dy=sector<2?1:-1;
    }
    const h=corner??r,u=cos(a),v=sin(a);
    this.vertex([dx*(r-h)+u*h,dy*(r-h)+v*h,z],unit([u*(z1-z0),v*(z1-z0),r0-r1]),m,tint)
   }
  });
  this.skin(start,points.length,sides)
 }
 // Parallel transport prevents twisting and collapsed faces at the two nearly axial bends.
 sweep(path,r,sides,m){
  const start=this.v.length/10;
  let axis;
  path.forEach((p,i)=>{
   const t=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
   axis??=Math.abs(t[0])<.88?[1,0,0]:[0,1,0];
   const b=unit(cross(t,axis));axis=unit(cross(b,t));
   for(let j=0;j<sides;j++){
    const a=TAU*j/sides,n=axis.map((v,k)=>v*cos(a)+b[k]*sin(a));
    this.vertex(add(p,n,r),n,m)
   }
  });
  this.skin(start,path.length,sides)
 }
}
// Same centreline as the P6 glass sweep. The Z values are relative to the worktop.
export function coilPath(){
 const path=[[0,0,475]];
 function bend(u,top){
  const q=1-u,s=1-q**3*(1+3*u-.925*u*u),a=2.115*q+.121*q**3,k=200/(11*PI);
  const dz=k*2.115*q+(70-k*2.115-101.995)*q**3+101.995*q**4,t=top?11*PI+a:-a;
  path.push([-93*s*sin(t),93*s*cos(t),top?775+dz:575-dz])
 }
 for(let i=0;i<40;i++)bend(i/40,false);
 for(let i=0;i<396;i++){
  const t=11*PI*i/396;path.push([-93*sin(t),93*cos(t),575+200*i/396])
 }
 for(let i=40;i>=0;i--)bend(i/40,true);
 path.push([0,0,875]);
 return path
}
function towers(){
 const solid=new Mesh(),shell=new Mesh(),outer=new Mesh(),line=coilPath();
 solid.sweep(line,7.89,16,core);
 shell.sweep(line,11,16,pipe);
 solid.profile([[904,0],[904,105],[905,107.25],[907,107.25],[1169,107.25],[1171,107],[1171.8,104],[1171.8,0]],80,fluid);
 solid.profile([[861,0],[861,14],[863,14.5],[907,14.5],[907,0]],32,seal);
 for(const z of [892.3,1196.3]){
  solid.profile([[z-10.25,115],[z-10.25,140],[z-9,142],[z-7,142],[z+7,142],[z+9,142],[z+10.25,140],[z+10.25,115]],88,metal)
 }
 solid.profile([[417,0],[417,77],[419,80],[423,80],[491,80],[494,79],[495,0]],72,metal);
 solid.profile([[1367,0],[1367,109],[1369,110],[1392,110],[1394,108],[1394,0]],72,metal);
 // 250 OD / 235 ID on the straight portion, with the separate 270 mm collar.
 outer.profile([[471,67],[490,67],[497,75],[505,84.5],[518,97],[534,108],[550,115.8],[567,121.4],[585,124.5],[597,125],[610,125],[874,125],[875.3,125],[875.3,134],[877,135],[890,135]],96,vessel);
 outer.profile([[895,135],[1194,135]],96,vessel);
 outer.profile([[1198,135],[1291,135],[1304,134],[1316,131],[1326,125],[1335,115],[1338,104],[1396,104],[1400,101],[1400,0]],96,vessel);
 return [solid,shell,outer]
}
function fido(){
 const bowl=new Mesh(),clasp=new Mesh();
 bowl.profile([[0,0,0],[0,55,25],[3,60,28],[10,62.5,30],[18,62.5,30],[136,62.5,30],[145,62,31],[152,60.6,33],[159,57,37],[165,53,43],[171,50.5,49.5],[175,50,49.7],[184,50,49.7],[186,53,52.7],[190,53,52.7],[191,52,51.7]],24,crystal);
 bowl.profile([[194,50],[196,52],[199,52],[201,49.5],[205,49.5],[206,52],[209,52],[212,50],[214,47],[216,45],[216,41],[213.5,39],[213.5,0]],24,crystal);
 clasp.profile([[191,0],[191,54],[192,55],[193,55],[194,54],[194,0]],24,seal);
 for(const [z,r] of [[180.7,51.85],[202.8,51.1]]){
  const ring=Array.from({length:25},(_,i)=>[r*cos(TAU*i/24),r*sin(TAU*i/24),z]);
  clasp.sweep(ring,1.48,6,metal)
 }
 for(const s of [-1,1]){
  clasp.sweep([[-11,49*s,180.7],[-11,58*s,181],[-11,58*s,190],[-9,58*s,191],[9,58*s,191],[11,58*s,190],[11,58*s,181],[11,49*s,180.7]],1.5,6,metal);
  clasp.sweep([[-9,49*s,203],[-9,57*s,203],[-9,61*s,191],[9,61*s,191],[9,57*s,203],[9,49*s,203]],1.5,6,metal)
 }
 clasp.sweep([[-12,-57,190],[-12,-60,177],[-12,-71,160],[-10,-73,157],[10,-73,157],[12,-71,160],[12,-60,177],[12,-57,190]],1.55,6,metal);
 return [clasp,bowl]
}
// Transmission colour and liquid height (mm), in the same order as fillings.
// A small headspace below the seal keeps the free surface readable from both sides.
const brews=[
 ['c51d36',155],['d3ab3f',158],['642546',153],['ec841b',168],['bf7922',159],
 ['d92e60',157],['e8650d',159],['929b26',158],['a51c29',155],['f5b81c',164],
 ['a44711',161],['993545',158],['811c55',156],['e99a0e',155],['d18626',156]
];
function infusion([hex,h]){
 const liquid=new Mesh(),pigment=hex.match(/../g).map(x=>parseInt(x,16)/255);
 // A rounded square narrows into the shoulder. The wet edge rises 1.6 mm at the glass.
 const r=58.3-(h-152)*.55,k=31+(h-152)*.89;
 const sides=[[7,0,0],[7,54,24],[10,58.3,28],[16,59,28],[136,59,28],[145,58.4,29],
              [152,57.3,31],[h,r,k]];
 liquid.profile(sides,32,10,pigment);
 liquid.profile([[h,r,k],[h-.45,r-.65,k-.55],[h-1.4,r-2,k-1.7],[h-1.6,r-5,k-4],[h-1.6,0,0]],32,11,pigment);
 liquid.profile(sides,32,12,pigment);
 return liquid
}
function recipe(data){
 const mesh=new Mesh(),raw=Uint8Array.from(atob(data),s=>s.charCodeAt(0));
 for(let i=0;i<raw.length;i+=10){
  const type=raw[i], [w,d,h,hex]=shapes[type],stick=type>=14&&type<17,slice=type>=17;
  const rgb=hex.match(/../g).map(k=>parseInt(k,16)/255*(.68+.24*(raw[i+5]/255)));
  const centre=[raw[i+1]-128,raw[i+2]-128,raw[i+3]-32];
  const axis=j=>unit([0,1,2].map(a=>raw[i+j+a]-128));
  const a=axis(4),b=axis(7),c=unit(cross(a,b));
  const ring=slice||stick?[[0,0],[1,0],[1,1],[0,1]]:[[0,-1],[.62,-.79],[.963,-.31],[.97,.28],[.67,.77],[0,1]];
  const start=mesh.v.length/10,n=slice?24:stick?12:9;
  for(const [r,z] of ring)for(let j=0;j<n;j++){
   const x=cos(j*TAU/n),y=sin(j*TAU/n),p=[],N=[];
   for(let k=0;k<3;k++){
    p[k]=centre[k]+r*(x*w*a[k]+y*d*b[k])*.5+z*h*c[k]*(slice||stick?1:.5);
    N[k]=slice||stick?(r===0?(2*z-1)*c[k]:x*a[k]+y*b[k]):r*(x*a[k]/w+y*b[k]/d)+z*c[k]/h
   }
   // Keep ingredient silhouettes within the rounded corners and above the pressed glass foot.
   p[2]=Math.max(7.4,p[2]);
   const dx=Math.max(Math.abs(p[0])-30,0),dy=Math.max(Math.abs(p[1])-30,0),radius=26.6-.57*Math.max(0,p[2]-140),q=1-radius/Math.max(hypot(dx,dy),radius);
   p[0]-=q*dx*Math.sign(p[0]);p[1]-=q*dy*Math.sign(p[1]);
   mesh.vertex(p,unit(N),fruit,slice&&r===0?[1,.86,.57]:rgb)
  }
  mesh.skin(start,ring.length,n)
 }
 return mesh
}
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 pigment;
layout(location=3) in float material;
layout(location=4) in vec4 place;
uniform mat3 basis;
uniform vec2 fr;
uniform vec3 eye;
out vec3 normal,view,col,local;
flat out int id;
void main(){
 float a=place.w;
 float s=sin(a),c=cos(a);
 mat2 rotation=mat2(c,s,-s,c);
 id=int(material);
 local=pos;
 bool tower=place.z==.9 && abs(place.x)<2.;
 vec3 offset=tower?pos:vec3(rotation*pos.xy,pos.z);
 normal=tower?norm:vec3(rotation*norm.xy,norm.z);
 vec3 v=place.xyz+offset*.001-eye;
 view=-v;
 vec3 q=v*basis;
 gl_Position=vec4(q.xy/fr,1.0014*q.z-.052,q.z);
 col=pigment;
 if(tower)col=a<.5?vec3(.73,.244,.092):a<1.5?vec3(1.,.701,.039):a<2.5?vec3(.71,.038,.086):vec3(.048,.36,.115);
}`;
const fs=`#version 300 es
precision highp float;
in vec3 normal,view,col,local;
flat in int id;
uniform sampler2D blurred;
out vec4 frag;
float bell(float x,float width){return exp(-x*x/(width*width));}
void main(){
 vec3 V=normalize(view),N=normalize(normal);
 float facing=dot(N,V);
 vec3 R=reflect(-V,N);
 float glancing=1.-clamp(facing,0.,1.);
 float fres=glancing*glancing*glancing;
 float z=local.z;
 vec3 c=col;
 float alpha=1.;
 if(id==7){
  float grain=sin(local.x*1.1+sin(local.z*.74))*cos(local.y*.83-local.z*.67)*.039;
  float light=.69+.34*dot(N,normalize(vec3(-.55,-.6,.81)))+.21*N.z+.05*facing+grain;
  c=c*(light+.19)+vec3(.13,.14,.12)*pow(max(dot(R,normalize(vec3(.4,-.35,.85))),0.),10.);
  c*=.73+.27*smoothstep(7.,58.,z);
 }else if(id==10){
  // Back wall only shows in the space between ingredients and above them.
  if(facing>=0.)discard;
  float through=clamp(-facing,0.,1.);
  c=mix(col*.72,col*1.15,through)*(.63+.37*smoothstep(9.,151.,z));
  c+=vec3(.064,.038,.008)*bell(z-147.,11.);
  alpha=.92-.10*(1.-through);
 }else if(id==11){
  // Free surface and its curved contact line, seen from above or below.
  float rim=1.-smoothstep(.45,.995,abs(N.z));
  float sheen=pow(1.-abs(facing),3.);
  c=mix(col,vec3(1.,.95,.78),.11+.21*sheen+.58*rim);
  alpha=clamp(.37+.36*sheen+.28*rim,0.,.96);
 }else if(id==12){
  if(facing<=0.)discard;
  float deep=1.-smoothstep(10.,156.,z);
  float caustic=bell(z-11.,2.9)+.68*bell(facing-.72,.09);
  float glint=bell(R.x+.4,.075)*smoothstep(-.65,.6,R.y);
  c=col*(.83-.34*deep+.36*caustic)+vec3(.21,.17,.11)*glint;
  alpha=.23+.09*deep+.30*glancing+.13*caustic;
 }else if(id==9){
  vec2 st=gl_FragCoord.xy/vec2(textureSize(blurred,0));
  float level=clamp(log2(7./max(fwidth(local.y),.02)),.0,5.);
  vec3 under=textureLod(blurred,st,level).rgb;
  float edge=min(101.-abs(local.y),119.5-abs(z-119.5));
  float l=dot(under,vec3(.25,.65,.1));
  vec3 frosted=mix(vec3(l),under,.49);
  c=mix(frosted,vec3(.794,.91,.886),.66);
  c+=.047*R.z+.044*bell(z-212.,65.)-.06*bell(z,19.);
  c=mix(vec3(.53,.72,.68),c,smoothstep(0.,2.,edge));
 }else{
  float softbox=bell(R.x+.59,.245)*smoothstep(-.5,.25,-R.y)+.80*bell(R.y-.56,.22)*smoothstep(-.65,.25,R.x);
  float line=bell(R.x-.37,.061)*smoothstep(-.2,.4,-R.y)+bell(R.y+.55,.085)*smoothstep(-.3,.45,-R.x);
  float sky=smoothstep(.34,.89,R.z);
  float reflectance=softbox*.56+line*.69+sky*.61;
  if(id==1){
   c=vec3(.97,.962,.943)*(.34+.32*R.z+.17*R.y+.26*abs(R.x)+.94*reflectance);
   c+=vec3(.19,.18,.16)*bell(R.x+.19,.14);
  }else if(id==8){
   c=z>250.?vec3(.13,.115,.09):vec3(.855,.822,.785)*(.84+.19*N.z+.07*facing);
  }else if(id==2||id==3){
   c*=.52+.45*max(0.,facing)+.14*N.z;
   if(id==2)c*=.82+.23*smoothstep(905.,1164.,z);
   else c*=.86-.17*local.y/93.;
   c+=vec3(1.,.95,.82)*(.185*reflectance+.085*pow(max(0.,N.z),8.));
  }else{
   // Only the front interface contributes. A second copy through the back faces
   // made highlights jump between adjacent facets as the camera passed them.
   if(facing<=0.)discard;
   bool glass=id==6;
   float rim=glass?.53:id==5?.34:.31;
   float flash=reflectance*(glass?.75:id==5?.52:.38);
   float edge=glass?bell(z-7.,4.)+bell(z-186.,2.7)+bell(z-209.,2.6):0.;
   alpha=clamp(.068+rim*fres+flash*.59+edge*.34,.0,.88);
   c=mix(vec3(.047,.17,.16),vec3(1.,.997,.94),clamp(flash*1.5+.035+.09*R.z,0.,1.));
   if(id==5){alpha=min(.86,alpha+.34);c+=col*.135;}
   if(id==4){
    float rimLight=bell(facing-.54,.046)*.31+bell(facing-.82,.027)*.17;
    float glint=.49*rimLight+softbox*.27+line*.18;
    alpha=min(.91,.09+.77*glancing*glancing+glint);
    c=mix(vec3(.048,.17,.157),vec3(.98,.988,.97),min(1.,.08+3.55*glint+.22*sky));
   }
   if(glass){c+=vec3(.115,.18,.18)*bell(local.x+34.,5.);alpha=min(.94,alpha+.28*fres);}
  }
 }
 frag=vec4(c,alpha);
}`;

// Instancing lets the 130 jars share a shell, a wire closure and 15 fillings.
// Only submit the cells inside the current view. Keep the satin glass in its own last pass.
export function createOptics(gl,program){
 const shader=program(vs,fs);
 const loc=name=>gl.getUniformLocation(shader,name);
 const u={basis:loc('basis'),eye:loc('eye'),fr:loc('fr'),blur:loc('blurred')};
 const haze=gl.createTexture(),target=gl.TEXTURE_2D;
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(target,haze);
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(target,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,null);
 gl.activeTexture(gl.TEXTURE0);
 let tw=1,th=1;
 function upload(mesh){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW);
  const count=mesh.i.length;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.i),gl.STATIC_DRAW);
  if(mesh.v.length/10>65535)throw Error('detail index range');
  [3,3,3,1].forEach((size,i)=>{gl.vertexAttribPointer(i,size,gl.FLOAT,false,40,12*i);gl.enableVertexAttribArray(i)});
  const instances=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instances);
  gl.bufferData(gl.ARRAY_BUFFER,130*16,gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(4);gl.vertexAttribDivisor(4,1);
  gl.bindVertexArray(null);
  return list=>{
   if(!list.length)return;
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,instances);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(list));
   gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0,list.length/4)
  }
 }
 const [pumps,coils,glass]=towers().map(upload);
 const [lids,jars]=fido().map(upload);
 const foods=fillings.map(x=>upload(recipe(x)));
 const liquids=brews.map(x=>upload(infusion(x)));
 const sheet=new Mesh();
 for(let [y,z] of [[-101,0],[101,0],[101,239],[-101,239]])sheet.vertex([0,y,z],[-1,0,0],9);
 sheet.i.push(0,1,2,0,2,3);
 const panes=upload(sheet);
 return (eye,basis,fr)=>{
  const visible=(x,y,z,r)=>{
   x-=eye[0];y-=eye[1];z-=eye[2];
   const dot=i=>basis[i]*x+basis[i+1]*y+basis[i+2]*z;
   const d=dot(6);
   return d>-r&&Math.abs(dot(0))<fr[0]*d+r*hypot(1,fr[0])&&Math.abs(dot(3))<fr[1]*d+r*hypot(1,fr[1])
  };
  const cases=[],screens=[],preserves=fillings.map(()=>[]),stands=[];
  for(let n=0;n<4;n++)if(visible(n-1.5,1.06,1.807,.52))stands.push(n-1.5,1.06,.9,n);
  for(let j=0;j<10;j++)for(let i=0;i<13;i++){
   const y=.245+.212*i,z=.453+.245*j;
   if(!visible(3.19,y,z+.1195,.202))continue;
   const a=PI*(-.5+sin(3*i+2*j)/30);
   cases.push(3.198,y,z,a);
   preserves[(7*i+4*j+Math.floor(j/3))%15].push(3.198,y,z,a);
   if((i+j)%2)screens.push(3.102,y,z,0)
  }
  if(!cases.length&&!stands.length)return;
  gl.useProgram(shader);gl.uniformMatrix3fv(u.basis,false,basis);gl.uniform2fv(u.fr,fr);
  gl.uniform3fv(u.eye,eye);gl.uniform1i(u.blur,8);
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(target,haze);
  // The depth buffer already contains the cabinets, counter and stands.
  pumps(stands);lids(cases);foods.forEach((draw,i)=>draw(preserves[i]));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  liquids.forEach((draw,i)=>draw(preserves[i]));
  jars(cases);
  gl.disable(gl.BLEND);gl.depthMask(true);
  if(screens.length){
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   if(w!==tw||h!==th){
    gl.texImage2D(target,0,gl.RGB,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null);tw=w;th=h;
   }
   gl.copyTexSubImage2D(target,0,0,0,0,0,w,h);
   gl.generateMipmap(target);
   panes(screens)
  }
  // The inner pipe and outer wall are distinct layers with smooth analytical normals.
  gl.enable(gl.BLEND);gl.depthMask(false);
  coils(stands);glass(stands);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)
 }
}
