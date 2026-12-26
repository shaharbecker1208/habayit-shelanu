/* ---------- the house in clay: one canvas behind the page. The page itself scrolls over it, so the browser does all the scrolling.
   Who lives here, where they walk and what waits in each room still comes from the app (folk.at, stat, POS); this file only draws it ---------- */
const D3 = (() => {
if (!K) return {on: false};
const {tex,bump,mat,mesh,rr,ext,box,cyl,sph,caps,lathe,G,at,person,pet,plant,bubbleMat,jarBubble,flower,depthOnly,squash,env}=K,T=THREE;
const W=1.42,HH=1.16,DP=1.05,FZ=DP/2+.075,D={on:false,busy:false};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=x=>(x=clamp(x),x*x*(3-2*x)),back=x=>{x=clamp(x);const c=1.4;return 1+(c+1)*(x-1)**3+c*(x-1)**2},mixv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),now=()=>performance.now()/1000;
let R,E,cam,cv,st,sayBox,cw=0,ch=0,pr=1,dirty=true;
const brass=mat('#d9a441',{roughness:.26,metalness:.75}),teal='#1f8f8b';
const hole=(w,h)=>{const p=new T.Path(),x=w/2,y=h-x;p.moveTo(-x,0);p.lineTo(-x,y);p.absarc(0,y,x,Math.PI,0,true);p.lineTo(x,0);p.lineTo(-x,0);return p},arch=(w,h)=>new T.Shape(hole(w,h).getPoints(24));
const sunLight=(s,x,y,z,w,size=2048)=>{const l=new T.DirectionalLight('#fff1da',2.15);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(size,size);Object.assign(l.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:.5,far:30});l.shadow.bias=-.0004;l.shadow.normalBias=.025;l.shadow.radius=6;l.shadow.autoUpdate=false;s.add(l,l.target);return l};
const drop=g=>{g.traverse(q=>{if(q.isMesh)q.geometry.dispose()});g.removeFromParent()};
/* a number (or a letter) as a small picture; each is painted once */
const inked={},words3=(s,c)=>inked[s+c]||=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,128,g=>{g.fillStyle=c;g.font=`600 ${String(s).length>2?62:92}px "Comix No2"`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,64,68)})});
const num=(n,s,c='#fff')=>{const p=mesh(new T.PlaneGeometry(s,s),words3(n,c),0,0,0);p.castShadow=p.receiveShadow=false;p.name='num';return p};
const glow=new T.MeshStandardMaterial({color:'#ffdf9e',emissive:'#ffb84d',emissiveIntensity:.3,roughness:.2});

/* ================= the furniture ================= */
const COL={laundry:'#f7b9cc',bath:'#a9dfee',bed:'#c5bbf4',balcony:'#a5d8f6',kitchen:'#aee3cb',living:'#fbcdb1'};
const fit3={
 living:g=>{g.add(box(.78,.22,.36,'#2b8c9e',.12,.2,-.2,.07),box(.8,.42,.14,'#2b8c9e',.12,.36,-.36,.06),box(.13,.32,.38,'#257b8c',-.3,.24,-.2,.06),box(.13,.32,.38,'#257b8c',.54,.24,-.2,.06),box(.34,.09,.28,'#37a0b3',-.05,.34,-.18,.04),box(.34,.09,.28,'#37a0b3',.3,.34,-.18,.04));const c=box(.2,.2,.07,'#ff9e6b',.36,.46,-.2,.04);c.rotation.z=.5;g.add(c,cyl(.012,.012,.62,'#6d4a33',-.52,.33,-.3),cyl(.07,.13,.16,new T.MeshStandardMaterial({color:'#ffe39a',emissive:'#ffc04d',emissiveIntensity:.5}),-.52,.7,-.3),cyl(.09,.1,.02,'#6d4a33',-.52,.03,-.3),box(.32,.24,.03,'#fff',.16,.83,-.5,.01),box(.26,.18,.02,'#69b9a0',.16,.83,-.48,.01));const r=cyl(.42,.42,.015,'#ffd66b',.1,.02,.16,40);r.scale.z=.6;g.add(r)},
 kitchen:g=>{g.add(box(.72,.4,.36,'#f2a73d',-.14,.22,-.28,.02),box(.77,.045,.4,'#6b4a5c',-.14,.44,-.27,.015));for(const x of[-.32,.03])g.add(box(.3,.3,.02,'#f7b957',x,.22,-.09,.02),sph(.017,'#fff',x+(x<0?.1:-.1),.27,-.075));g.add(box(.32,.82,.38,'#e25543',.46,.42,-.27,.05),box(.3,.012,.01,'#a83628',.46,.55,-.075,.003),box(.02,.13,.025,'#fff',.36,.65,-.07,.008),box(.02,.13,.025,'#fff',.36,.42,-.07,.008));for(let i=0;i<4;i++)g.add(cyl(.09-.006*i,.07,.018,'#ffffff',-.36,.475+i*.02,-.26));const f=mesh(new T.TorusGeometry(.055,.012,8,20,Math.PI),mat('#aab3c2',{roughness:.2,metalness:.7}),.05,.58,-.32);g.add(f,cyl(.012,.012,.12,mat('#aab3c2',{roughness:.2,metalness:.7}),.105,.52,-.32),box(.62,.03,.14,'#a06b3f',-.2,.82,-.45,.01),cyl(.04,.035,.1,'#fff',-.4,.885,-.44),cyl(.04,.035,.1,'#ff8f7a',-.26,.885,-.44),cyl(.035,.045,.13,'#6fc3e8',-.1,.9,-.44));},
 laundry:g=>{g.add(box(.44,.54,.4,'#ffffff',-.36,.28,-.26,.04));const r=mesh(new T.TorusGeometry(.13,.028,12,32),mat('#8e97ab',{roughness:.3}),-.36,.26,-.055),gl=sph(.12,mat('#63bfe6',{roughness:.08}),-.36,.26,-.07,1,1,.3);g.add(r,gl,sph(.017,'#e25543',-.5,.48,-.055),sph(.017,'#9aa3b5',-.44,.48,-.055),lathe([[.001,0],[.17,0],[.2,.12],[.225,.26]],mat('#c99153',{side:T.DoubleSide}),.22,.01,.0));for(let i=0;i<8;i++)g.mess.add(sph(.085,['#6a56d6','#ffd23f','#e8553f','#fff'][i%4],.22+Math.cos(i*2.4)*.1,.28+(i%3)*.035,Math.sin(i*2.4)*.1));const ln=cyl(.006,.006,1.3,'#8a5a34',0,.9,-.34);ln.rotation.z=Math.PI/2;g.add(ln,box(.24,.22,.03,'#ffd23f',-.25,.78,-.34,.02),box(.4,.08,.03,'#ffd23f',-.25,.84,-.34,.02),box(.09,.26,.03,'#3f7fd6',.24,.76,-.34,.02),box(.09,.26,.03,'#3f7fd6',.35,.76,-.34,.02),box(.2,.08,.032,'#3f7fd6',.295,.86,-.34,.02))},
 bath:g=>{const t=lathe([[.001,0],[.26,0],[.31,.12],[.34,.3],[.36,.31],[.33,.32],[.3,.29]],mat('#ffffff',{side:T.DoubleSide,roughness:.2}),-.12,.07,-.18);t.scale.x=1.35;g.add(t);for(let i=0;i<22;i++)g.add(sph(.05+(i%4)*.014,mat('#ffffff',{roughness:.15}),-.12+Math.cos(i*2.4)*.32*Math.sqrt(i/22),.39+(i%5)*.022,-.18+Math.sin(i*2.4)*.22*Math.sqrt(i/22)));for(const x of[-.4,.16])g.add(sph(.035,brass,x,.05,-.05));g.add(sph(.05,'#ffd23f',.13,.47,-.05),sph(.032,'#ffd23f',.13,.525,-.03),sph(.014,'#ff8f3a',.13,.52,.002));g.add(sph(.105,'#fff',.5,.26,-.2,1,.6,1.2),cyl(.06,.075,.2,'#fff',.5,.1,-.22),box(.2,.26,.1,'#fff',.5,.42,-.4,.03));const m=cyl(.13,.13,.025,mat('#d9f1ff',{roughness:.05,metalness:.35}),.2,.86,-.49);m.rotation.x=Math.PI/2;const f=mesh(new T.TorusGeometry(.135,.018,10,36),'#fff',.2,.86,-.48);g.add(m,f)},
 bed:g=>{g.add(box(.98,.14,.56,'#8a5a34',.02,.15,-.2,.03),box(.94,.15,.54,'#ffffff',.02,.28,-.2,.06),box(.64,.17,.58,'#7a67dd',.18,.3,-.2,.07),box(.06,.6,.58,'#8a5a34',-.49,.32,-.2,.03),box(.06,.34,.58,'#8a5a34',.52,.2,-.2,.03),box(.24,.11,.4,'#fff',-.31,.4,-.2,.05),box(.42,.36,.03,'#fff',.28,.83,-.5,.02),box(.34,.28,.02,mat('#bfe6fb',{roughness:.1}),.28,.83,-.485,.01));for(const s of[-1,1])g.add(lathe([[.04,0],[.05,.2],[.035,.42]],'#ff9fb8',.28+s*.23,.62,-.46));const h=new T.Shape();h.moveTo(0,-.07);h.bezierCurveTo(-.13,.02,-.07,.11,0,.05);h.bezierCurveTo(.07,.11,.13,.02,0,-.07);g.add(mesh(ext(h,.04,.012),'#ef5b5b',-.26,.87,-.49))},
 balcony:g=>{g.add(at(plant('leaf',.95),-.4,.01,-.25),at(plant('bush',.72,'#ff7fa5'),.12,.01,-.28),at(plant('bush',.6,'#ffc23f'),.48,.01,-.1));for(let i=0;i<12;i++)g.add(cyl(.012,.012,.32,'#ffffff',-.62+i*.113,.18,.42,10));g.add(box(1.34,.04,.05,'#fff',0,.35,.42,.015));const s=sph(.09,new T.MeshStandardMaterial({color:'#ffd95a',emissive:'#ffb700',emissiveIntensity:.5}),.4,.92,-.48,1,1,.4);g.add(s);for(const[x,r]of[[-.25,.08],[-.15,.1],[-.04,.07]])g.add(sph(r,'#fff',x,.94,-.46,1,.8,.5))}};
const mess={kitchen:g=>g.mess.add(lathe([[.001,0],[.12,.01],[.17,.1],[.13,.24],[.035,.31],[.075,.37],[.001,.38]],mat('#4a4163',{roughness:.45}),.14,.01,.16),lathe([[.001,0],[.09,.01],[.12,.08],[.09,.17],[.03,.22],[.055,.26],[.001,.27]],mat('#5b5078',{roughness:.45}),-.08,.01,.24)),
 laundry:g=>{const s=caps(.035,.09,'#ff8fb0',-.08,.04,.3);s.rotation.set(0,.7,1.57);g.mess.add(s)},
 living:g=>{for(const[x,z,r]of[[-.34,.24,.06],[-.25,.29,.045],[.46,.2,.05]])g.mess.add(sph(r,'#b7aea6',x,r*.8,z,1.2,.8,1));const s=caps(.03,.08,'#7a67dd',-.06,.05,.3);s.rotation.set(0,.5,1.57);g.mess.add(s)}};
Object.assign(mess,{
 bath:g=>{g.mess.add(sph(.15,mat('#8fd4f2',{roughness:.06}),.14,.012,.22,1.5,.07,.8));const t=box(.3,.05,.2,'#ff9fb8',-.34,.035,.26,.02);t.rotation.y=.5;g.mess.add(t,sph(.07,'#ff8fa9',-.3,.07,.25,1.4,.7,1))},
 bed:g=>{for(const[x,z,r,c]of[[-.3,.26,.08,'#ffd23f'],[-.2,.2,.07,'#5bb7e8'],[.36,.24,.075,'#ff8fb0']])g.mess.add(sph(r,c,x,r*.6,z,1.4,.65,1))},
 balcony:g=>{for(let i=0;i<9;i++){const q=sph(.045,['#d9a03f','#b9782f','#8aa845'][i%3],-.1+Math.cos(i*2.4)*.05*i*.9,.014,.18+Math.sin(i*2.4)*.025*i,1.3,.25,.8);q.rotation.y=i;g.mess.add(q)}}});

/* ================= the house ================= */
const H=new T.Scene(),hSun=sunLight(H,-4,7,6.5,4.6);hSun.target.position.set(0,1.4,0);const hFill=new T.DirectionalLight('#fff',.9);hFill.position.set(1.5,1.6,9);H.add(hFill);
const RL=[...Array(6)].map(()=>{const l=new T.PointLight('#ffc27a',0,1.9,1.2);l.visible=false;H.add(l);return l}),PL=new T.PointLight('#ffb870',0,6,1.2);PL.visible=false;H.add(PL);
let house=null,B=null,hKey='';
const BM=bubbleMat(),BL=bubbleMat('#ff6a4a');
const bubble=(r,m)=>{const q=sph(r,m);q.castShadow=false;return q};
const drops=[...Array(20)].map((_,i)=>{const q=bubble(.012+.009*(i%3),BM);q.visible=false;H.add(q);return q}),popAt=(p,r)=>{Object.assign(drops,{p,r,t:now()})};
const knock=bubble(.105,BM);H.add(knock);
/* the front, two leaves like a dolls' house. Only the opening uses it */
function leaf(pts,hx,wins,door,g=new T.Group()){g.position.set(hx,0,FZ);const s=new T.Shape(),rc=(w,h,x,y)=>{const p=new T.Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.lineTo(x-w/2,y-h/2);return p};
 pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x-hx,y));s.closePath();for(const[x,y]of wins)s.holes.push(rc(.44,.56,x-hx,y));if(door!==undefined)s.holes.push(new T.Path(hole(.62,.93).getPoints(20).map(p=>new T.Vector2(p.x+door-hx,p.y+.01))));
 g.add(mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:20}),new T.MeshStandardMaterial({color:'#f6e4c8',roughness:.95,bumpMap:bump,bumpScale:.8})));
 for(const[x0,y,bare]of wins){const x=x0-hx,f=rr(.56,.68,.03);f.holes.push(rr(.42,.54,.02));const gl=mesh(new T.PlaneGeometry(.46,.58),glow,x,y,.012);gl.castShadow=false;g.add(gl,mesh(ext(f,.05,.01),'#fff',x,y,.075),box(.022,.56,.03,'#fff',x,y,.07,.008),box(.44,.022,.03,'#fff',x,y+.04,.07,.008),box(.64,.05,.13,'#fff',x,y-.36,.11,.012));
  if(!bare)for(const q of[-1,1]){g.add(box(.17,.62,.03,'#2a8f8a',x+q*.375,y,.08,.012));for(let i=0;i<5;i++)g.add(box(.12,.028,.02,'#36a59f',x+q*.375,y-.22+i*.11,.1,.006))}
  for(let i=0;i<8;i++)g.add(sph(.045,['#3f9d5f','#4fb06d'][i%2],x-.24+i*.068,y-.31+(i%3)*.014,.13),at(flower(['#ff7fa5','#ffffff','#ffd23f'][i%3],.72),x-.24+i*.068,y-.275+(i%3)*.018,.172,0,.72))}
 return g}
/* the sign on the door: who lives here. The names are remembered on this device, so it is right from the first moment */
const plate=new T.MeshStandardMaterial({roughness:.35});let plateKey='';
function paintPlate(){const l=ready?living().map(m=>m.name):JSON.parse(LS.get('habayit.sign')||'[]');if(ready)LS.set('habayit.sign',JSON.stringify(l.slice(0,12)));const k=l.join();if(k===plateKey&&plate.map)return;plateKey=k;plate.map?.dispose();
 plate.map=tex(680,340,(g,w,h)=>{g.fillStyle='#fffdf8';g.fillRect(0,0,w,h);g.strokeStyle='#2f6fc0';g.lineWidth=7;g.beginPath();g.roundRect(12,12,w-24,h-24,34);g.stroke();for(const[x,y]of[[50,50],[w-50,50],[50,h-50],[w-50,h-50]])for(let i=0;i<5;i++){g.fillStyle='#e2574c';g.beginPath();g.arc(x+Math.cos(i*1.257)*11,y+Math.sin(i*1.257)*11,8,0,7);g.fill();g.fillStyle='#ffc93c';g.beginPath();g.arc(x,y,6,0,7);g.fill()}
  g.fillStyle='#1f4f8f';g.textAlign='center';g.direction='rtl';const F=(n,b=600)=>g.font=`${b} ${n}px "Comix No2","Arial Hebrew",Arial`;if(!l.length){F(92);g.fillText('הבית שלנו',w/2,h/2+30);return}
  F(54,500);g.fillText('כאן גרים בכיף',w/2,106);const words=l.map((n,i)=>i===l.length-1&&i?`ו${n}`:n+(i<l.length-2?',':'')),lines=[];let size=82;for(;size>30;size-=6){F(size);lines.length=0;let s='';for(const q of words){const t=s?s+' '+q:q;if(g.measureText(t).width>w-90&&s){lines.push(s);s=q}else s=t}lines.push(s);if(lines.length<=2&&lines.every(q=>g.measureText(q).width<w-80))break}
  lines.slice(0,3).forEach((q,i)=>g.fillText(q,w/2,(lines.length===1?232:197)+i*(size+7)))});plate.needsUpdate=true;dirty=true}
function build(){
 if(hKey===houseKey&&house)return;hKey=houseKey;if(house){drop(house)}for(const f of figs.values())f.at=f.a=f.p=null;
 house=new T.Group();H.add(house);const rows=ROWS.slice().reverse(),F=rows.length,n0=rows[0].length,n1=rows[F-1].length,wB=n0*W/2,wT=n1*W/2,top=HH*F,rise=Math.max(.86,wT*.47),odd=n0%2,DX=odd?0:W/2;
 B={F,wB,wT,top,rise,DX,pos:{},rooms:{},mess:{},bub:{},ch:[wT*.587,0,-.12],att:null,discs:new T.Group()};
 rows.forEach((row,j)=>{const c=row.length;row.forEach((k,i)=>{const g=new T.Group();g.position.set((i-(c-1)/2)*W,j*HH,0);B.pos[k]=g.position.clone();g.mess=new T.Group();const m=mat(COL[k]),up=mesh(new T.PlaneGeometry(W-.06,DP),m,0,HH-.036,0);up.rotation.x=Math.PI/2;up.castShadow=false;g.shell=[box(W,HH,.06,m,0,HH/2,-DP/2,.005),box(W,.05,DP,mat('#d3a06d'),0,-.021,0,.005),up];g.add(...g.shell);fit3[k](g);mess[k](g);g.add(g.mess);B.rooms[k]=g;B.mess[k]={g:g.mess,on:0,to:0};house.add(g);
   const b=bubble(.15,BM);house.add(b);B.bub[k]={b,on:0,to:0,n:0}});
  for(let i=0;i<=c;i++)house.add(box(.085,HH+.06,DP+.08,'#ffffff',(i-c/2)*W,j*HH+HH/2,0,.02));house.add(box(c*W+.1,.085,DP+.08,'#ffffff',0,j*HH-.047,0,.02))});
 house.add(box(n1*W+.1,.085,DP+.08,'#ffffff',0,top,0,.02));
 if(wT<wB)for(const s of[-1,1]){const w=wB-wT+.2,q=G(box(w,.09,DP+.3,'#d8573a',0,0,0,.03));for(let i=0;i<5;i++){const c=cyl(.07,.07,DP+.32,['#e0603f','#e86c49'][i%2],-w/2+.07+i*(w-.14)/4,.05,0,14);c.rotation.x=Math.PI/2;q.add(c)}q.position.set(s*(wT+w/2-.02),HH+.06,0);q.rotation.z=-s*.1;house.add(q)}
 {const s=new T.Shape(),w=wT+.02;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(0,rise);s.lineTo(-w,0);house.add(mesh(ext(s,DP,.01),'#f6e4c8',0,top+.04,0));const L=Math.hypot(w+.2,rise+.09),a=Math.atan2(rise,w),nt=Math.round(L/.19);for(const q of[-1,1]){const r=new T.Group();r.position.set(0,top+rise+.13,0);r.rotation.z=-q*a;r.add(box(L,.09,DP+.34,'#d8573a',q*L/2,0,0,.03));for(let i=0;i<nt;i++){const c=cyl(.075,.075,DP+.36,['#e0603f','#e86c49'][i%2],q*(.1+i*(L-.12)/(nt-.6)),.05,0,16);c.rotation.x=Math.PI/2;r.add(c)}house.add(r)}
  const cy=top+.04+rise*(1-B.ch[0]/w)+.48;B.ch[1]=cy+.46;house.add(box(.34,.78,.34,'#c9523a',B.ch[0],cy,-.12,.02),box(.44,.1,.44,'#ffffff',B.ch[0],cy+.41,-.12,.03));
  const p=cyl(.2,.2,.05,glow,0,top+.42,DP/2+.02,40);p.rotation.x=Math.PI/2;B.att=G(p,mesh(new T.TorusGeometry(.21,.034,12,44),'#fff',0,top+.42,DP/2+.05),box(.4,.03,.03,'#fff',0,top+.42,DP/2+.055,.01),box(.03,.4,.03,'#fff',0,top+.42,DP/2+.055,.01));house.add(B.att,B.discs)}
 B.lawn=new T.Group();{const l=lathe([[.001,.02],[2.6,.0],[3.1,-.06],[3.25,-.22],[3.0,-.42],[.001,-.5]],mat('#79c46f'),0,-.09,0);l.scale.set(clamp((wB+1.1)/3.25,.8,1.05),1,.62);B.lawn.add(l,box(.8,.03,.86,'#ead9ba',DX,-.07,1.02,.01),box(.86,.07,.2,'#f2e6cf',DX,-.035,.68,.02),at(plant('bush',.85,null),-wB-.36,-.08,.3),at(plant('bush',.7,'#fff'),wB+.36,-.08,.3));const n=Math.round(wB*6.6);for(let i=0;i<n;i++){const x=-wB-.45+i*.31+(i%2)*.1;if(Math.abs(x-DX)<.62||x>wB+.5)continue;const f=flower(['#ffffff','#ffd23f','#ff8fb0'][i%3]);f.rotation.x=-.7;f.position.set(x,-.045,1.1+(i%3)*.16);f.scale.setScalar(1.25);B.lawn.add(f)}house.add(B.lawn)}
 B.clouds=G([[-3.7,4.9,-5,.75],[4.6,3.7,-6,.8]].map(([x,y,z,s])=>at(G([[0,0,.7],[.75,-.1,.5],[-.75,-.12,.52],[.3,.3,.52],[-.35,.26,.46]].map(([a,b,r])=>{const q=sph(r,mat('#ffffff',{roughness:1,emissive:'#dfeefa',emissiveIntensity:.35}),a,b,0);q.castShadow=false;return q})),x,y*Math.min(1,.3+.7*B.ch[1]/4.1),z,0,s)));house.add(B.clouds);
 /* the front */
 {const e=.045,SL=DX-W/2,y1=top+.03,b=[],t=[];rows[0].forEach((_,i)=>{const x=(i-(n0-1)/2)*W;if(Math.abs(x-DX)>.1)b.push([x,.56])});if(F>1){if(n0===3&&n1===2)t.push([-W*.75,HH+.56,1],[0,HH+.56],[W*.75,HH+.56,1]);else rows[1].forEach((_,i)=>t.push([(i-(n1-1)/2)*W,HH+.56]))}const all=[...b,...t],step=wT<wB-.1&&F>1;
  B.fL=leaf(step?[[-wB-e,-.04],[SL,-.04],[SL,y1],[-wT-e,y1],[-wT-e,HH],[-wB-e,HH]]:[[-wB-e,-.04],[SL,-.04],[SL,y1],[-wB-e,y1]],-wB-e,all.filter(q=>q[0]<SL));B.fR=leaf(step?[[SL,-.04],[wB+e,-.04],[wB+e,HH],[wT+e,HH],[wT+e,y1],[SL,y1]]:[[SL,-.04],[wB+e,-.04],[wB+e,y1],[SL,y1]],wB+e,all.filter(q=>q[0]>SL),DX);house.add(B.fL,B.fR);
  const dl=B.door=new T.Group(),ox=DX-B.fR.position.x,f=arch(.78,1.01);f.holes.push(hole(.6,.92));B.fR.add(mesh(ext(f,.06,.012),'#ffffff',ox,.01,.08));dl.position.set(ox+.3,.012,.03);const d=new T.Group();d.position.x=-.3;dl.add(d);d.add(mesh(ext(arch(.6,.92),.04,.01),teal,0,0,0));for(const x of[-.13,.13])d.add(mesh(ext(rr(.19,.26,.02),.02,.008),'#2a9c97',x,.2,.024),mesh(ext(rr(.19,.26,.02),.02,.008),'#2a9c97',x,.2,-.024));const fan=mesh(new T.ShapeGeometry(arch(.4,.24)),glow,0,.64,.024),fb=fan.clone();fan.castShadow=fb.castShadow=false;fb.rotation.y=Math.PI;fb.position.z=-.024;const sg=mesh(new T.PlaneGeometry(.47,.235),plate,0,.5,.0445);sg.castShadow=false;sg.name='sign';d.add(fan,fb,sph(.026,brass,-.245,.345,.045),sph(.026,brass,-.245,.345,-.045),mesh(ext(rr(.5,.26,.04),.018,.006),'#ffffff',0,.5,.028),sg);B.fR.add(dl);squash(dl);squash(B.fL);squash(B.fR,[dl])}
 B.puff=[...Array(9)].map((_,i)=>{const q=bubble(.08+(i%2)*.035,BM);house.add(q);return q});B.sock=new T.Group();B.yard=new T.Group();house.add(B.sock,B.yard);B.yKey=B.sKey=B.dKey='';
 for(const k in B.mess)squash(B.mess[k].g);squash(B.clouds);squash(B.att);squash(house,[B.discs,B.att,B.sock,B.yard,B.fL,B.fR,B.clouds,...B.puff,...Object.values(B.bub).map(x=>x.b),...Object.values(B.mess).map(x=>x.g)]);
 let i=0;for(const k in B.pos){const p=B.pos[k];RL[i].position.set(p.x,p.y+HH*.74,.3);RL[i++].k=k}for(;i<6;i++)RL[i].k='';PL.position.set(DX,1.6,FZ+1);
 thumbs={};lamps();dirty=true}
/* what changes from day to day: due rooms, bubbles of the week, the chimney, the animals' houses, the lost sock */
D.paint=(due,late,discs)=>{if(!D.on)return;build();
 for(const k in B.bub){const x=B.bub[k],n=due[k]||0;B.mess[k].to=x.to=ready&&n?1:0;if(n&&(n!==x.n||!!late[k]!==x.late)){x.n=n;x.late=!!late[k];x.b.material=late[k]?BL:BM;x.b.children.slice().forEach(q=>q.removeFromParent());const q=num(n,.28,'#1d1d1f');q.position.z=.151;x.b.add(q)}}
 const dk0=JSON.stringify(discs);if(dk0!==B.dKey){B.dKey=dk0;B.discs.clear();const n=discs.length,y=.34,half=(B.wT+.02)*(1-(y+.2)/B.rise),gap=Math.min(.5,n>1?(half*2-.2)/(n-1):1),r=Math.min(.19,gap*.41);discs.forEach(([c,t],i)=>{const d=cyl(r,r,.07,c,0,0,0,36);d.rotation.x=Math.PI/2;const q=num(t,r*1.6,inkOn(c));q.position.z=.042;B.discs.add(at(G(d,mesh(new T.TorusGeometry(r+.005,r*.15,10,40),'#fff',0,0,.02),q),((n-1)/2-i)*gap,B.top+y,DP/2+.03))})}
 /* the chimney blows everyone's own colour, a little more of whoever did more */
 const c=people().map(m=>colorOf(m.id));B.puff.forEach((q,i)=>{const k=c[i%c.length];q.material=k?tint(k):BM});paintPlate();
 const s=ready&&sockNow(),sk=JSON.stringify(s||0);if(sk!==B.sKey){B.sKey=sk;B.sock.clear();if(s){const[a,b]=SOCKS[s.i],[x,y]=s.at,g=G(caps(.034,.075,a,0,.075,0),caps(.034,.05,a,.04,.012,0),cyl(.037,.037,.03,b,0,.13,0,16),cyl(.0365,.0365,.018,b,0,.075,0,16));g.children[1].rotation.z=-1.25;const p=B.sockP=flat(x,y);g.position.set(...p);g.rotation.z=-s.at[2]/57;g.scale.setScalar(1.15);B.sock.add(g)}}
 const l=ready?yardPets():[],yk=JSON.stringify(l.map(m=>[m.id,m.color,lookOf(m).pet]));if(yk!==B.yKey){B.yKey=yk;B.yard.clear();l.forEach(m=>B.yard.add(at(kennel(m),yardX(homeX(m.id)),-.075,1.18,0,1)));if(l.length)for(const s of[-1,1])for(let i=0;i<4;i++)B.yard.add(box(.05,.3,.03,'#ffffff',s*(B.wB+.62+i*.13),.06,.15-i*.12,.012));squash(B.yard);dirty=true}
 people3();dirty=true};
const tints={},tint=c=>tints[c]||=jarBubble(c);
/* a spot on the drawing, in the clay house */
const flat=(x,y)=>{for(const k in POS){const[a,b]=POS[k];if(x>=a&&x<=a+106&&y>=b&&y<=b+86)return[B.pos[k].x+(x-a-53)/106*(W-.2),B.pos[k].y+Math.max(.02,(b+80-y)/86*HH*.9),.42]}return y>255?[(x-180)/75,-.05,1.35]:[clamp((x-180)/174*B.wT,-B.wT*.75,B.wT*.75),B.top+B.rise*(1-Math.abs(clamp((x-180)/174*B.wT,-B.wT*.75,B.wT*.75))/B.wT)+.2,DP/2+.1]};
const yardX=x=>(x-174)/248*Math.min(3.9,B.wB*2);
function kennel(m){const c=safe(m.color,'#f43f8e'),g=new T.Group();if(lookOf(m).pet==='cat'){g.add(sph(.26,c,0,.17,0,1,1,.8),cyl(.25,.255,.1,dk(c,.2),0,.05,0,30));g.children[1].scale.z=.8;const h=cyl(.125,.125,.02,'#3b2a3f',0,.17,.2,30);h.rotation.x=Math.PI/2-.1;g.add(h);for(const s of[-1,1]){const e=mesh(new T.ConeGeometry(.075,.15,20),mat(c),s*.13,.43,0);e.rotation.z=-s*.3;g.add(e)}g.add(cyl(.03,.03,.3,'#d9b98a',.36,.15,0,14),cyl(.075,.075,.03,dk(c,.2),.36,.015,0,20),cyl(.05,.05,.025,dk(c,.2),.36,.305,0,20))}
 else{g.add(box(.4,.28,.34,'#e3ae6e',0,.14,0,.02));const s=new T.Shape();s.moveTo(-.2,0);s.lineTo(.2,0);s.lineTo(0,.19);s.lineTo(-.2,0);g.add(mesh(ext(s,.34,.01),'#d49a58',0,.28,0));for(const q of[-1,1]){const r=box(.33,.045,.42,c,q*.12,.385,0,.015);r.rotation.z=-q*.76;g.add(r)}g.add(mesh(ext(arch(.19,.21),.02,.004),'#4a2f22',0,.004,.17),cyl(.075,.09,.06,c,.33,.03,.1,20),cyl(.06,.06,.02,'#8d5a3b',.33,.055,.1,20))}return g}

/* ================= who lives here ================= */
const figs=new Map(),SZ=.445,ATD=[[-.17,.02,.2,.1],[.17,.02,.2,-.1],[0,.02,.36,0],[.2,.02,.42,-.3]];
function make(m){const g=(m.kind==='pet'?pet:person)(m);g.pack();return g}
const keyOf=m=>JSON.stringify([m.kind,m.color,lookOf(m)]);
function people3(){const l=ready?living():[];for(const[id,f]of figs)if(!l.some(m=>m.id===id)){drop(f.g);f.bl&&drop(f.bl);figs.delete(id)}
 l.forEach((m,i)=>{const k=keyOf(m);let f=figs.get(m.id);if(f&&f.key===k){f.m=m;f.i=i;return}if(f){drop(f.g);f.bl&&drop(f.bl)}const g=make(m);f={...f,m,g,key:k,i,bl:null,ry:f?.ry||0,vis:f?.vis??1,s:m.kind==='pet'?SZ*1.02:SZ*sizeOf(m)};H.add(g);figs.set(m.id,f);env3(g)});dirty=true}
/* where the app says they are */
const lane=f=>f.m.kind==='pet'?.44:.3+f.i%3*.075,spot3=(f,s)=>s.room==='yard'?[yardX(clamp(s.x,0,360)),-.07,1.5+(f.i%2)*.06]:[B.pos[s.room].x+(s.x-53)/106*(W-.34),B.pos[s.room].y+.012,lane(f)];
const zs=[...Array(8)].map(()=>{const p=num('z',.42,'#ffffff');p.visible=false;H.add(p);return p});
function live(rt,dt,joy){let bed=0,sofa=0,rug=0,zi=0;const calm=calmMotion();zs.forEach(z=>z.visible=false);
 for(const f of figs.values()){const s=folk.at.get(f.m.id),n=folk.el(f.m.id);if(!s||!n||s.room!=='yard'&&!B.pos[s.room]){f.g.visible=false;continue}
  const mode=n.getAttribute('class').split(' ')[1]||'',isPet=f.m.kind==='pet',to=spot3(f,s),was=f.at;
  if(!was||was.room!==s.room||was.x!==s.x){const lvl=r=>r==='yard'?-1:B.pos[r].y,same=was&&lvl(was.room)===lvl(s.room)&&f.p;f.at={room:s.room,x:s.x};const t=parseFloat(n.style.getPropertyValue('--t'))||0;if(same&&t>0){f.a=f.p.slice();f.b=to;f.t0=rt;f.T=t}else{f.a=null;f.p=to}}
  if(f.a){const u=clamp((rt-f.t0)/f.T);f.p=mixv(f.a,f.b,u);if(s.room!=='yard'||f.a[1]>0){/* round the wall between two rooms, with a small skip */const c=B.F>1&&f.b[1]>.5?B.wT:B.wB,w=((f.p[0]+c)/W%1+1)%1,e=Math.min(w,1-w)*W,q=Math.abs(f.b[0]-f.a[0])>.8||Math.sign(f.a[0]+c)&&Math.floor((f.a[0]+c)/W)!==Math.floor((f.b[0]+c)/W)?ez(1-e/.34):0;f.p[2]=lane(f)+(.86-lane(f))*q;f.p[1]=f.b[1]+q*.1}if(u>=1){f.a=null;f.p=f.b}}else if(!f.p)f.p=to;
  f.vis+=((n.style.opacity==='0'?0:1)-f.vis)*Math.min(1,dt*13);
  const g=f.g,nap=s.nap;g.visible=true;let face=0;if(f.a)face=Math.sign(f.b[0]-f.a[0])*1.25;else if(folk.chatting?.ids.includes(f.m.id))face=/-1/.test(n.querySelector('.fl')?.style.transform||'')?-.8:.8;else face=(f.i%2?-1:1)*.14;
  f.ry+=(face-f.ry)*Math.min(1,dt*9);let[x,y,z]=f.p,sc=f.s*Math.max(.001,f.vis),rz=0;
  if(nap&&!isPet){const inBed=!!POS.bed&&bed<2,i=inBed?bed++:sofa+++(POS.living?0:2),R0=B.pos[s.room],len=1.6*f.s;rz=Math.PI/2;f.ry=0;[x,y,z]=inBed?[R0.x-.33+len*.72,R0.y+.45+i*.09,i?-.33:-.08]:i===0?[R0.x-.2+len*.86,R0.y+.45,-.1]:[R0.x-.1+(i%2)*.1+len*.5,R0.y+.1,.3];
   if(!f.bl){f.bl=box(1,1,1,safe(f.m.color,'#0ea5e9'),0,0,0,.12);H.add(f.bl)}f.bl.visible=true;f.bl.scale.set(len*.56,.17,.26);f.bl.position.set(x-len*.27,y+.005,z+.015)}else if(f.bl)f.bl.visible=false;
  if(nap&&isPet){const h=homeX(f.m.id);if(h!=null){x=yardX(h)-.02;y=-.07;z=1.42}else{x+=(rug++)*.05;z=.4}}
  if(nap&&zi<8&&!calm)for(let q=0;q<2&&zi<8;q++){const o=zs[zi++],u=(rt*.35+q*.5+f.i*.3)%1;o.visible=true;o.position.set(x-(isPet?-.1:1.35*f.s)+u*.16,y+(isPet?.42:.24)+u*.34,z+.2);o.scale.setScalar((.6+u*.7)*Math.sin(Math.PI*u))}
  if(f.pop){const u=(rt-f.pop)/.5;if(u<0)sc=.0001;else if(u<1){sc*=Math.max(.001,back(u));y+=Math.sin(Math.PI*u)*.25}else f.pop=0}
  if(joy)f.ry=joy.ry;g.tick(rt,nap?'sleep':calm?'':joy?.mode??(f.a&&mode==='walk'?'walk':mode==='walk'?'':mode),danceOf(f.m),calm);
  if(isPet)y+=(g.up||0)*sc*1.6;g.position.set(x,y,z);g.rotation.set(0,f.ry,rz);g.scale.setScalar(sc);f.top=nap?.35:g.tall*f.s+(f.m.kind==='pet'?.06:0)}}

/* ================= what moves by itself ================= */
let fast=0,party=-9;const hurry=(s=1)=>fast=Math.max(fast,now()+s);
function alive(rt,dt,show){const calm=calmMotion();
 for(const k in B.bub){const x=B.bub[k],m=B.mess[k],p=B.pos[k],v=calm?1:Math.min(1,dt*7);x.on+=(x.to-x.on)*v;m.on+=(m.to-m.on)*Math.min(1,v*.7);const s=(x.to?back(x.on):x.on)*show,h=p.x*2.1+p.y;x.b.visible=s>.02;x.b.position.set(p.x+.44+Math.sin(rt*.9+h)*.03,p.y+.8+Math.sin(rt*1.3+h)*.035,.44);x.b.scale.set(s*(1+Math.sin(rt*3+h)*.02),s*(1-Math.sin(rt*3+h)*.02),s);m.g.visible=m.on*show>.02;m.g.scale.setScalar(Math.max(.001,m.on*show));if(Math.abs(x.to-x.on)>.02)hurry(.1)}
 B.att.visible=show<1;B.discs.visible=show>.01;B.discs.children.forEach(q=>q.scale.setScalar(Math.max(.001,back(show))));
 const boost=rt-party<4?1.6:1;B.puff.forEach((q,i)=>{const u=(rt*.16*boost+i/9)%1;q.position.set(B.ch[0]+Math.sin(u*7+i)*.16*boost+u*.25,B.ch[1]+u*.47,-.12);q.scale.setScalar(Math.sin(Math.PI*Math.min(1,u*1.1))*1.1+.001)});
 drops.forEach((q,i)=>{const u=(rt-(drops.t??-9))/.55;q.visible=u>0&&u<1;if(q.visible){const an=i*2.4,p=drops.p,r=drops.r;q.position.set(p.x+Math.cos(an)*u*r*2.6,p.y+Math.sin(an)*u*r*2.6-u*u*.14,p.z+.05+u*.12);q.scale.setScalar(1-u*.8)}})}
/* a chore was done in this room */
D.pop=k=>{if(!D.on||!B?.bub[k]||calmMotion())return;const x=B.bub[k];if(x.on>.2){popAt(x.b.position.clone(),.15);hurry(1)}};
D.party=()=>{party=now()};

/* ================= the camera ================= */
const fitD=(w,h)=>Math.max(w/(.4618*cam.aspect),h/.4618),mixP=(a,b,k)=>{const o={};for(const q in a)o[q]=q==='d'?Math.exp(Math.log(a.d)*(1-k)+Math.log(b.d)*k):a[q]+(b[q]-a[q])*k;return o};
const aim=p=>{cam.fov=26;cam.position.set(p.tx+Math.sin(p.y)*p.d,p.cy,p.tz+Math.cos(p.y)*p.d);cam.lookAt(p.tx,p.ty,p.tz)};
const homeP=()=>{const y=B.yKey.length>4?.34:0,hi=B.ch[1]+.5,lo=-.5-y,h=hi-lo;return{y:-.26+drag,d:fitD(B.wB*2+1.05,h)+.6,tx:0,ty:(hi+lo)/2,tz:0,cy:(hi+lo)/2+.75}},roomP=k=>({y:drag*.35,d:fitD(1.75,1.5),tx:B.pos[k].x,ty:B.pos[k].y+.55,tz:0,cy:B.pos[k].y+.82});
const tP=()=>({y:.32,d:fitD(B.wB*2+1.8,B.ch[1]+1.9),tx:0,ty:B.top*.5+1.05,tz:0,cy:B.top*.5+1.7}),dP=()=>({y:-.1,d:fitD(1.22,1.75),tx:B.DX,ty:.62,tz:FZ,cy:.78}),gP=()=>({y:-.1,d:fitD(1.5,1.32),tx:B.DX,ty:.56,tz:FZ,cy:.72});
let zk=0,zP=null;
function stepHome(rt,dt){root.classList.toggle('in3',!!room);B.fL.visible=B.fR.visible=knock.visible=false;const to=room&&B.pos[room]?1:0;zk+=(to-zk)*(calmMotion()?1:Math.min(1,dt*7));if(Math.abs(to-zk)>.002)hurry(.1);if(to)zP=room;let p=homeP();if(zP&&B.pos[zP]&&zk>.002)p=mixP(p,roomP(zP),ez(zk));aim(p);alive(rt,dt,1);live(rt,dt)}

/* ================= the opening: the whole house, down to the door with the bubble, everyone waves, and the front swings open.
   The last picture is already the home screen. Signed out, it waits at the door until someone comes in ================= */
const DO=3.35,PB=4.95,END=6.9,KN=[2.35,2.72,3.05],WAIT=2.0;let op=null;
function stepOpen(rt,dt){let t=rt-op.t0;const out=gated&&!op.in;
 if(out&&t>WAIT){op.t0=rt-WAIT;t=WAIT}if(!out&&!ready&&!op.in&&t>3.08){op.hold=(op.hold||0)+dt;op.t0=rt-3.08;t=3.08}
 const k1=ez((t-.75)/1.75),k2=ez((t-PB)/1.75);let p=mixP(tP(),out||op.gate?mixP(gP(),dP(),op.gate?ez((t-DO+.3)/1):0):dP(),out?ez((t-.3)/1.6):op.gate?1:k1);p.y+=Math.sin(Math.min(t,2)*.8)*.05;p=mixP(p,homeP(),k2);aim(p);
 const o=t-DO,b=o<=0?0:o<.3?ez(o/.3)*.12:.12+back((o-.3)/1.0)*2.0,bub=!gated&&!op.gate,kn=!bub?0:op.hold&&t>=3.07?Math.max(0,Math.sin(op.hold*7)):KN.reduce((s,x)=>s+Math.max(0,1-Math.abs(t-x)/.08),0);B.door.rotation.y=b-kn*.012;
 const w=ez((t-PB-.1)/1.25),f=clamp((t-PB-1.05)/.55);for(const[g,s]of[[B.fL,-1],[B.fR,1]]){g.visible=f<1;g.rotation.y=s*w*2.05;g.scale.x=1-ez(f)*.998}
 knock.visible=bub&&t<3.2;if(knock.visible){const u=ez((t-.25)/1.9),X=B.DX,A=[B.ch[0],B.ch[1]+.1,-.1],C1=[X+2,B.top+1,1.9],D1=[X+.6,1.5,1.6],Z=[X-.03,.27,FZ+.17],q=A.map((v,i)=>v*(1-u)**3+3*C1[i]*u*(1-u)**2+3*D1[i]*u*u*(1-u)+Z[i]*u**3);knock.position.set(q[0]+Math.sin(t*3)*.05*(1-u),q[1]+Math.sin(t*4)*.02,q[2]-kn*.07);const s=ez((t-.1)/.4)*(1+kn*.05);knock.scale.set(s,s,s*(1-kn*.22))}
 if(bub&&t>=3.2&&!op.p){op.p=1;popAt(knock.position.clone(),.105)}
 alive(rt,dt,ez((t-PB-1.35)/.4));
 /* the first few stand at the door and wave, then each hops to where they are now; the others appear there */
 live(rt,dt,t<PB+1.6?{ry:0,mode:o>.2&&o<1.5?'jump':o>=1.5?'wave':''}:null);const l=[...figs.values()].sort((a,b)=>(b.m.id===me()?.id)-(a.m.id===me()?.id)),grow=l.filter(f=>f.m.kind==='adult').slice(0,2),kid=l.filter(f=>!grow.includes(f)&&f.m.kind!=='pet').slice(0,grow.length<2?2:1),an=l.find(f=>f.m.kind==='pet'),front=[...grow,...kid].slice(0,3);if(front.length===1)front.unshift(null);
 for(const f of figs.values()){f.bl&&(f.bl.visible=false);let i=front.indexOf(f);if(f===an)i=3;const k=ez((t-PB-.55-Math.max(0,i)*.13)/.8),g=f.g,home3=g.position.toArray(),rz=g.rotation.z;if(i<0){const u=(t-PB-1-(f.i%5)*.1)/.5;g.visible=u>0;g.scale.setScalar(f.s*Math.max(.001,back(u)));continue}let a=ATD[i];if(front[0]===null&&i===1)a=[0,.02,.24,0];const h=Math.sin(Math.PI*k);g.position.set(B.DX+a[0]+(home3[0]-B.DX-a[0])*k,a[1]+(home3[1]-a[1])*k+h*.42,a[2]+(home3[2]-a[2])*k+h*.75);g.rotation.set(0,a[3]*(1-k),rz*k);g.scale.setScalar(f.s*.96+f.s*.04*k);g.visible=t>DO-.2}
 zs.forEach(z=>z.visible=false);const sp=$('#splash');sp?.classList.toggle('ttl',t>.15&&t<1.45&&!op.gate);
 if(sp&&out){sp.remove();op.sp=0}if(op.sp&&!sp&&!out)return finish();if(t>END)finish()}
let rise=0;
function finish(){op=null;D.busy=false;$('#splash')?.remove();root.classList.remove('opn');root.classList.add('rise3');rise=1;setTimeout(()=>{rise=0;root.classList.remove('rise3');size()},1000);size();dirty=true}
const root=document.documentElement;
D.open=()=>{D.busy=true;op={t0:now(),sp:1};root.classList.add('opn');const sp=$('#splash');sp.classList.add('d3s');sp.onclick=()=>D.skip();size();dirty=true};
D.skip=()=>{if(op&&ready&&!(gated&&!op.in)&&now()-op.t0<PB)op.t0=now()-PB};
/* the sign-in page stands at the door */
D.gate=on=>{if(!D.on)return;if(on&&!ready){if(!op){D.busy=true;op={t0:now()-WAIT,gate:1};root.classList.add('opn')}size()}else if(!on&&op&&!op.in){op.in=op.gate=1;op.t0=now()-DO+.2;scrollTo(0,0);size()}};
addEventListener('pointerdown',()=>{if(op?.in)D.skip()});

/* ================= the jar ================= */
let J=null;
function jarScene(){if(J)return;J=new T.Scene();J.environment=E;J.sun=sunLight(J,-3,6,5,3.4,1024);J.sun.target.position.set(0,1,0);
 const gl=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.03,transparent:true,opacity:.17,clearcoat:1,envMapIntensity:2.6,side:T.DoubleSide,depthWrite:false}),j=lathe([[.001,.0],[.78,.0],[.9,.05],[.95,.2],[.95,1.55],[.88,1.82],[.68,1.98],[.66,2.1]],gl);j.castShadow=false;j.renderOrder=6;const rim=mesh(new T.TorusGeometry(.67,.035,14,60),gl,0,2.1,0);rim.rotation.x=Math.PI/2;rim.castShadow=false;
 J.band=mesh(new T.TorusGeometry(.962,.018,10,80),mat('#ffc61a',{roughness:.4}),0,1.72,0);J.band.rotation.x=Math.PI/2;J.band.castShadow=false;J.add(j,rim,cyl(.68,.63,.27,new T.MeshStandardMaterial({color:'#cf9a63',roughness:.95,bumpMap:bump,bumpScale:2}),0,2.24,0,48),J.band,lathe([[.001,.0],[2.7,-.02],[3.2,-.12],[3.2,-.6],[.001,-.6]],mat('#79c46f')));
 /* where they rest, lowest first, so a jar that is half full is filled from the bottom */
 const N=92,P=[...Array(N)].map((_,i)=>({r:.138+((i*7)%11)*.0085,x:Math.cos(i*2.4)*.45,z:Math.sin(i*2.4)*.45,y:.3+i*.06}));for(let s=0;s<330;s++){for(const p of P)p.y-=.016;for(let it=0;it<3;it++){for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const A=P[a],Q=P[b],dy=Q.y-A.y;if(dy>.5||dy<-.5)continue;const dx=Q.x-A.x,dz=Q.z-A.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01,o=(A.r+Q.r)*1.01-d;if(o>0){const k=o/d/2;A.x-=dx*k;A.y-=dy*k;A.z-=dz*k;Q.x+=dx*k;Q.y+=dy*k;Q.z+=dz*k}}for(const p of P){const q=Math.hypot(p.x,p.z),m=.91-p.r;if(q>m){p.x*=m/q;p.z*=m/q}p.y=Math.max(p.y,p.r+.03)}}}
 J.P=P.sort((a,b)=>a.y-b.y);const g=new T.SphereGeometry(1,26,18);J.d=new T.InstancedMesh(g,depthOnly,N);J.b=new T.InstancedMesh(g,jarBubble('#ffffff'),N);J.b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);J.d.renderOrder=2;J.b.renderOrder=3;J.d.frustumCulled=J.b.frustumCulled=false;J.add(J.d,J.b);J.n=0;J.born=[];J.key='';J.pz=0;env3(J)}
D.jar=(p,share,cols)=>{if(!D.on)return;jarScene();const N=J.P.length,n=Math.min(N,share>0?Math.max(1,Math.round(N*Math.min(1,share))):0),c=new T.Color(),t=now(),fresh=J.gone!==false;
 for(let i=0;i<n;i++){if(i>=J.n||fresh)J.born[i]=t+(fresh?i*.018:(i-J.n)*.09)+.1;c.setStyle(cols[i%cols.length]||'#8fd8f7',T.LinearSRGBColorSpace);J.b.instanceColor.setXYZ(i,c.r,c.g,c.b)}J.n=n;J.gone=false;J.b.instanceColor.needsUpdate=true;
 const l=living(),k=JSON.stringify(l.map(keyOf));if(k!==J.key){J.key=k;(J.l||[]).forEach(f=>drop(f.g));const ppl=l.filter(m=>m.kind!=='pet').slice(0,8),an=l.filter(m=>m.kind==='pet').slice(0,2);J.l=[...ppl.map((m,i)=>{const s=i%2?1:-1,r=i>>1,kid=m.kind==='child';return[m,s*(1.36+r*.46),kid?.5:-.1-r*.12,-s*.35]}),...an.map((m,i)=>[m,i?1.62:-1.62,.95,i?-.5:.5])].map(([m,x,z,ry])=>{const g=make(m);J.add(at(g,x,0,z,ry,m.kind==='pet'?.72:.82*sizeOf(m)));env3(g);return{g,m}});J.wide=Math.max(3.95,2*(1.36+((ppl.length-1)>>1)*.46)+1)}
 const pk=p?p.id+p.pic:'';if(pk!==J.pk){J.pk=pk;J.pt=t;if(p){J.pz&&drop(J.pz);J.pz=at(prize3(p.pic),-.92,0,1.02,.28,.82);J.add(J.pz);env3(J.pz)}}J.has=!!p;hurry(2.5);dirty=true};
function stepJar(rt,dt){const d=fitD(J.wide,2.95);aim({y:drag,d,tx:0,ty:1.3+d*.012,tz:0,cy:1.95});const calm=calmMotion();J.l.forEach((f,i)=>{const m=f.m.kind==='pet'?'':Math.sin(rt*.6+i*2.1)>.72?'wave':'';f.g.tick(rt+i,calm?'':m,'hop',calm)});
 const u=(rt-J.pt)/.5,pk=J.has?back(u):1-ez(u*2);J.band.visible=pk>.01;J.band.scale.setScalar(Math.max(.001,.7+.3*pk));if(J.pz){J.pz.visible=pk>.01;J.pz.scale.setScalar(Math.max(.001,.82*pk))}
 const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();for(let i=0;i<J.n;i++){const p=J.P[i],u=calm?1:clamp((rt-J.born[i])/1.5),k=(1-u)**2.2,w=.004+k*.16,b=1+Math.sin(rt*2.6+i*1.9)*.012,r=u>0?p.r:0;v.set(p.x*(1-k*.7)+Math.sin(rt*1.3+i*1.7)*w,p.y+k*(2.3-p.y*.4)+Math.sin(rt*1.5+i*2.3)*.006,p.z*(1-k*.7)+Math.cos(rt*1.1+i)*w);s.set(r*b,r*(2-b),r);m.compose(v,q,s);J.b.setMatrixAt(i,m);J.d.setMatrixAt(i,m)}J.b.count=J.d.count=J.n;J.b.instanceMatrix.needsUpdate=J.d.instanceMatrix.needsUpdate=true}
/* what it is all for: pizza and a gift are made of clay, the rest is a picture on a stand */
const gift=(()=>{ const gift=(w,h,a,b)=>{const g=G(box(w,h,w,a,0,h/2,0,.02),box(w*.2,h+.012,w+.012,b,0,h/2,0,.01),box(w+.012,h+.012,w*.2,b,0,h/2,0,.01));for(const q of[-1,1]){const t=mesh(new T.TorusGeometry(w*.15,w*.045,10,24),b,q*w*.14,h+w*.12,0);t.rotation.z=q*.6;g.add(t)}return g};return gift})();
function board(k){const g=G(box(.72,.66,.05,'#fffaf0',0,.62,0,.05),cyl(.025,.03,.36,'#b9763e',0,.17,-.02,12)),m=new T.MeshStandardMaterial({transparent:true,roughness:.6}),p=mesh(new T.PlaneGeometry(.52,.52),m,0,.62,.03);p.castShadow=false;m.visible=false;g.add(p);const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(im,0,0,256,256);m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.visible=true;m.needsUpdate=true;dirty=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-11 -11 22 22">${PIC[k]||PIC.gift}</svg>`);return g}
function prize3(k){if(k==='pizza'){const pizza=new T.Group();{const p=new T.Group();p.add(cyl(.42,.42,.05,'#e0a558',0,0,0,48),cyl(.37,.37,.05,mat('#ffd261',{roughness:.5}),0,.016,0,48));const cr=mesh(new T.TorusGeometry(.395,.045,12,48),'#d18f45',0,.02,0);cr.rotation.x=Math.PI/2;p.add(cr);for(let i=0;i<8;i++){const a=i*.785+.3,r=i%2?.24:.13;p.add(cyl(.062,.062,.02,'#d9503f',Math.cos(a)*r*1.05,.05,Math.sin(a)*r*1.05,20))}for(let i=0;i<7;i++)p.add(sph(.022,'#4c9a4f',Math.cos(i*2.4+1)*.27,.052,Math.sin(i*2.4+1)*.27,1.5,.5,1));p.rotation.x=1.12;p.position.y=.4;pizza.add(p); }return pizza}if(k==='gift')return at(gift(.55,.45,'#0fb3a2','#ffd23f'),0,0,0);return board(k)}

/* ================= events: everything that is ready lights a candle on the cake ================= */
let V=null;
function cakeScene(){if(V)return;V=new T.Scene();V.environment=E;V.sun=sunLight(V,-3,6,5,3,1024);V.sun.target.position.set(0,.7,0);V.add(lathe([[.001,.0],[2.7,-.02],[3.2,-.12],[3.2,-.6],[.001,-.6]],mat('#79c46f')));
{const pk='#ff9dbd',cr='#fff6ea',c=new T.Group();c.add(cyl(.95,.7,.05,'#ffffff',0,.27,0,60),cyl(.16,.3,.26,'#ffffff',0,.13,0,40),lathe([[.001,.3],[.72,.3],[.75,.34],[.75,.68],[.71,.73],[.001,.74]],pk),lathe([[.001,.73],[.46,.73],[.49,.77],[.49,1.05],[.45,1.1],[.001,1.11]],cr));
 for(let i=0;i<20;i++){const a=i/20*6.283;c.add(sph(.06,cr,Math.cos(a)*.76,.32,Math.sin(a)*.76))}for(let i=0;i<15;i++){const a=i/15*6.283;c.add(sph(.05,pk,Math.cos(a)*.5,.755,Math.sin(a)*.5))}for(let i=0;i<14;i++){const a=i/14*6.283;c.add(sph(.05,cr,Math.cos(a)*.69,.74-(i%2)*.09,Math.sin(a)*.69,1,1.5,1))}
 for(let i=0;i<9;i++){const a=i/9*6.283+.2;c.add(sph(.062,mat('#e8493c',{roughness:.3}),Math.cos(a)*.37,1.145,Math.sin(a)*.37,1,1.15,1),sph(.026,'#4c9a4f',Math.cos(a)*.37,1.21,Math.sin(a)*.37,1.4,.5,1.4))}
 squash(c);V.add(c);V.cake=c}
 V.add(at(gift(.5,.4,'#36a59f','#ffd23f'),1.18,0,.35,.4),at(gift(.36,.3,'#9b6be0','#ffffff'),.98,0,.88,-.3));V.c=new T.Group();V.add(V.c);V.fl=[];V.key='';env3(V)}
D.cake=(e,l)=>{if(!D.on)return;cakeScene();const t=now(),n=Math.min(12,l.length),k=(e?.id||'')+n;if(k!==V.key){V.key=k;V.c.clear();V.fl=l.slice(0,n).map((x,i)=>{const two=n>5,r=two?.27:0,a=i/n*6.283,X=two?Math.sin(a)*r:(i-(n-1)/2)*.14,Z=two?Math.cos(a)*r*.8:i%2?.06:-.06;V.c.add(cyl(.026,.026,.27,['#58b7e6','#ffd23f','#9b6be0','#ff7fa5'][i%4],X,1.24,Z,14),cyl(.005,.005,.04,'#333',X,1.39,Z,6));const f=sph(.034,new T.MeshStandardMaterial({color:'#ffe9a8',emissive:'#ffab2e',emissiveIntensity:1.8}),X,1.445,Z,.8,1.6,.8);f.castShadow=false;f.on=!!x.done;f.at=x.done?t:-9;V.c.add(f);return f});env3(V.c)}
 V.fl.forEach((f,i)=>{const d=!!l[i].done;if(d!==f.on){f.on=d;f.at=t;hurry(1)}});
 /* everybody at home stands around the cake, children in front, the pets by their side */
 const l3=living(),ppl=l3.filter(m=>m.kind!=='pet').sort((a,b)=>(a.kind!=='child')-(b.kind!=='child')).slice(0,8),an=l3.filter(m=>m.kind==='pet').slice(0,2),pk=[...ppl,...an].map(keyOf).join();
 if(pk!==V.pk){V.pk=pk;(V.l||[]).forEach(f=>drop(f.g));V.l=[...ppl.map((m,i)=>{const s=i%2?1:-1,q=i>>1;return[m,s*(1.3+q*.42),(s<0?.2:-.3)-q*.22,-s*.35]}),...an.map((m,i)=>[m,i?1.62:-1.02,i?.75:1,i?-.4:.4])].map(([m,x,z,ry])=>{const g=make(m);V.add(at(g,x,0,z,ry,m.kind==='pet'?.72:m.kind==='child'?.62:.74));env3(g);return{g,m}});V.wide=Math.max(3.5,2*(1.3+((ppl.length-1)>>1)*.42)+.9)}dirty=true};
function stepCake(rt){aim({y:drag*.9-.05,d:fitD(V.wide,2.45),tx:0,ty:.78,tz:0,cy:1.6});const all=V.fl.length&&V.fl.every(f=>f.on),calm=calmMotion();V.l.forEach((f,i)=>f.g.tick(rt+i,calm||f.m.kind==='pet'?'':all||Math.sin(rt*.7)>.7?'wave':'','hop',calm));V.fl.forEach((f,i)=>{const o=rt-f.at,s=f.on?back(o/.35):1-ez(o/.2);f.visible=s>.02;f.scale.set(.8*s,1.6*s*(1+(calm?0:Math.sin(rt*9+i*2)*.09)),.8*s)})}

/* ================= light by the real hour ================= */
const DAY={dawn:['#ffd8b6',1.75,.8,.78],morning:['#fff1da',2.15,.9,.86],day:['#fff1da',2.15,.9,.86],golden:['#ffcb8f',2.05,.8,.8],dusk:['#b3a0ff',1.0,.6,.55],night:['#8c9cff',.75,.5,.42]};let part='',eI=.86;
/* the one figure on the studio's stage, drawn live and sharp: null when the studio is closed */
let S3=null;
const env3=s=>s.traverse(q=>{const m=q.material;if(m?.isMeshStandardMaterial){m.e0??=m.envMapIntensity;m.envMapIntensity=(m.isMeshPhysicalMaterial?m.e0:1)*eI}});
D.light=()=>{if(!D.on)return;const p=root.dataset.part||'day';if(p===part)return lamps();part=p;const[c,i,f,e]=DAY[p],dark=p==='dusk'||p==='night';for(const s of[hSun,J?.sun,V?.sun])if(s){s.color.set(c);s.intensity=i}hFill.intensity=f;eI=e;for(const s of[H,J,V])s&&env3(s);env3(snapS);glow.emissiveIntensity=dark?1.5:.28;RL.forEach(l=>l.visible=dark);PL.visible=dark;PL.intensity=dark?2.2:0;lamps();dirty=true};
/* after dark, a room with nobody awake in it is dim */
function lamps(){const dark=part==='dusk'||part==='night',h=new Date().getHours(),late=part==='night'&&(h>=21||h<6),busy=new Set([...folk.at.values()].filter(s=>!s.nap).map(s=>s.room));RL.forEach(l=>l.want=!dark||!l.k?0:late&&!busy.has(l.k)?.45:1.9);if(B?.clouds)B.clouds.visible=!dark}

/* ================= pictures of people and rooms for the rest of the app ================= */
const snapS=new T.Scene();let snapL,thumbs={};const shots=new Map(),c2=new T.PerspectiveCamera(22,1,.1,40);
function snap(w,h){const rt=new T.WebGLRenderTarget(w,h,{samples:4,colorSpace:T.SRGBColorSpace});rt.isXRRenderTarget=true;rt.texture.internalFormat='RGBA8';c2.aspect=w/h;c2.updateProjectionMatrix();if(!snapL){snapS.add(new T.AmbientLight('#fff',.35));snapL=sunLight(snapS,-3,5,5,2,1024);snapS.environment=E}snapL.shadow.needsUpdate=true;const p=root.dataset.part;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(snapS,c2);const b=new Uint8Array(w*h*4);R.readRenderTargetPixels(rt,0,0,w,h,b);R.setRenderTarget(null);rt.dispose();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4,j=(y*w+x)*4,a=b[i+3];o[j+3]=a;if(a){const k=255/a;o[j]=b[i]*k;o[j+1]=b[i+1]*k;o[j+2]=b[i+2]*k}}g.putImageData(im,0,0);dirty=true;return c.toDataURL('image/png')}
/* they are always lit by day, whatever the hour */
const byDay=f=>{const e=eI;eI=.86;env3(snapS);const r=f();if(e!==.86){eI=e;env3(snapS)}return r};
const keep=(k,f)=>{let v=shots.get(k);if(v===undefined){v=f();if(shots.size>320)shots.delete(shots.keys().next().value);shots.set(k,v)}return v};
const FRAME={p:[1.5,2.3,-.07],a:[1.3,1.15,-.06]};
D.person=(m,joy)=>{const P=m.kind==='pet',k=(joy?'j':'s')+keyOf(m);return keep(k,()=>byDay(()=>{const g=make(m),[w,h,y]=FRAME[P?'a':'p'];g.tick(1,joy&&!P?'jump':'','wiggle',1);if(joy&&!P)g.children.forEach(q=>q.rotation.z=0);g.rotation.y=P?.5:.12;snapS.add(g);c2.fov=2*Math.atan(h/2/9)*57.2958;c2.position.set(0,y+h/2+.7,9);c2.lookAt(0,y+h/2,0);const u=snap(P?300:290,P?265:445);drop(g);return u}))};
D.figure=(m,joy)=>{const P=m.kind==='pet',[w,h,y]=FRAME[P?'a':'p'],s=P?33:32.5*sizeOf(m);return`<ellipse rx="${P?10:9*sizeOf(m)}" ry="1.600" fill="#000" opacity=".14"/><g class="fl2 hm"><image x="${(-w/2*s).toFixed(2)}" y="${(-(h+y)*s).toFixed(2)}" width="${(w*s).toFixed(2)}" height="${(h*s).toFixed(2)}" href="${D.person(m,joy)}"/></g>`};
D.face=m=>keep('f'+keyOf(m),()=>byDay(()=>{const g=make(m),P=m.kind==='pet';g.tick(1,'','',1);g.rotation.y=P?.35:.1;snapS.add(g);const y=P?g.tall*.68:1.36,r=P?.36:.44;c2.fov=2*Math.atan(r/6)*57.2958;c2.position.set(0,y+.35,6);c2.lookAt(0,y,0);const u=snap(270,270);drop(g);return u}));
/* the small pictures of the choices in the studio: the same clay, a closer look at the part being chosen. [middle, half height, turn] */
const PART={face:[1.36,.33,.1],eyes:[1.395,.1,.0],lashes:[1.4,.1,0],brows:[1.42,.12,0],nose:[1.345,.19,.35,.07],mouth:[1.3,.13,0],beard:[1.27,.29,.2],glasses:[1.39,.17,.1],marks:[1.35,.21,.15],hair:[1.27,.52,.25],hat:[1.47,.46,.2],top:[.86,.36,.15],bottom:[.38,.42,.15],shoes:[.1,.2,.5],acc:[.95,.9,.2],tool:[.75,.8,-.75,-.42],dance:[.98,1.12,.1]},NEAR={earrings:[1.33,.34,.35],hoops:[1.33,.34,.35],aid:[1.35,.34,-.5],clip:[1.4,.34,-.35],pearls:[1.2,.4,.1],necklace:[1.12,.32,.1],bowtie:[1.15,.36,.1],scarf:[1.08,.42,.1],medal:[.98,.4,.1],watch:[.72,.34,.15,.2],gloves:[.72,.45,.1],apron:[.75,.5,.1],belt:[.7,.36,.1],handbag:[.55,.45,.15,.2],parrot:[1.15,.45,.1,.1],balloon:[1.25,.85,.1,.1],bag:[.95,.6,2.6],cape:[.8,.8,2.6],wings:[1,.6,2.8]};
D.part=(m,f,w,h)=>keep([f,w,h,keyOf(m)].join(),()=>byDay(()=>{const g=make(m),P=m.kind==='pet',[y,r,a,x=0]=P?[g.tall*.56,.52,.5]:f==='acc'&&NEAR[m.look.acc[0]]||PART[f]||[.83,.93,.12];g.tick(1,f==='dance'?'jump':f==='tool'?'work':'',lookOf(m).dance,1);g.rotation.y=a;if(f==='build'||f==='tall')g.scale.setScalar(sizeOf(m)/.95);snapS.add(g);c2.fov=2*Math.atan(r/6)*57.2958;c2.position.set(x,y+(f==='shoes'?1.6:.3),6);c2.lookAt(x,y,0);const u=snap(w,h);drop(g);return u}));
/* ================= the studio's stage ================= */
D.stage=el=>{if(el){if(!D.on||S3)return;const s=new T.Scene();s.environment=E;s.add(new T.AmbientLight('#fff',.35));s.sun=sunLight(s,-3,5,5,2,1024);const f=new T.Mesh(new T.CircleGeometry(.36,40),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.13,depthWrite:false}));f.rotation.x=-Math.PI/2;f.scale.y=.6;f.position.y=-.004;s.add(f);S3={el,s,f,yaw:.12,to:.12,cam:null,pose:''};el.append(cv);size()}
 else if(S3){if(S3.g)drop(S3.g);S3=null;st.insertBefore(cv,sayBox);cw=0;[H,J,V].forEach(s=>s&&env3(s));size()}};
D.dress=(m,zoom)=>{if(!S3)return;const k=keyOf(m);if(k!==S3.key){S3.key=k;if(S3.g)drop(S3.g);S3.g=make(m);S3.g.scale.setScalar(m.kind==='pet'?1:sizeOf(m));S3.s.add(S3.g)}S3.m=m;S3.zoom=zoom;hurry(.8);dirty=true};
D.pose=p=>{if(S3){S3.pose=p||'';hurry(p?2:.3)}};D.turn=d=>{if(S3){S3.to+=d;hurry(.4)}};
function stepStudio(rt,dt){const{g,m,zoom='full'}=S3;if(!g)return;const e=eI;eI=.86;env3(S3.s);eI=e;const P=m.kind==='pet',s=P?1:sizeOf(m),kid=m.kind==='child',[y,h,w]=P?[.42,1.3,1.2]:zoom==='head'?[1.33*s,1.12*s,1.0*s]:kid?[.62,1.6,.9]:[.9,2.12,1.1],asp=cw/ch,H1=Math.max(h,w/asp),c=S3.cam||=[y,H1],q=calmMotion()?1:1-Math.exp(-dt*9);c[0]+=(y-c[0])*q;c[1]+=(H1-c[1])*q;S3.yaw+=(S3.to-S3.yaw)*(1-Math.exp(-dt*16));if(Math.abs(y-c[0])+Math.abs(H1-c[1])+Math.abs(S3.to-S3.yaw)>.004)hurry(.1);
 const[mode,d]=S3.pose.split(' ');g.tick(rt,mode,(d||'d-hop').slice(2),calmMotion());g.rotation.y=(P?.4:0)+S3.yaw;g.position.y=P?g.up||0:0;S3.f.scale.set((P?.9:1)*s,.6*s,1);cam.clearViewOffset();cam.aspect=asp;cam.fov=22;const D1=c[1]/2/Math.tan(.19199);cam.position.set(0,c[0]+D1*.07,D1);cam.lookAt(0,c[0],0);cam.updateProjectionMatrix();S3.s.sun.shadow.needsUpdate=true;R.render(S3.s,cam)}
D.room=k=>thumbs[k]||=byDay(()=>{const g=new T.Group();g.mess=new T.Group();fit3[k](g);mess[k](g);g.add(g.mess);squash(g);snapS.add(g);env3(g);c2.fov=22;c2.position.set(-.8,1.35,3.7);c2.lookAt(0,.46,0);const u=snap(330,276);drop(g);return u});
D.home=()=>keep('h'+houseKey,()=>{const v=[B.fL,B.fR,knock,B.sock,...[...figs.values()].map(f=>f.g)],w=v.map(q=>q.visible),s=[...Object.values(B.bub).map(x=>x.b),...Object.values(B.mess).map(x=>x.g)],sw=s.map(q=>q.visible),dv=B.discs.visible,av=B.att.visible;v.concat(s).forEach(q=>q.visible=false);B.discs.visible=false;B.att.visible=true;const h=B.ch[1]+.75,tw=B.wB*2+1.6,px=1000;snapS.add(house);c2.fov=2*Math.atan(h/2/14)*57.2958;c2.position.set(-3.4,B.top*.5+2.2,13.4);c2.lookAt(0,h/2-.35,0);const u=byDay(()=>snap(px,Math.round(px*h/tw)));H.add(house);v.forEach((q,i)=>q.visible=w[i]);s.forEach((q,i)=>q.visible=sw[i]);B.discs.visible=dv;B.att.visible=av;env3(house);return u});

/* ================= what they say, over their heads ================= */
let talk=null;D.say=(id,html,cls='')=>{if(!html){if(!id||talk===id){talk=null;sayBox.hidden=true}return}talk=id;sayBox.className='say3 '+cls;sayBox.innerHTML=html;sayBox.hidden=false;const m=memberOf(id);sayBox.style.setProperty('--c',safe(m?.color,'#0ea5e9'));dirty=true};
function putSay(){if(!talk)return;const f=figs.get(talk);if(!f||op){sayBox.hidden=true;return}const v=new T.Vector3(f.g.position.x,f.g.position.y+f.top+.05,f.g.position.z).project(cam),x=(v.x+1)/2*cw,y=(1-v.y)/2*ch,w=sayBox.offsetWidth;sayBox.style.visibility=x<0||x>cw||y>ch-50?'hidden':'';const l=clamp(x-w/2,6,cw-w-6);sayBox.style.transform=`translate(${l.toFixed(1)}px,${(y-sayBox.offsetHeight-9).toFixed(1)}px)`;sayBox.style.setProperty('--x',clamp(x-l,16,w-16).toFixed(1)+'px')}

/* ================= the canvas, its size and its share of the page ================= */
const wide=()=>innerWidth>=900;let box0=null;
const secOf=()=>$('#'+tab+' .sky');
/* [x, y, w, h] of the free sky under the words, measured with the page at its top */
function region(v){const s=v==='gate'?null:secOf();if(v==='gate'){const h=innerHeight;return wide()?[0,110,innerWidth,h*.46-110]:[0,96,innerWidth,Math.max(150,h*.43-96)]}
 const b=s.getBoundingClientRect(),t=[...s.querySelectorAll('.hello,.jw')].at(-1).getBoundingClientRect(),y0=b.top,stick=v==='home'&&wide(),y=t.bottom-(stick?0:y0)-14;if(stick)return[b.left,t.bottom,b.width,innerHeight-t.bottom-10];return[0,y,innerWidth,b.height-y-14]}
function size(){if(!D.on)return;if(S3){const w=S3.el.clientWidth,h=S3.el.clientHeight;if(w&&h&&(w!==cw||h!==ch)){cw=w;ch=h;R.setPixelRatio(Math.min(3,devicePixelRatio||1));R.setSize(w,h,false)}dirty=true;return}const full=!!op||rise,v=op?.gate&&!op.in?'gate':tab;if(!['home','score','events'].includes(tab)&&!op){st.style.visibility='hidden';return}
 box0=region(v==='gate'?'gate':v==='shop'?'home':v);D.g0=op?region('gate'):null;const w=innerWidth,h=Math.round(full||tab==='home'&&wide()?innerHeight:secOf().offsetHeight+44);if(w!==cw||h!==ch){cw=w;ch=h;st.style.height=h+'px';R.setPixelRatio(pr);R.setSize(w,h,false)}st.style.visibility='';dirty=true}
D.size=size;
D.ready=()=>!!B;D.balls=q=>q>0?Math.max(1,Math.round(92*Math.min(1,q))):0;
D.view=()=>{if(!D.on)return;root.classList.toggle('d3',!lite());sayBox.style.display=tab==='home'?'':'none';if(lite()){st.style.visibility='hidden';return}if(D.tab!==tab){D.tab=tab;drag=goal=vel=0;if(J&&tab!=='score')J.gone=true}size()};
const low=Math.min(1.5,devicePixelRatio||1);let bad=0,nf=0,lt=0,sum=0,cnt=0,last=0,shN=0,hid=true;
/* the sharpness steps down by itself on a slow phone */
function pace(){const n=performance.now(),d=n-lt;lt=n;if(d<140){sum+=d;if(++cnt===40){if(sum/cnt>22&&pr>low&&!S3){pr=Math.max(low,pr-.25);R.setPixelRatio(pr);R.setSize(cw,ch,false);dirty=true}sum=cnt=0}}else sum=cnt=0}
const shown=()=>!document.hidden&&(!!S3||!lite()&&(op||['home','score','events'].includes(tab)&&(wide()&&tab==='home'||scrollY<ch-40)&&!$('#dlg').open&&!$('#studio')?.open&&!$('#recap')&&!$('#yay')));
function frame(force){const rt=now(),dt=Math.min(.05,rt-last);last=rt;if(S3)return stepStudio(rt,dt);const v=op?'open':tab;if(!B&&(v==='open'||v==='home'))return;turn(dt);let g=box0;
 if(op){const full=[0,0,cw,ch],t=rt-op.t0;if(op.gate)g=mixv(D.g0,mixv(full,box0,ez((t-PB)/1.75)),op.in?ez((t-DO+.2)/.9):0);else if(gated)g=mixv(full,D.g0,ez((t-.3)/1.6));else g=mixv(full,box0,ez((t-PB)/1.75))}
 cam.clearViewOffset();cam.aspect=g[2]/g[3];let sc=H,sl=hSun;if(v==='open')stepOpen(rt,dt);else if(v==='home')stepHome(rt,dt);else if(v==='score'){if(!J)return;stepJar(rt,dt);sc=J;sl=J.sun}else if(v==='events'){if(!V)return;stepCake(rt);sc=V;sl=V.sun}else return;
 if(op===null&&v==='open'){dirty=true;return frame()}
 for(const l of RL)l.intensity+=((l.want||0)-l.intensity)*Math.min(1,dt*3);
 cam.setViewOffset(g[2],g[3],-g[0],-g[1],cw,ch);cam.updateProjectionMatrix();if(shN++%2===0||force)sl.shadow.needsUpdate=true;R.render(sc,cam);if(v==='home')putSay()}
function loop(){requestAnimationFrame(loop);nf++;const s=shown();if(s===hid){hid=!s;if(s){dirty=true;last=now()}st.style.visibility=s||$('#dlg').open||$('#recap')||$('#yay')?'':'hidden'}if(!s){lt=0;return}const n=now(),quick=op||grab||Math.abs(vel)>.01||n<fast;if(!dirty&&!quick&&(calmMotion()?nf%30:nf%2))return;if(quick)pace();else lt=0;const f=dirty;dirty=false;try{frame(f);bad=0}catch(e){console.error(e);/* never leave anyone in front of an empty sky */if(++bad>2)D.lost()}}

/* ================= turning the house with a finger. Up and down belongs to the page (touch-action: pan-y), sideways to the house ================= */
let drag=0,vel=0,goal=0,grab=null;const lim=()=>tab==='home'?[-.65,1.1]:[-1.2,1.2],soft=g=>{const[a,b]=lim();return g<a?a-(1-Math.exp((g-a)*2.5))*.16:g>b?b+(1-Math.exp((b-g)*2.5))*.16:g};
function turn(dt){if(!grab){goal+=vel*dt;vel*=Math.exp(-dt*4.2);const[a,b]=lim(),e=clamp(goal,a,b);goal+=(e-goal)*(1-Math.exp(-dt*9))}const d=(soft(goal)-drag)*(1-Math.exp(-dt*24));drag+=d;if(Math.abs(d)>.0004)hurry(.1)}
function hands(){for(const s of document.querySelectorAll('#home .sky,#score .sky,#events .sky')){
 s.addEventListener('pointerdown',e=>{if(!D.on||lite()||op||grab||e.button>0||e.target.closest('button,a,input'))return;goal=drag;vel=0;grab={id:e.pointerId,sx:e.clientX,sy:e.clientY,touch:e.pointerType==='touch'};});
 /* one finger does one thing: the first movement decides if it turns the scene or scrolls the page, and it stays that way until the finger is lifted */
 let way='',fx=0,fy=0;s.addEventListener('touchstart',e=>{way=e.touches.length>1?'y':'';if(way)grab=null;fx=e.touches[0].clientX;fy=e.touches[0].clientY},{passive:true});
 s.addEventListener('touchmove',e=>{if(!grab)return;if(!way){const dx=Math.abs(e.touches[0].clientX-fx),dy=Math.abs(e.touches[0].clientY-fy);if(!dx&&!dy)return;way=dx>=dy*.8?'x':'y';if(way==='x')grab.side=1}if(way==='x'&&e.cancelable)e.preventDefault()},{passive:false});
 s.addEventListener('pointermove',e=>{const d=grab;if(!d||d.id!==e.pointerId||d.touch&&!d.side)return;const mx=e.clientX-d.sx,my=e.clientY-d.sy;if(!d.mv){if(Math.abs(mx)<5&&Math.hypot(mx,my)<7)return;d.mv=1;try{s.setPointerCapture(e.pointerId)}catch{}d.x=e.clientX;d.t=e.timeStamp;return}const dx=(d.x-e.clientX)*.0062,dt=Math.max(4,e.timeStamp-d.t)/1000;goal+=dx;vel=vel*.6+clamp(dx/dt,-4,4)*.4;d.x=e.clientX;d.t=e.timeStamp});
 const end=e=>{const d=grab;if(!d||d.id!==e.pointerId)return;if(e.timeStamp-(d.t||0)>90)vel=0;grab=null;if(!d.mv&&e.type==='pointerup'&&tab==='home'&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<9)tap3(e)};s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end)}}
const onPage=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*cw,(1-v.y)/2*ch]};
function tap3(e){if(!ready)return;const x=e.clientX,y=e.clientY,near=(p,r)=>{const[a,b]=onPage(...p);return Math.hypot(a-x,b-y)<r};if(room)return ACT.room(room);
 if(B.sock.children.length&&near([B.sockP[0],B.sockP[1]+.06,B.sockP[2]],20))return ACT.sock?.();
 let best=null,bd=1e9;for(const f of figs.values()){if(!f.g.visible)continue;const h=f.top||.5,[a,b]=onPage(f.g.position.x,f.g.position.y+h*.55,f.g.position.z),[,t]=onPage(f.g.position.x,f.g.position.y+h,f.g.position.z),d=Math.hypot((a-x)*1.3,b-y);if(d<Math.max(17,(b-t)*1.15)&&d<bd){bd=d;best=f}}if(best)return ACT.poke('',best.m.id);
 for(const m of yardPets())if(near([yardX(homeX(m.id)),.15,1.3],26))return ACT.kennel('',m.id);
 const r=new T.Raycaster();r.setFromCamera(new T.Vector2(x/cw*2-1,1-y/ch*2),cam);const p=r.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.2),new T.Vector3());if(!p)return;if(p.y>B.top&&p.y<B.top+B.rise&&Math.abs(p.x)<B.wT)return ACT.tab('score');for(const k in B.pos){const q=B.pos[k];if(Math.abs(p.x-q.x)<W/2&&p.y>q.y&&p.y<q.y+HH)return ACT.room(k)}}

/* ================= waking up ================= */
D.start=()=>{if(D.on)return true;if(D.no)return false;D.no=true;st=document.createElement('div');st.id='stage';st.setAttribute('aria-hidden','true');cv=document.createElement('canvas');
 try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{return false}
 pr=Math.min(2.25,devicePixelRatio||1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.LinearToneMapping;R.toneMappingExposure=.8;E=env(R);H.environment=E;cam=new T.PerspectiveCamera(26,1,.05,80);sayBox=document.createElement('div');sayBox.hidden=true;st.append(cv,sayBox);document.body.prepend(st);$('#skyart')&&st.prepend($('#skyart'));root.classList.toggle('d3',!lite());D.on=true;D.no=false;
 /* phones take the drawing board away while the app sleeps, and usually hand it back */
 let gone=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();clearTimeout(gone);gone=setTimeout(()=>document.hidden?gone=setTimeout(D.lost,6000):D.lost(),4000)});cv.addEventListener('webglcontextrestored',()=>{clearTimeout(gone);E=env(R);for(const x of[H,J,V,snapS])if(x&&x.environment)x.environment=E;cw=0;size();dirty=true});hands();addEventListener('resize',()=>{size();if(shown())frame(1)});D.light();requestAnimationFrame(loop);return true};
/* the phone took the drawing board away: the drawn house is still there */
D.lost=()=>{if(!D.on)return;const s3=S3;S3=null;cv.remove();D.on=false;D.no=true;D.busy=false;op=null;root.classList.remove('d3','opn','in3');$('#splash')?.remove();$('#home .sky')?.prepend($('#skyart'));st.remove();shots.clear();cache.clear();folk.key='';render();if(g)gate.paint();if(s3&&$('#studio')?.open){studio.dirty=new Set(studio.steps.keys());studio.at()}};
D.fonts=()=>{for(const k in inked){inked[k].map.dispose();delete inked[k]}plateKey='-';if(B){B.dKey='';for(const k in B.bub)B.bub[k].n=0}cache.delete('d3');render()};
D.info=()=>({calls:R.info.render.calls,tris:R.info.render.triangles,geo:R.info.memory.geometries,pr,op:op&&now()-op.t0,drag,cw,ch,box0,scroll:scrollY});D.go=t=>{if(op)op.t0=now()-t};D.frame=()=>frame(1);D.end=END;
return D;
})();
