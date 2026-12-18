const TAU=Math.PI*2;
const panoVS=`#version 300 es
out vec2 st;
void main(){
 st=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(st,0.,1.);
}`;
const panoFS=`#version 300 es
precision highp float;
uniform sampler2D env;
uniform mat3 basis;
uniform vec2 fr;
in vec2 st;
out vec4 outColor;
void main(){
 vec3 ray=normalize(basis*vec3(st*fr,1.));
 vec2 uv=vec2(.5+atan(ray.x,ray.y)*.159154943,.5-asin(clamp(ray.z,-1.,1.))*.318309886);
 vec2 a=dFdx(uv),b=dFdy(uv);
 a.x-=round(a.x);b.x-=round(b.x);
 outColor=vec4(textureGrad(env,uv,a,b).rgb,1.);
}`;
const sceneVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec2 tex;
layout(location=2) in float kind;
layout(location=3) in vec3 col;
uniform mat3 basis;
uniform vec2 fr;
uniform vec3 eye;
uniform float door;
out vec3 p;
out vec2 uv;
flat out int id;
out vec3 color;
void main(){
 p=pos;
 if(kind==23.||kind==24.){
  float c=cos(door),s=sin(door);
  vec2 hinge=vec2(3.098,2.945);
  p.xy=hinge+mat2(c,-s,s,c)*(pos.xy-hinge);
 }
 vec3 q=(p-eye)*basis;
 gl_Position=vec4(q.xy/fr,1.0014*q.z-.052,q.z);
 uv=tex;id=int(kind+.5);color=col;
}`;
const sceneFS=`#version 300 es
precision highp float;
in vec3 p;
in vec2 uv;
flat in int id;
in vec3 color;
uniform vec3 eye;
uniform bool wood;
uniform sampler2D rear,bottlewall,ceiling,trays,mark,grain,alloy;
out vec4 frag;
float sq(float f){return f*f;}
float g(float v,float w){return exp(-sq(v/w));}
void main(){
 vec3 c=color;float alpha=1.;
 vec3 V=normalize(eye-p);
 vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 vec3 R=reflect(-V,N);
 float W=p.x,Y=p.y,Z=p.z;
 float edge=min(3.1-abs(W),2.9-Y);
 float wall=step(.54,abs(N.x))*Y+step(.54,abs(N.y))*W;
 bool timber=wood && (id==3||id==23) && W>2.39 && Y>.115 && (Z<3.348 || Y>.32);
 if(timber)c=vec3(.096,.101,.115);
 if(id<=1 || timber){
  vec2 co=(id==1 || abs(N.z)>.65)?vec2(W,Y):vec2(wall,Z);
  float row=floor(co.y/.15);
  float tex=texture(grain,co*vec2(.31,1.46)+vec2(id==1?row*.163:0.,.08)).r;
  c*=.63+.67*tex;
  if(id==1){
   vec2 xy=vec2(co.x+row*.53,co.y);
   vec2 sz=vec2(1.76,.15),b=abs(mod(xy+sz*.5,sz)-sz*.5);
   c*=.63+.37*smoothstep(.0,.0028,min(b.x,b.y));
   float d=length(max(abs(p.xy-vec2(0,1.1))-vec2(2.,.35),0.));
   c*=.55+.50*smoothstep(0.,.67,d); c+=.036*g(W,2.35)*g(Y,.52);
   c+=vec3(.04,.17,.15)*g(W-3.,.59);
   c*=.49+.51*smoothstep(-.05,.48,edge);
  }else{
   c*=.87+.14*Z;
   if(abs(W)>3.08||Y>2.88)c*=.80+.13*smoothstep(.0,.40,Z)+.23*g(Z-3.04,.38)-.21*g(3.35-Z,.06);
   else if(Z>.21&&Z<.85)c*=.86+.11*Z-.32*g(Z-.84,.057);
   if(!timber&&abs(N.z)<.6&&Z>.25) c*=.76+.24*smoothstep(.0,.004,abs(mod(Z+.09,.18)-.09));
  }
 }else if(id==2){
  vec2 v=abs(mod(p.xy+.30,.6)-.30);
  c*=.78+.36*texture(alloy,p.xy*.43).r;
  c*=.67+.33*smoothstep(.0,.0035,min(v.x,v.y));
  c*=.62+.4*g(W,3.6)*g(Y,4.9);
  c+=.14*g(W,2.7)*g(Y,.8);
 }else if(id==3||id==23){
  float t=texture(alloy,vec2(wall*.4,Z*.35)).r;
  float soft=texture(alloy,vec2(wall*.7,Z*.54)).r;
  if(Y<.115) {
   float side=clamp(1.-abs(W),0.,1.);
   c=vec3(.867,.823,.775)*(.53+.16*t+.12*soft+.074*R.x+.23*g(Z-2.56,1.10)+.067*g(abs(W)-3.17,.27)) ;
   c*=1.-.165*g(Z-3.32,.046)-.1*g(abs(W)-2.6,.044);
   c*=1.-.21*step(.5,abs(N.x));
  } else {
   float line=texture(alloy,vec2(1.5*Z,wall*16.)).r;
   c*=.45+.057*t+.03*soft+.05*line+.55*g(Z-3.08,.72)+.19*g(wall-.71,.82)+.08*R.x+.16*R.z;
   c+=vec3(.027,.083,.076)*g(W-3.1,.42)*g(Z-1.7,1.04);
   c*=1.-.28*g(3.35-Z,.12)-.23*g(Z,.18);
   if(W>3.094)c+=vec3(.008,.055,.048)*g(Z-.45,.35);
  }
 }else if(id==5){c*=1.06;}
 else if(id==6){c*=texture(rear,uv).rgb;}
 else if(id==7){c*=texture(bottlewall,uv).rgb;}

 else if(id==9){
   vec2 b=abs(fract(uv*vec2(31.,13.)+.5)-.5);
   vec3 pat=texture(ceiling,uv).rgb;
   float w=max(.009,fwidth(uv.x)*14.);
   c*=vec3(1.,.959,.885)*mix(.28,1.,smoothstep(.009-w,.017+w,min(b.x,b.y)))*(.17+.86*pat);
 }else if(id==10){c*=texture(trays,uv).rgb;}
 else if(id==11){if(texture(mark,uv).a<.54) discard;}
 else if(id==12){
  float a=atan(R.x,R.y);
  float shine=pow(.5+.5*cos(a*5.+R.z*.9),6.)*.48+pow(.5+.5*cos(a*13.+.9),12.)*.29;
  c*=.28+.13*R.z+shine+.41*smoothstep(.62,.9,R.z);
 }
 else if(id==22){
  float d=W-3.1;
  float row=mod(Z-.453,.245);
  float u=abs(mod(Y-.139,.212)-.106);
  if(d>.284){
   c=vec3(.88,.977,.958)*(.99-.11*g(u-.10,.039)-.09*g(row,.042)-.10*g(row-.241,.043));
  }else if(abs(N.x)>.55)c=vec3(.33,.53,.51)+.17*g(Z-1.85,1.5);
  else{
   c=mix(vec3(.59,.765,.735),vec3(.88,.98,.956),smoothstep(0.,.27,d));
   c*=.95+.062*N.z-.10*g(row,.03)-.062*g(row-.24,.04);
   if(N.z>.52)c*=1.-.28*g(d-.098,.063)*g(u,.058);
  }
 }
 else if(id==25||id==26){
  c*=.69+.35*g(Z-2.52,1.24)+.06*cos(W*4.72)+.08*R.z;
  c*=.946+.09*texture(alloy,vec2(wall*.85+Z*.22,Z*1.4)).r;
  if(id==25&&Y>4.16){
   c*=.92+.15*g(Z-2.8,1.1)-.105*g(3.4-abs(W),.18)-.16*g(Z-.08,.21);
   c+=vec3(.077,.069,.055)*g(Z-3.16,.69)*(.62+.38*cos(W*4.72));
   float seam=abs(mod(W+.52,1.36)-.68);
   c*=1.-.115*(1.-smoothstep(.0,.003,seam));
  }
  if(Y<3.588&&id==25&&W> -3.38&&W<2.25){
   c*=.78+.19*smoothstep(3.31,3.558,Y)+.095*N.z;
   c*=1.-.27*g(mod(Z-.128,.42),.032)-.21*g(mod(.108-Z,.42),.062);
  }
  if(id==26)c*=.77+.32*g(Y-3.85,.24)-.37*g(Y-3.56,.12)-.25*g(Y-4.2,.08);
  else c*=1.-.17*g(Z,.19)-.21*g(4.2-Y,.045)*abs(N.x);
 }
 else if(id==15){c*=.78+.12*Z-.22*g(Z-.20,.028);}
 else if(id==16){c*=.05+.34*pow(max(0.,Z/.204),2.5);}
 else if(id==17){c*=.48+.5*g(Z-2.,1.9);c+=vec3(.2,.18,.16)*g(W,3.6)*g(Y,.36);}
 else if(id==19){c*=.63+.22*texture(grain,uv).r+.79*g(uv.y,.14)+.27*g(uv.y-1.,.18);}
 else if(id==20||id==21){
  bool tin=id==21;
  float peak=tin?.38:.33;
  float distribution=g(uv.x-(tin?.63:.49),tin?.32:.39);
  float direct=g(1.-uv.y-peak,tin?.255:.286)*distribution;
  float soft=g(1.-uv.y-.48,.44)*distribution;
  vec3 radiance=vec3(1.,.46,.142)*direct*1.94+vec3(.39,.198,.088)*soft;
  c=sqrt(vec3(.005,.005,.006)+radiance/(.78+radiance));
  c*=.96+.06*texture(grain,uv).r;
 }
 frag=vec4(c,alpha);
}`;
export function vectors(yaw,pitch){
 let a=Math.sin(yaw),b=Math.cos(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
 return [b,-a,0,-a*s,-b*s,c,a*c,b*c,s];
}
export function image(src){
 return new Promise((resolve,reject)=>{
 const pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>reject(new Error(src));pic.src=src+'?v=r6b';
 })
}
export function createRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:false,antialias:true,powerPreference:"high-performance"});
 if(!gl)return fallback(canvas);
 const G=gl, aniso=G.getExtension('EXT_texture_filter_anisotropic');
 function program(vert,frag){
  const p=G.createProgram();
  for(let [typ,src] of [[G.VERTEX_SHADER,vert],[G.FRAGMENT_SHADER,frag]]){
    let sh=G.createShader(typ);G.shaderSource(sh,src);G.compileShader(sh);
    if(!G.getShaderParameter(sh,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(sh));
    G.attachShader(p,sh);G.deleteShader(sh)
  }
  G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));
  return p;
 }
 const loc=(p,n)=>G.getUniformLocation(p,n);
 const tour=program(panoVS,panoFS);
 let walk=null,walkPromise=null,mesh,tex=null,images=[],nOpaque=0,optics;
 function texture(pic,repeat=false,spherical=false){
  const t=G.createTexture(),key=G.TEXTURE_2D;
  G.bindTexture(key,t);
  const max=G.getParameter(G.MAX_TEXTURE_SIZE);
  if(pic.width>max){
   let c=document.createElement('canvas');c.width=max;c.height=Math.round(max*pic.height/pic.width);
   c.getContext('2d').drawImage(pic,0,0,c.width,c.height);pic=c;
  }
  G.texImage2D(key,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,pic);
  G.texParameteri(key,G.TEXTURE_WRAP_S,repeat||spherical?G.REPEAT:G.CLAMP_TO_EDGE);
  G.texParameteri(key,G.TEXTURE_WRAP_T,repeat?G.REPEAT:G.CLAMP_TO_EDGE);
  G.texParameteri(key,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
  G.texParameteri(key,G.TEXTURE_MAG_FILTER,G.LINEAR);G.generateMipmap(key);
  if(aniso) G.texParameterf(key,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,G.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
 }
 function setPhoto(pic){
  if(tex)G.deleteTexture(tex);
  G.activeTexture(G.TEXTURE0);tex=texture(pic,false,true)
 }
 async function setup(){
  const [details,mod,...pics]=await Promise.all([import('./optics.js?v=r6c'),import('./shop.js?v=r6b'),...['rear.webp','bottles.webp','ceiling.webp','trays.webp','mark.png','grain.webp','alloy.webp'].map(x=>image('./assets/'+x))]);
  images=pics.map((v,i)=>texture(v,i>4));walk=program(sceneVS,sceneFS);
  let result=mod.build();mesh=G.createVertexArray();G.bindVertexArray(mesh);
  const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,result.vertices,G.STATIC_DRAW);
  const index=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,index);
  G.bufferData(G.ELEMENT_ARRAY_BUFFER,result.indices,G.STATIC_DRAW);
  nOpaque=result.solid;
  [3,2,1,3].forEach((size,i)=>{G.vertexAttribPointer(i,size,G.FLOAT,false,36,[0,12,20,24][i]);G.enableVertexAttribArray(i)});
  G.bindVertexArray(null);optics=details.createOptics(G,program);G.useProgram(walk);
  ['rear','bottlewall','ceiling','trays','mark','grain','alloy'].forEach((k,i)=>G.uniform1i(loc(walk,k),i))
 }
 function draw(eye,basis,fr,free,wood,door=0){
  let p=free&&walk?walk:tour;
  G.viewport(0,0,canvas.width,canvas.height);
  G.useProgram(p);G.uniformMatrix3fv(loc(p,'basis'),false,basis);G.uniform2fv(loc(p,'fr'),fr);
  if(p===walk){
   G.enable(G.DEPTH_TEST);G.clearColor(.14,.14,.14,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
   G.uniform1f(loc(walk,'door'),door);G.uniform3fv(loc(walk,'eye'),eye);G.uniform1i(loc(walk,'wood'),wood?1:0);
   images.forEach((t,i)=>{G.activeTexture(G.TEXTURE0+i);G.bindTexture(G.TEXTURE_2D,t)});
   G.bindVertexArray(mesh);G.drawElements(G.TRIANGLES,nOpaque,G.UNSIGNED_INT,0);
   G.bindVertexArray(null); optics(eye,basis,fr);
  }else if(tex){
   G.disable(G.DEPTH_TEST);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tex);G.drawArrays(G.TRIANGLES,0,3)
  }
 }
 return {draw,setPhoto,setup:()=>walkPromise??=setup().catch(e=>{walkPromise=null;throw e})};
}
// Project the same panoramas on devices without a GPU.
function fallback(canvas){
 const c=canvas.getContext('2d',{alpha:false}),tmp=document.createElement('canvas'),t=tmp.getContext('2d',{willReadFrequently:true});
 let img,size;
 function setPhoto(pic){size=Math.min(pic.width,3072);tmp.width=size;tmp.height=size/2;t.drawImage(pic,0,0,size,size/2);img=new Uint32Array(t.getImageData(0,0,size,size/2).data.buffer)}
 function draw(eye,m,fr){
  if(!img)return;const w=canvas.width,h=canvas.height,fb=c.createImageData(w,h),dst=new Uint32Array(fb.data.buffer);
  for(let j=0,n=0;j<h;j++){
   const v=(1-2*j/h)*fr[1],x=m[3]*v+m[6],y=m[4]*v+m[7],z=m[5]*v+m[8];
   for(let i=0;i<w;i++,n++){
    let u=(2*i/w-1)*fr[0],a=x+u*m[0],b=y+u*m[1];
    let tx=(((.5+Math.atan2(a,b)/TAU)*size)|0)%size;
    let ty=Math.min(size/2-1,((.25-Math.atan2(z,Math.sqrt(a*a+b*b))/TAU)*size)|0);
    dst[n]=img[ty*size+tx]
   }
  }
  c.putImageData(fb,0,0);
 }
 return {draw,setPhoto,software:true}
}
