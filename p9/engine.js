import {design} from './screen.js?v=df4299136';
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
out vec3 p;
out vec2 uv;
flat out int id;
out vec3 color;
void main(){
 p=pos;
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
uniform sampler2D rear,bottlewall,specimens,mark,grain,alloy,specimens2,backdrop;
out vec4 frag;
uniform sampler2D occlusion;
uniform vec2 sockets[4];
uniform bool wood,centerIsland;
uniform vec2 pins[24];
// The same pitches and centres as the three shelving elevations.
float gapAt(bool back,bool jar){
 float along=back?p.x:p.y;
 float offset=back?mod(along+.44285714,.88571428)-.44285714:mod(along-.134,.879)-.4395;
 float pitch=back?.247:(jar?.167:.098);
 float qty=back||jar?1.:2.;
 return abs(offset-clamp(floor(offset/pitch+.5),-qty,qty)*pitch);
}
float sq(float f){return f*f;}
float g(float v,float w){return exp(-sq(v/w));}
void main(){
 vec3 c=color;float alpha=1.;
 vec3 V=normalize(eye-p);
 vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 vec3 R=reflect(-V,N);
 float W=p.x,Y=p.y,Z=p.z;
 float edge=min(3.1-abs(W),3.65-Y);
 float wall=step(.54,abs(N.x))*Y+step(.54,abs(N.y))*W;
 if(id==1){
   vec2 sz=vec2(.85,1.0125),b=abs(mod(p.xy+sz*.5,sz)-sz*.5);
   float stone=texture(alloy,p.xy*.67).r*.5+texture(alloy,p.yx*3.2).r*.5;
   c*=.90+.20*stone;
   c*=1.-.24*(1.-smoothstep(.0,.0017+fwidth(Y)*.12,min(b.x,b.y)))*min(1.,.002/length(fwidth(p.xy)));
   float contact=texture(occlusion,clamp(p.xy/vec2(6.8,4.05)+vec2(.5,.0),0.,1.)).r;
   c+=vec3(.075,.055,.033)*g(Y-1.6,1.13)*(.68+.4*cos(W*5.36));
   c+=vec3(.05,.043,.036)*g(Y,.38)*g(W,2.25);
   c+=vec3(.044,.038,.028)*g(edge-.39,.50);
   c*=.28+.72*contact;
   c*=.55+.45*smoothstep(-.10,.66,edge);
   c+=vec3(.042,.041,.036)*g(R.x,.53)*pow(max(0.,1.-N.z*V.z),1.8);
   if(wood)c*=vec3(.92,.905,.89);
  }else if(id==0){c*=.73;
 }else if(id==2){
  vec2 v=abs(mod(p.xy+.30,.6)-.30);
  c=vec3(.355,.35,.355)*(.94+.10*texture(alloy,p.xy*.43).r);
  c*=1.-.40*(1.-smoothstep(.0,.0035+fwidth(Y)*.35,min(v.x,v.y)))*min(1.,.006/length(fwidth(p.xy)));
  c*=.62+.4*g(W,3.6)*g(Y,4.9);
  c+=.14*g(W,2.7)*g(Y,.8);
 }else if(id==3||id==23||id==27||id==29||id==30||id==32){
   // Grain runs across a shelf and up the doors. The insert keeps its thin satin metal edge.
   bool horizontal=id==27||abs(N.z)>.6;
   bool facade=id==3||id==23;
   bool broad=facade||id==32;
   vec2 co=abs(N.z)>.6?p.xy:vec2(W+.79*Y,Z);
   if(!horizontal)co=co.yx;
   float grain1=texture(grain,co*vec2(.44,1.37)).r;
   float satin=texture(alloy,co*vec2(.84,6.3)).r;
   float fresnel=pow(max(0.,1.-abs(dot(N,V))),3.);
   float reflection=g(R.z-.42,.21)*.71+.31*g(R.x+.19,.20)+.23*g(R.z+.48,.22);
   float key=.36+.45*g(Z-1.95,1.45)+.10*g(Z-3.18,.46)+.10*N.z+.11*R.z;
   float edgeGlow=abs(N.z)<.65&&!broad?g((horizontal?min(uv.y,1.-uv.y):min(uv.x,1.-uv.x)),.082):.0;
   float spot=.09*cos(4.19*W+3.38*Y)+.15*reflection+.085*edgeGlow;
   if(facade){
    key=.63+.22*g(Z-2.92,1.19)-.16*abs(N.x)+.068*R.x;
    spot=.14*g(abs(W)-3.16,.37)+.084*reflection;
   }
   if(wood&&id!=29){
    c=vec3(.151,.137,.127)*(.70+.61*grain1)*(key+spot+.07);
    c+=vec3(1.,.944,.87)*(.046*reflection+.063*fresnel+.054*edgeGlow);
    if(facade)c+=.018*g(Z-1.3,1.8);
   }else{
    c=vec3(.81,.79,.76)*(key+spot)*(.982+.035*satin);
    c+=vec3(1.,.923,.81)*(.12*fresnel+.091*reflection);
    if(id==29)c=vec3(.85,.805,.75)*(.46+.51*reflection+.18*N.z+.22*edgeGlow);
   }
   if(broad&&!facade){
    c*=1.-.35*g(Z-.09,.15)-.25*g(Z-.843,.058)-.32*g(3.36-Z,.2)-.23*g(Z-2.63,.084);
    if(Z<.854)c+=vec3(.041,.034,.027)*g(Z-.65,.36);
   }
   if(!broad&&Z>.884&&edge<.005)c*=.63+.30*smoothstep(-.25,.00,edge);
   if(id==27&&N.z>.75){
    bool back=Y>=3.64;
    if((back||abs(W)>=3.09)&&Z<2.58){
      bool tall=Z>1.69;
      float dx=gapAt(back,tall);
      float inset=back?Y-3.838:abs(W)-(tall?3.237:3.207);
      float r=back?.106:(tall?.066:.042);
      float dist=length(vec2(dx,inset));
      c*=1.-.46*g(dist,r*1.55)-.22*g(dist-r,r*.43);
      c*=.85+.115*g(edge,.09);
      c+=vec3(.025,.019,.011)*g(dist-r*1.75,r*.63);
    }else if(Z>.899&&Z<.901){
      float nearest=5.;
      for(int j=0;j<4;j++)nearest=min(nearest,length(sockets[j]-p.xy));
      c*=1.-.43*g(nearest,.16)-.25*g(nearest,.079);
      c+=vec3(.084,.073,.051)*g(nearest-.22,.10);
    }
   }
   if(id==32&&Z<.855&&abs(W)<2.1&&Y<2.9){
    float streak=.086*g(R.x+.26,.43)-.110*g(R.x-.58,.35)+.045*cos(5.1*R.y);
    float reflectTop=.09*g(Z-.71,.20)*g(R.z+.32,.61);
    c+=vec3(.94,.91,.84)*(streak+reflectTop)*(wood?.30:1.);
   }
   if(!wood&&id==32&&Z>2.6)c+=vec3(1.,.94,.84)*(.075*g(abs(W)-1.6,.66)+.04*cos(Y*5.))*g(Z-2.99,.34);
   if(facade){
    if(!wood&&abs(N.y)>.97){
     float e=W+R.x*.61,h=Z+R.z*.77;
     float lamp=.33*g(h-2.83,.86)+.20*g(length(vec2(e+2.65,h-.44)),.65);
     float lobby=.19*g(e-3.21,.89)*g(h-1.99,.63)+.23*g(e-2.86,.55)*g(h-1.28,.71);
     float reflectionV=.51+.065*cos(1.9*e)+lamp+lobby+.09*g(e+2.16,.68)-.12*g(e+3.28,.94)*g(h-1.32,.42);
     c=vec3(.994,.984,.96)*(reflectionV+.029*(satin-.5));
     if(Z>3.35)c=vec3(.72,.705,.68)*(.99+.045*(satin-.5)-.32*g(Z-3.69,.062));
    }
    c*=1.-.145*g(Z-3.35,.023)-.09*g(abs(W)-2.4,.034);
   }
 }else if(id==33){
   // Lit plaster niche, per-tier occlusion using each actual shelf datum.
   bool rearWall=Y>3.95;
   float z=Z-.9;
   float stepZ=rearWall?(Z>=2.1?.5:.4):(Z>=1.70?.3:.2);
   float t=mod(z-(rearWall&&Z>=2.10?1.2:!rearWall&&Z>=1.7?.8:0.),stepZ)/stepZ;
   float along=rearWall?W:Y;
   float gap=rearWall?abs(mod(along+.442857,.885714)-.442857):abs(mod(along-.134,.879)-.4395);
   float ambient=(.74+.21*t-.15*g(t,.1)-.12*g(t-.99,.072)-.11*g(gap-.44,.05));
   float warmth=.083*g(t-.80,.36);
   c*=ambient*(wood?.89:1.)*(.97+.067*texture(alloy,vec2(along,Z)*1.4).r);
   c+=vec3(1.,.665,.38)*warmth;
   float r=rearWall?.125:(Z>=1.70?.076:.049);
   float cover=g(gapAt(rearWall,Z>=1.70),r*1.32)*g(t-.27,.37);
   c*=(.85+.15*t)*(1.-.31*cover);
 }else if(id==5||id==31){c*=1.065;}
 else if(id==6){c*=texture(rear,uv).rgb*(wood?.945:1.);c+=.038*g(R.x-.26,.127);c*=1.-.073*g(Z-.90,.042);}
 else if(id==7){c*=texture(bottlewall,uv).rgb*(wood?.965:1.);c+=.032*g(abs(R.y)-.34,.126);c*=.91+.09*smoothstep(0.,.03,mod(Z-.9,.2));}
 else if(id==9){
   float d=12.;
   for(int i=0;i<24;i++)d=min(d,length(p.xy-pins[i]));
   c=vec3(.786,.744,.693)*(.91-.20*g(edge,.44)-.12*g(Y-.31,.27)+.087*g(W,1.72)+.09*g(d,.22));
   c+=vec3(1.,.90,.73)*.29*g(d,.044);
   c*=wood?.768:.84;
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
   float bleed=exp(-border.y*9.);
   c=mix(sheet,behind,wood?.40:.345)*ink*(.81+.19*smoothstep(.008,.09,border.x));
   c+=vec3(1.,.754,.45)*(.041+.426*bleed)*ink+vec3(1.,.73,.38)*.145*bleed+vec3(.49,.437,.361)*g(border.y-.018,.011);
   c+=vec3(.92,.88,.831)*(.042*g(R.x-.32,.115)+.16*pow(1.-abs(dot(V,N)),4.)+.065*g(R.z-.53,.114));
 }
 else if(id==11){if(texture(mark,uv).a<.54)discard;if(wood)c=vec3(.937,.899,.84)*(.88+.15*R.z);}
 else if(id==12){
  float a=atan(R.x,R.y);
  float shine=pow(.5+.5*cos(a*5.+R.z*.9),6.)*.48+pow(.5+.5*cos(a*13.+.9),12.)*.29;
  c*=.28+.13*R.z+shine+.41*smoothstep(.62,.9,R.z);
 }
 else if(id==15){c*=.78+.12*Z-.22*g(Z-.20,.028);}
 else if(id==16){c*=.05+.34*pow(max(0.,Z/.204),2.5);}
 else if(id==17){c*=.48+.5*g(Z-2.,1.9);c+=vec3(.2,.18,.16)*g(W,3.6)*g(Y,.36);}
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
// An occlusion field follows the actual footprint, including the ends of each bar.
function floorMap(){
 const tile=document.createElement('canvas'),k=128;
 tile.width=Math.round(6.8*k);tile.height=Math.round(4.05*k);
 const g=tile.getContext('2d',{alpha:false});
 g.fillStyle='#fff';g.fillRect(0,0,tile.width,tile.height);
 g.lineJoin='round';g.lineCap='round';
 const footprint=(points,closed)=>{
  g.beginPath();
  for(const [i,[x,y]] of points.entries())g[i?'lineTo':'moveTo']((x+3.4)*k,y*k);
  if(closed)g.closePath();
  for(const [blur,weight] of [[.46,.14],[.35,.145],[.29,.13],[.22,.16],[.17,.15],[.12,.24],[.08,.25],[.046,.59]]){
   g.strokeStyle=g.fillStyle='rgba(0,0,0,'+weight+')';
   // A closed footprint follows the overhang. The plinth steps in behind its edge.
   g.lineWidth=k*(2*blur+(closed?-.071:.080));g.stroke();
  }
  if(closed){g.fillStyle='rgba(0,0,0,.24)';g.fill()}
 };
 design.paths.forEach(p=>footprint(p,false));
 design.outlines.forEach(p=>footprint(p,true));
 // Soften the individual offsets in screen-independent space.
 const blur=document.createElement('canvas');
 blur.width=tile.width;blur.height=tile.height;
 const b=blur.getContext('2d',{alpha:false});
 b.fillStyle='white';b.fillRect(0,0,tile.width,tile.height);
 b.filter='blur(4px)';b.drawImage(tile,0,0);
 return blur
}
export function createRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,preserveDrawingBuffer:false,antialias:false,powerPreference:"high-performance"});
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
 let nOpal=0, back,occlusion,tw=0,th=0;
 let walk=null,walkPromise=null,mesh,tex=null,images=[],nOpaque=0,optics;
 function texture(pic,repeat=false,spherical=false,gray=false){
  const t=G.createTexture(),key=G.TEXTURE_2D;
  G.bindTexture(key,t);
  const max=G.getParameter(G.MAX_TEXTURE_SIZE);
  if(Math.max(pic.width,pic.height)>max){
   let c=document.createElement('canvas');const scale=max/Math.max(pic.width,pic.height);c.width=Math.round(pic.width*scale);c.height=Math.round(pic.height*scale);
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
  const [details,mod,...pics]=await Promise.all([import('./optics.js?v=df4299136'),import('./shop.js?v=df4299136'),...['case.webp','pet.webp','specimens.webp','mark.png','grain.webp','alloy.webp','specimens2.webp'].map(x=>image('./assets/'+x))]);
  images=pics.map((v,i)=>texture(v,i===4||i===5,false,i===2||i===6));walk=program(sceneVS,sceneFS);
  let result=mod.build();mesh=G.createVertexArray();G.bindVertexArray(mesh);
  const buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);G.bufferData(G.ARRAY_BUFFER,result.vertices,G.STATIC_DRAW);
  const index=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,index);
  G.bufferData(G.ELEMENT_ARRAY_BUFFER,result.indices,G.STATIC_DRAW);
  nOpaque=result.solid;nOpal=result.indices.length-nOpaque;
  [3,2,1,3].forEach((size,i)=>{G.vertexAttribPointer(i,size,G.FLOAT,false,36,[0,12,20,24][i]);G.enableVertexAttribArray(i)});
  G.bindVertexArray(null);optics=details.createOptics(G,program);G.useProgram(walk);
  G.uniform2fv(loc(walk,'pins[0]'),design.pins.flatMap(([x,y])=>[x,y]));
  G.uniform1i(loc(walk,'centerIsland'),+design.island);
  G.uniform2fv(loc(walk,'sockets[0]'),design.towers.flatMap(([x,y,a])=>[x-.185*Math.sin(a),y+.185*Math.cos(a)]));
  G.activeTexture(G.TEXTURE8);
  occlusion=texture(floorMap(),false,false,true);
  G.uniform1i(loc(walk,'occlusion'),8);
  back=G.createTexture();G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,back);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
  G.uniform1i(loc(walk,'backdrop'),7);G.activeTexture(G.TEXTURE0);

  ['rear','bottlewall','specimens','mark','grain','alloy','specimens2'].forEach((k,i)=>G.uniform1i(loc(walk,k),i))
 }
 // Resolve on two independent targets. The default canvas is single-sampled:
 // resizing it never asks the compositor to copy its own multisample buffer.
 const scene=G.createFramebuffer(),archive=G.createFramebuffer();
 const colour=G.createRenderbuffer(),depth=G.createRenderbuffer();
 const supported=fmt=>[...G.getInternalformatParameter(G.RENDERBUFFER,fmt,G.SAMPLES)];
 const depths=supported(G.DEPTH_COMPONENT24);
 const samples=Math.max(0,...supported(G.RGBA8).filter(n=>n<=4&&depths.includes(n)));
 let offscreen=true;
 function prepareScene(){
  const w=G.drawingBufferWidth,h=G.drawingBufferHeight;
  if(!w||!h)return false;
  if(tw!==w||th!==h){
   tw=w;th=h;
   G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,back);
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,w,h,0,G.RGBA,G.UNSIGNED_BYTE,null);
   G.bindFramebuffer(G.FRAMEBUFFER,archive);
   G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,back,0);
   offscreen=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;
   G.bindFramebuffer(G.FRAMEBUFFER,scene);
   const attach=(rb,format,key,ms)=>{
    G.bindRenderbuffer(G.RENDERBUFFER,rb);
    G.renderbufferStorageMultisample(G.RENDERBUFFER,ms,format,w,h);
    G.framebufferRenderbuffer(G.FRAMEBUFFER,key,G.RENDERBUFFER,rb);
   };
   // Limit multisample memory on high density phones and large screens.
   const count=w*h>2100000?0:samples;
   attach(colour,G.RGBA8,G.COLOR_ATTACHMENT0,count);
   attach(depth,G.DEPTH_COMPONENT24,G.DEPTH_ATTACHMENT,count);
   G.bindRenderbuffer(G.RENDERBUFFER,null);
   offscreen=offscreen&&G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;
  }
  G.bindFramebuffer(G.FRAMEBUFFER,offscreen?scene:null);
  G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,null);
  G.viewport(0,0,w,h);
  return true
 }
 function resolveTo(dst){
  G.bindFramebuffer(G.READ_FRAMEBUFFER,scene);
  G.bindFramebuffer(G.DRAW_FRAMEBUFFER,dst);
  G.blitFramebuffer(0,0,tw,th,0,0,tw,th,G.COLOR_BUFFER_BIT,G.NEAREST);
  G.bindFramebuffer(G.FRAMEBUFFER,scene)
 }
 function draw(eye,basis,fr,free){
  let p=free&&walk?walk:tour;
  G.viewport(0,0,canvas.width,canvas.height);
  G.useProgram(p);G.uniformMatrix3fv(loc(p,'basis'),false,basis);G.uniform2fv(loc(p,'fr'),fr);
  if(p===walk){
   if(!prepareScene())return;
   G.enable(G.DEPTH_TEST);G.clearColor(.14,.14,.14,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
   // Glass alpha controls the RGB blend only. The page itself stays opaque.
   G.colorMask(true,true,true,false);
   G.uniform3fv(loc(walk,'eye'),eye);
   G.uniform1i(loc(walk,'wood'),+(design.finish==='wood'));
   images.forEach((t,i)=>{G.activeTexture(G.TEXTURE0+i);G.bindTexture(G.TEXTURE_2D,t)});
   G.activeTexture(G.TEXTURE8);G.bindTexture(G.TEXTURE_2D,occlusion);
   G.bindVertexArray(mesh);G.drawElements(G.TRIANGLES,nOpaque,G.UNSIGNED_INT,0);
   G.bindVertexArray(null); optics(eye,basis,fr);
   // Snapshot opaque geometry and glass before drawing the translucent prints.
   G.colorMask(true,true,true,true);
   if(offscreen)resolveTo(archive);
   G.useProgram(walk);G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,back);
   if(!offscreen)G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,tw,th);
   G.generateMipmap(G.TEXTURE_2D);
   G.activeTexture(G.TEXTURE0);G.bindVertexArray(mesh);
   G.drawElements(G.TRIANGLES,nOpal,G.UNSIGNED_INT,4*nOpaque);G.bindVertexArray(null);
   if(offscreen){
    resolveTo(null);
    G.invalidateFramebuffer(G.FRAMEBUFFER,[G.COLOR_ATTACHMENT0,G.DEPTH_ATTACHMENT]);
    G.bindFramebuffer(G.FRAMEBUFFER,null)
   }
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
