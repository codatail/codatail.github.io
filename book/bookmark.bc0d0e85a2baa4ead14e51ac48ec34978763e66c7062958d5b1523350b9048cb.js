// 仅加载 Codatail UI 的 Bookmark，组件内部监听根节点 class 变化并重绘。
window.CodaUI = window.CodaUI || {auto() {}};
const bookScheme = matchMedia('(prefers-color-scheme: dark)');
window.CodaUI.isDark = () => {
  const root = document.documentElement.classList;
  return root.contains('theme-dark') || (!root.contains('theme-light') && bookScheme.matches);
};
/* ---------- L · Bookmark（data-cd-bookmark="raden | brass | cloth"）----------
   材质用 WebGL 着色器逐像素算光，流苏是 2D 物理。平时静止、不占 CPU，只有鼠标在上面时才逐帧画。 */
(()=>{
const FS=`precision highp float;
uniform vec2 R;uniform float S,M,D;uniform vec2 U;uniform float A;uniform vec2 Z;uniform vec3 uCl;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+3.1;a*=.5;}return s;}
vec3 spec(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
float shape(vec2 p){vec2 b=Z*.5,c=p-b;float r=c.x<0.?3.2:1.2;vec2 q=abs(c)-b+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;
 d=max(d,(c.x-b.x+abs(c.y)-b.y+9.5)*.7071);return max(d,3.1-length(p-vec2(Z.x-11.5,b.y)));}
vec4 voro(vec2 p){vec2 n=floor(p),f=fract(p),mg,mi;float m=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g),r=g+o*.86+.07-f;float d=dot(r,r);if(d<m){m=d;mg=r;mi=n+g;}}
 float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=vec2(i,j),o=h2(n+g),r=g+o*.86+.07-f;if(dot(mg-r,mg-r)>.0001)e=min(e,dot(.5*(mg+r),normalize(r-mg)));}
 return vec4(mi,e,sqrt(m));}
float line(float d,float w){return smoothstep(w+.35/S,w-.35/S,abs(d));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/S;float d=shape(p);float a=smoothstep(.5/S,-.5/S,d);if(a<=0.){gl_FragColor=vec4(0);return;}
 vec2 t=(U-.5);vec2 e=vec2(.35,0);vec2 gr=vec2(shape(p+e)-shape(p-e),shape(p+e.yx)-shape(p-e.yx))/.7;
 float bev=smoothstep(-1.5,-.1,d);vec3 N=normalize(vec3(gr*bev*1.3,1.));
 vec3 Lp=vec3(U*Z,26.);vec3 L=normalize(Lp-vec3(p,0));vec3 H=normalize(L+vec3(-t*.5,1.));
 vec3 key=normalize(vec3(-.35,-.8,.62));
 float fr=line(d+3.2,.32);vec3 c;
 if(M<.5){ /* 螺钿 */
  vec2 q=mat2(.92,.39,-.39,.92)*p*(D<.5?vec2(.150,.205):vec2(.125,.235));q+=.35*(vec2(vn(p*.09),vn(p*.09+9.))-.5);vec4 v=voro(q);vec4 v2=voro(p*vec2(.42,.5)+31.);
  float id=h1(v.xy+3.3),id2=h1(v2.xy+1.7);
  vec2 dir=h2(v.xy+5.)*2.-1.;
  float gro=fbm(vec2(dot(p,vec2(dir.y,-dir.x))*.10+id*9.,dot(p,dir)*.62));
  float ph=id*.9+dot(dir,t)*1.5+t.x*.55+gro*.95+p.x*.004;
  vec3 ir=spec(ph);vec3 nac=mix(vec3(.90,.92,.915),vec3(1.),gro*.5);
  vec3 pas=mix(vec3(.80,.93,.90),mix(vec3(.98,.80,.90),vec3(.78,.86,1.),ir.b),ir.r);pas=mix(pas,vec3(.99,.95,.80),smoothstep(.75,1.,ir.g)*.55);
  vec3 cn=normalize(vec3(dir*.34,1.));float fl=pow(max(dot(cn,H),0.),46.);
  if(D<.5){float sl=(p.x+p.y*.55)/31.+.15;float k=floor(sl),fx=fract(sl);float sg=mod(k,2.)*2.-1.;float ro=h1(vec2(k,3.7));
   vec2 g=vec2(p.x*.030+ro*7.,p.y*.060+ro*3.);vec2 wq=vec2(fbm(g*1.7+ro),fbm(g*1.7+4.3));float fl0=fbm(g*1.5+wq*2.1);float ri=fbm(vec2(dot(p,vec2(.10,.05*sg))+wq.x*3.,dot(p,vec2(-.30*sg,.62))+wq.y*5.));
   float f=fl0*1.55+ri*.30+ro*.5+t.x*.85*(.6+.4*sg)+t.y*.5;vec3 q3=.5+.5*cos(6.28318*(f+vec3(.02,.36,.60)));
   vec3 pearl=mix(vec3(.915,.905,.885),vec3(.995,.99,.975),ri*.9+.25);vec3 tint=mix(vec3(.72,.90,.86),vec3(.97,.76,.84),q3.r);tint=mix(tint,vec3(.70,.80,.98),q3.b*.55);tint=mix(tint,vec3(1.,.93,.74),smoothstep(.7,1.,q3.g)*.5);
   c=mix(pearl,tint,.30+.42*smoothstep(.30,.72,fl0));c*=.90+.17*ri;
   float ch=exp(-pow((fx-.5-(t.x*.7+t.y*.25)*sg-(ro-.5)*.4)/.24,2.));c+=ch*.13*(.35+.65*A)*(.6+.6*ri);
   c*=1.-.20*smoothstep(.022,.0,min(fx,1.-fx));c+=.10*smoothstep(.05,.02,fx)*step(.022,fx);
   c=mix(c,vec3(.70,.52,.24)*(.80+.65*pow(max(dot(vec3(0,0,1),H),0.),20.)),fr*.95);}
  else{float glo=smoothstep(.30,.0,abs((p.y/Z.y)-.12-.10*sin(p.x*.02)-t.y*.25));vec3 lac=vec3(.018,.017,.022)+vec3(.075,.08,.10)*glo*.8+vec3(.12,.10,.09)*pow(max(dot(vec3(0,0,1),H),0.),30.)*A;
   float dens=mix(1.12,-.10,smoothstep(4.,37.,p.x+4.*sin(p.y*.25)));float on=step(id,dens)*smoothstep(.035,.075,v.z);
   vec3 deep=mix(vec3(.04,.40,.44),mix(vec3(.66,.20,.46),vec3(.14,.30,.72),ir.b),ir.r);deep=mix(deep,vec3(.22,.70,.50),smoothstep(.55,1.,ir.g)*.7);deep=mix(deep,vec3(.95,.82,.62),smoothstep(.72,.95,gro)*.4);
   vec3 sh=deep*(.62+.85*gro)+.10;sh+=fl*vec3(.75,.85,.9)*.9*A+.16*pow(max(dot(cn,normalize(key+vec3(0,0,1))),0.),30.);c=mix(lac,sh,on);
   float dn2=.30*smoothstep(1.,.20,p.x/Z.x);float on2=step(id2,dn2)*(1.-step(id,dens))*smoothstep(.34,.20,v2.w);vec3 sp2=spec(id2*3.+dot(h2(v2.xy)*2.-1.,t)*2.);c=mix(c,mix(vec3(.35,.75,.72),vec3(.85,.55,.85),sp2.r)*(.55+.9*pow(max(dot(normalize(vec3((h2(v2.xy)*2.-1.)*.4,1.)),H),0.),30.)*A),on2*.9);
   c=mix(c,vec3(.86,.66,.34)*(.62+.9*pow(max(dot(vec3(0,0,1),H),0.),16.)*A+.15),fr);}
 }else if(M<1.5){ /* 黄铜：左边是车出来的年轮纹，右边横向拉丝 */
  vec2 o=vec2(12.5,Z.y*.5);vec2 q=p-o;float r=length(q);float disc=smoothstep(.45/S,-.45/S,r-6.2);
  float br=fbm(vec2(p.x*.035,p.y*5.5))*.65+fbm(vec2(p.x*.16+4.,p.y*11.))*.35;
  vec2 T=vec2(1.,0.);float an=atan(q.y,q.x);vec2 Tr=vec2(-q.y,q.x)/max(r,.01);
  vec3 h=normalize(vec3((Lp.xy-p)*vec2(.028,.045)+(vec2(-.10,-.16)),1.));
  float hs=dot(T,h.xy);float s1=1.25*exp(-pow((p.x-U.x*Z.x)/28.,2.))*A;float sA=exp(-pow((p.x/Z.x+p.y/Z.y*.22-.42)/.16,2.));
  float s2=pow(abs(cos(an-(1.05+t.x*2.6+t.y*1.2))),9.);float s3=pow(abs(cos(an-(2.45+t.x*2.6+t.y*1.2))),22.);
  float gv=.5+.5*cos(r*6.28318/1.45);
  vec3 lo=D<.5?vec3(.50,.345,.145):vec3(.085,.080,.078),hi=D<.5?vec3(1.,.885,.60):vec3(.52,.49,.46),md=D<.5?vec3(.80,.615,.31):vec3(.215,.205,.20);
  vec3 flat_=mix(md,lo,(1.-br)*.62);flat_=mix(flat_,hi,clamp(sA*.55*br*1.35+s1*.85*br*1.3,0.,1.));
  flat_*=1.06-.24*(p.y/Z.y);
  vec3 dsc=mix(lo*1.05,md,.35+.35*gv);dsc=mix(dsc,hi*1.03,clamp((s2*.95+s3*.7)*(.55+.5*gv),0.,1.));dsc*=.82+.18*gv;
  c=mix(flat_,dsc,disc);float rg=line(r-6.4,.42);c=mix(c,lo*.55,rg*.85);c+=hi*line(r-7.0,.22)*.35;
  float gro=fr;c=mix(c,lo*.62,gro*.75);c+=hi*line(d+2.55,.2)*.18;
  vec3 gold=vec3(.93,.72,.38);if(D>.5){c=mix(c,gold*(.55+.75*s1+.35*sA),fr);c=mix(c,gold*(.6+.7*s2),rg*.9);}
 }else{ /* 烫金布面 */
  vec2 w=p*1.55;float wx=sin(w.x*3.1416),wy=sin(w.y*3.1416);float ov=step(0.,sin(w.x*3.1416)*sin(w.y*3.1416));
  float th=mix(abs(wx),abs(wy),ov)*(.75+.5*vn(floor(w)*vec2(.9,.2)+.5));
  vec3 cl=uCl;c=cl*(.62+.55*th)*(1.05-.22*p.y/Z.y)+cl*.35*fbm(p*.12);
  vec2 q=p-vec2(12.5,Z.y*.5);float r=length(q),an=atan(q.y,q.x);
  float mo=0.;for(int i=0;i<6;i++){float k=float(i);float rr=3.0+k*1.9;mo=max(mo,line(r-rr-.35*sin(an*3.+k*1.7),.30)*step(.13,abs(fract((an+k*.9)/6.28318*1.)-.5)));}
  mo=max(mo,smoothstep(1.35,1.05,r))*step(r,7.6);
  float gl=max(mo,max(line(d+3.2,.42),line(d+4.8,.16)));
  float ft=.5+.5*fbm(p*1.3);float sA=exp(-pow((p.x/Z.x+p.y/Z.y*.25-.34)/.2,2.));float sB=exp(-pow(length((p-U*Z)*vec2(.75,1.))/22.,2.))*A;
  vec3 go=mix(vec3(.52,.33,.12),vec3(1.,.86,.52),clamp(ft*.55+sA*.45+sB*.9,0.,1.));go+=vec3(1.,.95,.8)*pow(sB,3.)*.45;c=mix(c,go,gl);c*=1.-.35*(1.-gl)*smoothstep(.9,.2,abs(d+3.2))*.5;
  float ed=smoothstep(-.95,-.6,d);c=mix(c,mix(vec3(.55,.36,.14),vec3(1.,.86,.55),clamp(.35+.5*sA+sB,0.,1.)),ed*.9);
 }
 float ndl=dot(N,key);if(M<1.5){c+=(ndl-key.z)*bev*(D<.5?.42:.34);c+=pow(max(dot(N,H),0.),60.)*bev*.35*A;}
 vec2 hp=p-vec2(Z.x-11.5,Z.y*.5);float hr=length(hp)-3.1;float ey=smoothstep(1.55,1.25,hr);vec3 eg=mix(vec3(.42,.27,.10),vec3(1.,.87,.58),clamp(.5-.5*dot(normalize(hp),vec2(.45,.9))+.25*A*sin(atan(hp.y,hp.x)*2.+t.x*6.),0.,1.));if(D>.5)eg*=.86;c=mix(c,eg,ey);
 c=mix(c,vec3(dot(c,vec3(.33))),0.);gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`;
let gl,pr,un={},cv;
function init(){cv=document.createElement('canvas');gl=cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!gl)return false;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 ['R','S','M','D','U','A','Z','uCl'].forEach(n=>un[n]=gl.getUniformLocation(pr,n));return true}
const MODE={raden:0,brass:1,cloth:2};
/* 布面的底色 [浅色, 深色]，用 data-cloth 选；不写就是原来的朱砂 / 藏青 */
const CLOTH={cinnabar:[[.47,.075,.072],[.055,.085,.135]],teal:[[.035,.235,.27],[.022,.125,.15]]};
/* 深色怎么判断：先看按钮自己的 data-tone，再看 CodaUI.isDark（你的软件可以覆盖它），默认认 <html data-theme="dark"> */
const isDark=el=>el.dataset.tone?el.dataset.tone==='dark':!!window.CodaUI.isDark(el);
const still=matchMedia('(prefers-reduced-motion: reduce)');
class Mark{
 constructor(el){this.el=el;this.c=el.insertBefore(Object.assign(document.createElement('canvas'),{className:'cd-bookmark__face'}),el.firstChild);this.t=el.appendChild(Object.assign(document.createElement('canvas'),{className:'cd-bookmark__tassel'}));for(const q of[this.c,this.t])q.setAttribute('aria-hidden','true');this.u=[.3,.2];this.g=[.3,.2];this.a=0;this.ag=0;this.ang=REST;this.av=0;this.a2=REST;this.a2v=0;this.run=0;
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;this.ag=1;el.classList.add('is-hover');this.kick(still.matches?0:4.5);this.go()});
  el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=this.box||(this.box=el.getBoundingClientRect());const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));if(!still.matches)this.av+=(x-this.g[0])*6+(y-this.g[1])*2;this.g=[x,y];this.go()});
  el.addEventListener('pointerleave',()=>{this.ag=0;this.g=[.3,.2];this.box=null;el.classList.remove('is-hover');this.kick(still.matches?0:-2.5);this.go()});
  new ResizeObserver(()=>this.draw()).observe(el);this.draw()}
 kick(v){this.av+=v}
 go(){if(this.run)return;let p=performance.now();const f=n=>{const dt=Math.min(.033,(n-p)/1000);p=n;const k=1-Math.exp(-dt*11);for(const i of[0,1])this.u[i]+=(this.g[i]-this.u[i])*k;this.a+=(this.ag-this.a)*(1-Math.exp(-dt*8));
   for(let q=0;q<3;q++){const s=dt/3;this.av+=((REST-this.ang)*70-this.av*4.6)*s;this.ang+=this.av*s;if(this.ang>1.35){this.ang=1.35;this.av*=-.25}if(this.ang<-.55){this.ang=-.55;this.av*=-.25}this.a2v+=((this.ang-this.a2)*120-this.a2v*8)*s;this.a2+=this.a2v*s}
   this.draw();const m=Math.abs(this.av)+Math.abs(this.a2v)+Math.abs(this.ag-this.a)+Math.abs(this.g[0]-this.u[0])+Math.abs(this.g[1]-this.u[1]);if(m>.03)this.run=requestAnimationFrame(f);else{this.run=0;this.ang=this.a2=REST;this.av=this.a2v=0;this.u=[...this.g];this.a=this.ag;this.draw()}};this.run=requestAnimationFrame(f)}
 draw(){const el=this.el,w=el.offsetWidth,h=el.offsetHeight;if(!w)return;const s=Math.min(8,(devicePixelRatio||1)*(+el.dataset.zoom||1));const W=Math.round(w*s),H=Math.round(h*s),dk=isDark(el);
  if(gl||init()){cv.width=W;cv.height=H;gl.viewport(0,0,W,H);gl.uniform2f(un.R,W,H);gl.uniform1f(un.S,s);gl.uniform1f(un.M,MODE[el.dataset.cdBookmark]||0);gl.uniform1f(un.D,dk?1:0);gl.uniform2f(un.U,this.u[0],this.u[1]);gl.uniform1f(un.A,this.a);gl.uniform2f(un.Z,w,h);gl.uniform3f(un.uCl,...(CLOTH[el.dataset.cloth]||CLOTH.cinnabar)[dk?1:0]);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
   if(this.c.width!==W)this.c.width=W;if(this.c.height!==H)this.c.height=H;const x=this.c.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(cv,0,0);el.classList.add('is-ready')}
  el.classList.toggle('is-dark',dk);el.style.setProperty('--rz',((this.u[0]-.5)*2.4*(this.u[1]-.2)*this.a).toFixed(3)+'deg');el.style.setProperty('--sk',((.5-this.u[0])*3.2*this.a).toFixed(3)+'deg');el.style.setProperty('--a',this.a.toFixed(3));el.style.setProperty('--gx',(this.u[0]*100).toFixed(1)+'%');
  this.tassel(s,dk)}
 tassel(s,dk){const c=this.t,w=c.offsetWidth,h=c.offsetHeight,W=Math.round(w*s),H=Math.round(h*s);if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;const x=c.getContext('2d');x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,w,h);x.lineCap='round';
  const ox=30,oy=h*.5,a=this.ang,b=this.a2,L=19;const P=(px,py,an,r)=>[px+Math.cos(an)*r,py+Math.sin(an)*r];
  const m=P(ox,oy,a-.16,L*.55),k=P(ox,oy,a,L);
  const red=dk?['#3f0b0e','#7d1a1e','#b8393a','#e0716a']:['#5b1013','#9c2226','#cf4744','#f29a8c'];
  for(const[o,cw,cc]of[[0,2.1,red[0]],[0,1.5,red[1]],[-.28,.55,red[2]]]){x.beginPath();x.moveTo(ox,oy+o);x.quadraticCurveTo(m[0],m[1]+o,k[0],k[1]+o);x.lineWidth=cw;x.strokeStyle=cc;x.stroke()}
  x.lineWidth=.35;x.strokeStyle=red[3];x.globalAlpha=.55;for(let i=1;i<9;i++){const q=i/9,X=(1-q)*(1-q)*ox+2*q*(1-q)*m[0]+q*q*k[0],Y=(1-q)*(1-q)*oy+2*q*(1-q)*m[1]+q*q*k[1];x.beginPath();x.moveTo(X-.5,Y+.6);x.lineTo(X+.5,Y-.6);x.stroke()}x.globalAlpha=1;
  const nx=-Math.sin(b),ny=Math.cos(b),n=46,TL=21;
  for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){const f=(i+.5)/n*2-1,R=(Math.sin(i*91.7+pass*13)*43758.5)%1,r=Math.abs(R);if(pass===0&&i%2)continue;const y0=f*2.1,sp=f*(4.1+.8*r),ln=TL*(.90+.14*r)*(1-.05*f*f);const z=Math.sqrt(1-f*f);
   const p0=[k[0]+Math.cos(b)*3.4+nx*y0,k[1]+Math.sin(b)*3.4+ny*y0],bb=b+(b-a)*.55,p1=[k[0]+Math.cos(b)*(3.4+ln*.5)+nx*f*3.7,k[1]+Math.sin(b)*(3.4+ln*.5)+ny*f*3.7],p2=[k[0]+Math.cos(b)*3.4+Math.cos(bb)*ln+(-Math.sin(bb))*sp,k[1]+Math.sin(b)*3.4+Math.sin(bb)*ln+Math.cos(bb)*sp];
   const li=z*.55+.45*r-(f+.25)*(f+.25)*.35;x.strokeStyle=red[pass===0?0:li>.72?3:li>.46?2:li>.2?1:0];x.lineWidth=pass===0?.8:.38;x.globalAlpha=pass===0?1:.9;x.beginPath();x.moveTo(...p0);x.quadraticCurveTo(...p1,...p2);x.stroke()}
  x.globalAlpha=1;x.save();x.translate(...k);x.rotate(b);const hg=x.createLinearGradient(0,-3,0,3);hg.addColorStop(0,red[1]);hg.addColorStop(.32,red[3]);hg.addColorStop(.6,red[1]);hg.addColorStop(1,red[0]);x.fillStyle=hg;x.beginPath();x.ellipse(.7,0,2.5,2.5,0,0,7);x.fill();
  const g=x.createLinearGradient(0,-2.6,0,2.6);['#7a5118','#fff0c0','#d9a84e','#6b4412'].forEach((q,i)=>g.addColorStop([0,.3,.6,1][i],q));x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(2.5,-2.45,2.5,4.9,.5):x.rect(2.5,-2.45,2.5,4.9);x.fill();x.strokeStyle='rgba(70,40,8,.55)';x.lineWidth=.22;for(const q of[3.3,4.15]){x.beginPath();x.moveTo(q,-2.4);x.lineTo(q,2.4);x.stroke()}x.restore()}
}
const REST=.42;
const all=[];
window.CodaUI.isDark=window.CodaUI.isDark||(()=>document.documentElement.dataset.theme==='dark');
window.CodaUI.bookmark=el=>{if(!el.__cdBookmark)all.push(el.__cdBookmark=new Mark(el));return el.__cdBookmark};
window.CodaUI.redrawBookmarks=()=>all.forEach(m=>m.draw());
const auto0=window.CodaUI.auto;window.CodaUI.auto=root=>{auto0(root);(root||document).querySelectorAll('[data-cd-bookmark]').forEach(window.CodaUI.bookmark)};
new MutationObserver(window.CodaUI.redrawBookmarks).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme','style']});
if(document.readyState!=='loading')window.CodaUI.auto();else document.addEventListener('DOMContentLoaded',()=>window.CodaUI.auto());
})();

bookScheme.addEventListener('change', window.CodaUI.redrawBookmarks);
