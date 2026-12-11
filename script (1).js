const $=i=>document.getElementById(i),BY=2.7,G=new Chess(),AN=[];
let mode='cpu',lvl=2,tmax=600,tw=600,tb=600,busy=0,over=0,paused=0,sel=null,last=null,msg='',pm={};
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,300);
S.background=new THREE.Color(0x9ccdf0);S.fog=new THREE.Fog(0x9ccdf0,40,130);
S.add(new THREE.HemisphereLight(0xe6f2ff,0x4d7a3a,.85));
const sun=new THREE.DirectionalLight(0xfff1d6,.9);sun.position.set(7,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0007;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});S.add(sun);
const L=c=>new THREE.MeshLambertMaterial({color:c});
function tex(base,line,n,rep){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let i=0;i<n;i++){x.strokeStyle=line;x.globalAlpha=.05+Math.random()*.12;x.lineWidth=.5+Math.random()*2;const y=Math.random()*256;x.beginPath();x.moveTo(0,y);
  for(let k=1;k<=8;k++)x.lineTo(k*32,y+Math.sin(k+i)*3+Math.random()*2);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t}
const W=(b,l,rep=1)=>new THREE.MeshLambertMaterial({map:tex(b,l,60,rep)});
const P3=(b,l)=>new THREE.MeshPhongMaterial({map:tex(b,l,60,1),shininess:45,specular:0x444444});
function grass(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#3d8a38';x.fillRect(0,0,256,256);
 for(let i=0;i<2500;i++){x.strokeStyle=['#2f7a2c','#4fa046','#5fb04f','#2a6b28'][i%4];x.globalAlpha=.5;x.lineWidth=1;const a=Math.random()*256,b=Math.random()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.random()*3-1.5,b-3-Math.random()*5);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,12);return t}
const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);S.add(o);return o};
mesh(new THREE.PlaneGeometry(70,50).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:grass()}),0,0,5).receiveShadow=true;
const og=new THREE.PlaneGeometry(240,100,40,16).rotateX(-Math.PI/2);
mesh(og,new THREE.MeshPhongMaterial({color:0x1b73ad,shininess:70,specular:0x99bbdd,flatShading:true}),0,-.5,-70);
const wood=W('#6a4122','#2e1808',2);
mesh(new THREE.BoxGeometry(10,.5,10),wood,0,2.25,0).receiveShadow=true;
[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].forEach(([x,z])=>{mesh(new THREE.CylinderGeometry(.3,.35,2,10),wood,x,1,z).castShadow=true});
mesh(new THREE.BoxGeometry(8.6,.2,8.6),L(0x3a2412),0,2.58,0).receiveShadow=true;
const PL=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),dk=W('#8a5a33','#4a2a10'),lt=W('#dcbf8c','#a8844e');
const pos=q=>({x:q.charCodeAt(0)-97-3.5,z:3.5-(+q[1]-1)});
for(let f=0;f<8;f++)for(let r=0;r<8;r++)mesh(PL,(f+r)%2?lt:dk,f-3.5,BY,3.5-r).receiveShadow=true;
const bush=L(0x2d6a2f),cl=new THREE.MeshBasicMaterial({color:0xffffff}),clouds=[];
for(let i=0;i<14;i++){const a=i*.9,d=9+(i%4)*2.5,s=.8+(i%3)*.5;const b=mesh(new THREE.SphereGeometry(1,8,6),bush,Math.cos(a)*d,s*.7,Math.sin(a)*d*.8+2);b.scale.setScalar(s);b.castShadow=true}
for(let i=0;i<6;i++){const g=new THREE.Group();for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(3+k,8,6),cl);s.position.set(k*3.5,0,k%2*2);s.scale.y=.5;g.add(s)}g.position.set(-70+i*28,22+i%3*4,-60-i%2*20);S.add(g);clouds.push(g)}
for(let i=0;i<50;i++){const a=i*2.4,d=6+(i*7%9);mesh(new THREE.SphereGeometry(.09,5,4),L([0xff6b81,0xffd54a,0xffffff,0xb47cff][i%4]),Math.cos(a)*d,.1,Math.sin(a)*d*.8+2)}
// pieces
const PF={p:[.34,0,.34,.12,.22,.22,.12,.5,.22,.56,.18,.62,0,.62],r:[.36,0,.36,.12,.24,.24,.22,.8,.32,.85,.32,1.05,0,1.05],n:[.36,0,.36,.12,.24,.24,.2,.6,0,.7],b:[.36,0,.36,.12,.22,.24,.12,.9,.26,.95,.2,1.05,0,1.05],q:[.38,0,.38,.12,.24,.24,.13,1.1,.3,1.2,.3,1.3,0,1.3],k:[.38,0,.38,.12,.24,.24,.14,1.15,.3,1.25,.26,1.4,0,1.4]};
const GC={},SPH=new THREE.SphereGeometry(1,10,8),BX=new THREE.BoxGeometry(1,1,1),mat={w:P3('#f0e2c4','#b79a68'),b:P3('#3b2314','#140a04')};
const geo=t=>GC[t]||(GC[t]=new THREE.LatheGeometry(PF[t].reduce((a,v,i)=>(i%2?a[a.length-1].y=v:a.push(new THREE.Vector2(v,0)),a),[]),14));
function mk(t,c){const g=new THREE.Group(),M=mat[c];
 const a=(ge,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(ge,M);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m)};
 a(geo(t),0,0,0,1,1,1);
 if(t=='p')a(SPH,0,.78,0,.21,.21,.21);
 if(t=='n'){a(BX,0,.95,.05,.3,.6,.4);a(BX,0,.85,.3,.22,.22,.3)}
 if(t=='b'){a(SPH,0,1.22,0,.17,.2,.17);a(SPH,0,1.47,0,.06,.06,.06)}
 if(t=='q')a(SPH,0,1.46,0,.14,.14,.14);
 if(t=='k'){a(BX,0,1.62,0,.1,.35,.1);a(BX,0,1.68,0,.28,.09,.09)}
 if(t=='n')g.rotation.y=c=='w'?Math.PI:0;
 return g}
const P=new THREE.Group(),M=new THREE.Group();S.add(P,M);
function sync(){while(P.children.length)P.remove(P.children[0]);pm={};
 G.board().forEach((row,i)=>row.forEach((c,j)=>{if(!c)return;const q='abcdefgh'[j]+(8-i),m=mk(c.type,c.color),p=pos(q);m.position.set(p.x,BY,p.z);m.userData.sq=q;P.add(m);pm[q]=m}))}
const pg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),cg=new THREE.CircleGeometry(.16,16).rotateX(-Math.PI/2),rg=new THREE.RingGeometry(.36,.46,24).rotateX(-Math.PI/2);
const bm=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),gold=bm(0xe6c97e,.5),gold2=bm(0xffd54a,.7),em=bm(0x2fd48a,.8);
function marks(){while(M.children.length)M.remove(M.children[0]);
 const add=(q,g,m,y)=>{const p=pos(q),o=new THREE.Mesh(g,m);o.position.set(p.x,BY+y,p.z);M.add(o)};
 if(last){add(last.from,pg,gold,.01);add(last.to,pg,gold,.01)}
 if(sel){add(sel,pg,gold2,.02);G.moves({square:sel,verbose:true}).forEach(m=>add(m.to,m.captured||m.flags.includes('e')?rg:cg,em,.03))}}
// camera
let T={th:0,e:.9,r:11},C={...T};
function setCam(){C.th+=(T.th-C.th)*.2;C.e+=(T.e-C.e)*.2;C.r+=(T.r-C.r)*.2;
 const r=C.r*(innerWidth<innerHeight?1.35:1),ce=Math.cos(C.e);
 cam.position.set(Math.sin(C.th)*ce*r,BY+Math.sin(C.e)*r,Math.cos(C.th)*ce*r);cam.lookAt(0,BY,0)}
const ptr=new Map();let mv0=0,t0=0;const cv=$('c');
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});mv0=0;t0=Date.now()});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(ptr.size==1){T.th-=dx*.008;T.e=Math.min(1.5,Math.max(.08,T.e+dy*.006))}
 else if(ptr.size==2){const o=[...ptr.entries()].find(([k])=>k!=e.pointerId)[1],d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d1>5)T.r=Math.min(22,Math.max(5,T.r*d0/d1))}
 mv0+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY});
cv.addEventListener('pointerup',e=>{if(ptr.size==1&&mv0<10&&Date.now()-t0<500)tap(e.clientX,e.clientY);ptr.delete(e.pointerId)});
cv.addEventListener('pointercancel',e=>ptr.delete(e.pointerId));
// picking
const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),-BY),hit=new THREE.Vector3();
function pick(x,y){rc.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},cam);
 const h=rc.intersectObjects(P.children,true)[0];
 if(h){let o=h.object;while(o&&!o.userData.sq)o=o.parent;if(o)return o.userData.sq}
 if(!rc.ray.intersectPlane(pl,hit))return null;
 const f=Math.floor(hit.x+4),r=Math.floor(4-hit.z);return f<0||f>7||r<0||r>7?null:'abcdefgh'[f]+(r+1)}
function tap(x,y){if(busy||over||paused)return;const q=pick(x,y);if(!q)return;const t=G.turn();if(mode=='cpu'&&t!='w')return;
 if(sel){const mv=G.moves({square:sel,verbose:true}).find(m=>m.to==q);if(mv){play(mv);return}}
 const pc=G.get(q);sel=pc&&pc.color==t&&G.moves({square:q}).length?q:null;marks()}
// game flow
function play(mv){const m=G.move({from:mv.from,to:mv.to,promotion:'q'});if(!m)return;
 last=m;busy=1;sel=null;marks();
 const cs=m.flags.includes('e')?m.to[0]+m.from[1]:m.to,v=m.captured?pm[cs]:null,p=pos(m.to),pc=pm[m.from];
 AN.push({m:pc,a:pc.position.clone(),to:p,t:0,v,cb:()=>{sync();marks();busy=0;snd(m.captured?'cap':'mv');after()}})}
function after(){hist();stat();
 if(G.in_checkmate()){over=1;snd('mate')}
 else if(G.in_draw())over=1;
 else{if(G.in_check())setTimeout(()=>snd('chk'),250);if(mode=='cpu'&&G.turn()=='b'){busy=1;setTimeout(ai,450)}}}
function stat(){let s;if(G.in_checkmate())s='Checkmate! '+(G.turn()=='w'?'Black':'White')+' wins';
 else if(G.in_draw())s='Draw';else s=(G.turn()=='w'?'White':'Black')+' to move'+(G.in_check()?' - check!':'');
 $('st').textContent=msg||s}
function hist(){const h=G.history();let s='';for(let i=0;i<h.length;i+=2)s+=(i/2+1)+'. '+h[i]+' '+(h[i+1]||'')+'   ';$('hist').textContent=s||'No moves yet'}
function clk(){const f=s=>tmax?Math.floor(Math.max(s,0)/60)+':'+('0'+Math.max(s,0)%60).slice(-2):'--:--';$('tw').textContent='White '+f(tw);$('tb').textContent='Black '+f(tb)}
setInterval(()=>{if(!paused&&!over&&tmax){G.turn()=='w'?tw--:tb--;if(tw<=0||tb<=0){over=1;msg=(tw<=0?'White':'Black')+' ran out of time';stat()}}clk()},1000);
// computer player
const V={p:100,n:320,b:330,r:500,q:900,k:0};
function ev(){let s=0;for(const r of G.board())for(const c of r)if(c)s+=(c.color=='w'?1:-1)*V[c.type];return s}
function ab(d,a,b){const w=G.turn()=='w';if(!d)return ev();
 const ms=G.moves().sort((x,y)=>y.includes('x')-x.includes('x'));
 if(!ms.length)return G.in_checkmate()?(w?-9999-d:9999+d):0;
 let best=w?-1e5:1e5;
 for(const m of ms){G.move(m);const v=ab(d-1,a,b);G.undo();
  if(w){if(v>best)best=v;if(v>a)a=v}else{if(v<best)best=v;if(v<b)b=v}if(b<=a)break}
 return best}
function ai(){if(over||mode!='cpu'||G.turn()!='b'){busy=0;return}
 if(paused){setTimeout(ai,500);return}
 let pick=null,best=1e9;const noise=lvl==1?250:lvl==2?15:3;
 for(const m of G.moves({verbose:true})){G.move({from:m.from,to:m.to,promotion:'q'});const v=ab(lvl-1,-1e5,1e5)+Math.random()*noise;G.undo();if(v<best){best=v;pick=m}}
 if(pick)play(pick);else busy=0}
function newGame(){mode=$('mode').value;lvl=+$('lvl').value;tmax=+$('tm').value;tw=tb=tmax;G.reset();sel=last=null;over=busy=0;msg='';AN.length=0;sync();marks();stat();hist();clk()}
// buttons
const menu=$('menu');
function showMenu(v){menu.classList.toggle('hid',!v);paused=v?1:0;if(v)hist()}
$('bMenu').onclick=()=>showMenu(1);$('bGo').onclick=()=>showMenu(0);
$('bNew').onclick=()=>{newGame();showMenu(0)};
$('bCam').onclick=()=>{T={th:0,e:.9,r:11}};
$('bUndo').onclick=()=>{if(busy||paused)return;if(G.undo()&&mode=='cpu'&&G.turn()=='b')G.undo();
 over=0;msg='';sel=null;const h=G.history({verbose:true});last=h[h.length-1]||null;sync();marks();stat();hist()};
// sound (synthesized, starts only after first touch)
let AC,mg,nb,sndOn=true,vol=.6;
const setV=()=>{if(mg)mg.gain.value=sndOn?vol:0};
$('bSnd').onclick=()=>{sndOn=!sndOn;$('bSnd').textContent=sndOn?'On':'Off';setV()};
$('vol').oninput=e=>{vol=+e.target.value;setV()};
const tn=(a,b,d,g,ty='sine',t0=0)=>{const t=AC.currentTime+t0,o=AC.createOscillator(),n=AC.createGain();o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);n.connect(mg);o.start(t);o.stop(t+d)};
const nz=(d,g,f)=>{const t=AC.currentTime,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),n=AC.createGain();s.buffer=nb;fl.type='bandpass';fl.frequency.value=f;n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(n);n.connect(mg);s.start(t);s.stop(t+d)};
function amb(type,f,g,hz){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),n=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();
 s.buffer=nb;s.loop=true;fl.type=type;fl.frequency.value=f;n.gain.value=g;l.frequency.value=hz;lg.gain.value=g*.8;
 l.connect(lg);lg.connect(n.gain);l.start();s.connect(fl);fl.connect(n);n.connect(mg);s.start()}
function bird(){if(AC&&sndOn&&AC.state=='running'){const n=2+Math.random()*3|0;for(let i=0;i<n;i++)tn(2600+Math.random()*900,3600+Math.random()*900,.07,.05,'sine',i*.12)}setTimeout(bird,3000+Math.random()*6000)}
function initA(){if(AC){AC.resume();return}
 AC=new(window.AudioContext||window.webkitAudioContext)();mg=AC.createGain();mg.connect(AC.destination);setV();
 nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 amb('lowpass',600,.22,.12);amb('bandpass',400,.07,.05);bird()}
addEventListener('pointerdown',initA);
function snd(k){if(!AC||!sndOn)return;
 ({mv:()=>{tn(210,95,.09,.55,'triangle');tn(420,180,.05,.25);nz(.04,.45,2400);nz(.09,.25,700)},
 cap:()=>{tn(150,55,.16,.9,'triangle');tn(320,120,.08,.35);nz(.12,.8,1100);nz(.2,.35,500)},
 chk:()=>{tn(880,880,.14,.25);tn(1175,1175,.2,.25,'sine',.16)},
 mate:()=>{[440,554,659].forEach((f,i)=>tn(f,f,.9,.2,'sine',i*.05))}})[k]()}
// render loop
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
let tp=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-tp)/1000||0);tp=t;
 const pa=og.attributes.position,s=t/1000;
 for(let i=0;i<pa.count;i++)pa.setY(i,Math.sin(pa.getX(i)*.25+s)*.25+Math.cos(pa.getZ(i)*.2+s*1.3)*.2);
 pa.needsUpdate=true;og.computeVertexNormals();
 clouds.forEach(c=>{c.position.x+=dt*.6;if(c.position.x>90)c.position.x=-90});
 for(let i=AN.length;i--;){const a=AN[i];a.t=Math.min(1,a.t+dt/.4);const k=a.t*a.t*(3-2*a.t);
  a.m.position.set(a.a.x+(a.to.x-a.a.x)*k,BY+Math.sin(a.t*Math.PI)*.7,a.a.z+(a.to.z-a.a.z)*k);
  if(a.v){a.v.scale.setScalar(Math.max(.01,1-a.t));a.v.position.y=BY-a.t*.3}
  if(a.t>=1){AN.splice(i,1);a.cb()}}
 setCam();R.render(S,cam)}
resize();sync();marks();stat();hist();clk();loop(0);
