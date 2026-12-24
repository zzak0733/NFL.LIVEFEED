import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {scene,town,forest,room,dining,school,hall,bath,landing,bdoor,gap,feet,R_later,HN,baby,babyPose,drop,truck,tapes,player,reels,notes,singing,curt,prints,trail,clearPrints,flies,P,lamps} from './world.js';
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
const C=(a,b,la,lb,f=45,f2)=>{const e=u*u*(3-2*u)*.5+u*.5;cam.position.set(...mix(a,b,e));cam.fov=lerp(f,f2||f,e);cam.lookAt(...mix(la,lb,e));cam.position.x+=Math.sin(tt*1.1)*.025;cam.rotation.z+=Math.sin(tt*.8)*.004;cam.updateProjectionMatrix()};
const pt=(i,c,p,x,y,z)=>{pts[i].color.set(c);pts[i].intensity=p;pts[i].position.set(x,y,z)};
const skyT=(()=>{const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#2f8fee');q.addColorStop(.55,'#8fd0fb');q.addColorStop(1,'#d9f1ff');g.fillStyle=q;g.fillRect(0,0,4,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const env=(set,bg,fog,h,dr,o={})=>{for(const[k,g]of Object.entries({t:town,f:forest,r:room,d:dining,s:school,h:hall,b:bath,l:landing}))g.visible=set==k;scene.background=new T.Color(bg);scene.fog=new T.FogExp2(bg,fog);hemi.intensity=h;hemi.groundColor.set(0x141428);hemi.color.set(o.hc||0x5f7fd8);dir.color.set(o.dc||0x8fb0ff);dir.intensity=dr;const c=o.c||[0,0,0],q=o.from||[14,30,12];dir.target.position.set(...c);dir.position.set(c[0]+q[0],c[1]+q[1],c[2]+q[2]);flies.position.set(...(o.fl||c));flies.visible=set=='f'};
const townE=(c,o={})=>{env('t',0xa8daf8,.0045,1.7,2.7,{c,hc:0xcfe6ff,dc:0xfff0d0,from:[12,26,20],...o});scene.background=skyT;hemi.groundColor.set(0x8a8478);// 4 lamps nearest to c
 lamps.map(l=>[Math.hypot(l[0]-c[0],l[2]-c[2]),l]).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([,l],i)=>pt(i,0xffa24a,0,l[0],l[1]-.8,l[2]))};
const forE=(c,o={})=>{env('f',o.bg||0x1c3f8c,o.fog||.024,o.h||1.5,o.d||1.5,{c,from:[-10,26,-14],...o})};
const roomE=(lit=1)=>{env('r',0xbfe2fa,.002,1.0+.35*lit,2.6,{c:[0,3,0],from:[4,13,-20],hc:0xfff0dc,dc:0xfff0cc});hemi.groundColor.set(0x8a7460);pt(0,0xffe2c0,20*lit+6,0,6,1);pt(1,0xdff0ff,22,0,6,-7.5)};
const flash=(x,y,z,tx,ty,tz,i=260)=>{spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz);spot.intensity=i;spot.color.set(0xfff1d0)};

const tim=await(await fetch('timing.json')).json();const LW=[];for(const w of tim.words)(LW[w[3]]??=[]).push(w);const W_=(l,k,o=-.06)=>LW[l][k][1]+o;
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
const say3=()=>3-LW[13].filter(q=>q[1]<=tt).length;
const porchMom=(o={})=>P.mom.pose({x:-14.4,y:.75,z:.1,ry:PI/2-.25,t:tt,num:3,...o});
const truckAt=(z,x=0)=>{truck.visible=true;truck.position.set(x,0,z)};
const S=[
[0,()=>{townE([0,0,14]);C([2.2,5.4,31],[.5,4.2,25.5],[0,3.4,8],[0,3.4,6],46);[['a1',-3.2,14,8214],['a2',2.9,11.5,1530],['a3',-.6,7,12840],['k2',4.6,16,64022],['a4',-7.8,9,960],['a5',8,5,4417],['k1',1.1,16.2,71530]].forEach(([k,x,z,n],i)=>P[k].pose({x,y:Math.abs(x)>6?.2:0,z:z+rs*1.7,w:wk(tt)+i*1.3,a:.5,num:n,ns:1.15}))}],
[W_(0,7),()=>{townE([0,0,10]);pt(3,0x9fdcff,9,.8,4.6,13);C([.9,4.7,15.4],[.75,4.5,14.3],[.45,3.7,10],[.5,3.75,10],42);P.kid.pose({z:10,t:tt,num:58291,reach1:lerp(0,1.75,ss(.05,.55,rs)),rz1:-.25*ss(.05,.55,rs),hx:.15,hy:.18,ns:.8,np:[.5,.6,.2]})}],
[W_(0,13),()=>{townE([0,0,10]);pt(3,0xffc890,34,0,6,15);C([-.5,4,19.4],[0,3.9,18],[0,2.7,10],[0,2.7,10],44);const n=[0,.38,.62,.9].filter(q=>q<rs).length;P.k1.pose({x:-1.35,z:10,ry:.45,t:tt,num:71530-n,ns:1.1,np:[.24,.61,.13],face:rs%.3<.15?'smile':'neutral',wave:.0});P.k2.pose({x:1.35,z:10,ry:-.45,t:tt,num:64022,ns:1.1,np:[.76,.61,.13],hz:.12*Math.sin(tt*3)})}],
[W_(1,0),()=>{townE([-8,0,3]);const k=ss(W_(1,4,0)-W_(1,0)+.12,W_(1,4,0)-W_(1,0)+.85,rs),z0=rs>W_(1,4,0)-W_(1,0);pt(3,z0?0xff5040:0xffc080,z0?26:34,-6.6,6,7);C([-5.6,4.6,14.4],[-6.4,4.3,13],[-8.4,3.3,4],[-8.4,2.7,4],48);P.old.pose({x:-8.4,y:.2+.4*k,z:4,ry:.25,t:tt,num:z0?0:1,ns:1.7,np:[.8,.56,.2],face:z0?'closed':'neutral',lean:-1.45*k*k})}],
[W_(2,0),()=>{townE([0,0,2]);C([0,5,17],[0,4.4,14],[0,3,2],[0,3,2],50);[['a1',-3.4,3,8210],['a4',-1.2,1,960],['a3',1.3,1.6,12840],['a2',3.5,3.2,1530],['k3',.1,5,40112]].forEach(([k,x,z,n],i)=>P[k].pose({x,z,ry:-x*.14,t:tt+i,num:n,ns:1.1,hy:Math.sin(tt*1.3+i*2)*.3}))}],
[W_(2,5),()=>{townE([0,0,2]);pt(3,0xffd0a0,30,0,6,6);C([1.6,4.6,7],[1,4.6,6.2],[0,4.3,1],[0,4.3,1],42);P.a3.pose({x:-.2,z:1,t:tt,hx:.38*Math.max(0,Math.sin(rs*13))})}],
[W_(2,7),()=>{townE([0,0,2]);pt(3,0xffd0a0,30,0,6,6);C([-2.2,4.4,7.4],[-1.8,4.4,6.8],[.2,3.8,1],[.3,3.8,1],44);P.a4.pose({x:0,z:1,ry:.5,t:tt,reach:1.5*ss(0,.25,rs)})}],
[W_(2,9),()=>{inn('s',0xeaf2ff,34,{p:[0,9,3],hc:0xdce8ff,h:1.1});C([-1.8,5.8,11.4],[-.8,5.6,10],[.3,4.4,-1],[.2,4.6,-3],56);[['k1',-3.4,2.2,71526],['kid',.7,1.2,58291],['k3',3.4,2.2,40112],['k2',0,-2.4,64022]].forEach(([k,x,z,n],i)=>P[k].pose({x,y:-.1,z,sit:-1.5,t:tt+i,num:n,reach:1.15+Math.sin(tt*14+i)*.08,hx:.25,ns:1.1}))}],
[W_(3,0),()=>{dinner({sis:{x:40},dad:{x:40},kid:{num:58291},mom:{x:0,y:-.65,z:-2.95,ry:0,num:3,ns:.8,np:[.5,.62,.17],hx:.05},nokid:1});C([1.8,4.9,4.8],[.8,4.6,3.2],[0,3.5,-2.9],[0,3.6,-2.9],44)}],
[W_(3,5),()=>{dinner({sis:{x:40},dad:{x:40},mom:{x:0,y:-.65,z:-2.95,ry:0,num:3,ns:1.2,np:[.53,.57,.17],hx:.2},kid:{hx:.15}});C([4.4,7.6,7.8],[3.2,6.6,6.4],[0,2.9,-.8],[0,3,-1.2],52)}],
[W_(4,0),()=>{dinner({sis:{x:40},dad:{x:40},nokid:1,mom:{x:0,y:-.65,z:-2.95,ry:0,num:3,ns:lerp(1.1,1.7,ss(.7,1.1,rs)),np:[.5,.61,lerp(.18,.42,ss(.7,1.1,rs))],hx:.2}});C([.9,4.3,2.6],[.3,3.9,1.6],[.05,3.5,-2.9],[.05,3.4,-2.9],44)}],
[W_(5,0),()=>{roomE(.75);C([-5.6,5.4,-3.4],[-5,5,-2.6],[-3.7,3.2,5],[-3.7,3.3,5],46);P.k1.pose({x:-4.8,y:.95,z:4.9,ry:PI,sit:-1.5,t:tt,face:'smile',});P.a4.pose({x:-2.3,z:5.4,ry:-PI/2-.75,t:tt,lean:.15,hx:.3,hug:.7,face:'smile'})}],
[W_(5,5),()=>{townE([0,0,6]);pt(3,0xffc080,46,1.5,6.5,12);C([1,4.2,16.4],[.2,4,15],[0,3.2,6],[0,3.2,6],44);P.k2.pose({x:-1.1,z:6.4,ry:.75,t:tt,face:'smile',hy:.1,hx:-.15});P.a2.pose({x:.85,z:5.9,ry:-.95,t:tt,face:'smile',hug:.95,lean:.12,hx:.12,hy:.05,np:[.24,.2,.15],ns:1.2,num:1527-Math.min(3,Math.floor(rs/.17))})}],
[W_(6,0),()=>{roomE(.4);pt(2,0xffc890,20,-.6,6.5,-.5);C([-2.4,4.9,-1.2],[-1.4,4.9,.4],[1.2,4.4,5],[1.2,4.6,5],46);P.mom.pose({x:1.2,z:5,ry:PI+.42,t:tt,num:3,ns:.9,np:[.5,.87,.24],face:'sad',hx:.1,hy:rs>.8?Math.sin((rs-.8)*11)*.42:0})}],
[W_(7,0),()=>{roomE(.12);curt.forEach((c,i)=>c.position.x=(i?1:-1)*2.6);pt(2,0x8fb0ff,40,0,7,-2);C([-.6,5,-3.2],[-2,4.6,-1.8],[-4.8,3.2,4.4],[-4.8,3.5,4.4],44);P.kid.pose({x:-4.8,y:.75,z:4.6,ry:PI,sit:-1.5,t:tt,face:'sad',hx:.25,})}],
[W_(8,0),()=>{const k=ss(.5,.8,rs);dinner({sis:{x:40},dad:{x:40},mom:{x:0,y:-.65,z:-2.95,ry:0,num:3,ns:1.2,np:[.6,.5,.17],face:'neutral'},kid:{sit:-1.5*(1-k),y:lerp(-.35,0,k),z:lerp(2.95,3.1,k),reach:1.1*k,reach1:1.1*k,lean:.12*k}});C([3.6,6.2,7.6],[2.6,5.6,6.4],[0,3.2,0],[0,3.5,0],50)}],
[W_(8,5),()=>{inn('d',0xffe0b8,20,{h:.8});pt(1,0xffd0a0,5,1.5,6,.2);C([.8,4.4,-3],[.3,4.5,-1.5],[0,4.2,3],[0,4.3,3],44);P.kid.pose({z:3,ry:PI,t:tt,face:'scream',num:58290-n0(8)+5,ns:.8,np:[.5,.87,.2],reach1:1.3,rz1:-.35,lean:.1,hz:Math.sin(tt*22)*.03})}],
[W_(9,0),()=>{dinner({sis:{x:40},dad:{x:40},nokid:1,mom:{x:0,y:-.65,z:-2.95,ry:0,num:3,ns:.8,np:[.5,.87,.26],face:'sad',hx:.18*ss(.2,1.2,rs),hz:Math.sin(tt*20)*.012,reach1:.9,rz1:-.2,hy:rs>1.1?Math.sin((rs-1.1)*7)*.16:0}});pt(1,0xffd8b0,1,1,5.6,.4);C([-.8,4.7,3.6],[0,4.3,2.2],[0,3.6,-2.9],[.05,3.55,-2.9],44)}],
[W_(10,0),()=>{townE([-8,0,0]);pt(3,0xffb060,30,-11,7,3);const x=-14+rs*6.5,y=x<-13?.6:x<-6?.2:0;C([-4,3.2,10],[1,2.9,10.5],[x+.4,3.1,1],[x+.3,3,1.4],48);P.kid.pose({x,y,z:.6+rs*.8,ry:PI/2-.15,w:run(tt),a:1.1,face:'sad',lean:.16,})}],
[W_(11,0),()=>{townE([0,0,4]);const k=ss(.1,1.1,rs);truckAt(-34+rs*21,1.9);pt(3,0xffe6b0,lerp(16,70,k),2,4,-4+k*2);C([.9,3.9,11.6],[.4,3.8,10],[0,3.6,3],[0,3.7,2],46);P.kid.pose({z:4,x:-.75,ry:.1,t:tt,face:'sad',hx:.22})}],
[W_(12,0),()=>{townE([-12,0,0]);pt(3,0xffe6b0,7,-10.5,6,2.5);C([-8.6,5,3.1],[-9.8,5,2.4],[-14.4,4.8,.1],[-14.4,4.9,.1],42);porchMom({face:'scared',ns:.7,np:[.5,.6,.26]})}],
[W_(13,0),()=>{townE([-12,0,0]);pt(3,0xffe6b0,8,-10,6,2.6);const n=say3();C([-7.6,4.8,3.4],[-8.8,4.8,2.8],[-14.2,4.4,.3],[-14.2,4.4,.35],46);porchMom({face:'scream',lean:.14,num:n,ns:1.15+.35*Math.max(0,1-4*(tt-(LW[13].filter(q=>q[1]<=tt).at(-1)?.[1]??0))),np:[.5,.61,.32+.12*Math.max(0,1-4*(tt-(LW[13].filter(q=>q[1]<=tt).at(-1)?.[1]??0)))],reach1:1.45,rz1:.1,hz:Math.sin(tt*26)*.03})}],
[W_(14,0),()=>{townE([0,0,4]);const k=ss(.08,.6,rs);truckAt(-13+rs*17,-1.5);pt(3,0xffe6b0,60,0,5,truck.position.z+5);C([1.9,3.2,20],[2.1,3,19],[1.1,3,3],[1.6,2.8,4],54);P.kid.pose({x:lerp(-.4,3.3,k),y:Math.sin(k*PI)*1.9+.2*k,z:4.6+k,ry:.5,lean:lerp(0,.9,Math.sin(k*PI*.75)),face:'scream',hug:.9,t:tt})}],
[W_(15,0),()=>{townE([2,0,4]);pt(3,0xb8c8ff,36,2,6,9);const k=ss(.15,.6,rs);C([6.6,3.2,10.8],[5.6,3.6,9.4],[4.8,3,5],[4.8,3.6,5],44);P.kid.pose({x:4.8,y:0,z:5,ry:lerp(.6,-.5,k),hy:-.35*k,t:tt,face:'scared'})}],
[W_(15,5),()=>{townE([-9,0,2]);pt(3,0xffb878,26,-10,6,4);const k=Math.min(1,rs/1.1);C([-5.4,6.8,10],[-6.6,6.2,8.8],[-11.4,.8,.6],[-11.4,.8,.8],48);P.mom.pose({x:-8.7,y:.62,z:.8,ry:PI/2,lean:-1.47,t:0,face:'closed',num:0,ns:1.3,np:[.72,.42,.2]});P.kid.pose({x:lerp(-3,-6.6,k),y:.2,z:3-k*.6,ry:-PI/2-.5,w:rs<1.1?run(tt):undefined,t:tt})}],
[W_(15,11),()=>{townE([-9,0,2]);pt(3,0xff5040,14,-9.6,3.4,3.4);C([-7.8,4.6,6.2],[-8.4,3.6,5],[-10.6,.9,1.5],[-10.5,.9,1.6],42,36);P.mom.pose({x:-8.7,y:.62,z:.8,ry:PI/2,lean:-1.47,t:0,face:'closed',num:0,ns:lerp(1.1,1.6,ss(.3,.7,rs)),np:[.5,.48,lerp(.25,.45,ss(.3,.7,rs))]});post.sepia=.35*ss(.4,1.2,rs)}],
[W_(16,0),()=>{roomE(.2);tapes.visible=true;const k=ss(.5,1.3,rs);tapes.position.set(1.1,0,lerp(3.4,1.4,0));tapes.position.x=lerp(3.4,.9,k);tapes.rotation.y=.1;C([3.6,6,-4.6],[2.8,5.5,-3.8],[0,2.2,2.4],[-.1,2.2,2.2],48);P.kid.pose({x:-1.1,y:-.9,z:2.2,ry:PI/2,sit:-1.2,t:tt,face:'sad',reach:1.2,reach1:1.2,hx:.25,lean:.1})}],
[W_(16,10),()=>{roomE(-.2);tapes.visible=true;tapes.position.set(0,0,1);tapes.rotation.y=0;pt(2,0xffd8a8,1,1,5,2.6);C([1.4,5,4.6],[.4,4.2,3],[0,.8,1],[0,.9,.95],44)}],
[W_(17,0),()=>{roomE(.7);player.visible=true;player.position.set(0,0,0);player.rotation.y=.12;reels.forEach(r=>r.rotation.z=-tt*4);pt(2,0xffd8a8,9,1.5,5,4);C([1.6,3.4,6.4],[.5,2.4,4.8],[0,1.9,0],[0,1.7,0],42);singing(0,1.9,0,tt)}],
[W_(17,4),()=>{roomE(.6);pt(2,0xffc890,9,.6,6.6,5.2);babyPose(-.4,1.6,1.2,.5,rs>.9?'closed':'smile',.05*Math.sin(tt*2));box0.visible=true;C([2.6,5,8.2],[1.4,4.7,6.9],[.2,3.3,1],[.2,3.4,1],46);P.mom.pose({x:1.9,z:.9,ry:-PI/2+.55,t:tt,face:'smile',lean:.08+.03*Math.sin(tt*2),hx:.28,hy:.12,hug:.55,num:Math.max(3,Math.round(9120-rs*1400)),ns:1.1,np:[.27,.2,.17]});singing(1.3,5,1.6,tt);post.warm=1}],
[W_(18,0),()=>{roomE(.6);pt(2,0xffc890,5,1.4,6.5,4);C([.2,4.9,8],[.5,4.7,6.8],[.9,4.2,.9],[1,4.2,.9],42);P.mom.pose({x:1,z:.9,ry:-.25,t:tt,face:rs%.7<.4?'smile':'closed',hz:.09*Math.sin(tt*2),hx:.12,num:Math.max(3,Math.round(240*(1-ss(0,1.05,rs)))+3),ns:1,np:[.5,.87,.28]});singing(-.4,4.6,1.2,tt);post.warm=1}],
[W_(18,7),()=>{roomE(.45);curt.forEach((c,i)=>c.position.x=(i?1:-1)*2.9);player.visible=true;player.position.set(1.7,0,-2.4);player.rotation.y=-.35;reels.forEach(r=>r.rotation.z=-tt*4);pt(2,0xffd0a0,20,1.5,5,1.4);C([.3,3.2,4.6],[.9,5.4,7.2],[.1,2.6,-2.6],[.2,3.6,-3.4],46);P.kid.pose({x:-.7,y:-.95,z:-2.4,ry:.25,sit:-1.5,t:tt,face:rs<1.1?'sad':'smile',hx:.05,hy:.3,});singing(1.6,2.6,-2.2,tt);const g=ss(1,2.2,rs);if(g>0)P.mom.pose({x:.9,y:.3,z:-4.4,ry:-.12,t:tt,face:'smile',hx:.2,ghost:g});post.fade=ss(3.2,3.9,rs)}],
[49.6,()=>{post.black=1}]];
await document.fonts.load('800 40px O');
const out=document.getElementById('out');out.width=W;out.height=H;const g=out.getContext('2d');
window.shots=S.map(x=>x[0]);document.title=JSON.stringify(window.shots);
window.frame=(t)=>{tt=t;let i=S.length-1;while(S[i][0]>t+1e-6)i--;const e=S[i+1]?.[0]??60;s=rs=t-S[i][0];d=e-S[i][0];u=Math.min(1,s/d);post={};
 for(const k in P)P[k].hide();clearPrints();baby.visible=drop.visible=truck.visible=tapes.visible=player.visible=notes.visible=box0.visible=false;gap.visible=true;feet.forEach(f=>f.visible=false);pts.forEach(l=>l.intensity=0);spot.intensity=0;curt.forEach((c,k)=>c.position.x=(k?1:-1)*3);
 S[i][1]();if(town.visible)pts.forEach(l=>l.intensity*=.25);
 for(const f of flies.children){const[a,b,c,p]=f.userData;f.position.set(a+Math.sin(t*.5+p)*1.2,b+Math.sin(t*.7+p*2)*.7,c+Math.cos(t*.4+p)*1.2);f.material.opacity=.35+.5*Math.max(0,Math.sin(t*1.6+p*3));f.material.color.set(p>5?0xc8ff8a:0xbfe0ff)}
 if(post.black){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 R_later.forEach(f=>f());R_later.length=0;comp.render();g.filter=post.sepia?`saturate(${1-post.sepia}) contrast(1.05) brightness(1.1)`:post.warm?'sepia(.32) saturate(1.25) brightness(1.16)':town.visible?'saturate(1.22) brightness(1.07)':'saturate(1.12) brightness(1.05)';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 const v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.62);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,20,.22)');g.fillStyle=v;g.fillRect(0,0,W,H);
 for(const[n,x,y,z]of HN){const v=+n,q=n.toLocaleString('en-US');g.save();g.font=`800 ${W*z}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const c=v<=0?'#ff1f1f':v<20?'#ff3b28':v<2000?'#ffb01f':'#29cfff';g.shadowColor=c;g.shadowBlur=W*.05;g.lineWidth=W*z*.2;g.strokeStyle='#0a0a18';g.strokeText(q,x*W,y*H);g.strokeText(q,x*W,y*H);g.shadowColor='transparent';g.fillStyle=c;g.fillText(q,x*W,y*H);g.restore()}HN.length=0;
 if(post.fade){g.fillStyle=`rgba(0,0,0,${post.fade})`;g.fillRect(0,0,W,H)}
 const ws=tim.words;let k=ws.findLastIndex(w=>w[1]<=t+.02);if(k>=0&&t<Math.max(ws[k][2]+.2,0)){const a=Math.min(1,(t-ws[k][1]+.03)/.1),z=a<1?.55+.55*a:1+.1*Math.max(0,1-(t-ws[k][1]-.07)/.08);g.save();g.translate(W/2,H*.735);g.scale(z,z);g.font=`800 ${W*.098}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=W*.012;g.shadowOffsetY=W*.006;g.lineWidth=W*.021;g.strokeStyle='#0a0a06';g.strokeText(ws[k][0],0,0);g.shadowColor='transparent';g.fillStyle='#e4ff1c';g.fillText(ws[k][0],0,0);g.restore()}
};
window.jpg=(t,q=.93)=>{frame(t);return out.toDataURL('image/jpeg',q).slice(23)};window.ready=1;
