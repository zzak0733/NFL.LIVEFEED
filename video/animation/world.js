import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const scene=new T.Scene();
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
const noise=(g,w,h,a,n=5000)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,2,2)}};
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.75,...o});
const tex=(f,rx,ry,o={})=>{const t=cv(256,256,f);t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,roughness:.8,...o})};
const siding=c=>(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){const q=g.createLinearGradient(0,y,0,y+32);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(.2,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(255,255,255,.1)');g.fillStyle=q;g.fillRect(0,y,w,32)}noise(g,w,h,.05)};
const brick=(g,w,h)=>{g.fillStyle='#2a1a1c';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<4;x++){g.fillStyle=`hsl(${8+rnd()*8},38%,${26+rnd()*8}%)`;g.fillRect(x*64+(y%2)*32+2,y*16+2,60,12)}};
const tiles=(g,w,h)=>{g.fillStyle='#7d8496';g.fillRect(0,0,w,h);noise(g,w,h,.08);g.strokeStyle='#30343f';g.lineWidth=5;g.strokeRect(0,0,w,h)};
const cobble=(g,w,h)=>{g.fillStyle='#0c0e15';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<8;x++){g.fillStyle=`hsl(225,16%,${15+rnd()*8}%)`;g.beginPath();g.roundRect(x*36+(y%2)*18+2+rnd()*3,y*32+2,31,27,9);g.fill()}};
const ground=(g,w,h)=>{g.fillStyle='#2c3a3c';g.fillRect(0,0,w,h);noise(g,w,h,.16,9000)};
const stripes=(a,b)=>(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;for(let x=0;x<w;x+=32)g.fillRect(x,0,14,h)};
const wood=(g,w,h)=>{for(let y=0;y<8;y++){g.fillStyle=`hsl(18,48%,${20+rnd()*7}%)`;g.fillRect(0,y*32,w,30);g.fillStyle='#150a06';g.fillRect(0,y*32+30,w,2)}noise(g,w,h,.05)};
export const box=(p,w,h,d,m,x,y,z,r=0)=>{const g=r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const cyl=(p,a,b,h,m,x,y,z,n=12)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ball=(p,r,m,x,y,z,sy=1)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.y=sy;o.castShadow=true;p.add(o);return o};
const glowT=cv(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
export const glow=(p,c,s,x,y,z,o=.6)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(s,s,1);m.position.set(x,y,z);p.add(m);return m};
const emis=(c,i)=>new T.MeshStandardMaterial({color:0,emissive:c,emissiveIntensity:i});
// ---------- town
export const town=new T.Group();scene.add(town);
const white=M(0xc9cbd6),dark=M(0x15161d,{roughness:.5}),roof=M(0x1d1c28),warm=emis(0xffb45a,1.5),off=M(0x1b2a4a,{roughness:.2,metalness:.3}),lampE=emis(0xffc56b,4);
box(town,12,.4,170,tex(cobble,3,40,{roughness:.38}),0,-.2,0);
for(const s of[-1,1]){box(town,4,.5,170,tex(tiles,1,42),s*8,-.05,0);box(town,60,.3,170,tex(ground,12,30),s*40,0,0)}
box(town,160,.3,90,tex(ground,20,12),0,-.1,-126);
const trunk=M(0x2a1a1a),leaf=[M(0x1d4a3a),M(0x1c3f46),M(0x24533a)],pink=M(0xd074ad);
export const tree=(p,x,z,s,l)=>{cyl(p,.45*s,.7*s,7*s,trunk,x,3.5*s,z,9);const m=l||leaf[rnd()*3|0];ball(p,3.1*s,m,x,8.3*s,z,.8);ball(p,2.2*s,m,x+2.1*s,7.6*s,z+.6*s,.8);ball(p,2.1*s,m,x-2*s,7.9*s,z-.5*s,.8)};
function win(p,x,y,z,s,lit,w=2.6,h=3){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=s;p.add(g);box(g,w+.5,h+.5,.25,white,0,0,0);box(g,w,h,.3,lit?warm:off,0,0,.03);box(g,.14,h,.4,white,0,0,.05);box(g,w,.14,.4,white,0,0,.05);box(g,w+.9,.25,.7,white,0,-h/2-.3,.15);return g}
function house(x,z,s,col,brk,hero){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=s;town.add(g);const w=15,h=13,d=11;
 box(g,w,h,d,tex(brk?brick:siding(col),4,3.4),0,h/2,-d/2);
 const sh=new T.Shape();sh.moveTo(-d/2-1,0);sh.lineTo(d/2+1,0);sh.lineTo(0,6);const r=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:w+1.4,bevelEnabled:false}),roof);r.rotation.y=Math.PI/2;r.position.set(-w/2-.7,h,-d/2);r.castShadow=true;g.add(r);
 if(!hero){win(g,-4.5,9.3,0,0,rnd()<.5);win(g,4.5,9.3,0,0,rnd()<.4)}else{win(g,4.5,9.3,0,0,false)}
 win(g,0,9.3,0,0,false,2);win(g,-4.6,4,0,0,rnd()<.6,3.4);win(g,4.6,4,0,0,hero||rnd()<.5,3.4);
 box(g,2.8,5.4,.3,hero?warm:M(0x3b2030),0,3,.02);if(hero){const dr=box(g,2.6,5.2,.2,M(0x7a2c30),-1.3-1,3,1);dr.rotation.y=-1.25}
 box(g,5.4,.7,3.4,M(0x5a5560),0,.4,1.7);box(g,6,.4,4,roof,0,6.7,1.8);for(const q of[-2.4,2.4]){cyl(g,.16,.16,6,white,q,3.5,3.2);}
 for(const q of[-1.9,1.9]){box(g,.4,.8,.35,lampE,q,4.8,.3);if(hero)glow(g,0xffa040,2.4,q,4.8,.7,.3)}return g}
const cols=['#7b6a86','#56708a','#8a7358','#5f7d74','#83606a'];
for(let i=-4;i<4;i++){if(i!=0)house(-18,i*17,Math.PI/2,cols[rnd()*5|0],rnd()<.35);house(18,i*17+5,-Math.PI/2,cols[rnd()*5|0],rnd()<.35)}
export const hero=house(-18,0,Math.PI/2,'#b98a55',false,true);
// hero bedroom window (street-facing, z=+4.5 -> local x=-4.5)
export const heroWin=new T.Group();heroWin.position.set(-4.5,9.3,.1);hero.add(heroWin);
box(heroWin,3.7,3.9,.2,white,0,0,-.05);box(heroWin,3.2,3.4,.2,emis(0xff9a40,.42),0,0,.02);box(heroWin,4.2,.25,.8,white,0,-2,.2);
export const lamps=[];
for(let i=-4;i<5;i++)for(const s of[-1,1]){const x=s*6.7,z=i*15+3+(s>0?7:0);cyl(town,.13,.2,9,dark,x,4.5,z,8);box(town,.9,1.4,.9,lampE,x,9.4,z,.1);box(town,1.2,.2,1.2,dark,x,10.2,z);glow(town,0xffa648,7,x,9.4,z,.45);lamps.push([x,8.8,z])}
for(let i=-4;i<5;i++){tree(town,-13,i*17+9.5,.75,i%2?pink:0);tree(town,12.8,i*17-4,.75,i%2?0:pink)}
for(let z=-64;z<68;z+=1.1)if(Math.abs(z)>2.2){box(town,.14,2.1,.55,white,-11.2,1.05,z)}
for(const y of[.7,1.6])for(const q of[-33.5,34.5])box(town,.1,.2,63,white,-11.3,y,q);
box(town,7,.12,3,tex(tiles,2,1),-13,.16,0);
for(let i=0;i<70;i++){const x=(rnd()-.5)*130,z=-74-rnd()*60;tree(town,Math.abs(x)<9&&z>-84?x+16*Math.sign(x||1):x,z,1.1+rnd()*.8)}
// ---------- forest
export const forest=new T.Group();scene.add(forest);
{const g=new T.Mesh(new T.PlaneGeometry(200,200,1,1),tex(ground,30,30));g.rotation.x=-Math.PI/2;g.receiveShadow=true;forest.add(g);
 for(let i=0;i<150;i++){let x=(rnd()-.5)*110,z=(rnd()-.5)*140;if(Math.abs(x)<7.5)x+=9*Math.sign(x||1);const s=1+rnd()*.9;
  if(rnd()<.3){cyl(forest,.4*s,.6*s,4*s,trunk,x,2*s,z,8);for(let k=0;k<3;k++){const c=new T.Mesh(new T.ConeGeometry((3-k*.7)*s,4*s,9),leaf[1]);c.position.set(x,(4.5+k*2.3)*s,z);c.castShadow=true;forest.add(c)}}else tree(forest,x,z,s)}
 for(let i=0;i<50;i++){const o=ball(forest,.3+rnd()*.8,M(0x3c4350),(rnd()<.5?-1:1)*(4.5+rnd()*16),.1,(rnd()-.5)*100,.6)}
 const gr=M(0x24594a);for(let i=0;i<220;i++){const c=new T.Mesh(new T.ConeGeometry(.12,.9+rnd()*.7,4),gr);c.position.set((rnd()<.5?-1:1)*(3+rnd()*14),.4,(rnd()-.5)*90);c.rotation.z=(rnd()-.5)*.6;forest.add(c)}}
// ---------- bedroom: x -7..7, z -6..8, window on z=-6
export const room=new T.Group();scene.add(room);
export const curt=[];export let outFig,bedN,bedS;
{const wl=tex(stripes('#a87a48','#9c6e3e'),4,2),wd=tex(wood,3,3);
 box(room,16,.3,16,wd,0,-.15,1);box(room,16,.3,16,M(0x8b7a68),0,11,1);
 box(room,.3,11,16,wl,-7.6,5.5,1);box(room,.3,11,16,wl,7.6,5.5,1);box(room,16,11,.3,wl,0,5.5,8.6);
 box(room,5.5,11,.3,wl,-5.2,5.5,-6);box(room,5.5,11,.3,wl,5.2,5.5,-6);box(room,5,3,.3,wl,0,1.5,-6);box(room,5,2.2,.3,wl,0,9.9,-6);
 for(const y of[3,8.8])box(room,5.4,.35,.7,white,0,y,-5.9);for(const x of[-2.5,2.5])box(room,.3,6,.6,white,x,5.9,-5.9);box(room,.14,5.8,.2,white,0,5.9,-6);box(room,5,.14,.2,white,0,5.9,-6);
 const sky=new T.Mesh(new T.PlaneGeometry(44,26),new T.MeshBasicMaterial({map:cv(1024,600,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0a1238');q.addColorStop(.6,'#2a4f96');q.addColorStop(1,'#16294f');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle='#fff';g.globalAlpha=rnd()*.7;g.fillRect(rnd()*w,rnd()*h*.5,2,2)}g.globalAlpha=1;for(let l=0;l<3;l++){g.fillStyle=['#1d3a70','#132850','#0a1734'][l];for(let i=0;i<34;i++){const x=rnd()*w,y=h*(.5+l*.1);g.beginPath();g.ellipse(x,y,30+rnd()*24,30+rnd()*20,0,0,7);g.fill();g.fillRect(x-5,y,10,300)}}g.fillStyle='#0a1734';g.fillRect(0,h*.8,w,h)}),fog:false}));sky.position.set(0,8,-20);room.add(sky);
 const cm=M(0x8c2f3b);for(const s of[-1,1]){const c=new T.Group();for(let i=0;i<5;i++)cyl(c,.33,.36,7.2,cm,(i-2)*.52,0,0,10);c.position.set(s*3,5.8,-5.3);room.add(c);curt.push(c)}
 cyl(room,.1,.1,9,dark,0,9.5,-5.3).rotation.z=Math.PI/2;
 const bed=(x,c,p)=>{const g=new T.Group();g.position.set(x,0,3);room.add(g);box(g,4.2,1,8,M(0x4a2a1c),0,.8,0,.1);box(g,4,.9,7.7,white,0,1.6,0,.25);const b=box(g,4.2,.7,5,M(c),0,1.95,-1.2,.3);box(g,2.8,.6,1.5,M(p),0,2.25,2.8,.25);box(g,4.4,4,.4,M(0x4a2a1c),0,2,4,.15);return[g,b]};
 bedN=bed(-4.8,0x24407c,0xd8dcea);bedS=bed(4.8,0xc05a8e,0xf3d3e4);bedS[1].rotation.set(.12,.35,.05);bedS[1].position.x=.7;
 box(room,1.8,2,1.8,M(0x4a2a1c),0,1,6);cyl(room,.2,.3,1,M(0x3f7a68),0,2.5,6);cyl(room,.6,1,1.1,emis(0xffc070,2.6),0,3.4,6);glow(room,0xffa050,5,0,3.4,6,.4);
 const rug=new T.Mesh(new T.CylinderGeometry(3,3,.08,32),M(0x355f7a));rug.position.set(0,.05,-1);rug.receiveShadow=true;room.add(rug);
 box(room,2.2,2.8,.1,M(0xd9a13a),-7.4,6.4,0).rotation.y=Math.PI/2;box(room,3,2,.1,M(0x4a8a9a),7.4,6.6,-1).rotation.y=Math.PI/2;
 const tb=M(0x8a5a30);ball(room,.6,tb,5.6,.6,-4.4);ball(room,.45,tb,5.6,1.5,-4.4);ball(room,.17,tb,5.25,1.9,-4.4);ball(room,.17,tb,5.95,1.9,-4.4)}
// ---------- footprints
const ft=cv(128,128,(g)=>{const q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=2;g.beginPath();g.ellipse(64,50,12,19,0,0,7);g.fill();g.beginPath();g.ellipse(64,86,9,11,0,0,7);g.fill()});
const pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
export const prints=new T.InstancedMesh(pg,new T.MeshBasicMaterial({map:ft,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),400);prints.frustumCulled=false;prints.renderOrder=2;scene.add(prints);
const m4=new T.Matrix4(),qq=new T.Quaternion(),up=new T.Vector3(0,1,0),col=new T.Color();let pc=0;
export const clearPrints=()=>{pc=0;prints.count=0};
// trail along points; n = distance shown
export function trail(pts,dist,size,color,y=.23,bright=1){let d=0,k=0;for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=1.35*size){if(d+s>dist||pc>=400)break;const sd=(k++%2?1:-1)*.42*size,f=s/L;m4.compose(new T.Vector3(a[0]+(b[0]-a[0])*f+Math.cos(an)*sd,y,a[1]+(b[1]-a[1])*f-Math.sin(an)*sd),qq.setFromAxisAngle(up,an+Math.PI),new T.Vector3(2.7*size,1,2.7*size));prints.setMatrixAt(pc,m4);prints.setColorAt(pc,col.set(color).multiplyScalar(bright*(1.25+.25*Math.sin(k*1.7))));pc++}d+=L}
 prints.count=pc;prints.instanceMatrix.needsUpdate=true;if(prints.instanceColor)prints.instanceColor.needsUpdate=true}
// ---------- fireflies
export const flies=new T.Group();scene.add(flies);for(let i=0;i<46;i++){const s=glow(flies,0xffffff,.32+rnd()*.25,0,0,0,.9);s.userData=[(rnd()-.5)*34,rnd()*9+.4,(rnd()-.5)*34,rnd()*7]}
// ---------- characters
const cloth=(c)=>{const t=cv(128,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);noise(g,w,h,.03,1800)});return new T.MeshStandardMaterial({map:t,roughness:.85})};
const faces={};function face(kind,red){const k=kind+(red?'r':'');if(faces[k])return faces[k];return faces[k]=cv(256,256,(g)=>{g.lineCap='round';g.strokeStyle=g.fillStyle='#1a1018';const E=[78,178];
 if(kind=='dark'){for(const x of E){g.fillStyle='#fff';g.beginPath();g.ellipse(x,118,17,21,0,0,7);g.fill()}return}
 if(kind=='evil'){for(const x of E){g.fillStyle='#ff2a18';g.beginPath();g.ellipse(x,116,25,22,0,0,7);g.fill();g.fillStyle='#fff2d0';g.beginPath();g.ellipse(x,116,9,9,0,0,7);g.fill()}g.lineWidth=11;g.strokeStyle='#1a0808';g.beginPath();g.moveTo(46,76);g.lineTo(106,98);g.moveTo(210,76);g.lineTo(150,98);g.stroke();
  g.fillStyle='#1a0508';g.beginPath();g.moveTo(52,168);g.quadraticCurveTo(128,196,204,168);g.quadraticCurveTo(128,262,52,168);g.fill();g.fillStyle='#fff';for(let i=0;i<8;i++){const x=66+i*16,y=174+8*Math.sin((i+.5)/8*3.14);g.beginPath();g.moveTo(x,y);g.lineTo(x+14,y);g.lineTo(x+7,y+17);g.fill()}return}
 const sc=kind=='scared'||kind=='scream';for(const x of E){if(sc){g.fillStyle='#fff';g.beginPath();g.ellipse(x,118,28,31,0,0,7);g.fill();g.lineWidth=5;g.stroke();g.fillStyle=red?'#ff2010':'#3d6f9a';g.beginPath();g.arc(x,118,13,0,7);g.fill();g.fillStyle='#10101a';g.beginPath();g.arc(x,118,6,0,7);g.fill()}
  else if(kind=='closed'){g.lineWidth=8;g.beginPath();g.arc(x,108,20,.3,2.84);g.stroke()}
  else{g.fillStyle='#15101a';g.beginPath();g.ellipse(x,118,17,23,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+6,108,7,0,7);g.arc(x-5,127,3.5,0,7);g.fill()}}
 g.lineWidth=9;g.strokeStyle='#2a1712';const b=sc||kind=='sad'?-12:kind=='serious'?10:0;g.beginPath();g.moveTo(52,74-b);g.lineTo(102,74+b);g.moveTo(204,74-b);g.lineTo(154,74+b);g.stroke();
 if(sc||kind=='sad'){g.beginPath();g.clearRect(40,50,180,38);g.moveTo(52,82);g.lineTo(100,62);g.moveTo(204,82);g.lineTo(156,62);g.stroke()}
 g.strokeStyle='#3a1418';g.lineWidth=8;g.beginPath();if(kind=='smile'){g.fillStyle='#6a1420';g.moveTo(92,170);g.quadraticCurveTo(128,184,164,170);g.quadraticCurveTo(128,226,92,170);g.fill()}
 else if(kind=='scream'){g.fillStyle='#4a0f18';g.ellipse(128,200,30,38,0,0,7);g.fill()}else if(kind=='scared'){g.fillStyle='#4a0f18';g.ellipse(128,192,15,17,0,0,7);g.fill()}
 else if(kind=='sad'){g.arc(128,212,24,3.7,5.7);g.stroke();g.fillStyle='#8fd4ff';g.beginPath();g.ellipse(72,168,8,13,0,0,7);g.fill()}else{g.moveTo(106,186);g.quadraticCurveTo(128,kind=='serious'?186:198,150,186);g.stroke()}
 })}
export function person(o){const R=new T.Group(),mats=[];scene.add(R);const mk=c=>{const m=cloth(c);m.userData.c=new T.Color(1,1,1);mats.push(m);return m};
 const skin=mk(o.skin||'#eab994'),top=mk(o.top),slv=mk(o.sleeve||o.top),pant=mk(o.pants),shoe=mk(o.shoe||'#e8e8ee'),hair=mk(o.hair),acc=mk(o.acc||'#f0ead8');
 const B=(p,w,h,d,m,x,y,z,r=.1)=>box(p,w,h,d,m,x,y,z,r);
 const body=new T.Group();R.add(body);
 const legs=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.52,2,0);B(g,.98,1.6,1,pant,0,-.8,0);B(g,1.02,.45,1.18,shoe,0,-1.76,.08);body.add(g);return g});
 B(body,2.04,2.05,1.04,top,0,3,0);
 if(o.coat){B(body,2.3,.9,1.3,top,0,1.9,0);for(let i=0;i<3;i++)B(body,.18,.18,.1,acc,0,3.5-i*.6,.54,.04)}else{B(body,.12,1.95,.06,acc,0,3,.53,.02);B(body,2.1,.28,1.1,acc,0,2.1,0,.06);B(body,.5,.5,.06,acc,.55,3.4,.52,.05);B(body,1.1,.3,1.15,slv,0,4,0,.1)}
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*1.52,3.8,0);const st=new T.Group();g.add(st);B(st,.96,1.5,1,slv,0,-.55,0);B(st,.99,.2,1.03,acc,0,-1.22,0,.04);B(st,.9,.45,.94,skin,0,-1.5,0);body.add(g);g.userData.st=st;return g});
 const head=new T.Group();head.position.set(0,4.05,0);body.add(head);B(head,1.62,1.5,1.5,skin,0,.78,0,.16);
 const fm=new T.MeshStandardMaterial({transparent:true,map:face('neutral'),emissive:0xffffff,emissiveIntensity:0,roughness:.6}),fp=new T.Mesh(new T.PlaneGeometry(1.5,1.4),fm);fp.position.set(0,.76,.765);head.add(fp);
 B(head,1.78,.5,1.7,hair,0,1.52,-.05,.18);B(head,1.76,1.2,.5,hair,0,1.05,-.65,.15);for(const s of[-1,1])B(head,.2,.75,.9,hair,s*.82,1.15,-.2,.08);
 if(o.girl){B(head,1.75,.34,.3,hair,0,1.4,.72,.12);for(const s of[-1,1]){const b=ball(head,.48,hair,s*.85,1.95,-.1);const r=B(head,.5,.16,.5,acc,s*.72,1.68,-.1,.06);const h=B(head,.36,1.2,.36,hair,s*.95,.6,-.35,.14)}}
 else{[[-.6,1.85,.3,.3],[0,1.95,.35,-.15],[.55,1.85,.3,.2],[-.3,1.95,-.3,-.2],[.4,1.98,-.3,.25]].forEach(q=>{const b=B(head,.75,.5,.8,hair,q[0],q[1],q[2],.17);b.rotation.set(.15,q[3],q[3])});const f=B(head,1.1,.4,.32,hair,-.25,1.42,.74,.14);f.rotation.z=.16}
 const eg=[-1,1].map(s=>glow(head,0xffffff,1.3,s*.3,.86,.95,0));
 const fl=new T.Group();fl.position.set(0,-1.75,.3);arms[0].userData.st.add(fl);cyl(fl,.17,.17,.9,dark,0,0,0);cyl(fl,.28,.2,.3,emis(0xfff3cc,3),0,-.55,0);{const c=new T.Mesh(new T.ConeGeometry(1.9,11,24,1,true),new T.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));c.position.y=-6.1;fl.add(c)}
 return{R,pose(p){R.visible=true;R.position.set(p.x||0,p.y||0,p.z||0);R.rotation.y=p.ry||0;R.scale.setScalar(p.s||o.s||1);const w=p.w||0,a=p.a??.75,sw=p.w!==undefined?Math.sin(w)*a:0;legs[0].rotation.x=sw+(p.sit||0);legs[1].rotation.x=-sw+(p.sit||0);
  body.position.y=p.w!==undefined?Math.abs(Math.cos(w))*.1:0;body.rotation.x=p.lean||0;const br=Math.sin((p.t||0)*2.2)*.03;
  arms[0].rotation.set(-sw*.9,0,-.05-br);arms[1].rotation.set(sw*.9,0,.05+br);for(const l of legs)l.visible=!p.noLegs;const L=p.long||1;for(const g of arms)g.userData.st.scale.y=L;for(const l of legs)l.scale.y=1;if(p.tall){body.position.y+=2*(p.tall-1);for(const l of legs)l.scale.y=p.tall}
  if(p.wave){arms[0].rotation.set(0,0,-(2.55+Math.sin((p.t||0)*(p.ws||6))*.32)*p.wave)}
  if(p.reach)arms[0].rotation.set(-p.reach,0,0);if(p.reach1)arms[1].rotation.set(-p.reach1,0,p.rz1||0);if(p.rz0)arms[0].rotation.z=p.rz0;
  head.rotation.set(p.hx||0,p.hy||0,(p.hz||0)+br*.5);fm.map=face(p.face||'neutral',p.red);const dk=p.dark||0;for(const m of mats){m.color.setScalar(1-.985*dk)}
  const ev=p.face=='evil'||p.face=='dark';fm.emissiveMap=fm.map;fm.emissiveIntensity=ev?(p.face=='evil'?1.6:1.3):0;fm.color.setScalar(ev?.3:1);fm.opacity=p.fo??1;
  for(const e of eg){e.material.opacity=ev?.4*(p.fo??1):0;e.material.color.set(p.face=='evil'?0xff2010:0xbcd8ff)}fl.visible=!!p.flash;if(p.desat)for(const m of mats)m.color.setRGB(.62,.68,.8)},hide(){R.visible=false}}}
const look={top:'#2f7d57',sleeve:'#e6dcc4',pants:'#454c63',hair:'#5a3320',acc:'#f0ead8'};
export const P={bro:person(look),boy:person(look),sis:person({girl:1,coat:1,s:.72,top:'#f2c230',pants:'#7e58b8',shoe:'#d84a6a',hair:'#6e3f26',acc:'#ff7aa8'}),
 k1:person({s:.75,top:'#c8483e',pants:'#2f3e66',hair:'#1c1618',skin:'#a8704c'}),k2:person({s:.68,girl:1,coat:1,top:'#4a9fd0',pants:'#e0e0ea',hair:'#d8a850',acc:'#ffffff'}),k3:person({s:.8,top:'#8a5cc0',pants:'#33343f',hair:'#c05a28'})};
