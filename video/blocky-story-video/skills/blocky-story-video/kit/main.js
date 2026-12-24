import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {scene,town,forest,room,dining,school,hall,bath,landing,bdoor,gap,feet,baby,babyPose,drop,curt,prints,trail,clearPrints,flies,P,lamps} from './world.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||720),H=W*16/9;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const cam=new T.PerspectiveCamera(45,9/16,.1,260);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});
const comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.5,.6,.85);comp.addPass(bloom);comp.addPass(new OutputPass());
const hemi=new T.HemisphereLight(0x5f7fd8,0x141428,1);scene.add(hemi);
const dir=new T.DirectionalLight(0x8fb0ff,1);dir.castShadow=true;dir.shadow.mapSize.set(1024,1024);Object.assign(dir.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});dir.shadow.bias=-.0006;dir.shadow.normalBias=.04;scene.add(dir,dir.target);
const pts=[0,1,2,3].map(()=>{const l=new T.PointLight(0xffffff,0,40,1.6);scene.add(l);return l});
const spot=new T.SpotLight(0xfff1d0,0,60,.36,.5,1.2);spot.castShadow=true;spot.shadow.mapSize.set(512,512);spot.shadow.bias=-.002;scene.add(spot,spot.target);
const lerp=(a,b,f)=>a+(b-a)*f,mix=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let u=0,tt=0,d=0,s=0,rs=0;// u:0..1 in shot, s: secs in shot
const C=(a,b,la,lb,f=45,f2)=>{const e=u*u*(3-2*u)*.5+u*.5;cam.position.set(...mix(a,b,e));cam.fov=lerp(f,f2||f,e);cam.lookAt(...mix(la,lb,e));cam.position.x+=Math.sin(tt*1.1)*.025;cam.rotation.z+=Math.sin(tt*.8)*.004;cam.updateProjectionMatrix()};
const pt=(i,c,p,x,y,z)=>{pts[i].color.set(c);pts[i].intensity=p;pts[i].position.set(x,y,z)};
const env=(set,bg,fog,h,dr,o={})=>{for(const[k,g]of Object.entries({t:town,f:forest,r:room,d:dining,s:school,h:hall,b:bath,l:landing}))g.visible=set==k;scene.background=new T.Color(bg);scene.fog=new T.FogExp2(bg,fog);hemi.intensity=h;hemi.color.set(o.hc||0x5f7fd8);dir.color.set(o.dc||0x8fb0ff);dir.intensity=dr;const c=o.c||[0,0,0],q=o.from||[14,30,12];dir.target.position.set(...c);dir.position.set(c[0]+q[0],c[1]+q[1],c[2]+q[2]);flies.position.set(...(o.fl||c));flies.visible='tf'.includes(set)};
const townE=(c,o={})=>{env('t',0x16205a,.0135,1.5,1.1,{c,...o});// 4 lamps nearest to c
 lamps.map(l=>[Math.hypot(l[0]-c[0],l[2]-c[2]),l]).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([,l],i)=>pt(i,0xffa24a,90,l[0],l[1]-.8,l[2]))};
const forE=(c,o={})=>{env('f',o.bg||0x1c3f8c,o.fog||.024,o.h||1.5,o.d||1.5,{c,from:[-10,26,-14],...o})};
const roomE=(lit=1)=>{env('r',0x0a1230,.004,.55+.5*lit,1.3,{c:[0,3,0],from:[3,13,-20],hc:lit>.5?0xffd0a0:0x5f7fd8});pt(0,0xffa655,60*lit+2,0,5,5);pt(1,0x5f8cff,26,0,6,-7.5)};
const flash=(x,y,z,tx,ty,tz,i=260)=>{spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz);spot.intensity=i;spot.color.set(0xfff1d0)};

const tim=await(await fetch('timing.json')).json();const LW=[];for(const w of tim.words)(LW[w[3]]??=[]).push(w);const W_=(l,k,o=-.06)=>LW[l][k][1]+o;
const PI=Math.PI,run=t=>t*12,wk=t=>t*7.2,A=k=>P[k];let post={};
const inn=(set,c,i=60,o={})=>{env(set,0x05060e,.006,o.h??.9,o.d??.5,{c:[0,2,0],from:[4,14,8],hc:o.hc||0xffd8b0,dc:0xffe0c0});pt(0,c,i,...(o.p||[0,6.8,0]))};
const dinner=(o={})=>{inn('d',0xffb468,85,{h:.75});pt(1,0x5f8cff,14,-5,7,-5);
 P.sis.pose({x:0,y:-.05,z:-2.75,sit:-1.5,t:tt,mask:1,...o.sis});P.mom.pose({x:-4.55,y:-.65,z:0,ry:PI/2,sit:-1.5,t:tt,mask:1,...o.mom});P.dad.pose({x:4.55,y:-.7,z:0,ry:-PI/2,sit:-1.5,t:tt+1,mask:1,...o.dad});if(!o.nokid)P.kid.pose({x:0,y:-.35,z:2.95,ry:PI,sit:-1.5,t:tt,mask:1,...o.kid})};
const laugh=()=>({hx:-.18+Math.sin(tt*17)*.09,hz:Math.sin(tt*8.5)*.08,lean:Math.sin(tt*17)*.03});
const CR=[['dad',-1.6,-8.2],['a1',1.5,-8.6],['a2',-4.2,-9.4],['a3',4.3,-9.2],['k2',-.1,-7.2],['a4',-2.9,-11.6],['a5',3,-11.8],['a6',.1,-11.2],['k1',-3.1,-7.6],['k3',3.1,-7.5]];
const crowd=(f,dz=0)=>CR.forEach(([k,x,z],i)=>P[k].pose({x,z:z+dz,t:tt+i,mask:1,...f(i,k)}));
const mirror=()=>{inn('b',0xffe6c4,62,{p:[0,8.6,2.2],h:.85,hc:0xe8f0ff})};
const S=[
[0,()=>{townE([0,0,14]);C([2.2,5.2,31],[.4,4.2,25],[0,3.6,8],[0,3.7,6],46);const a=[['a1',-3.4,14],['a2',2.9,11],['dad',-.6,7],['k2',4.6,16],['a3',-8,9],['a4',8,5],['a6',-4,1],['k1',1.3,15.5]];a.forEach(([k,x,z],i)=>P[k].pose({x,y:Math.abs(x)>6?.2:0,z:z+rs*1.7,w:wk(tt)+i*1.3,a:.55,mask:1}))}],
[W_(0,7),()=>{townE([0,0,10]);pt(3,0xffc890,40,0,6,16);C([0,3.3,16.5],[0,3.4,14.2],[0,3.1,9],[0,3.2,9],42);[['k3',-2.1],['k2',0],['k1',2.1]].forEach(([k,x])=>P[k].pose({x,z:9,t:tt,mask:1,mg:.4,hz:.38*ss(.25,.75,rs)}))}],
[W_(1,0),()=>{inn('s',0xeaf2ff,70,{p:[0,9,3],hc:0xdce8ff,h:1.1});C([-2.4,4.6,10],[-1.6,4.3,8.6],[0,3.6,0],[0,3.6,0],52);[['k1',-3.4,2.2],['kid',0,2.2],['k3',3.4,2.2],['k2',-3.4,-2.4],['sis',0,-2.4]].forEach(([k,x,z],i)=>P[k].pose({x,y:-.1,z,sit:-1.5,t:tt+i,mask:1}))}],
[W_(1,3),()=>{dinner();C([5,8.8,8.2],[4.2,8.2,7.4],[0,2.7,-.2],[0,2.8,-.5],56)}],
[W_(1,6),()=>{roomE(.12);curt.forEach((c,i)=>c.position.x=(i?1:-1)*1.9);pt(2,0x8fb0ff,34,-1,7.5,2);C([-.6,7.2,-.4],[-1.8,6.6,1],[-4.8,3,4.6],[-4.8,3.1,5],44);P.kid.pose({x:-4.8,y:2.55,z:2,ry:PI,lean:-1.45,t:tt,mask:1,mg:.45})}],
[W_(2,0),()=>{roomE(.9);C([1,4.5,5.4],[.6,4.1,4.7],[.4,2.9,-.7],[.4,2.9,-.7],58);P.kid.pose({x:-1.1,z:-.6,ry:PI/2-.35,s:.5,t:tt,mask:1,hx:-.35});P.mom.pose({x:1.7,z:-.9,ry:-PI/2+.3,t:tt,mask:1,hx:.4,lean:.12})}],
[W_(2,8),()=>{roomE(.7);pt(2,0xc79bff,14,0,4,4);C([-.3,3.9,4.6],[0,4.3,3.4],[0,4.5,0],[0,4.7,0],42);P.mom.pose({z:-.4,t:tt,mask:1,mg:.45,hx:.22,hz:.12*Math.sin(tt*1.6),lean:.1})}],
[W_(3,0),()=>{roomE(.7);C([.5,2.9,3.2],[.2,2.8,2.5],[0,2.45,0],[0,2.45,0],40);P.kid.pose({s:.5,t:tt,mask:1,hx:.05+.2*Math.sin(Math.min(1,Math.max(0,(rs-.25)/.7))*PI*2)*(rs>.25&&rs<.95?1:0),wave:.62*ss(.2,.5,rs),ws:0})}],
[W_(4,0),()=>{dinner({sis:rs>1?laugh():{}});C([-3.4,7.4,8.4],[-2.4,6.5,6.6],[0,3,-1.2],[0,3.2,-2],52)}],
[W_(4,7),()=>{const f=rs-(W_(4,12,0)-W_(4,7));dinner({nokid:1,sis:{...laugh(),mask:f<0,face:'blank'}});C([.9,4,2.4],[.35,3.9,1.5],[0,3.5,-2.7],[0,3.5,-2.7],44);if(f>=0){const y=Math.max(2.62,3.25-9*f*f);drop.visible=true;drop.scale.setScalar(.66);drop.position.set(.06*f*8,y,-1.95+Math.min(f*2.4,.85));drop.rotation.set(-1.5*Math.min(1,f*3.6),0,.25*Math.min(1,f*4))}}],
[W_(5,0),()=>{dinner({nokid:1,sis:{mask:0,face:'blank',hx:lerp(.55,-.05,ss(.1,.75,rs))}});drop.visible=true;drop.scale.setScalar(.66);drop.position.set(.3,2.6,-1.1);drop.rotation.set(-1.5,0,.25);C([-.9,3.9,1.4],[-.3,3.7,.1],[0,3.5,-2.7],[0,3.5,-2.7],42)}],
[W_(6,0),()=>{dinner({nokid:1,sis:{mask:0,face:'blank',hz:.35*ss(.2,2.4,rs)}});pt(2,0xffe0c0,9,1.4,4.6,0);C([.7,3.75,.3],[.1,3.65,-.65],[0,3.5,-2.7],[0,3.52,-2.7],40)}],
[W_(7,0),()=>{dinner({sis:{mask:0,face:'blank',...laugh()},mom:{hy:.35},dad:{hy:-.35},kid:{hx:-.1}});C([3.2,7,7.6],[2.2,6.1,5.6],[0,3,-1.6],[0,3.2,-2.2],50)}],
[W_(8,0),()=>{const k=ss(.75,1.5,rs);dinner({nokid:1,mom:{x:-2.15,y:0,z:-2.7,ry:PI/2,sit:0,lean:.12,hx:.3,hug:.95},sis:{ry:-.45,mask:k>.05,mo:1-k,face:'blank'}});C([2.2,4.9,4],[1.6,4.7,3],[-1,3.6,-2.7],[-.9,3.7,-2.7],50);pt(0,0xffb468,30,2,7,2)}],
[W_(8,13),()=>{dinner({nokid:1});pt(0,0xffb468,40,0,6.8,3);const k=ss(.05,.5,rs);C([-1.9,4.3,3.4],[-2.6,4.15,2.5],[-4.4,3.95,0],[-4.4,3.95,0],40);P.mom.pose({x:-4.55,y:-.65,z:0,ry:PI/2-.7,sit:-1.5,t:tt,mask:1,mg:.45,hy:lerp(.7,.05,k),hx:.06})}],
[W_(9,0),()=>{env('h',0x05060e,.02,.6,.4,{c:[0,4,0],from:[3,16,12],hc:0xffd8b0});const z=2.2-rs*5.2,y=Math.max(0,.6*Math.floor(Math.max(0,1.5-z)+1));pt(0,0xffb468,60,0,8,4);pt(1,0x6f98ff,40,0,12,-7);C([.8,3,10],[.3,4.6,6.6],[0,3.5,1],[0,6.4,-3],54);P.kid.pose({z,y,ry:PI,w:run(tt),a:1.05,mask:1,lean:.12})}],
[W_(9,3),()=>{mirror();C([2.3,5.3,2.6],[1.4,4.7,.6],[0,3.6,-3],[.2,3.4,-3.6],52);P.kid.pose({x:-.1,z:-2.7,ry:PI*(1-.0*ss(.4,.9,rs)),t:tt,mask:1,reach:1.35,reach1:1.35,lean:.12})}],
[W_(9,7),()=>{const k=ss(.35,.8,rs);mirror();C([0,4.6,11.4],[0,4.55,9.6],[0,4.35,0],[0,4.3,0],42);pt(1,0xffe6c4,9,0,5.6,7.6);P.kid.pose({z:1.6,y:.35,t:tt,mask:1,hands:1,mo:k,face:rs>.95?'scared':'closed'})}],
[W_(10,0),()=>{mirror();pt(1,0xffe6c4,16,1.5,6,4);C([.35,4.65,5.4],[.3,4.65,5],[0,4.6,1.6],[0,4.6,1.6],36);P.kid.pose({z:1.6,y:.35,t:tt,face:'scared'})}],
[W_(10,3),()=>{mirror();pt(1,0xffe6c4,16,-1.5,6,4);C([1.25,4.35,3.75],[1.15,4.35,3.6],[0,4.12,1.9],[0,4.12,1.9],44);P.kid.pose({z:1.6,y:.35,t:tt,face:'scared',hy:.12})}],
[W_(10,7),()=>{mirror();pt(1,0xffe6c4,16,1,5.6,4.4);C([0,4.1,5],[0,4.1,4.4],[0,3.95,1.6],[0,3.95,1.6],36);P.kid.pose({z:1.6,y:.35,t:tt,face:'scared',hz:Math.sin(tt*26)*.012})}],
[W_(11,0),()=>{mirror();pt(0,0xffe6c4,26,0,8.6,2);gap.visible=true;const k=ss(.1,.6,rs);C([1.3,1.6,3.6],[.7,1,.9],[0,1,-4],[0,.05,-4],46);feet.forEach((f,i)=>{f.visible=true;f.position.x=(i?.45:-.45)+lerp(-2,0,ss(.35,1,rs))});P.kid.pose({x:-1.9,z:-.6,ry:PI-.3,t:tt,lean:.05,hx:.2})}],
[W_(11,7),()=>{env('l',0x05060e,.02,.45,.35,{c:[0,2,0],from:[-4,12,8],hc:0x8090d0});pt(0,0xffd890,22,1.6,1,1.4);pt(1,0xc79bff,20,-.6,5.5,3.6);C([-2.2,4.4,7.6],[-1.5,4.7,6],[.9,3.9,.2],[1,4.2,.2],46);P.mom.pose({x:.75,z:.2,ry:PI/2-.75,t:tt,mask:1,mg:.5,hz:.3*ss(.2,.8,rs),hy:-.15,reach1:0,reach:1.5+Math.abs(Math.sin(tt*9))*.2*(rs<.7?1:0)})}],
[W_(12,0),()=>{townE([-8,0,0]);pt(3,0xffb060,30,-11,7,3);C([-1,3,11],[1.4,2.7,12.5],[-9,3.2,1],[-3,2.6,3],52);const x=-13+rs*6;C([-3,3,9.5],[-1.5,2.6,9.5],[x+.6,3.1,1],[x+.6,3,1.6],46);P.kid.pose({x,y:x<-11?.3:x<-6?.2:0,z:1+rs*1.2,ry:PI/2-.2,w:run(tt),a:1.1,face:'scream',lean:.16})}],
[W_(12,6),()=>{townE([0,0,2]);pt(3,0x8fb0ff,70,0,9,-14);const z=9-Math.min(rs,.75)*5.5;C([1.6,4.8,17],[.8,5.1,14.4],[0,3.2,-2],[0,3.4,-6],50);P.kid.pose({z,ry:PI,w:rs<.75?run(tt):undefined,a:1,t:tt});crowd(()=>({mg:.4}))}],
[W_(12,13),()=>{townE([0,0,-6]);pt(3,0xa8c0ff,60,0,7,1);C([-3,4.3,4.4],[-1.8,4.3,2.2],[0,3.6,-9],[0,3.7,-9],48);crowd(()=>({mg:.4,hz:.2*ss(.1,.8,rs)}))}],
[W_(13,0),()=>{townE([0,0,-6]);pt(3,0xffd8b0,45,0,7,1);C([2.6,4.4,3.4],[-1.4,4.4,1.4],[.8,3.6,-9],[-.4,3.7,-9],46);const o={1:0,4:.32,0:.62,9:.9,3:1.1,8:1.25,2:1.4,6:1.55,7:1.65,5:1.75};crowd(i=>{const k=ss(o[i]+.1,o[i]+.6,rs);return{mo:k,hands:ss(o[i]-.3,o[i]+.1,rs),face:'blank',mg:.35}})}],
[W_(14,0),()=>{townE([0,0,-6]);pt(3,0xffe0c0,60,0,6.5,-2.5);C([-3.6,4.8,-.6],[3.4,4.8,-1.2],[-2.6,4.2,-9],[2.4,4.2,-9],42);crowd(i=>({face:'blank',mask:0}))}],
[W_(15,0),()=>{townE([0,0,0]);pt(3,0xffd8b0,34,1.5,6,8);C([.8,4.5,8.6],[.3,4.35,6.9],[0,4,3],[0,4.05,3],42);P.kid.pose({z:3,t:tt,face:rs<.45?'scared':'closed',hz:Math.sin(tt*30)*.012,hx:.08});P.mom.pose({x:.2,z:lerp(-6,-.2,ss(.2,1.7,rs)),w:wk(tt),a:.4,face:'blank'});P.dad.pose({x:-2.9,z:-6,t:tt,face:'blank'});P.a1.pose({x:3,z:-6,t:tt,face:'blank'})}],
[W_(15,8),()=>{townE([0,0,0]);pt(3,0xffc890,60,2,7,8);const k=ss(.15,.6,rs);C([1.6,4.3,9.6],[.5,4.2,8],[0,3.3,2],[0,3.4,2],44);P.kid.pose({x:-.8,z:2.2,ry:PI/2-.5,t:tt,face:rs<.9?'closed':'sad',hx:-.02,hy:-.75});P.mom.pose({x:lerp(2.4,.95,k),z:1.7,ry:-PI/2+.3,t:tt,face:'blank',hug:k*.72,hx:.4,lean:.1,hy:.2})}],
[W_(16,0),()=>{forE([0,0,2],{fog:.02,h:1.6});pt(0,0xffb468,16,2.4,4.5,5);pt(1,0x5a8cff,160,0,9,-9);C([-3.4,2.2,11],[-1.6,2.6,8.2],[0,2.6,0],[0,2.5,0],48);babyPose(0,0,2.8,.15,'neutral',.05*Math.sin(tt*3));P.mom.pose({x:-1.35,z:lerp(-1.4,-.3,ss(0,1,rs)),t:tt,face:'blank',lean:.22,hx:.35,ry:.35,hug:.55});P.dad.pose({x:1.6,z:-1,t:tt,face:'blank',ry:-.35,hx:.3});post.sepia=.25}],
[W_(16,12),()=>{forE([0,0,2],{fog:.02,h:1.6});pt(0,0xffc890,30,1,4.5,5.5);C([.4,3.1,6.3],[.1,2.6,5.3],[0,1.6,2.6],[0,1.5,2.6],38);babyPose(0,0,2.8,0,rs<.42?'scared':'scream',Math.sin(tt*28)*.07);post.sepia=.25}],
[W_(16,16),()=>{forE([0,0,2],{fog:.02,h:1.6});pt(0,0xffb468,18,1.6,5,4.5);C([-.2,3.4,10],[.2,3.7,8.4],[0,3.4,0],[0,3.5,0],46);P.mom.pose({x:-1.5,z:0,t:tt,face:'blank',hx:.5*ss(.1,.8,rs),lean:-.08*ss(0,.4,rs)});P.dad.pose({x:1.55,z:-.5,t:tt,face:'blank',hy:-.5,hx:.25,ry:-.2});post.sepia=.25}],
[W_(17,0),()=>{townE([0,0,-6]);pt(3,0xffd8a0,80,0,7,-1);C([-1.8,4.4,1.6],[1.4,4.4,2.6],[-.6,3.7,-9],[.4,3.7,-9],48);crowd((i,k)=>{const o=(i%5)*.17;const q=ss(o,o+.45,rs);return{mo:1-q,hands:1-ss(o+.5,o+.9,rs),face:'blank',mg:.45*q}})}],
[W_(17,7),()=>{townE([0,0,0]);pt(3,0xffc890,75,1,8,9);C([1,4.4,8.6],[0,8.8,18],[0,3.7,2],[0,2.6,-1],44,50);P.kid.pose({x:-.8,z:2.2,ry:PI/2-.5,t:tt,face:'smile',hy:-.75});P.mom.pose({x:.95,z:1.7,ry:-PI/2+.3,t:tt,face:'blank',hug:.72,hx:.4,lean:.1,hy:.2});P.sis.pose({x:-2.3,z:2.7,ry:.7,t:tt,face:'blank',hz:.12*Math.sin(tt*3)});const R_=[['dad',2.5,.4],['a1',-3.6,-.6],['a2',4.3,1.6],['a3',.4,-2.6],['k2',3.4,3.4],['a4',-2,-3],['a5',2.9,-2.9],['a6',-4.9,1.6],['k1',-3.9,3.8],['k3',4.9,4.2]];R_.forEach(([k,x,z],i)=>P[k].pose({x,z,ry:Math.atan2(-x,1.6-z)*.6,t:tt+i,face:'blank'}));post.fade=ss(2.35,2.9,rs)}],
[53.45,()=>{post.black=1}]];
await document.fonts.load('800 40px O');
const out=document.getElementById('out');out.width=W;out.height=H;const g=out.getContext('2d');
window.shots=S.map(x=>x[0]);document.title=JSON.stringify(window.shots);
window.frame=(t)=>{tt=t;let i=S.length-1;while(S[i][0]>t+1e-6)i--;const e=S[i+1]?.[0]??60;s=rs=t-S[i][0];d=e-S[i][0];u=Math.min(1,s/d);post={};
 for(const k in P)P[k].hide();clearPrints();baby.visible=drop.visible=false;gap.visible=true;feet.forEach(f=>f.visible=false);pts.forEach(l=>l.intensity=0);spot.intensity=0;curt.forEach((c,k)=>c.position.x=(k?1:-1)*3);
 S[i][1]();
 for(const f of flies.children){const[a,b,c,p]=f.userData;f.position.set(a+Math.sin(t*.5+p)*1.2,b+Math.sin(t*.7+p*2)*.7,c+Math.cos(t*.4+p)*1.2);f.material.opacity=.35+.5*Math.max(0,Math.sin(t*1.6+p*3));f.material.color.set(p>5?0xc8ff8a:0xbfe0ff)}
 if(post.black){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 comp.render();g.filter=post.sepia?`saturate(${1-post.sepia}) contrast(1.05) brightness(1.1)`:'none';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 const v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.62);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(post.fade){g.fillStyle=`rgba(0,0,0,${post.fade})`;g.fillRect(0,0,W,H)}
 const ws=tim.words;let k=ws.findLastIndex(w=>w[1]<=t+.02);if(k>=0&&t<Math.max(ws[k][2]+.2,0)){const a=Math.min(1,(t-ws[k][1]+.03)/.1),z=a<1?.55+.55*a:1+.1*Math.max(0,1-(t-ws[k][1]-.07)/.08);g.save();g.translate(W/2,H*.735);g.scale(z,z);g.font=`800 ${W*.098}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=W*.012;g.shadowOffsetY=W*.006;g.lineWidth=W*.021;g.strokeStyle='#0a0a06';g.strokeText(ws[k][0],0,0);g.shadowColor='transparent';g.fillStyle='#e4ff1c';g.fillText(ws[k][0],0,0);g.restore()}
};
window.jpg=(t,q=.93)=>{frame(t);return out.toDataURL('image/jpeg',q).slice(23)};window.ready=1;
