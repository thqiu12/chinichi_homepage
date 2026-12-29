// 法人ページの動き。トップは、スクロールに合わせて 地球 → 街の灯り → 53 → 7,600 → 東京本部 → 各階 と進む。
// WebGL2 が使えない端末では、地球の静止画と写真だけで同じ順に見せる。
(()=>{
// 法人の全ページ共通：明るい面に入ったら上部の帯を濃くする、文字を順に出す
const LT=document.getElementById('k-lt'),ro=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('k-on')),{threshold:.18});
document.querySelectorAll('.k-tx,.k-nb,.k-hd .k-rv').forEach(v=>ro.observe(v));
if(LT)new IntersectionObserver(e=>document.body.classList.toggle('day',e[e.length-1].isIntersecting),{rootMargin:'0px 0px -92% 0px'}).observe(LT);
if(!document.getElementById('k-st'))return;
// ここから法人トップだけ
const SELF=document.currentScript.src,BASE=SELF.replace(/corp-top\.js.*$/,'corp/');
const $=i=>document.getElementById(i),all=q=>[...document.querySelectorAll(q)],mob=()=>innerWidth<901,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>clamp((p-a)/(b-a)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,ss=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,rad=Math.PI/180;
const show=(e,k)=>{e.style.opacity=k;e.style.visibility=k>.001?'visible':'hidden'};
const rest=()=>new Promise(r=>'requestIdleCallback'in window?requestIdleCallback(r,{timeout:400}):setTimeout(r,60)); // 長い処理の合間に操作を受け付ける
// 画面に入っている間だけ、スクロール位置をなめらかに追って描く
function drive(stage,draw){let cur=0,on=0,run=0,last=0;const goal=()=>clamp(-stage.getBoundingClientRect().top/(stage.offsetHeight-innerHeight));cur=goal();
 const f=t=>{const g=goal(),dt=Math.min(60,t-last||16.7);last=t;cur+=(g-cur)*(still?1:1-Math.exp(-dt/95));if(Math.abs(g-cur)<.0001)cur=g;draw(cur,t,dt);run=on;if(on)requestAnimationFrame(f)};
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!run){run=1;last=0;requestAnimationFrame(f)}},{rootMargin:'20% 0px'}).observe(stage)}
// ───── 学校の写真
const ims=all('.k-im');drive($('k-scs'),()=>{for(const m of ims){const b=m.getBoundingClientRect();if(b.bottom>-99&&b.top<innerHeight+99)m.firstElementChild.style.transform=`translate3d(0,${still?-7:-13.5*clamp((innerHeight-b.top)/(innerHeight+b.height))}%,0)`}});
// ───── 7階建てを昇る
const fl=all('.k-bld img'),pd=all('.k-ph div'),cp=all('.k-cp'),CT=[0,.27,.5,.76];
drive($('k-fl'),p=>{const w=fl[0].offsetWidth,lv=ease(seg(p,.22,.31))+ease(seg(p,.45,.52))+3*seg(p,.55,.72)+ease(seg(p,.72,.79)),gap=w*.27;
 fl.forEach((m,i)=>{const d=Math.abs(i-lv),k=clamp(1-d);m.style.transform=`translate3d(-50%,${(3-i)*gap-w*.3-(i-lv>0?1:0)*clamp(i-lv)*w*.12}px,0) scale(${1+k*.12})`;m.style.opacity=.2+.8*k;m.style.zIndex=i});
 pd.forEach((m,i)=>{const k=i?ease(seg(p,CT[i]-.055,CT[i]+.035)):1;m.style.clipPath=`inset(${(1-k)*100}% 0 0 0)`;m.firstElementChild.style.transform=`scale(${1.16-.12*seg(p,CT[i]-.05,(CT[i+1]||1)+.05)})`});
 cp.forEach((m,i)=>{const a=CT[i],b=CT[i+1]||9,k=(i?ss(seg(p,a+.005,a+.045)):1)*(1-seg(p,b-.05,b-.02));m.style.transform=`translate3d(0,${(1-k)*24}px,0)`;show(m,k)})});
// ───── 開場
const cv=$('k-cv'),hq=$('k-hq'),po=$('k-po'),FONT='"Helvetica Neue","Segoe UI","Roboto",sans-serif';
let W,H,D,V={},SC=null,t0=0;
function size(){D=Math.min(2,devicePixelRatio);W=cv.clientWidth;H=cv.clientHeight;const m=W<901;V=m?{Q:Math.min(W*.74,H*.36),x:W*.56,y:H*.4}:{Q:Math.min(H*.7,W*.42),x:W*.7,y:H*.74}}
const fit=(x,w,W,H)=>{x.font=`300 600px ${FONT}`;return Math.min(600*W*(mob()?.88:.72)/x.measureText(w).width,H*(mob()?.4:.66))};
function nums(){for(const[id,w]of[['k-5','53'],['k-7','7,600']]){const c=$(id),x=c.getContext('2d'),y=H*.42;c.width=W*D;c.height=H*D;x.scale(D,D);x.letterSpacing='-5px';const f=fit(x,w,W,H),g=x.createLinearGradient(0,y-f*.4,0,y+f*.4);g.addColorStop(0,'#FFF9EC');g.addColorStop(1,'#D9BD86');x.fillStyle=g;x.font=`300 ${f}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(w,W/2,y)}}
function draw(p,t,dt){
 const k5=ss(seg(p,.235,.28))*(1-seg(p,.34,.37)),k7=ss(seg(p,.505,.55))*(1-seg(p,.6,.63)),pic=SC?seg(p,.77,.83):seg(p,.66,.76);
 if(SC&&pic<1){if(!t0)t0=t||1;SC.draw(p,t,dt,still?1e5:t-t0,k5,k7)}
 if(!SC)show(po,1-ss(seg(p,.06,.22)));
 show($('k-5'),k5);show($('k-7'),k7);hq.style.opacity=pic;hq.style.objectPosition=`50% ${mix(80,34,ease(seg(p,.82,1)))}%`;$('k-sh').style.opacity=seg(p,.84,.9);
 show($('k-t0'),1-seg(p,.03,.09));show($('k-ln'),1-seg(p,.01,.04));show($('k-t1'),ss(seg(p,.23,.28))*(1-seg(p,.35,.39)));show($('k-t2'),ss(seg(p,.5,.55))*(1-seg(p,.61,.65)));show($('k-fn'),ss(seg(p,.86,.93)))}
async function scene(){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return null;
 const G=PRG(gl,`in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`,SKY),L=PRG(gl,LINE_V,LINE_F),P=PRG(gl,DOT_V,DOT_F),C=PRG(gl,`in vec2 q;out vec2 u;void main(){u=q*.5+.5;gl_Position=vec4(q,0.,1.);}`,`precision mediump float;in vec2 u;uniform sampler2D X;out vec4 c;void main(){c=vec4(texture(X,u).rgb,1.);}`);
 const[img,li]=await Promise.all([picture(BASE+(mob()?'earth-2048.webp':'earth-4096.webp')),fetch(BASE+'lights.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Int16Array(b))]);
 await rest();for(const o of[G,L,P,C])o.link();await rest();
 const U=(o,v)=>{for(const n in v){const x=v[n];x.length===3?gl.uniform3f(o.u[n],...x):x.length?gl.uniform2f(o.u[n],x[0],x[1]):gl.uniform1f(o.u[n],x)}};
 const quad=gl.createBuffer(),full=o=>{const a=gl.createVertexArray(),l=gl.getAttribLocation(o.p,'q');gl.bindVertexArray(a);gl.bindBuffer(34962,quad);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,5126,false,0,0);return a};
 gl.bindBuffer(34962,quad);gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);const vg=full(G),vc=full(C);
 const tex=gl.createTexture(),TW=img.width;gl.bindTexture(3553,tex);gl.texImage2D(3553,0,6408,6408,5121,img);gl.generateMipmap(3553);for(const[a,b]of[[10241,9987],[10240,9729],[10242,10497],[10243,33071]])gl.texParameteri(3553,a,b);img.close&&img.close();await rest();
 // 各地から東京へ向かう光（イメージ。学生の出身国を示すものではない）
 const v3=(lo,la)=>[Math.cos(la*rad)*Math.sin(lo*rad),Math.sin(la*rad),Math.cos(la*rad)*Math.cos(lo*rad)],TK=v3(139.7,35.7),SG=72,FR=[[2,48],[12,42],[-3,40],[37,55],[77,28],[100,14],[101,3],[104,31],[121,31],[113,23],[107,48],[151,-33],[-122,37],[-100,40],[55,25],[73,19]].map(([a,b])=>v3(a,b));
 const vl=gl.createVertexArray();{const f=[];FR.forEach((p,i)=>{const w=Math.acos(p[0]*TK[0]+p[1]*TK[1]+p[2]*TK[2]);for(let j=0;j<=SG;j++)for(const y of[-1,1])f.push(j/SG,y,...p,w,i)});gl.bindVertexArray(vl);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array(f),35044);for(const[n,z,o]of[['e',2,0],['a',4,8],['i',1,24]]){const l=gl.getAttribLocation(L.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,5126,false,28,o)}}
 // 地球は重いので小さめに描いてから画面へ写す。遅い端末では自動でさらに軽くする
 const fb=gl.createFramebuffer(),ft=gl.createTexture();let px=mob()?6e5:21e5,fd=1,fw,fh,slow=0,cnt=0,dens=1,N=0,Sz=1,dots=null,job=0;
 function target(){cv.width=W*D;cv.height=H*D;fd=Math.min(D,Math.sqrt(px/(W*H)));fw=Math.round(W*fd);fh=Math.round(H*fd);gl.bindTexture(3553,ft);gl.texImage2D(3553,0,32856,fw,fh,0,6408,5121,null);for(const[a,b]of[[10241,9729],[10240,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,a,b);gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36064,3553,ft,0);gl.bindFramebuffer(36160,null)}
 // 光の粒：街の灯り → 数字 → 本部の写真 の行き先を用意する
 async function grains(){const me=++job,n=W<901?13000:26000,w=W,h=H,a=new Float32Array(n*2),d=new Float32Array(n*2),k=new Float32Array(n*3),rd=new Float32Array(n*2).map(Math.random),M=li.length/2;
  for(let i=0;i<n;i++){const j=i%M;a[i*2]=(li[j*2]+Math.random()*3)/10*rad;a[i*2+1]=(li[j*2+1]+Math.random()*3)/10*rad}
  const q=document.createElement('canvas'),x=q.getContext('2d',{willReadFrequently:true});
  const word=s=>{q.width=w;q.height=h;x.letterSpacing='-5px';x.font=`300 ${fit(x,s,w,h)}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h*.42);const g=x.getImageData(0,0,w,h).data,ok=[],o=new Float32Array(n*2);for(let y=0;y<h;y++)for(let z=0;z<w;z++)if(g[(y*w+z)*4+3]>120)ok.push(z,y);const c=ok.length/2,st=c/n;for(let i=0;i<n;i++){const j=Math.floor((i+Math.random())*st)%c;o[i*2]=ok[j*2]+Math.random();o[i*2+1]=ok[j*2+1]+Math.random()}for(let i=n-1;i;i--){const j=Math.floor(Math.random()*(i+1));for(const e of[0,1])[o[i*2+e],o[j*2+e]]=[o[j*2+e],o[i*2+e]]}return o};
  const b=word('53');await rest();const c=word('7,600');await rest();await hq.decode().catch(()=>{});if(me!==job)return;
  const cell=Math.sqrt(w*h/n),nc=Math.ceil(w/cell),nr=Math.floor(n/nc),sc=Math.max(w/hq.naturalWidth,h/hq.naturalHeight),iw=w/sc,ih=h/sc;q.width=nc;q.height=nr;if(hq.naturalWidth)x.drawImage(hq,(hq.naturalWidth-iw)/2,(hq.naturalHeight-ih)*.8,iw,ih,0,0,nc,nr);const o=x.getImageData(0,0,nc,nr).data,id=[...Array(n).keys()];for(let i=n-1;i;i--){const j=Math.floor(Math.random()*(i+1));[id[i],id[j]]=[id[j],id[i]]}
  id.forEach((i,m)=>{const v=m%(nc*nr),e=v%nc,y=Math.floor(v/nc);d[i*2]=(e+.5)*w/nc;d[i*2+1]=(y+.5)*h/nr;for(let z=0;z<3;z++)k[i*3+z]=o[v*4+z]/255});await rest();if(me!==job)return;
  if(dots){gl.deleteVertexArray(dots.v);dots.b.forEach(z=>gl.deleteBuffer(z))}dots={v:gl.createVertexArray(),b:[]};gl.bindVertexArray(dots.v);for(const[s,z,f]of[['a',2,a],['b',2,b],['c',2,c],['d',2,d],['r',2,rd],['k',3,k]]){const l=gl.getAttribLocation(P.p,s),u=gl.createBuffer();dots.b.push(u);gl.bindBuffer(34962,u);gl.bufferData(34962,f,35044);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,5126,false,0,0)}
  Sz=Math.max(w/nc,h/nr)*1.06;N=n}
 target();cv.addEventListener('webglcontextlost',()=>{SC=null;cv.classList.remove('on')});
 return{resize(){target();grains()},grains,draw(p,t,dt,e,k5,k7){
  if(e>5000&&dt<59){slow+=dt;if(++cnt===50){if(slow/50>21&&px>1e5){px*=.55;dens=Math.max(.5,dens*.75);target()}slow=cnt=0}}
  const T=N?ss(seg(p,.07,.25))+ss(seg(p,.35,.52))+ss(seg(p,.61,.77)):0,int=1-Math.pow(1-clamp(e/4200),4),go=ease(seg(p,.03,.3)),q={Q:V.Q*mix(1.12,1,int)*mix(1,1.5,go),x:mix(V.x,W/2,go),y:mix(V.y,V.y+H*.12,go),L:(still?128:mix(62,128,int)+Math.max(0,e-4200)*.0004%360+go*14)*rad,B:mix(W<901?14:22,30,go)*rad},eye={R:[W,H],O:[q.x,q.y],Q:q.Q,L:q.L,B:q.B};
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.006,.013,.032,1);gl.clear(16384);gl.disable(3042);
  if(p<.27){const cB=Math.cos(q.B),sB=Math.sin(q.B),cL=Math.cos(q.L),sL=Math.sin(q.L),tz=TK[2]*cL+TK[0]*sL,z=TK[1]*sB+tz*cB;gl.bindFramebuffer(36160,fb);gl.viewport(0,0,fw,fh);gl.bindTexture(3553,tex);gl.useProgram(G.p);gl.bindVertexArray(vg);U(G,{...eye,D:fd,W:TW,A:1.05,E:ease(seg(p,.09,.27)),K:[q.x+(TK[0]*cL-TK[2]*sL)*q.Q,q.y-(TK[1]*cB-tz*sB)*q.Q],J:z>0?clamp((e-1800)/1200)*(1-seg(p,.03,.1)):0});gl.drawArrays(4,0,3);gl.bindFramebuffer(36160,null);gl.viewport(0,0,cv.width,cv.height);gl.bindTexture(3553,ft);gl.useProgram(C.p);gl.bindVertexArray(vc);gl.drawArrays(4,0,3);
   const al=1-seg(p,.03,.1);if(al>0&&e>2200){gl.enable(3042);gl.blendFunc(770,1);gl.useProgram(L.p);gl.bindVertexArray(vl);U(L,{...eye,t:e,A:al,K:TK});for(let i=0;i<FR.length;i++)gl.drawArrays(5,i*(SG+1)*2,(SG+1)*2)}}
  if(T>0){const z=ss(seg(T,2.55,3));gl.enable(3042);gl.blendFunc(770,z>.5?771:1);gl.useProgram(P.p);gl.bindVertexArray(dots.v);U(P,{...eye,D,T,S:Sz,t:still?0:t/1000,m:W<901?1.4:1.95,z,j:Math.max(k5,k7)});gl.drawArrays(0,0,N*(z>0?1:dens)|0)}
  if(e>0&&!cv.classList.contains('on'))cv.classList.add('on')}}}
const picture=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b)).catch(()=>{const m=new Image();m.src=u;return m.decode().then(()=>m)});
// コンパイルは並行で走らせ、結果はあとで（link）受け取る
function PRG(gl,v,f){const p=gl.createProgram(),s=[[35633,v],[35632,f]].map(([t,c])=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\n'+c);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);const o={p,u:{},link(){if(!gl.getProgramParameter(p,35714))throw Error(s.map(x=>gl.getShaderInfoLog(x)).join());for(let i=0,n=gl.getProgramParameter(p,35718);i<n;i++){const a=gl.getActiveUniform(p,i).name;o.u[a]=gl.getUniformLocation(p,a)}}};return o}
const SKY=`precision highp float;uniform vec2 R,O;uniform vec2 K;uniform float Q,L,B,D,A,E,W,J;uniform sampler2D X;out vec4 c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec2 f=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D,p=vec2(f.x-O.x,O.y-f.y)/Q;float r=length(p);vec3 S=normalize(vec3(.62,.62,-.66)),o=vec3(.006,.013,.032);
vec2 g=floor(f/2.);float st=step(.9987,h(g))*h(g+9.);o+=vec3(.75,.82,1.)*st*.6*smoothstep(1.,1.3,r);
float sd=max(0.,dot(normalize(vec3(p,0.)),normalize(vec3(S.xy,0.))));
float hz=exp(-(max(r,1.)-1.)*16.),h2=exp(-(max(r,1.)-1.)*3.6);
vec3 at=vec3(.12,.3,.72)*(hz*(.42+1.5*pow(sd,2.5))+h2*.12*(.4+sd))+vec3(1.,.6,.28)*(hz*pow(sd,18.)*1.5+h2*pow(sd,16.)*.16);
if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p,z);float cb=cos(B),sb=sin(B);vec3 w=vec3(n.x,n.y*cb+n.z*sb,-n.y*sb+n.z*cb);vec2 uv=vec2(atan(w.x,w.z)/6.2831853+L/6.2831853+.5,.5-asin(clamp(w.y,-1.,1.))/3.1415927);
vec3 t=textureLod(X,vec2(fract(uv.x),uv.y),clamp(log2(W/(6.2832*Q*D))+.3,0.,4.)).rgb;float dy=dot(n,S),day=smoothstep(-.02,.34,dy)*.62,tw=smoothstep(-.34,.02,dy);
vec3 land=mix(vec3(.018,.036,.088)+t.g*vec3(.05,.085,.17),vec3(.012,.026,.07)+t.g*vec3(.02,.04,.09),t.b);vec3 dc=mix(min(t.g,.62)*vec3(1.,.9,.76),vec3(.05,.13,.3)+t.g*.25,t.b);
vec3 k=land*(1.+tw*1.2)+dc*day*.85;float li=pow(t.r,1.25);k+=(vec3(1.,.74,.4)*li*3.1+vec3(1.,.93,.8)*pow(t.r,3.)*1.8)*(1.-day);
float fr=pow(1.-z,3.2);k+=vec3(.14,.33,.78)*fr*(.55+1.5*pow(sd,2.))+vec3(1.,.66,.36)*pow(1.-z,7.)*pow(sd,8.)*1.1;k*=smoothstep(0.,.25,z)*.25+.75;o=mix(k,at+k*.4,smoothstep(.994,1.,r));}else o+=at;
o*=A;o=1.-exp(-o*1.35);float kd=length(f-K)/(Q*.13);if(J>0.&&kd<1.)o+=J*(vec3(1.,.94,.84)*exp(-kd*kd*700.)*1.1+vec3(1.,.6,.3)*exp(-kd*13.)*.75+vec3(.9,.3,.08)*pow(1.-kd,2.5)*.32);o=mix(o,vec3(.006,.013,.032),E);o+=(h(gl_FragCoord.xy)-.5)/255.;c=vec4(o,1.);}`;
const LINE_V=`in vec2 e;in vec4 a;in float i;uniform vec2 R,O;uniform float Q,L,B;uniform vec3 K;out vec4 v;flat out float n;
vec3 at(float s){float w=a.w,S=sin(w);vec3 p=a.xyz*(sin((1.-s)*w)/S)+K*(sin(s*w)/S);float x=p.x*cos(L)-p.z*sin(L),z=p.z*cos(L)+p.x*sin(L),h=1.+sin(s*3.14159)*.055*(1.+w);return vec3(O.x+x*Q*h,O.y-(p.y*cos(B)-z*sin(B))*Q*h,(p.y*sin(B)+z*cos(B))*h);}
void main(){vec3 p=at(e.x),q=at(e.x+.004),r=at(e.x-.004);vec2 t=q.xy-r.xy;t/=max(length(t),.001);vec2 f=p.xy+vec2(-t.y,t.x)*e.y*3.;gl_Position=vec4(f.x/R.x*2.-1.,1.-f.y/R.y*2.,0.,1.);v=vec4(e,p.z,length(p.xy-O)-Q);n=i;}`;
const LINE_F=`precision highp float;in vec4 v;flat in float n;uniform float t,A;out vec4 c;void main(){float s=v.x,d=abs(v.y)*3.,g=clamp((t-2200.-n*130.)/1900.,0.,1.);if(s>g)discard;
float h=mod(t*.00016+n*.37,1.3),k=h-s,tl=k>0.?pow(max(0.,1.-k*6.),1.6):0.,hd=exp(-pow((s-h)*70.,2.));float vs=max(smoothstep(-.02,.03,v.z),smoothstep(-1.,1.,v.w));
float l=(.13+.17*s)*(1.-smoothstep(.25,1.,d)),m=tl*.75*(1.-smoothstep(.35,1.25,d))+hd*(1.-smoothstep(.4,2.6,d));c=vec4(mix(vec3(1.,.87,.67),vec3(1.,.97,.9),clamp(m,0.,1.)),(l+m)*vs*A);}`;
const DOT_V=`in vec3 k;in vec2 a,b,c,d,r;uniform vec2 R,O;uniform float Q,L,B,D,T,S,t,m,j;out vec4 v;
float g(float s){float x=clamp((T-s-r.x*.4)/.6,0.,1.);return x*x*(3.-2.*x);}
void main(){float x=g(0.),y=g(1.),z=g(2.),l=a.x-L;vec3 w=vec3(cos(a.y)*sin(l),sin(a.y),cos(a.y)*cos(l));vec3 p=vec3(w.x,w.y*cos(B)-w.z*sin(B),w.y*sin(B)+w.z*cos(B));
vec2 q=O+vec2(p.x,-p.y)*Q,n=vec2(sin(t*.9+r.y*40.),cos(t*.8+r.x*40.))*.9;q=mix(q,b+n,x);q=mix(q,c+n,y);q=mix(q,d,z);
float f=x*(1.-x)+y*(1.-y)+z*(1.-z);vec2 e=vec2(sin(r.x*6.28+q.y*.004+T*2.),cos(r.y*6.28+q.x*.004+T*2.4));q+=e*f*R.y*.3;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0.,1.);
vec3 au=mix(vec3(1.,.8,.5),vec3(1.,.96,.88),smoothstep(.2,.9,r.y));float vis=smoothstep(.02,.2,p.z)*smoothstep(0.,.12,T);
v=vec4(mix(au,k,z),mix(mix(vis*.9,mix(.72,1.,r.x),x)*(1.-j),1.,z));gl_PointSize=D*mix(mix(1.5,m*(.75+.6*r.y),x)*(1.+f*1.2),S,z);}`;
const DOT_F=`precision mediump float;in vec4 v;uniform float z;out vec4 c;void main(){vec2 p=abs(gl_PointCoord-.5);float e=mix(1.-smoothstep(.18,.5,length(p)),1.,z);c=vec4(v.rgb,v.a*e);}`;
// 校舎マップは近づいてから読み込む
{const m=$('m-st'),o=new IntersectionObserver(e=>{if(!e[e.length-1].isIntersecting)return;o.disconnect();window.CORP={BASE,SKY,LINE_V,LINE_F,drive,picture,still,mob,clamp,seg,ease,ss,mix,rad,show,rest,PRG};const s=document.createElement('script');s.src=SELF.replace('corp-top.js','corp-map.js');s.onerror=()=>m.classList.add('flat');document.head.append(s)},{rootMargin:'160% 0px'});o.observe(m)}
async function start(){size();nums();try{SC=await scene()}catch(e){SC=null}
 if(!SC){po.srcset='';po.src=BASE+'globe-jp.webp';po.classList.add('jp')}drive($('k-st'),draw);if(SC){await rest();SC.grains()}
 let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||!mob()){lw=innerWidth;size();nums();SC&&SC.resize()}})}
document.readyState==='complete'?start():addEventListener('load',()=>rest().then(start));
})();
