// 法人トップの校舎マップ：東アジアの夜景 → 日本 → 高田馬場 → 東京本部 → 高円寺 → 相模原 → 京都 → 大阪 → 全体。
// corp-top.js が、この段に近づいたときだけ読み込む。使えない端末では .flat（静止画と文章）になる。
// 建物の形と高さは国土交通省 Project PLATEAUを加工したもの
// （東京23区 2020年版、相模原市 2024年版、京都市・大阪市 2025年版）。
(async()=>{
const{BASE,SKY,LINE_V,LINE_F:LF0,drive,picture,still,mob,clamp,seg,ease,ss,mix,rad,show,rest,PRG}=window.CORP,$=i=>document.getElementById(i);
const LINE_F=LF0.replace('clamp((t-2200.-n*130.)/1900.,0.,1.)','clamp(kk*4.-n*.28,0.,1.)').replace('uniform float t,A;','uniform float t,A,kk;');
// ───── 都市（光の柱）。順番に立ち上がる。lx,ly＝名前の位置の微調整
const CT=[['成都','知日塾 中国本部',104.07,30.66,.075],['西安','知日塾',108.94,34.26,.075],['武漢','知日塾',114.3,30.59,.07,'r'],['広州','知日塾',113.26,23.13,.07],['杭州','知日塾',120.15,30.27,.035,'d'],['上海','知日塾',121.47,31.23,.095],['大阪','知日塾、SGG外語学院',135.5,34.68,.04,'r','知日塾 大阪校<br>SGG外語学院 大阪校'],['京都','知日塾',135.77,35.0,.11,'r','知日塾 京都校'],['相模原','神奈川柔整鍼灸専門学校',139.4,35.55,.02,'d','神奈川柔整鍼灸専門学校'],['東京','知日塾、SGG外語学院、中央ゼミナール',139.7,35.71,.17,'','知日塾 東京本部<br>SGG外語学院 高田馬場校、高円寺校<br>SGG進学アカデミー（2027年4月・予定）<br>専修学校 中央ゼミナール']];
// ───── 街の校舎。z＝名前を出す高さ
const BB=[['東京本部','知日塾・SGG外語学院 高田馬場校',70,'r'],['文理校舎','SGG進学アカデミー（2027年4月・予定）',62],['知日美術','',108],['大学院校舎','',152],['大学院校舎','個別指導',58,'r'],['知日音楽','',58],['高田校舎','',92]],
KB=[['SGG外語学院 <br class="m-br">高円寺校','日本語学校',26],['中央ゼミナール <br class="m-br">1号館','専門学校',34],['中央ゼミナール <br class="m-br">2号館','専門学校',16,'r']];
// 東京のほかの街。b＝データ、c＝段の番号、L＝名前、f＝階数、z＝光の柱の高さ、S＝まわりの建物を低くする割合、v＝見る位置（パソコン、スマホ）
const TW=[{b:'sagami',c:6,L:[['神奈川柔整鍼灸<br class="m-br">専門学校','専門学校',30]],f:4,z:120,v:[[-5,13,6,150,2.75,2.1,34],[-5,13,8,215,2.75,2.1,36]]},
{b:'kyoto',c:7,L:[['知日塾 京都校','進学塾（美術）',9]],f:8,z:150,S:.75,v:[[9,-1,13,135,-1.55,-2.3,34],[9,-1,14,190,-1.55,-2.3,36]]},
{b:'osaka',c:8,L:[['知日塾 大阪校<br>SGG外語学院 大阪校','進学塾、日本語学校',12]],f:10,z:190,S:.85,v:[[3,22,20,165,4.35,3.65,33],[3,22,22,235,4.35,3.65,36]]}];
const mkL=(a,c)=>a.map(v=>{const[n,s]=v,r=v[5]||v[3],l=v[6],d=document.createElement('div');d.className='m-lb '+c+(r==='r'?' is-r':'');d.innerHTML=`<b>${n}</b>${s?`<span class="m-s">${s}</span>`:''}${l?`<span class="m-l">${l}</span>`:''}`;$('m-lb').append(d);return d});
const LC=mkL(CT,''),LB=mkL(BB,''),LK=mkL(KB,'');TW.forEach(o=>o.E=mkL(o.L,''));LC[9].classList.add('is-hq');LB[0].classList.add('is-hq');
// ───── GL
const cv=$('m-cv'),gl=cv.getContext('webgl2',{alpha:false,antialias:true});if(!gl)throw Error('webgl2');
const mk=(v,f)=>{const o=PRG(gl,v,f),l=o.link;o.link=()=>{l.call(o);for(let i=0,n=gl.getProgramParameter(o.p,35718);i<n;i++){const a=gl.getActiveUniform(o.p,i);o.u[a.name.replace('[0]','')]=[gl.getUniformLocation(o.p,a.name),a.type]}};return o};
const U=(o,v)=>{gl.useProgram(o.p);for(const n in v){const q=o.u[n];if(!q)continue;const x=v[n];({5126:()=>x.length?gl.uniform1fv(q[0],x):gl.uniform1f(q[0],x),35664:()=>gl.uniform2fv(q[0],x),35665:()=>gl.uniform3fv(q[0],x),35666:()=>gl.uniform4fv(q[0],x),35676:()=>gl.uniformMatrix4fv(q[0],false,x)}[q[1]]||(()=>0))()}};
const vao=(o,data,st,at,dyn)=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(34962,b);gl.bufferData(34962,data,dyn?35048:35044);for(const[n,z,f]of at){const l=gl.getAttribLocation(o.p,n);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,5126,false,st*4,f*4)}return{a,b}};
const G=mk(`in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`,SKY),Ln=mk(LINE_V,LINE_F);
// 地上の街灯り（点）
const Pt=mk(`in vec2 a;uniform vec2 R,O;uniform float Q,L,B,D,A;out float v;void main(){float l=a.x-L;vec3 w=vec3(cos(a.y)*sin(l),sin(a.y),cos(a.y)*cos(l));vec3 p=vec3(w.x,w.y*cos(B)-w.z*sin(B),w.y*sin(B)+w.z*cos(B));vec2 q=O+vec2(p.x,-p.y)*Q;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0.,1.);v=smoothstep(.02,.25,p.z)*A*(.35+.65*fract(sin(float(gl_VertexID)*12.9898)*43758.5));gl_PointSize=D*1.5;}`,`precision mediump float;in float v;out vec4 c;void main(){float e=1.-smoothstep(.2,.5,length(gl_PointCoord-.5));c=vec4(1.,.82,.52,v*e);}`);
// 光の柱（画面座標の四角）。u:横 -1..1 / 縦 0..1
const Bm=mk(`in vec4 a;in vec2 b;uniform vec2 R;out vec4 v;void main(){v=vec4(a.zw,b);gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.);}`,`precision highp float;in vec4 v;uniform float t;out vec4 c;void main(){float x=abs(v.x),y=v.y;if(v.w>.5){float r=length(v.xy),q=fract(t*.45+v.w);float ring=smoothstep(.09,0.,abs(r-q))*(1.-q)*.8;c=vec4(1.,.76,.4,(exp(-r*r*9.)*1.1+ring)*v.z*smoothstep(1.,.8,r));return;}float k=exp(-x*x*60.)+exp(-x*x*7.)*.34;float up=pow(1.-y,.85);c=vec4(mix(vec3(1.,.72,.34),vec3(1.,.97,.88),exp(-x*x*50.)),k*up*v.z);}`);
// 街：実在の建物の形と高さ
const City=mk(`in vec4 a;in vec4 b;uniform mat4 M;uniform vec3 E;uniform float I,F;uniform vec4 T[8];out vec3 w,n;out vec4 q;out float h;flat out float id;
void main(){vec3 p=a.xyz;float tg=floor(b.w+.5);vec2 ce=T[0].xy;float dd=length(p.xy);float r=clamp(I*2.2-dd/520.,0.,1.);r=r*r*(3.-2.*r);r*=1.-smoothstep(430.,560.,dd)*.96;if(tg<.5)r*=mix(1.,.22,F*(1.-smoothstep(60.,170.,length(p.xy-ce))));p.z*=r;w=p;n=vec3(cos(b.x),sin(b.x),0.);if(b.x>50.)n=vec3(0.,0.,1.);q=vec4(b.y,a.z,tg,dd);h=a.w;id=b.z;gl_Position=M*vec4(p,1.);}`,
`precision highp float;in vec3 w,n;in vec4 q;in float h;flat in float id;uniform vec3 E;uniform vec4 T[8];uniform float t,K,FL,FN,GB;out vec4 c;
float r1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 bg=vec3(.008,.017,.043);float dc=length(E-w);float roof=step(.5,n.z);int ti=int(q.z+.5);float g=ti>0?T[ti-1].w:0.;
vec3 al=mix(vec3(.022,.036,.078),vec3(.03,.045,.09),r1(vec2(id,3.)));float li=.55+.45*dot(n,normalize(vec3(-.5,.62,.6)));vec3 o=al*li*(roof>.5?1.25:1.)*(.45+.55*smoothstep(0.,14.,w.z));
float fh=ti==1?h/FN:3.3;vec2 uv=vec2(q.x/2.7,q.y/fh),ce=floor(uv),f=fract(uv);vec2 aa=fwidth(uv)*1.2;float far=smoothstep(.35,1.1,max(aa.x,aa.y));
float win=smoothstep(.16-aa.x,.16+aa.x,f.x)*smoothstep(.84+aa.x,.84-aa.x,f.x)*smoothstep(.26-aa.y,.26+aa.y,f.y)*smoothstep(.8+aa.y,.8-aa.y,f.y);win=mix(win,.33,far);
float s=r1(ce+id*7.3),lit=mix(step(.8,s),.2,far);vec3 wc=mix(vec3(1.,.72,.4),vec3(.72,.85,1.),step(.93,s));if(roof<.5)o+=wc*win*lit*(.34+.5*r1(ce.yx+id))*(1.+far*3.);
for(int i=0;i<8;i++){vec4 z=T[i];if(z.w<=0.)continue;vec3 v=vec3(z.xy,z.z*.6)-w;float d=length(v);o+=vec3(1.,.62,.24)*z.w*exp(-d/34.)*(.25+.75*max(0.,dot(n,v/d)))*.42*GB;}
if(K>0.&&(q.z<-.5||ti>0)&&g<1.)o+=K*(vec3(.17,.095,.03)*(roof>.5?1.25:.45+.4*li)+vec3(1.,.7,.34)*win*step(.52,s)*(1.-roof)*.34);
if(g>0.){float fl=ti==1?smoothstep(ce.y,ce.y+1.,FL):1.;vec3 au=roof>.5?vec3(.95,.72,.36)*.55:vec3(.8,.5,.2)*(.24+.2*li)+vec3(1.,.84,.55)*win*(.55+.75*step(.18,s))*fl;float ed=roof>.5?0.:smoothstep(.09,0.,f.y)*(1.-far);au+=vec3(1.,.8,.45)*ed*.6;o=mix(o,au,g);}
float fo=smoothstep(330.,560.,q.w);o=mix(o,bg,max(fo,1.-exp(-dc/3200.)));c=vec4(o,1.);}`);
// 地面：街路の闇、校舎からこぼれる光、校舎を結ぶ線と縄張りの境界
const Gd=mk(`in vec2 q;uniform mat4 M;out vec2 w;void main(){w=q*900.;gl_Position=M*vec4(w,0.,1.);}`,`precision highp float;in vec2 w;uniform vec4 T[8];uniform vec2 V[8];uniform float vn,K,t,I,GB;out vec4 c;
float sg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,z=p-a;return length(z-e*clamp(dot(z,e)/dot(e,e),0.,1.));}
void main(){vec3 bg=vec3(.008,.017,.043),o=vec3(.013,.024,.055);for(int i=0;i<8;i++){vec4 z=T[i];if(z.w<=0.)continue;float d=length(w-z.xy);o+=vec3(1.,.6,.22)*z.w*GB*(exp(-d/26.)*.8+exp(-d/80.)*.12);
if(i>0){vec2 e=z.xy-T[0].xy;float l=length(e),s=dot(w-T[0].xy,e)/(l*l),x=sg(w,T[0].xy,T[0].xy+e*z.w);float pu=exp(-pow((fract(t*.22+float(i)*.17)-s)*9.,2.));o+=vec3(1.,.8,.48)*(smoothstep(2.6,.4,x)*(.55+1.6*pu)+exp(-x/7.)*.16);}}
if(vn>2.&&K>0.){float d=1e9,s=1.;int n=int(vn);for(int i=0,j=n-1;i<n;j=i,i++){vec2 e=V[j]-V[i],z=w-V[i];d=min(d,sg(w,V[i],V[j]));bvec3 b=bvec3(w.y>=V[i].y,w.y<V[j].y,e.x*z.y>e.y*z.x);if(all(b)||all(not(b)))s=-s;}d*=s;float ln=abs(d);o+=K*(vec3(1.,.66,.28)*(d<0.?.075+.12*exp(d/30.):0.)+vec3(1.,.84,.5)*(smoothstep(3.2,.8,ln)*1.1+exp(-ln/12.)*.3));}
float r=length(w);o=mix(bg,o,clamp(I*2.2-r/520.,0.,1.));o=mix(o,bg,smoothstep(330.,600.,r));c=vec4(o,1.);}`);
// 境界から立ちのぼる光の幕と、校舎の光の柱（3D）
const Cu=mk(`in vec4 a;uniform mat4 M;out vec2 v;void main(){v=a.zw;gl_Position=M*vec4(a.xy,a.w*74.,1.);}`,`precision mediump float;in vec2 v;uniform float K,t;out vec4 c;void main(){float s=.75+.25*sin(v.x*.11-t*1.6);c=vec4(1.,.74,.36,pow(1.-v.y,2.2)*.62*K*s);}`);
for(const o of[G,Ln,Pt,Bm,City,Gd,Cu]){await rest();o.link()} // 読み込みで画面が止まらないよう、空いた時間に少しずつ
const vq=vao(G,new Float32Array([-1,-1,3,-1,-1,3]),2,[['q',2,0]]),vg=vao(Gd,new Float32Array([-1,-1,1,-1,-1,1,1,1]),2,[['q',2,0]]);
const J=u=>fetch(BASE+u).then(r=>{if(!r.ok)throw Error(u);return r.arrayBuffer()}).then(b=>new Int16Array(b));
const[img,asia,baba,koenji]=await Promise.all([picture(BASE+(mob()?'earth-2048.webp':'earth-4096.webp')),J('asia.bin'),J('baba.bin'),J('koenji.bin')]);
await rest();const tex=gl.createTexture();gl.bindTexture(3553,tex);gl.texImage2D(3553,0,6408,6408,5121,img);gl.generateMipmap(3553);for(const[a,b]of[[10241,9987],[10240,9729],[10242,10497],[10243,33071]])gl.texParameteri(3553,a,b);
await rest();const NA=asia.length/2,vp=vao(Pt,Float32Array.from(asia,x=>x/100*rad),2,[['a',2,0]]);
function city(d,nt){const f=[],T=new Float32Array(32),H=[];let i=0,id=0;while(i<d.length){const n=d[i],m=d[i+1],h=d[i+2]/10,tg=d[i+3];i+=4;const p=[];for(let k=0;k<n;k++,i+=2)p.push([d[i]/10,d[i+1]/10]);let u=0,cx=0,cy=0;p.forEach((a,k)=>{const b=p[(k+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(-(b[0]-a[0]),b[1]-a[1]);cx+=a[0]/n;cy+=a[1]/n;for(const[q,z,v]of[[a,0,u],[b,0,u+l],[b,h,u+l],[a,0,u],[b,h,u+l],[a,h,u]])f.push(q[0],q[1],z,h,an,v,id,tg);u+=l});for(let k=0;k<m;k++,i+=3)for(let z=0;z<3;z++){const q=p[d[i+z]];f.push(q[0],q[1],h,h,99,0,id,tg)}if(tg){T.set([cx,cy,h,0],(tg-1)*4);H[tg-1]=p}id++}
 const pts=H.flat();let hull=[];if(nt>3){const s=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),hf=q=>{const r=[];for(const z of q){while(r.length>1&&X(r[r.length-2],r[r.length-1],z)<=0)r.pop();r.push(z)}r.pop();return r};hull=[...hf(s),...hf(s.reverse())];const cx=hull.reduce((a,b)=>a+b[0],0)/hull.length,cy=hull.reduce((a,b)=>a+b[1],0)/hull.length;hull=hull.map(([x,y])=>{const l=Math.hypot(x-cx,y-cy);return[x+(x-cx)/l*26,y+(y-cy)/l*26]});while(hull.length>8){let b=0,bd=1e9;hull.forEach((z,k)=>{const a=hull.at(k-1),c=hull[(k+1)%hull.length],ar=Math.abs(X(a,z,c));if(ar<bd){bd=ar;b=k}});hull.splice(b,1)}}
 if(hull.length)for(let k=0;k<f.length;){const id=f[k+6],a=k;let x=0,y=0,c=0;for(;k<f.length&&f[k+6]===id;k+=8){x+=f[k];y+=f[k+1];c++}x/=c;y/=c;let q=false;hull.forEach((v,i)=>{const w=hull.at(i-1);if((v[1]>y)!==(w[1]>y)&&x<(w[0]-v[0])*(y-v[1])/(w[1]-v[1])+v[0])q=!q});if(q&&!f[a+7])for(let z=a;z<k;z+=8)f[z+7]=-1}
 const cu=[];let s=0;hull.forEach((a,k)=>{const b=hull[(k+1)%hull.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);cu.push(...a,s,0,...b,s+l,0,...b,s+l,1,...a,s,0,...b,s+l,1,...a,s,1);s+=l});
 return{v:vao(City,new Float32Array(f),8,[['a',4,0],['b',4,4]]),n:f.length/8,T,nt,hull:new Float32Array(16).map((_,k)=>hull[k>>1]?hull[k>>1][k&1]:0),hn:hull.length,cu:cu.length?vao(Cu,new Float32Array(cu),4,[['a',4,0]]):null,cn:cu.length/4}}
await rest();const CB=city(baba,7);await rest();const CK=city(koenji,3);await rest();
const v3=(lo,la)=>[Math.cos(la*rad)*Math.sin(lo*rad),Math.sin(la*rad),Math.cos(la*rad)*Math.cos(lo*rad)],TK=v3(139.7,35.71),SG=72,FR=CT.slice(0,8).map(c=>v3(c[2],c[3])),VC=CT.map(c=>v3(c[2],c[3]));
const vl=(()=>{const f=[];FR.forEach((p,i)=>{const w=Math.acos(clamp(p[0]*TK[0]+p[1]*TK[1]+p[2]*TK[2]));for(let j=0;j<=SG;j++)for(const y of[-1,1])f.push(j/SG,y,...p,w,i)});return vao(Ln,new Float32Array(f),7,[['e',2,0],['a',4,2],['i',1,6]])})();
const bm=vao(Bm,new Float32Array(6*6*40),6,[['a',4,0],['b',2,4]],1);
// ───── 行列
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o};
function cam(tx,ty,tz,r,az,el,sx,sy){const E=[tx+r*Math.cos(el)*Math.sin(az),ty+r*Math.cos(el)*Math.cos(az),tz+r*Math.sin(el)],f=[tx-E[0],ty-E[1],tz-E[2]],l=Math.hypot(...f).valueOf();f.forEach((_,i)=>f[i]/=l);const s=[f[1],-f[0],0],sl=Math.hypot(...s);s.forEach((_,i)=>s[i]/=sl);const u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]],d=(a)=>-(a[0]*E[0]+a[1]*E[1]+a[2]*E[2]);
 const V=new Float32Array([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,d(s),d(u),-d(f),1]),k=1/Math.tan(19*rad),n=4,F=4000,P=new Float32Array([k*H/W,0,0,0,0,k,0,0,sx,sy,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0]);return{M:mul(P,V),E}}
const pr=(M,x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return[((M[0]*x+M[4]*y+M[8]*z+M[12])/w+1)/2*W,(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/w)/2*H,w]};
let W,H,D=Math.min(mob()?2:1.6,devicePixelRatio);const fit=()=>{cv.width=W*D;cv.height=H*D;gl.viewport(0,0,cv.width,cv.height)},size=()=>{W=cv.clientWidth;H=cv.clientHeight;fit()};size();addEventListener('resize',()=>{if(!mob()||cv.clientWidth!==W)size()});cv.addEventListener('webglcontextlost',()=>$('m-st').classList.add('flat'));
let bv=[];const quad=(x0,y0,x1,y1,hw,al,k)=>{for(const[x,y,u,v]of[[-1,0,-1,0],[1,0,1,0],[1,1,1,1],[-1,0,-1,0],[1,1,1,1],[-1,1,-1,1]])bv.push((y?x1:x0)+x*hw,y?y1:y0,u,v,al,k)},ring=(x,y,rx,ry,al,k)=>{for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])bv.push(x+u*rx,y+v*ry,u,v,al,k)};
const flush=t=>{if(!bv.length)return;gl.disable(2929);gl.enable(3042);gl.blendFunc(770,1);U(Bm,{R:[W,H],t});gl.bindVertexArray(bm.a);gl.bindBuffer(34962,bm.b);gl.bufferSubData(34962,0,new Float32Array(bv));gl.drawArrays(4,0,bv.length/6);bv=[]};
const place=(e,x,y,k,r)=>{show(e,k);if(k>.004)e.style.transform=`translate3d(${x}px,${y}px,0)${r?' translateX(-100%)':''}`};
const lw=new Map(),lay=(e,x,y,k,r)=>{if(!lw.has(e)||lw.get(e)[1]!==W+e.className)lw.set(e,[e.offsetWidth,W+e.className]);const w=lw.get(e)[0],g=mob()?12:24;let l=r?x-w-9:x+9;if(l+w>W-g)l=Math.max(g,x-w-9>g?x-w-9:W-g-w);if(l<g)l=g;k*=clamp((y-(mob()?66:88))/18);show(e,k);if(k>.004)e.style.transform=`translate3d(${l}px,${y}px,0)`};
// ───── 東アジア。G＝0 遠景 / 1 東アジア / 2 日本 / 3 東京へ
function globe(G_,bk,kk,t,fin){const m=mob(),K=[
 {q:m?W*1.0:Math.min(H*1.2,W*.82),B:4,L:108,x:.62,y:.36},{q:m?W*1.36:Math.min(H*1.9,W*1.18),B:-19,L:m?120:121,x:m?.85:.74,y:m?.36:.44},
 {q:m?W*5:W*4.6,B:4,L:138,x:m?.44:.6,y:m?.42:.41},{q:W*17,B:8,L:139.7,x:.5,y:.5}],i=Math.min(2,Math.floor(G_)),f=G_-i,A=K[i],C=K[i+1],n=(k)=>mix(A[k],C[k],f),
 Q=Math.exp(mix(Math.log(A.q),Math.log(C.q),f)),B=n('B')*rad,L=n('L')*rad,jp=clamp(G_-1),dv=clamp(G_-2),z=clamp(G_);
 const pj=(a,h=0)=>{const x=a[0]*Math.cos(L)-a[2]*Math.sin(L),zz=a[2]*Math.cos(L)+a[0]*Math.sin(L);return[x*(1+h),(a[1]*Math.cos(B)-zz*Math.sin(B))*(1+h),a[1]*Math.sin(B)+zz*Math.cos(B)]};
 const T=pj(TK),sx=n('x')*W,sy=n('y')*H,O=[sx-T[0]*Q,sy+T[1]*Q],eye={R:[W,H],O,Q,L,B};
 gl.disable(2929);gl.disable(3042);gl.bindVertexArray(vq.a);gl.bindTexture(3553,tex);U(G,{...eye,D,W:img.width||4096,A:mix(1,.72,z)-jp*.12,E:seg(dv,.15,.75),K:[-999,-999],J:0});gl.drawArrays(4,0,3);
 gl.enable(3042);gl.blendFunc(770,1);U(Pt,{...eye,D:D*(1+jp*.7+dv),A:z*mix(m?.5:.75,m?.32:.7,jp)*(1-seg(dv,.6,1))});gl.bindVertexArray(vp.a);gl.drawArrays(0,0,NA);
 const out=1-seg(jp,.25,.8);if(kk>0&&out>0){U(Ln,{...eye,t:t*1000,A:out*.9,kk,K:TK});gl.bindVertexArray(vl.a);for(let i=0;i<FR.length;i++)gl.drawArrays(5,i*(SG+1)*2,(SG+1)*2)}
 const px=K[1].q*(m?.85:1);
 CT.forEach((c,i)=>{const g=ss(clamp(bk*(CT.length*.55+1)-i*.55)),hq=i===9,own=i>5,vis=hq?1-seg(dv,.7,1)*.2:own?1-seg(dv,.1,.5):out,h=c[4]*px*(1+jp*(own?(m?.35:.12):0))*g/Q,a=pj(VC[i]),b=pj(VC[i],h),x0=O[0]+a[0]*Q,y0=O[1]-a[1]*Q,x1=O[0]+b[0]*Q,y1=O[1]-b[1]*Q,al=g*vis,w=(m?.7:1)*(1+jp*.35);
  if(al>0){quad(x0,y0,x1,y1,(hq?20:12)*w,al,0);ring(x0,y0,(hq?46:26)*w,(hq?mix(26,46,jp):mix(15,26,jp))*w,al,1+i*.13)}
  const e=LC[i],fl=jp>.5,d=c[5]==='d'||(m&&fl&&i===6);e.classList.toggle('is-full',fl);const lk=g*(hq||own?1-seg(dv,0,.3):out)*(own?Math.abs(jp-.5)*2:1);
  lay(e,d?x0-(i===8&&!fl?60:i===6?50:14):x1,Math.max(m?86:108,d?y0+(i===8?14:10):y1-(hq?18:12)),lk,c[5]==='r')});flush(t)}
// ───── 街
function town(C,BL,LL,p,t,o){const m=mob(),{M,E}=cam(...o.cam),T=C.T;for(let i=0;i<C.nt;i++)T[i*4+3]=o.lit(i);gl.enable(2929);gl.disable(3042);
 U(Gd,{M,T,V:C.hull,vn:C.hn,K:o.K,t,I:o.I,GB:o.S===undefined?1:1.7});gl.bindVertexArray(vg.a);gl.depthMask(false);gl.drawArrays(5,0,4);gl.depthMask(true);
 U(City,{M,E,I:o.I,F:o.S||o.F,GB:o.S===undefined?1:1.7,T,t,FL:o.FL,FN:C.fn||7,K:o.K});gl.bindVertexArray(C.v.a);gl.drawArrays(4,0,C.n);
 gl.enable(3042);gl.blendFunc(770,1);gl.depthMask(false);if(C.cu&&o.K>0){U(Cu,{M,K:o.K,t});gl.bindVertexArray(C.cu.a);gl.drawArrays(4,0,C.cn)}gl.depthMask(true);
 for(let i=0;i<C.nt;i++){const x=T[i*4],y=T[i*4+1],h=T[i*4+2],g=T[i*4+3],top=h+(i||C!==CB?BL[i][2]:m?110:112),a=pr(M,x,y,h),b=pr(M,x,y,h+((C===CB?top:C.z||130)-h)*g),lb=pr(M,x,y,top),k=H/a[2];if(g>0&&a[2]>0)quad(a[0],a[1],b[0],b[1],Math.max(4,k*(i?5:9)),g*(1-o.F*.7)*.9,0);lay(LL[i],lb[0],lb[1]-14,g*o.lab*(1-o.F),BL[i][3]==='r')}flush(t)}
// ───── 進行
let slow=0,cnt=0;const NX=.36,f=(P,ms,dt)=>{const t=still?0:ms/1000,m=mob(),S=P*(1+NX),A3=.875,x=(S-A3)/NX,inT=x>=0&&x<1,p=S<A3?S:inT?A3:S-NX;
 if(dt<59){slow+=dt;if(++cnt===50){if(slow/50>21&&D>.7){D*=.78;fit()}slow=cnt=0}} // 遅い端末では画素を減らす
 gl.clearColor(.008,.017,.043,1);gl.clear(16640);
 const A1=.445,A2=.735,inC=p>A1&&p<A2,inK=p>=A2&&p<A3,back=p>=A3&&!inT;
 if(!inC&&!inK&&!inT){const g=back?3-ease(seg(p,A3,.955))*2:p<.27?ease(seg(p,0,.085)):p<.36?1+ease(seg(p,.25,.33)):2+ease(seg(p,.375,A1));globe(g,back?1:seg(p,.06,.19),back?1.6:seg(p,.1,.23)*1.6,t,back)}else LC.forEach(e=>show(e,0));
 if(inC){const q=.4+(p-A1)/(A2-A1)*.345,I=.42+.58*ss(seg(q,.4,.455)),z=ease(seg(q,.585,.67)),lp=seg(q,.43,.515);
  town(CB,BB,LB,q,t,{I,F:z,K:ss(seg(q,.5,.545))*(1-z*.8),lab:1,FL:seg(q,.63,.7)*7.2,lit:i=>i?ss(clamp(lp*4-i*.42)):.75+.25*ss(seg(q,.4,.43)),cam:[mix(m?-2:28,12,z),mix(m?-75:-88,15,z),mix(m?30:14,m?24:16,z),mix(mix(m?1180:980,m?1010:660,ss(seg(q,.4,.5))),m?210:118,z),mix(mix(-.5,.12,seg(q,.4,.585)),1.0,ease(seg(q,.57,.745)))+Math.sin(t*.13)*.03,mix(mix(62,41,ss(seg(q,.4,.5))),m?25:21,z)*rad,m?0:mix(-.16,-.1,z),m?mix(.04,-.16,z):mix(H<700?.24:.12,.06,z)]})}else LB.forEach(e=>show(e,0));
 if(inK){const q=seg(p,A2,A3),I=(.45+.55*ss(seg(q,0,.2)))*(1-.5*seg(q,.93,1));town(CK,KB,LK,p,t,{I,F:0,K:0,lab:1-seg(q,.93,1),FL:9,lit:i=>ss(seg(q,.03+i*.08,.2+i*.08)),cam:[m?-7:-6,-15,m?26:19,mix(m?560:430,m?275:172,ss(seg(q,0,.6))),mix(2.55,1.78,ss(seg(q,0,1)))+Math.sin(t*.13)*.03,mix(50,36,ss(seg(q,0,.6)))*rad,m?0:-.2,m?-.06:.14]})}else LK.forEach(e=>show(e,0));
 TW.forEach((o,i)=>{const q=x*3-i,on=q>=0&&q<1;show($('m-c'+o.c),on?ss(seg(q,.12,.32))*(1-seg(q,.86,.97)):0);if(!on||!o.C)return o.E.forEach(e=>show(e,0));
  const v=o.v[m?1:0];town(o.C,o.L,o.E,p,t,{I:(.6+.4*ss(seg(q,0,.2)))*(1-.5*seg(q,.93,1)),S:(o.S||0)*ss(seg(q,.05,.45)),F:0,K:0,lab:1-seg(q,.9,1),FL:20,lit:()=>ss(seg(q,0,.2)),cam:[v[0],v[1],v[2],mix(v[3]*2.3,v[3],ss(seg(q,0,.62))),mix(v[4],v[5],ss(q))+Math.sin(t*.13)*.03,mix(v[6]+14,v[6],ss(seg(q,0,.62)))*rad,m?0:-.2,m?-.06:.14]})});
 const C=(i,a,b,c,d)=>show($('m-c'+i),ss(seg(p,a,b))*(1-seg(p,c,d)));C(0,.03,.07,.24,.265);C(1,.3,.33,.37,.39);C(2,.505,.535,.595,.615);C(3,.65,.68,.72,A2);C(4,.775,.81,.855,A3);C(5,.94,.97,1.2,1.3);show($('m-ph'),ss(seg(p,.655,.69))*(1-seg(p,.72,A2)));show($('m-src'),inC||inK||inT?1:0);};
drive($('m-st'),f);
for(const o of TW){const d=await J(o.b+'.bin');await rest();const C=city(d,1);C.fn=o.f;C.z=o.z;o.C=C;await rest()}})().catch(()=>document.getElementById('m-st').classList.add('flat'));
