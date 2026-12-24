import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {scene,town,forest,room,dining,school,hall,bath,landing,bdoor,gap,feet,R_later,HN,baby,babyPose,drop,truck,tapes,player,reels,notes,singing,curt,prints,trail,clearPrints,flies,P,lamps,city,cars,clouds,bedN,plates,shop,jars,front,big,bigE,bigL,setBig,warn,tag,tagP,tagA,tagB,tagC,tagD,wall,wj,pockets,pic,picP,bundle,paper,paperP,papT,cash,orb,bike,props} from './world.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||720),H=W*16/9;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const cam=new T.PerspectiveCamera(45,9/16,.1,260);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});
const comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.28,.5,1.0);comp.addPass(bloom);comp.addPass(new OutputPass());
const hemi=new T.HemisphereLight(0x5f7fd8,0x141428,1);scene.add(hemi);
const dir=new T.DirectionalLight(0x8fb0ff,1);dir.castShadow=true;dir.shadow.mapSize.set(1024,1024);Object.assign(dir.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});dir.shadow.bias=-.0006;dir.shadow.normalBias=.04;scene.add(dir,dir.target);
const pts=[0,1,2,3].map(()=>{const l=new T.PointLight(0xffffff,0,40,1.6);scene.add(l);return l});
const spot=new T.SpotLight(0xfff1d0,0,60,.36,.5,1.2);spot.castShadow=true;spot.shadow.mapSize.set(512,512);spot.shadow.bias=-.002;scene.add(spot,spot.target);
const lerp=(a,b,f)=>a+(b-a)*f,mix=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let u=0,tt=0,d=0,s=0,rs=0;// u:0..1 in shot, s: secs in shot
let Zm=1.15;const C=(a,b,la,lb,f=45,f2)=>{const e=u*u*(3-2*u)*.5+u*.5;cam.position.set(...mix(a,b,e));{const L=mix(la,lb,e);cam.position.set(...L.map((v,i)=>v+(cam.position.getComponent(i)-v)*Zm));if(shop.visible)cam.position.z=Math.min(cam.position.z,9.4)}cam.fov=lerp(f,f2||f,e);cam.lookAt(...mix(la,lb,e));cam.position.x+=Math.sin(tt*1.1)*.025;cam.rotation.z+=Math.sin(tt*.8)*.004;cam.updateProjectionMatrix()};
const pt=(i,c,p,x,y,z)=>{pts[i].color.set(c);pts[i].intensity=p;pts[i].position.set(x,y,z)};
const skyT=(()=>{const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#2f8fee');q.addColorStop(.55,'#8fd0fb');q.addColorStop(1,'#d9f1ff');g.fillStyle=q;g.fillRect(0,0,4,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const env=(set,bg,fog,h,dr,o={})=>{for(const[k,g]of Object.entries({t:town,f:forest,r:room,d:dining,s:school,h:hall,b:bath,l:landing,j:shop}))g.visible=set==k;scene.background=new T.Color(bg);scene.fog=new T.FogExp2(bg,fog);hemi.intensity=h;hemi.groundColor.set(0x141428);hemi.color.set(o.hc||0x5f7fd8);dir.color.set(o.dc||0x8fb0ff);dir.intensity=dr;const c=o.c||[0,0,0],q=o.from||[14,30,12];dir.target.position.set(...c);dir.position.set(c[0]+q[0],c[1]+q[1],c[2]+q[2]);flies.position.set(...(o.fl||c));flies.visible=set=='f'};
const townE=(c,o={})=>{env('t',0xa8daf8,.0045,1.7,2.7,{c,hc:0xcfe6ff,dc:0xfff0d0,from:[12,26,20],...o});scene.background=skyT;hemi.groundColor.set(0x8a8478);// 4 lamps nearest to c
 lamps.map(l=>[Math.hypot(l[0]-c[0],l[2]-c[2]),l]).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([,l],i)=>pt(i,0xffa24a,0,l[0],l[1]-.8,l[2]))};
const forE=(c,o={})=>{env('f',o.bg||0x1c3f8c,o.fog||.024,o.h||1.5,o.d||1.5,{c,from:[-10,26,-14],...o})};
const roomE=(lit=1)=>{env('r',0xbfe2fa,.002,1.0+.35*lit,2.6,{c:[0,3,0],from:[4,13,-20],hc:0xfff0dc,dc:0xfff0cc});hemi.groundColor.set(0x8a7460);pt(0,0xffe2c0,20*lit+6,0,6,1);pt(1,0xdff0ff,22,0,6,-7.5)};
const flash=(x,y,z,tx,ty,tz,i=260)=>{spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz);spot.intensity=i;spot.color.set(0xfff1d0)};

const tim=await(await fetch('timing.json')).json();const LW=[];for(const w of tim.words)(LW[w[3]]??=[]).push(w);const K=(tim.speed||1.2)/1.2;const W_=(l,k,o=-.06)=>LW[l][k][1]+o;
import {box} from './world.js';const box0=new T.Group();scene.add(box0);{const w_=new T.MeshStandardMaterial({color:0xe9dcc4});for(const x of[-1.75,1.75])for(const z of[-1.1,1.3])box(box0,.2,2.6,.2,w_,x-.4,1.3,z+1.2);box(box0,3.7,.2,2.6,w_,-.4,1.5,1.3)}
const PI=Math.PI,run=t=>t*12,wk=t=>t*7.2,A=k=>P[k];let post={};
const inn=(set,c,i=60,o={})=>{env(set,0xbfe2fa,.002,(o.h??.9)*1.5,(o.d??.5)*2.4,{c:[0,2,0],from:[4,14,8],hc:0xfff4e4,dc:0xfff0d8});hemi.groundColor.set(0x8a7460);pt(0,c,i,...(o.p||[0,6.8,0]))};
const dinner=(o={})=>{inn('d',0xffe0b8,26,{h:.8});pt(1,0xdff0ff,16,-5,7,-5);
 (P.sis||{pose(){}}).pose({x:0,y:-.05,z:-2.75,sit:-1.5,t:tt,...o.sis});P.mom.pose({x:-4.55,y:-.65,z:0,ry:PI/2,sit:-1.5,t:tt,...o.mom});(P.dad||{pose(){}}).pose({x:4.55,y:-.7,z:0,ry:-PI/2,sit:-1.5,t:tt+1,...o.dad});if(!o.nokid)P.kid.pose({x:0,y:-.35,z:2.95,ry:PI,sit:-1.5,t:tt,...o.kid})};
const laugh=()=>({hx:-.18+Math.sin(tt*17)*.09,hz:Math.sin(tt*8.5)*.08,lean:Math.sin(tt*17)*.03});
const CR=[['dad',-1.6,-8.2],['a1',1.5,-8.6],['a2',-4.2,-9.4],['a3',4.3,-9.2],['k2',-.1,-7.2],['a4',-2.9,-11.6],['a5',3,-11.8],['a6',.1,-11.2],['k1',-3.1,-7.6],['k3',3.1,-7.5]];
const crowd=(f,dz=0)=>CR.forEach(([k,x,z],i)=>P[k].pose({x,z:z+dz,t:tt+i,...f(i,k)}));
const mirror=()=>{inn('b',0xffe6c4,62,{p:[0,8.6,2.2],h:.85,hc:0xe8f0ff})};

const n0=(l,a,b)=>tim.words.filter(q=>q[3]==l&&q[1]<=tt).length;
const say3=()=>0;
const porchMom=(o={})=>P.mom.pose({x:-14.4,y:.75,z:.1,ry:PI/2-.25,t:tt,num:3,...o});
const truckAt=(z,x=0)=>{truck.visible=true;truck.position.set(x,0,z)};
{const said=(l,k=0)=>LW[l].filter((q,i)=>i>=k&&q[1]<=tt).length,N={kid:()=>58291-said(8,5),mom:()=>3-said(13),a1:8214,a2:1530,a3:12840,a4:960,a5:4417,k1:71526,k2:64022,k3:40112};
for(const k in P){const f=P[k].pose;P[k].pose=p=>{if(p.num===undefined&&p.ghost===undefined){const n=N[k];p.num=null}f(p)}}}
const TINY=new Set("a an the in it its my to and of on was for with as at so but i me his him he her she how that when you this get got it's just can".split(' ')),BIG=new Set("brand new town sell day life money forget forever guy wedding name eight tuesday bike best deal weird hugged cried two plates mom floor broke steal found jar do not open bought monday knew sick died note keep all others back dad paid born birthday every her sold".split(' '));
const dine=(o={})=>{Zm=1;inn('d',0xffe0b8,26,{h:.85});pt(1,0xdff0ff,16,-5,7,-5);plates.forEach((p,i)=>p.visible=i==0||i==3);P.dad.pose({x:0,y:-.65,z:-2.95,ry:0,sit:-1.5,t:tt,face:'puzzled',hx:.08,...o.dad});if(!o.nokid)P.kid.pose({x:0,y:-.05,z:3,ry:PI,sit:-1.5,t:tt,...o.kid})};

const kidN={};const N0={num:null};
const w=(l,k,o=-.05)=>LW[l][k][1]+o;
const glowAll=(q=1)=>jars.forEach((j,i)=>{j.userData.q.material.opacity=(.26+.14*Math.sin(tt*2+i*1.7))*q;j.userData.e.position.y=.78+.06*Math.sin(tt*1.8+i)});
const shopE=(lit=1)=>{env('j',0x241638,.002,.5+.65*lit,.35+1.35*lit,{c:[0,3,1],from:[5,16,14],hc:lit>.5?0xe8dcff:0x5c6cd8,dc:lit>.5?0xfff0d8:0x6f8cff});hemi.groundColor.set(0x5a3f6a);glowAll(1+.5*(1-lit));pt(2,0xfff0dc,46*Math.max(0,lit-.3),1.5,6.5,8.5);pt(0,lit>.5?0xffd9a0:0x4fd8ff,30*lit+10,0,8,3)};
const streetE=(c,o)=>{townE(c,o)};
const nightE=(c)=>{env('t',0x141c48,.012,.75,.9,{c,hc:0x5f7fe0,dc:0x9db8ff,from:[-12,26,16]});hemi.groundColor.set(0x1c2040);clouds.visible=false};
const bigAt=(x,y,z,s,ry=0,k=1)=>{big.visible=true;big.position.set(x,y,z);big.scale.setScalar(s);big.rotation.y=ry;bigE.q.material.opacity=.55*k*(.85+.15*Math.sin(tt*3));bigE.e.position.y=.78+.05*Math.sin(tt*2.4)};
const keeper=(o={})=>P.keep.pose({x:0,z:-2.3,t:tt,face:'smile',...o});
const kidShop=(o={})=>P.kid.pose({x:0,z:2.6,ry:PI,t:tt,...o});
const bikeAt=(x,z,ry,spin=1)=>{bike.visible=true;bike.position.set(x,0,z);bike.rotation.y=ry;bike.scale.setScalar(.82);bike.userData.w.forEach(q=>q.rotation.x=tt*9*spin)};
const rider=(x,z,ry,o={})=>{bikeAt(x,z,ry);P.kid.pose({x:x-Math.sin(ry)*.75,y:.95,z:z-Math.cos(ry)*.75,ry,t:tt,sit:-.95+.25*Math.sin(tt*9),reach:1.15,reach1:1.15,lean:.1,face:'smile',...o})};
const END=LW[17][7][2]+3.1;
const S=[
// 1 the whole impossible town in one look
[0,()=>{const sky=()=>{city.visible=true;cars.forEach(([a,b,s])=>{a.position.z=b.position.z=s*tt*13});cam.far=900;scene.fog.density=.0016;const e0=Math.min(1,tt/D0),e=ss(.12,1,e0),e2=1-(1-e)**1.6,p=[lerp(34,.2,e2),lerp(118,6.4,e),lerp(168,17,e)],l=[lerp(-4,0,e),lerp(0,6.8,e),lerp(-70,-7,e)];cam.position.set(...p);cam.fov=lerp(62,58,e);cam.lookAt(...l);cam.rotation.z+=.1*Math.sin(e*PI);cam.updateProjectionMatrix()};const D0=w(0,7)-.12;streetE([0,0,0]);front.visible=true;Zm=1;sky();pt(3,0x8fe6ff,60,0,12,0);[['a1',-2.6,3.2,PI],['k2',-1.3,6.2,PI],['a2',2.7,1.4,.15],['a3',3.6,6.4,.1],['a5',-3.9,-1.2,PI]].forEach(([k,x,z,ry],i)=>P[k].pose({x,z:z+(ry>1?-1:1)*(rs-1)*1.5,ry,w:wk(tt)+i,a:.5,t:tt,face:'smile'}))}],
[w(0,7),()=>{shopE();keeper({hx:.15,reach:.7});P.a3.pose({x:-.7,z:2.7,ry:PI-.15,t:tt});setBig('WEDDING',0x4fd8ff);bigL.visible=false;bigAt(-.9,2.75,0,1.05);C([5,6.6,8.2],[4.2,6.2,7.2],[-.1,4.3,0],[-.1,4.4,-.2],56);const k=ss(.1,.75,rs);orb.visible=true;orb.position.set(lerp(.1,-.9,k),lerp(5.8,3.6,k)+Math.sin(k*PI)*1.1,lerp(2.4,0,k))}],
[w(0,11),()=>{shopE();P.a3.pose({x:-.7,z:2.4,ry:PI-.15,t:tt,reach:1.35,face:'smile'});keeper({reach:1.45,x:.2,z:-2,hx:.1});cash.visible=true;const k=ss(.1,.5,rs);cash.position.set(-.8,lerp(4.1,3.85,k),lerp(-.4,.9,k));cash.scale.setScalar(1.5);C([4.6,6.2,6.6],[4,5.9,5.7],[-.1,4.3,0],[-.1,4.3,-.1],54)}],
[w(0,15),()=>{shopE(.8);const k=ss(.3,1.05,rs);P.a3.pose({x:0,z:2.7,ry:0,t:tt,face:rs<.55?'smile':rs<1.05?'scared':'neutral',hx:-.1+.12*k,hz:.1*k});C([.9,5.8,7.6],[.4,5.7,6.4],[0,4.8,2.7],[0,4.8,2.7],56);orb.visible=true;orb.position.set(.3+k*1.6,6.2+k*2.6,3.4+k*.6);orb.scale.setScalar(1-.55*k)}],
[w(1,0),()=>{streetE([0,0,6]);C([1.6,4.6,14],[.9,4.7,12.4],[0,4.1,6],[0,4.3,6],48);P.groom.pose({x:0,z:6,ry:.12,t:tt,hz:.12,hy:.25*Math.sin(tt*2.2)});post.lines=rs<.28?1-rs/.28:0}],
[w(1,3),()=>{shopE(.7);setBig('WEDDING',0xff7ac0);bigL.visible=true;bigAt(0,2.75,.2,1.7,.1*Math.sin(tt*1.4),1.1);post.cy=.84;C([1.3,4.9,5.6],[.5,4.5,4.3],[0,4.1,.2],[0,4.05,.2],46)}],
[w(1,7),()=>{streetE([0,0,6]);C([.5,5,14.4],[.1,4.8,12.6],[.05,4.1,6],[.05,4.15,6],50);P.groom.pose({x:-1.35,z:6,ry:.75,t:tt,face:'smile',wave:.95,ws:11,hx:.05});P.bride.pose({x:1.4,z:6,ry:-.5,t:tt,face:'sad',hx:.18,hug:.4})}],
[w(2,0),()=>{shopE();kidShop({z:1.7,ry:0});P.kid.pose({x:0,z:1.9,ry:.15,t:tt,face:'smile',hx:-.08});C([1.1,4.3,7.4],[.5,4.2,6.2],[0,3.45,1.9],[0,3.55,1.9],46)}],
[w(2,4),()=>{shopE();setBig('TUESDAY',0x4fd8ff);bigL.visible=true;const k=ss(.05,.45,rs);bigAt(lerp(1.6,.25,k),2.75,.25,1.35);keeper({z:-2,reach:1.2,hx:.2});C([-1.9,5.6,6.6],[-1.2,5.1,5.3],[.1,4.1,-.6],[.1,4.05,-.5],48)}],
[w(2,8),()=>{streetE([0,0,0]);const z=-4+rs*13;rider(0,z,0,{face:'smile',hx:-.08});C([2.6,2.6,7.6],[1.4,3.4,20],[0,2.7,-4],[0,3,-4+d*13],54);cam.position.set(lerp(2.6,1.9,u),lerp(2.3,3,u),z+6.6);cam.lookAt(0,3,z);}],
[w(3,0),()=>{streetE([0,0,6]);const z=-6+rs*6;[['a1',-4.6,1],['a2',-4.4,4.4],['a5',4.5,2],['a4',4.6,5.6],['k3',-4.2,7.6]].forEach(([k,x,pz],i)=>P[k].pose({x,y:0,z:pz,ry:Math.atan2(0-x,z-pz),t:tt+i,face:'sad',hx:.08}));rider(0,z+2,0,{face:'neutral',hy:.5*Math.sin(rs*4)});C([.8,5.6,13],[.3,5,10.6],[0,2.9,1],[0,3.2,2],54)}],
[w(3,3),()=>{streetE([0,0,6]);[['a1',-1.95,5.2,.2],['a2',0,6.1,0],['a5',1.95,5.2,-.2]].forEach(([k,x,z,ry],i)=>P[k].pose({x,z,ry,t:tt+i,face:'sad',hx:.1,hz:.04*Math.sin(tt*2+i)}));C([-.9,5.3,13.6],[.3,5.1,11.8],[0,4.5,5.5],[0,4.6,5.5],50)}],
[w(4,0),()=>{inn('s',0xeaf2ff,34,{p:[0,9,3],hc:0xdce8ff,h:1.1});P.teach.pose({x:-.62,z:1.1,ry:.62,t:tt,face:'sad',hug:.98,lean:.2,hx:.22});P.kid.pose({x:.62,z:2.15,ry:-.25,t:tt,face:'neutral',hy:.2,hx:-.05});C([1.2,5,9.2],[.4,4.8,7.6],[0,3.8,1.4],[0,3.8,1.4],58)}],
[w(4,4),()=>{streetE([0,0,6]);P.mail.pose({x:0,z:6,ry:-.1,t:tt,face:'sad',hz:.05*Math.sin(tt*17),hx:.12,reach1:2.2,rz1:-.35});C([-1.3,4.9,12.4],[-.4,5.1,10.6],[0,4.6,6],[0,4.7,6],52);post.lines=rs<.25?1-rs/.25:0}],
[w(4,7),()=>{dine();C([4.9,8.4,8.6],[3.6,7.2,7.2],[0,3,-.4],[0,3.2,-.6],54)}],
[w(4,11),()=>{dine();C([.7,7.3,2.6],[.3,7,2.0],[-.1,2.4,0],[-.1,2.4,-.1],64)}],
[w(5,0),()=>{dine({dad:{x:60}});P.kid.pose({x:0,y:-.05,z:3,ry:PI,sit:-1.5,t:tt,hx:-.12,face:'sad'});C([.9,4.4,-2.6],[.35,4.3,-1.7],[0,3.75,3],[0,3.8,3],46)}],
[w(5,3),()=>{dine({nokid:1});plates.forEach((p,i)=>p.visible=i==0||i==3);C([-.2,6.9,5.6],[-.9,6.3,4.6],[-4.3,2.5,-.2],[-4.6,2.4,-.1],50);pt(1,0xfff0d8,30,-3.5,6.5,2)}],
[w(5,6),()=>{dine({nokid:1,dad:{face:'puzzled',hx:.02+.42*ss(.25,.8,rs)}});C([1.1,5.4,3.9],[.4,5,3],[0,4.3,-2.9],[0,4.2,-2.9],48)}],
[w(6,0),()=>{nightE([0,0,0]);front.visible=true;pt(3,0x4fd8ff,240,0,9,1);pt(2,0xffc870,90,0,5,-2);const z=5-rs*4.5;P.kid.pose({x:.8,z,ry:PI,w:wk(tt*1.4),a:.7,t:tt,lean:.18});C([2.4,3.6,17],[1.2,4.6,13.5],[0,5.4,-6],[0,5.8,-6],58)}],
[w(6,6),()=>{shopE(.12);P.kid.pose({x:-.2,z:4.2-rs*1.2,ry:.35,t:tt,flash:0,w:wk(tt)*.8,a:.35,face:'scared',hy:.55*Math.sin(rs*4)});P.kid.R.rotation.y=.3;pt(1,0x7fdcff,26,1.5,5,7);Zm=1;C([1.3,4.6,9.4],[.6,4.3,8.4],[0,3.5,3.4],[0,3.5,3],50)}],
[w(7,0),()=>{shopE(.14);setBig('TUESDAY',0x4fd8ff);bigL.visible=true;jars[15].visible=false;bigAt(.85,3.72,-5.2,1.15,0,1.3);warn.visible=false;P.kid.pose({x:-.75,y:0,z:-3.3,ry:PI-.3,t:tt,reach:1.7*ss(0,.5,rs),reach1:1.7*ss(0,.5,rs),hx:-.2});pt(1,0x4fd8ff,40,0,5.5,-3);C([2.2,5.7,2.6],[1.5,5.1,.9],[0,4.2,-5],[.1,4.2,-5],52)}],
[w(7,4),()=>{shopE(.14);setBig('TUESDAY',0x4fd8ff);bigL.visible=warn.visible=true;post.cy=.86;bigAt(0,2.75,.1,1.8,.06*Math.sin(tt*2),1.1);pt(1,0xbfeeff,9,1.5,6,5);C([.9,4.9,5.4],[.2,4.4,3.9],[0,4.3,.1],[0,4.3,.1],46)}],
[w(8,0),()=>{shopE(.14);P.kid.pose({x:0,z:2,t:tt,ry:-.1,face:'scared',hx:.18});pt(1,0xbfe8ff,11,.6,4,6);Zm=1.3;C([-.8,4,7],[-.3,3.95,5.7],[0,3.5,2],[0,3.6,2],44)}],
[w(8,4),()=>{shopE(.2);const on=tt>=LW[9][2][1]-.03;tag.visible=true;tag.position.set(0,4.2,2);tag.rotation.set(0,.12*Math.sin(tt*1.7),.03*Math.sin(tt*2.3));const p=on?1+.1*Math.max(0,1-(tt-LW[9][2][1]+.03)/.2):1;tag.scale.setScalar(p*.8);tagP.material.map=tagP.material.emissiveMap=on?tagB:tagA;pt(1,0xfff0d0,20,0,6,7);Zm=1.35;C([.5,4.5,7.6],[.05,4.3,6.4],[0,4,2],[0,4.02,2],44);if(on)post.white=Math.max(0,.55-(tt-LW[9][2][1])*3)}],
[w(9,2,.85),()=>{shopE(.14);P.kid.pose({x:0,z:2,t:tt,face:'sad',hx:.1,hz:.03*Math.sin(tt*15)});pt(1,0xbfe8ff,11,.5,4.2,6);Zm=1.35;C([.3,4,6.4],[0,3.9,5.3],[0,3.55,2],[0,3.65,2],42)}],
// flashback in a gold frame
[w(10,0),()=>{shopE();setBig('TUESDAY',0x4fd8ff);bigL.visible=true;warn.visible=false;bigAt(-.95,2.75,0,1.05,PI-.2);P.mom.pose({x:.1,z:2.5,ry:PI+.12,t:tt,reach1:1.35,hx:.08,face:'sad'});keeper({face:'sad',x:2.9,z:-2.2,ry:-.2});pt(1,0xffe6c0,34,-.5,6.8,-3.2);cash.visible=true;cash.position.set(.75,2.8,-.1);cash.scale.setScalar(1.3);Zm=1;C([-1.3,6.2,-5],[-.7,5.9,-4.3],[.1,4.2,1.5],[.1,4.3,1.8],56);post.frame='MONDAY';post.warm=1}],
[w(10,6),()=>{shopE();P.mom.pose({x:0,z:2.4,ry:.1,t:tt,face:rs<.75?'smile':'sad',hx:.12,hug:.35});Zm=1.3;C([.9,5.8,8],[.3,5.6,6.5],[0,4.9,2.4],[0,5,2.4],46);post.frame='MONDAY';post.warm=1}],
[w(11,0),()=>{roomE(.45);bedN[1].position.y=2.75;bedN[1].scale.y=1.7;P.mom.pose({x:-4.8,y:2.75,z:.9,ry:PI,rx:PI/2,t:0,face:tt<LW[11][5][1]?'smile':'closed',hx:.45});P.kid.pose({x:-1.7,z:4.9,ry:-PI/2-.45,t:tt,face:'sad',hx:.2,reach1:1.1});pt(2,0xfff0d0,16,-2,7,0);Zm=1;C([-.6,8.4,-1.8],[-1.1,7.9,-.8],[-3.3,3.3,4.6],[-3.4,3.4,4.9],56);post.frame='TUESDAY';post.warm=1;post.white=ss(LW[11][5][1]+.35,LW[12][0][1]-.08,tt)}],
// Mom's empty pockets
[w(12,0),()=>{shopE();P.mom.pose({x:0,z:2.2,ry:.08,t:tt,face:'sad',hx:.1,rz0:-.55,rz1:.55,reach:.12,reach1:.12});const k=ss(.05,.4,rs);pockets.visible=true;pockets.position.set(0,1.95+.05*Math.sin(tt*5),2.85);pockets.scale.set(1,k+.01,1);Zm=1.1;C([1,5,9.4],[.4,4.7,8],[0,3.7,2.2],[0,3.6,2.2],52);post.frame='MONDAY';post.warm=1;post.white=Math.max(0,.7-rs*4)}],
// lights snap on: he was standing there
[w(12,7),()=>{const on=rs>.1&&!(rs>.17&&rs<.24);shopE(on?1:.12);if(on)keeper({face:'neutral',x:.5,z:-2.2,hx:.1});P.kid.pose({x:-1,z:2.6,ry:PI-.3+.25*ss(0,.3,rs),t:tt,hx:-.18});C([4.4,5.9,8.2],[3.7,5.6,7.2],[-.2,4,0],[-.1,4,-.2],54)}],
[w(12,17),()=>{shopE(.55);jars[15].visible=false;setBig('SON',0xffc23a);bigL.visible=true;bigAt(.95,3.72,-5.15,1.25,0,.6);keeper({x:-2,z:-3.2,ry:2.2,reach:1.5,face:'sad'});pt(1,0xffc850,7,1.4,5.8,-2.6);Zm=1;const e=.5;C([.9,6.3,3.6],[1.9,5.9,.2],[-.9,4.6,-4],[.7,4.55,-5.1],56)}],
[w(13,0),()=>{shopE(.22);setBig('SON',0xffc23a);bigL.visible=true;const k=1.9;bigAt(0,2.75,.1,k,0,.32);bigE.e.visible=rs<0;P.mom.pose({x:-.1,y:2.95,z:.0,ry:.12,s:.29,t:tt,face:'smile',hug:.8,hx:.3});bundle.visible=true;bundle.position.set(-.06,3.98,.5);bundle.scale.setScalar(.36);pt(1,0xffdf9a,5,.6,5.4,4);pt(2,0xffc850,3,-2,4,2.5);post.cy=.86;Zm=1;C([.8,5,6.6],[.1,4.6,5],[0,4.25,.1],[0,4.25,.1],46);post.warm=1}],
// the bike goes back
[w(14,0),()=>{shopE();const k=ss(.1,1,rs);bike.visible=true;bike.position.set(lerp(-.2,.7,k),0,2.5);bike.rotation.y=PI/2;bike.scale.setScalar(.82);bike.userData.w.forEach(q=>q.rotation.x=k*1.4);P.kid.pose({x:lerp(-2.7,-1.8,k),z:2.7,ry:PI/2-.35,t:tt,face:'sad',reach:1.1,reach1:1.1,hx:.15,w:rs<1?rs*5:undefined,a:.3});keeper({x:.8,z:-2.2,face:'sad',hx:.12});Zm=1;C([1.4,5.6,9.4],[.6,5.3,8.8],[-.3,3.3,1.5],[-.3,3.4,1.5],63)}],
[w(15,0),()=>{shopE(.8);keeper({z:-2.2,face:'sad',hy:.42*Math.sin(rs*8.5)*Math.min(1,rs*4),hx:.12});Zm=1.1;C([.6,5.4,4.4],[.15,5.2,3.4],[0,4.8,-2],[0,4.8,-2],46)}],
[w(15,5),()=>{shopE(.2);const T0=LW[15][8][1]-.03,on=tt>=T0;tag.visible=true;tag.position.set(0,4.2,2);tag.rotation.set(0,.12*Math.sin(tt*1.7),.03*Math.sin(tt*2.3));tag.scale.setScalar(.8*(on?1+.1*Math.max(0,1-(tt-T0)/.2):1));tagP.material.map=tagP.material.emissiveMap=on?tagD:tagC;pt(1,0xfff0d0,20,0,6,7);Zm=1.35;C([.4,4.5,7.4],[.05,4.3,6.4],[0,4,2],[0,4.02,2],44);if(on)post.white=Math.max(0,.55-(tt-T0)*3)}],
// every day with her goes dark
[w(16,0),()=>{env('j',0x120a1e,.002,.55,.3,{c:[0,3,1],hc:0x7a78d8,dc:0x8f8fff});hemi.groundColor.set(0x3a2a4a);shop.visible=false;wall.visible=true;wall.position.set(0,0,-3);let lit=0;wj.forEach((j,i)=>{const o=((i*7)%20)/20,on=1-ss(.35+o*1.55,.5+o*1.55,rs);lit+=on;j.userData.e.material.emissiveIntensity=1.5*on+.02;j.userData.q.material.opacity=.5*on});P.dad.pose({x:0,z:1.2,ry:PI,t:tt,hx:.12});pt(0,0xffb860,46*lit/20+3,0,6,1);pt(1,0xc8c4ff,40,3,8,8);Zm=1;C([.3,5.6,7.6],[0,5.9,10.4],[0,5.4,-3],[0,5.2,-3],58)}],
// same dinner, now you know
[w(17,0),()=>{dine({dad:{face:'smile',hx:.05}});C([4.4,7.9,8.2],[3.5,7.1,7.2],[-.4,3,-.4],[-.4,3.1,-.6],56)}],
[w(17,5),()=>{dine();C([.6,7.3,2.4],[.3,7,2.0],[-.1,2.4,0],[-.1,2.4,-.1],64)}],
[LW[17][7][2]+.12,()=>{dine({dad:{face:'puzzled',reach:1.05,reach1:1.05,hx:.3}});P.kid.hide();pic.visible=true;picP.material.map=photoT;pic.position.set(0,3.55,-1.35);pic.rotation.set(.62,PI,0);pic.scale.setScalar(.62);picP.material.emissive.set(0xffffff);picP.material.emissiveMap=photoT;picP.material.emissiveIntensity=.35;cam.near=1.35;C([.12,5.5,-2.35],[.04,5.25,-2.2],[0,3.5,-1.3],[0,3.52,-1.3],64)}],
[LW[17][7][2]+1.45,()=>{dine({nokid:1,dad:{face:'puzzled',reach:1.05,reach1:1.05,hx:.16-.1*ss(.3,.8,rs),hz:.3*ss(.25,.75,rs)}});pic.visible=true;pic.position.set(0,2.98,-1.3);pic.rotation.set(.62,PI,0);pic.scale.setScalar(.62);C([.6,5.1,3.4],[.2,4.9,2.4],[0,4.15,-2.9],[0,4.2,-2.9],50);post.fade=ss(END-.2,END-.06,tt)}],
[END,()=>{post.black=1}]];
await document.fonts.load('800 40px O');
const out=document.getElementById('out');out.width=W;out.height=H;const g=out.getContext('2d');
window.shots=S.map(x=>x[0]);document.title=JSON.stringify(window.shots);
let photoT=null,FS=null;const photo=()=>{FS=()=>{streetE([0,0,6]);P.mom.pose({x:-1.35,z:5.6,ry:.12,t:0,face:'smile'});P.dad.pose({x:1.45,z:5.6,ry:-.12,t:0,face:'smile'});P.kid.pose({x:0,z:7,ry:0,t:0,face:'smile'});Zm=1;C([0,5,17],[0,5,17],[0,4.1,6],[0,4.1,6],52)};frame(0);FS=null;const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(out,W*.04,H*.5-W*.52,W*.92,W*.92,0,0,512,512);photoT=new T.CanvasTexture(c);photoT.colorSpace=T.SRGBColorSpace};
window.frame=(t)=>{if(!photoT&&!FS&&t>=LW[17][0][1])photo();tt=t;let i=S.length-1;while(S[i][0]>t+1e-6)i--;const e=S[i+1]?.[0]??60;s=rs=(t-S[i][0])*K;d=(e-S[i][0])*K;u=Math.min(1,s/d);post={};
 for(const k in P)P[k].hide();clearPrints();baby.visible=drop.visible=truck.visible=tapes.visible=player.visible=notes.visible=box0.visible=front.visible=false;props.forEach(q=>q.visible=false);orb.scale.setScalar(1);bigE.e.visible=true;bigL.visible=true;warn.visible=false;tag.scale.setScalar(1);Zm=1.15;city.visible=false;cam.far=260;cam.near=.1;jars[15].visible=true;clouds.visible=true;bedN[1].position.y=1.95;bedN[1].scale.y=1;gap.visible=true;feet.forEach(f=>f.visible=false);pts.forEach(l=>l.intensity=0);spot.intensity=0;curt.forEach((c,k)=>c.position.x=(k?1:-1)*3);
 (FS||S[i][1])();if(town.visible)pts.forEach(l=>l.intensity*=.25);
 for(const f of flies.children){const[a,b,c,p]=f.userData;f.position.set(a+Math.sin(t*.5+p)*1.2,b+Math.sin(t*.7+p*2)*.7,c+Math.cos(t*.4+p)*1.2);f.material.opacity=.35+.5*Math.max(0,Math.sin(t*1.6+p*3));f.material.color.set(p>5?0xc8ff8a:0xbfe0ff)}
 if(post.black){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 R_later.forEach(f=>f());R_later.length=0;comp.render();g.filter=post.sepia?`saturate(${1-post.sepia}) contrast(1.05) brightness(1.1)`:post.warm?'sepia(.32) saturate(1.25) brightness(1.16)':town.visible?'saturate(1.22) brightness(1.07)':'saturate(1.12) brightness(1.05)';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 const v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.62);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,20,.22)');g.fillStyle=v;g.fillRect(0,0,W,H);
 cam.updateMatrixWorld();const pr=HN.filter(h=>h.o).map(h=>{const v=h.f(),dist=cam.position.distanceTo(v);v.project(cam);return{...h,x:(v.x+1)/2*W,y:(1-v.y)/2*H,z:v.z,dist}}).filter(h=>h.z<1).sort((a,b)=>b.dist-a.dist);
 for(const{n,x,y,q,dist}of pr){const v=+n,tx=n.toLocaleString('en-US'),ww=(v<1000?1.25:.85)*q;let px=ww*H/2/Math.tan(cam.fov*PI/360)/dist;px=Math.min(px,W*.3);const c=v<=0?'#ff1f1f':v<20?'#ff3b28':v<2000?'#ffb01f':'#29cfff';g.save();g.font=`800 ${px}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor=c;g.shadowBlur=px*.35;g.lineWidth=px*.2;g.strokeStyle='#0a0a18';g.strokeText(tx,x,y);g.strokeText(tx,x,y);g.shadowColor='transparent';g.fillStyle=c;g.fillText(tx,x,y);g.restore()}HN.length=0;
 if(post.lines){g.save();g.translate(W/2,H*.42);g.fillStyle=`rgba(255,255,255,${.75*post.lines})`;for(let i=0;i<46;i++){const a=i/46*6.283+((i*37)%11)*.02,r=W*(.55+((i*53)%17)/60);g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a-.018)*H,Math.sin(a-.018)*H);g.lineTo(Math.cos(a+.018)*H,Math.sin(a+.018)*H);g.fill()}g.restore()}
 if(post.frame){const b=W*.045,q=g.createLinearGradient(0,0,W,H);['#8a5a12','#ffe08a','#c98a1e','#fff0b0','#a86d14'].forEach((c,i)=>q.addColorStop(i/4,c));g.strokeStyle=q;g.lineWidth=b;g.strokeRect(b/2,b/2,W-b,H-b);g.strokeStyle='rgba(60,30,0,.55)';g.lineWidth=b*.14;g.strokeRect(b,b,W-2*b,H-2*b);g.fillStyle=q;g.beginPath();g.roundRect(W*.27,H*.055,W*.46,H*.05,W*.02);g.fill();g.fillStyle='#4a2a08';g.font=`800 ${W*.062}px O`;g.textAlign='center';g.textBaseline='middle';g.fillText(post.frame,W/2,H*.0815)}
 if(post.white>0){g.fillStyle=`rgba(255,250,240,${Math.min(1,post.white)})`;g.fillRect(0,0,W,H)}
 if(post.fade){g.fillStyle=`rgba(0,0,0,${post.fade})`;g.fillRect(0,0,W,H)}
 const ws=tim.words;let k=ws.findLastIndex(w=>w[1]<=t+.02);if(k>=0&&t<ws[k][2]+.25){const raw=ws[k][0],w=/^I('|$)/.test(raw)?raw:raw.toLowerCase(),tiny=TINY.has(w.toLowerCase()),big=BIG.has(w.toLowerCase()),px=W*(tiny?.06:big?.105:.078),q=(t-ws[k][1]+.02)/.1,z=q<.6?.72+.36*Math.max(0,q)/.6:q<1?1.08-.08*(q-.6)/.4:1;g.save();g.translate(W/2,H*((post.cy||.67)));g.scale(z,z);g.font=`800 ${px}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.68)';g.shadowBlur=W*.013;g.shadowOffsetY=W*.0046;g.lineWidth=px*.24;g.strokeStyle='#111111';g.strokeText(w,0,0);g.shadowColor='transparent';g.fillStyle='#ff3232';g.fillText(w,0,0);g.restore()}
};
window.jpg=(t,q=.93)=>{frame(t);return out.toDataURL('image/jpeg',q).slice(23)};window.ready=1;
