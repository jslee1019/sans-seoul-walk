import {design} from './screen.js?v=p710';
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
 vec2 uv=vec2(.5+.5*st.x,.5-.5*st.y);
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
uniform sampler2D rear,bottlewall,specimens,mark,grain,alloy,specimens2,backdrop;
out vec4 frag;
uniform vec2 rail[26];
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
   float d=10.;
   for(int i=0;i<25;i++){
    if(i==12)continue;
    vec2 delta=rail[i+1]-rail[i],q=p.xy-rail[i];
    d=min(d,length(q-clamp(dot(q,delta)/dot(delta,delta),0.,1.)*delta));
   }
   c*=.69+.31*smoothstep(.035,.141,d);
   c+=vec3(.060,.046,.030)*g(Y-1.4,.67)*(.7+.29*cos(W*3.));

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
   vec2 l=vec2(mod(W+.625,1.25)-.625,mod(Y-.02,1.)-.5);
   float glow=g(length(l),.13);
   c=vec3(.80,.767,.708)*(.93-.18*g(edge,.4)-.10*g(Y-.3,.21)+.065*g(W,1.8)+.06*glow);
   c+=.18*g(length(l),.05);
 }else if(id==27||id==30||id==29){
   vec2 texcoords=id==30?vec2(Z,(W+Y)*4.):vec2(W+.39*Y,Z*4.);
   float t=texture(grain,texcoords*.76).r;
   float shade=.66+.42*g(Z-2.19,1.34)+.30*N.z+.10*N.x+.07*cos(W*5.+Y*4.);
   float band=pow(max(0.,R.z),6.)+.35*g(R.x+.14,.19);
   float edgeZ=min(uv.y,1.-uv.y);
   c*=shade*(.73+.46*t)*(.78+.22*abs(dot(N,V)));
   c+=vec3(.95,.81,.66)*(.14*band+.052*pow(1.-abs(dot(N,V)),3.));
   if(id==29)c=color*(.49+.20*N.z+.56*band);
   else if(id==27&&abs(N.z)<.4)c+=.103*g(edgeZ,.073);
   else if(id==30&&abs(N.z)<.4)c+=.104*g(min(uv.x,1.-uv.x),.083);
 }else if(id==28){
   vec2 local=(uv-.5)*1.205+.5;
   vec2 coord=(color.xy+.008+.984*clamp(local,0.,1.))/vec2(10.);
   float paper=color.z<.5?texture(specimens,coord).r:texture(specimens2,coord).r;
   vec2 border=min(uv,1.-uv);
   vec2 size=vec2(textureSize(backdrop,0));
   vec3 behind=textureLod(backdrop,gl_FragCoord.xy/size,clamp(log2(size.y*.017/max(.9,length(eye-p)*.39)),2.5,6.)).rgb;
   float rim=min(border.x,border.y);
   float lamp=.745+.244*g(Z-1.77,1.42)+.043*cos(W*4.+Y)-.095*smoothstep(1.65,2.1,Y);
   float ink=mix(.085,1.,pow(clamp(paper*1.011,0.,1.),2.65));
   vec3 sheet=vec3(.977,.932,.852)*lamp;
   c=mix(sheet,behind,.38)*ink*(.76+.24*smoothstep(.006,.094,rim));
   c+=vec3(.92,.88,.831)*(.042*g(R.x-.32,.115)+.16*pow(1.-abs(dot(V,N)),4.)+.065*g(R.z-.53,.114));
 }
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
 const pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>reject(new Error(src));pic.src=src;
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
 let nOpal=0, back,tw=0,th=0;
 let walk=null,walkPromise=null,mesh,tex=null,images=[],nOpaque=0,optics;
 function texture(pic,repeat=false,spherical=false,gray=false){
  const t=G.createTexture(),key=G.TEXTURE_2D;
  G.bindTexture(key,t);
  const max=G.getParameter(G.MAX_TEXTURE_SIZE);
  if(pic.width>max){
   let c=document.createElement('canvas');c.width=max;c.height=Math.round(max*pic.height/pic.width);
   c.getContext('2d').drawImage(pic,0,0,c.width,c.height);pic=c;
  }
  G.texImage2D(key,0,gray?G.R8:G.RGBA,gray?G.RED:G.RGBA,G.UNSIGNED_BYTE,pic);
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
  const [details,mod,...pics]=await Promise.all([import('./optics.js?v=p710'),import('./shop.js?v=p710'),...['rear.webp','bottles.webp','specimens.webp','mark.png','grain.webp','alloy.webp','specimens2.webp'].map(x=>image((x.startsWith('specimens')?'./assets/':'../assets/')+x+'?v=p710'))]);
  images=pics.map((v,i)=>texture(v,i===4||i===5,false,i===2||i===6));walk=program(sceneVS,sceneFS);
  let result=mod.build();mesh=G.createVertexArray();G.bindVertexArray(mesh);
  const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,result.vertices,G.STATIC_DRAW);
  const index=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,index);
  G.bufferData(G.ELEMENT_ARRAY_BUFFER,result.indices,G.STATIC_DRAW);
  nOpaque=result.solid;nOpal=result.indices.length-nOpaque;
  [3,2,1,3].forEach((size,i)=>{G.vertexAttribPointer(i,size,G.FLOAT,false,36,[0,12,20,24][i]);G.enableVertexAttribArray(i)});
  G.bindVertexArray(null);optics=details.createOptics(G,program);G.useProgram(walk);
  G.uniform2fv(loc(walk,'rail[0]'),design.paths.flatMap(p=>p.filter((_,i)=>!(i%10)).flat()));
  back=G.createTexture();G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,back);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
  G.uniform1i(loc(walk,'backdrop'),7);G.activeTexture(G.TEXTURE0);

  ['rear','bottlewall','specimens','mark','grain','alloy','specimens2'].forEach((k,i)=>G.uniform1i(loc(walk,k),i))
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
   // Resolve the opaque shop and the archive before sampling through satin PMMA.
   G.useProgram(walk);G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,back);
   if(tw!==canvas.width||th!==canvas.height){
    tw=canvas.width;th=canvas.height;
    G.texImage2D(G.TEXTURE_2D,0,G.RGB,tw,th,0,G.RGB,G.UNSIGNED_BYTE,null)
   }
   G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,tw,th);G.generateMipmap(G.TEXTURE_2D);
   G.activeTexture(G.TEXTURE0);G.bindVertexArray(mesh);
   G.drawElements(G.TRIANGLES,nOpal,G.UNSIGNED_INT,4*nOpaque);G.bindVertexArray(null);

  }else if(tex){
   G.disable(G.DEPTH_TEST);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tex);G.drawArrays(G.TRIANGLES,0,3)
  }
 }
 return {draw,setPhoto,setup:()=>walkPromise??=setup().catch(e=>{walkPromise=null;throw e})};
}
// GPU unavailable: static views of this exact layout.
function fallback(canvas){
 const ctx=canvas.getContext('2d');let photo;
 return {software:true,setPhoto(im){photo=im},draw(){if(!photo)return;const a=Math.min(canvas.width/photo.width,canvas.height/photo.height),w=photo.width*a,h=photo.height*a;ctx.fillStyle='#171513';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(photo,(canvas.width-w)/2,(canvas.height-h)/2,w,h)}}
}
