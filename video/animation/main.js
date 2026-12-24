import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {scene,town,forest,room,curt,prints,trail,clearPrints,flies,P,heroWin,lamps} from './world.js';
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
const env=(set,bg,fog,h,dr,o={})=>{town.visible=set=='t';forest.visible=set=='f';room.visible=set=='r';scene.background=new T.Color(bg);scene.fog=new T.FogExp2(bg,fog);hemi.intensity=h;hemi.color.set(o.hc||0x5f7fd8);dir.color.set(o.dc||0x8fb0ff);dir.intensity=dr;const c=o.c||[0,0,0],q=o.from||[14,30,12];dir.target.position.set(...c);dir.position.set(c[0]+q[0],c[1]+q[1],c[2]+q[2]);flies.position.set(...(o.fl||c));flies.visible=set!='r'};
const townE=(c,o={})=>{env('t',0x16205a,.0135,1.5,1.1,{c,...o});// 4 lamps nearest to c
 lamps.map(l=>[Math.hypot(l[0]-c[0],l[2]-c[2]),l]).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([,l],i)=>pt(i,0xffa24a,90,l[0],l[1]-.8,l[2]))};
const forE=(c,o={})=>{env('f',o.bg||0x1c3f8c,o.fog||.024,o.h||1.5,o.d||1.5,{c,from:[-10,26,-14],...o})};
const roomE=(lit=1)=>{env('r',0x0a1230,.004,.55+.5*lit,1.3,{c:[0,3,0],from:[3,13,-20],hc:lit>.5?0xffd0a0:0x5f7fd8});pt(0,0xffa655,60*lit+2,0,5,5);pt(1,0x5f8cff,26,0,6,-7.5)};
const flash=(x,y,z,tx,ty,tz,i=260)=>{spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz);spot.intensity=i;spot.color.set(0xfff1d0)};
const BL=0x2fb4ff,step=t=>t*7.2,fig=(o)=>P.boy.pose({t:tt,dark:1,face:'dark',long:1.35,...o});
const far=(z,x=0)=>[x,3.4,z];
let post={};
const S=[
[0,()=>{townE([0,0,20]);C([4.5,7.5,58],[1,4.6,34],[0,4,0],[0,4,-40],50);fig({x:0,z:-66,wave:1,s:1.35});
  P.k1.pose({x:-8,y:.2,z:22-rs*2.6,ry:Math.PI,w:step(tt)});P.k2.pose({x:7.6,y:.2,z:6+rs*2.4,w:step(tt)});P.k3.pose({x:2.5,z:18-rs*2.4,ry:Math.PI,w:step(tt)+1});
  trail([[-8,52],[-8,-60]],30+rs*2.6,.8,BL);trail([[7.6,-50],[7.6,60]],56+rs*2.4,.75,BL);trail([[2.5,56],[2.5,-60]],38+rs*2.4,.85,BL,.04)}],
[3.95,()=>{townE([0,0,-62]);pt(3,0x4a7cff,160,0,7,-74);C([.6,3.4,-49],[.3,3.8,-55],[0,4,-68],[0,4.2,-68],42);fig({x:0,z:-68,wave:ss(0,.35,s),s:1.2})}],
[5.0,()=>{forE([0,0,0]);pt(0,0x5a8cff,200,0,8,-9);C([-3.5,1,11],[-1.2,1.3,8.5],[0,4.4,0],[0,4.6,0],50);fig({x:0,z:0,s:1.15,hz:.25*ss(.2,1.1,s),wave:1,ws:3.5})}],
[6.45,()=>{townE([0,0,10]);pt(3,0x5f8cff,50,1,7,16);C([4.2,2.6,20],[3,2.9,17.5],[.2,3,9],[.2,3.2,9],44);const a=[[P.k1,-2.6],[P.k2,-.5],[P.sis,1.5],[P.k3,3.4]];a.forEach(([p,x],i)=>p.pose({x,z:9+(i%2)*.7,t:tt+i,face:i==1?'sad':'scared',hy:Math.sin(tt*2+i)*.2,ry:.15}));for(const[,x]of a)trail([[x,-20],[x,8.6]],29,.7,BL,.04,.7)}],
[8.65,()=>{townE([0,0,10]);pt(3,0xffb070,34,3,6,15);C([1.4,5,15.4],[.6,5,13.6],[0,4.9,10],[0,4.95,10],38);P.bro.pose({z:10,t:tt,face:'serious',hy:.1})}],
[10.0,()=>{townE([-8,0,10]);const z=20-rs*2.7;C([-7.6,5.4,z+15],[-8,4.2,z+12.5],[-8,2.2,z],[-8,1.9,z],46);P.bro.pose({x:-9.2,y:.2,z,ry:Math.PI,w:step(tt)});P.sis.pose({x:-6.9,y:.2,z:z+.3,ry:Math.PI,w:step(tt)*1.25});trail([[-6.9,45],[-6.9,-40]],45-z-.3,.72,BL)}],
[12.55,()=>{roomE(1);const k=ss(.3,1.4,s);curt.forEach((c,i)=>c.position.x=(i?1:-1)*lerp(3,1.25,k));C([2.6,6.2,5.5],[1.5,5.7,3.6],[0,5.2,-6],[0,5.2,-6],50);P.bro.pose({z:-3.7,ry:Math.PI,t:tt,reach:1.9,reach1:1.9,rz0:lerp(-.6,.1,k),rz1:lerp(.6,-.1,k)});fig({x:.3,y:2.8,z:-15.5,s:.5,wave:1})}],
[14.85,()=>{roomE(.55);C([-1.4,5.8,7.6],[-.6,4.8,2.6],[.2,4.6,-6],[.2,4.4,-6],48);P.sis.pose({z:-4.2,y:.6,ry:Math.PI,t:tt,wave:1,s:.8});fig({x:.6,y:3.3,z:-14,s:.62,wave:1});}],
[17.95,()=>{townE([-14,0,4]);pt(3,0xffc890,7,-14,10,6.5);C([-3,8.6,8],[-9.5,8.9,5.8],[-18,8.6,4.5],[-18,8.9,4.5],40);P.sis.pose({x:-17.5,y:6.5,z:4.5,ry:Math.PI/2,noLegs:1,t:tt,face:'smile',wave:ss(1,1.3,s)});}],
[20.4,()=>{townE([0,0,-62]);pt(3,0x4a7cff,160,0,7,-74);C([-3,3.6,-52],[2,3.8,-54],[-2.5,4,-68],[2.5,4,-68],42)}],
[23.2,()=>{townE([0,0,-14]);pt(3,0x6f98ff,130,0,8,-34);C([1.5,3.4,10],[.5,3.6,0],[0,3.6,-28],[0,3.8,-28],40);fig({z:-28,s:1.1,wave:1})}],
[25.05,()=>{townE([-7,0,3]);pt(3,0xffb060,190,-6.7,9,5.5);C([-16.8,11.5,7],[-15.6,10,5.8],[-6,2.6,3.5],[-5.6,2.9,3.5],50);fig({x:-5,z:4.6,ry:-Math.PI/2,s:1.05,wave:s<2.2?1:lerp(1,.0,ss(2.2,2.9,s))})}],
[28.75,()=>{townE([-7,0,3]);pt(3,0xffb060,130,-7,10,6);C([-13.5,5.1,6.2],[-10.2,5.3,5.2],[-5,5.2,4.6],[-5,5.3,4.6],40);fig({x:-5,z:4.6,ry:-Math.PI/2,s:1.05,hz:.5*ss(.4,1.3,s)})}],
[30.45,()=>{roomE(.12);curt.forEach((c,i)=>c.position.x=(i?1:-1)*1.9);pt(2,0x6f98ff,24,-1,7,3);const k=ss(.9,1.5,s);C([.2,6.6,-2.6],[-1.6,5.4,-1.8],[-4.8,2.8,4.6],[-4.8,4.2,4.4],46);P.bro.pose({x:-4.8,y:lerp(2.7,.55,k),z:lerp(1.2,4.6,k),ry:Math.PI,lean:lerp(-1.45,0,k),sit:lerp(0,-1.5,k),t:tt,face:s<1?'closed':'scared',hy:k*.4*Math.sin(rs*2.4)});}],
[33.75,()=>{roomE(.12);curt.forEach((c,i)=>c.position.x=(i?1:-1)*2.9);pt(2,0x8fb0ff,46,3.5,8,1);C([0,6.6,-2.6],[1.2,6,-1.6],[4.8,1.8,4],[4.8,1.8,3.6],48)}],
[35.75,()=>{townE([-13,0,0]);pt(3,0xffb060,14,-11.5,6.5,2.5);C([-2.5,5.6,8.5],[-3.6,4.2,6.4],[-15,3.6,0],[-14.6,3,0],50);P.bro.pose({x:-14.6,y:.85,z:.3,ry:Math.PI/2,t:tt,face:'scared',reach:1.35,flash:1});flash(-12.6,3,-.2,-7,.3,2.5,120);trail([[-14,-1],[-8.4,-1],[-8.4,-40]],60,.75,BL,.3)}],
[37.35,()=>{forE([0,0,4]);const z=12-rs*2.6;C([2.6,6.4,z+14],[1.9,5,z+11.5],[-.2,2,z-4],[-.2,2.2,z-5],50);pt(0,0x7fa8ff,70,3,8,z+4);pt(1,0xffe0b0,40,-1,2.5,z-7);P.bro.pose({x:-1.3,z,ry:Math.PI,w:step(tt),a:.7,flash:1});P.bro.pose;flash(-2,3,z-1.4,0,.2,z-13,330);trail([[.9,40],[.9,6],[-.2,-6],[1.5,-60]],96,.75,BL,.06)}],
[40.05,()=>{forE([0,0,0]);pt(0,0x5a8cff,260,1,9,-10);C([-2.2,4.6,17],[-1,4.2,12.5],[.6,3,0],[.6,3.2,0],44);fig({x:1.9,z:0,s:1.15});P.sis.pose({x:-.7,z:.3,t:tt,face:'neutral'});flash(-4,3,16,.6,2.2,0,75);trail([[.2,40],[-.7,1]],39,.72,BL,.06)}],
[42.0,()=>{forE([0,0,8]);pt(0,0xffd0a0,36,2,6,13);C([1.6,4.6,14],[.5,4.9,11.8],[0,4.7,8],[0,4.95,8],44);P.bro.pose({z:8,t:tt,face:'scream',reach:1.7,lean:.12,hz:Math.sin(tt*24)*.025})}],
[43.35,()=>{forE([0,0,0]);pt(0,0x5a8cff,200,3,9,-8);pt(1,0xffe0b0,22,-1,5,6);C([-1.6,3.2,6.4],[-1,3.4,4.8],[.3,3.7,0],[0,3.4,0],46);fig({x:2,z:-.7,s:1.15});P.sis.pose({x:-.5,z:.3,t:tt,hy:.55*ss(.2,.9,s),hx:-.25*ss(.2,.9,s)})}],
[44.8,()=>{forE([0,0,0]);pt(0,0x5a8cff,200,3,9,-8);pt(1,0xffe0b0,26,-1,5,6);const k=ss(.1,1,s);C([-.6,3.1,5.6],[.4,3.2,3.9],[-.2,3.2,0],[.5,3.1,0],42);fig({x:2,z:-.7,s:1.15});P.sis.pose({x:lerp(-.5,.5,k),z:lerp(.3,-.3,k),t:tt,face:'scared',hx:.05,ry:-.1})}],
[46.5,()=>{const k=ss(.5,1.5,s);forE([0,0,0]);pt(0,0x5a8cff,200,0,9,-10);pt(1,0xffe2b0,130*k,1.5,8,6);C([.8,3.4,12.5],[.4,3.9,8.6],[0,3.2,0],[0,3.7,1],44);P.boy.pose({z:-1.6+2.6*k,t:tt,w:s<1.5?step(s)*.6:undefined,a:.4,dark:1-k,face:k<.5?'dark':'sad',fo:Math.min(1,Math.abs(k-.5)*8),long:lerp(1.35,1,k),desat:0});trail([[0,-30],[0,0]],30,.95,BL,.06)}],
[48.05,()=>{forE([0,0,0]);pt(0,0x5a8cff,120,3,8,-6);pt(1,0xffe2b0,46,2,6,6);C([.9,4.9,6.4],[.5,5,5.2],[0,4.9,1],[0,4.95,1],42);P.boy.pose({z:1,t:tt,face:'sad',hx:.06})}],
[49.55,()=>{forE([0,0,0]);pt(0,0x5a8cff,120,-3,8,-6);pt(1,0xffe2b0,40,-2,6,6);C([-.5,5,5.2],[-.3,5,4.3],[0,4.95,1],[0,4.95,1],42);P.bro.pose({z:1,t:tt,face:'scared'})}],
[50.95,()=>{forE([0,0,0]);pt(0,0x5a8cff,160,0,9,-9);pt(1,0xffe2b0,75,0,7,7);C([-2.4,3.4,11],[-1.2,3.2,8.6],[-.3,2.9,1],[-.35,3,1],46);P.boy.pose({x:1.35,z:1,t:tt,face:'sad',hy:-.35,hx:.12,rz0:-.22});P.sis.pose({x:-1.75,z:1.05,t:tt,face:'neutral',hy:.5,hx:-.2,rz1:.75,reach1:.01});trail([[1.15,-30],[1.15,0]],30,.95,BL,.06);trail([[-1.25,20],[-1.25,2]],18,.72,BL,.06)}],
[53.3,()=>{forE([0,0,0]);pt(0,0x5a8cff,130,-3,8,-6);pt(1,0xffe2b0,30,0,5,6);C([-.6,3.5,5],[-.2,3.6,4.1],[-.1,3.45,1],[0,3.45,1],38);P.sis.pose({x:0,z:1,t:tt,face:s>.6?'smile':'neutral',hy:.35,hx:-.15});P.boy.pose({x:2.2,z:.7,t:tt,face:'sad'})}],
[54.95,()=>{forE([0,0,4]);pt(0,0x5a8cff,120,-4,8,0);pt(1,0xffe2b0,44,3,6,9);const k=ss(.3,1.3,s);C([1.8,4.9,9.6],[2.4,5,9],[0,4.7,4],[0,4.7,4],44);P.bro.pose({z:4,ry:lerp(.2,2.2,k)-1.2*k,hy:.7*k,t:tt,face:'scared'})}],
[56.75,()=>{forE([0,0,14]);const k=.4+.3*ss(0,.5,s);C([1.5,13,24],[.4,11,19],[.4,0,15],[.4,0,11],46);trail([[-1.8,42],[-1.8,-8]],50,.75,BL,.06,k);if(s>1.610)trail([[2,42],[2,-8]],50,1,BL,.06,.4+.4*ss(1.610,1.960,s))}],
[59.8,()=>{forE([0,0,6]);pt(0,0x7fa8ff,60,4,7,14);C([.6,3.6,17],[0,7,21],[0,2,5],[0,1.4,7],48);flash(1,13,15,0,0,8,75);trail([[-3.3,40],[-3.3,-9]],60,.75,BL,.06,.7);trail([[3.3,40],[3.3,-9]],60,1,BL,.06,.7);P.bro.pose({x:0,z:4,t:tt,hy:0,face:'scared',hx:.35*ss(.3,1.2,s)})}],
[61.9,()=>{const k=ss(1,2,s);forE([0,0,0],{bg:k>.5?0x2a1040:0x1c3f8c});pt(0,0xff2a18,90*k,0,7,-5);pt(1,k>.5?0xff6040:0xffe2b0,30,1.5,5,6);C([0,5,8],[0,5,3.7],[0,4.95,0],[0,4.98,0],34,58);P.bro.pose({t:tt,face:'scared',red:s>1.1,hz:Math.sin(tt*30)*.03*k})}],
[64.0,()=>{townE([-14,0,0]);pt(3,0xffb878,12,-10,5.5,3);C([-5,4.6,7],[-6.8,4.2,5.6],[-14.6,3.4,0],[-14.6,3.5,0],46);P.boy.pose({x:-13.6,y:.2,z:.2,ry:-Math.PI/2,t:tt,face:'sad',reach:1.9+Math.sin(tt*11)*.18});trail([[-7,.2],[-14,.2]],6.6,1,BL,.3);post.sepia=.55}],
[65.75,()=>{townE([-10,0,3]);pt(3,0xffb060,16,-4,7,13);C([-2,4.6,14],[-3.2,4.6,13],[-9.8,5.6,8.2],[-9.8,5.8,8.2],48);P.boy.pose({x:-9.2,y:.2,z:8.4,ry:.85,t:tt,face:'sad',hx:.12,hy:-.1});P.sis.pose({x:-17.5,y:6.5,z:4.5,ry:Math.PI/2,noLegs:1,t:tt,face:'neutral',wave:1});post.sepia=.55}],
[67.6,()=>{forE([0,0,0],{bg:0x3a0a20,h:.9,d:.8,dc:0xff6050,hc:0xa04060,fog:.026});pt(0,0xff2414,420,0,9,-8);pt(1,0xff3020,60,0,3,5);C([2.4,1.6,17],[.6,1.3,9.5],[0,5,0],[0,6.4,0],52);P.bro.pose({t:tt,dark:.97,face:'evil',long:2.3,tall:1.9,hz:.3*ss(1,2.4,s),wave:s>1.7?ss(1.7,2.3,s):0,ws:3.2});trail([[0,-30],[0,30]],60,1.3,0xff2410,.06,.0001)}],
[70.95,()=>{townE([-14,0,4]);pt(3,0xffc890,7,-14,10,6.5);C([-7,8.8,7],[-10.6,9,5.4],[-18,8.8,4.5],[-18,9,4.5],38);P.boy.pose({x:-17.5,y:6.5,z:4.5,ry:Math.PI/2,s:.7,noLegs:1,t:tt,face:'smile',wave:ss(.05,.35,s),ws:7});post.sepia=.35}],
[72.35,()=>{forE([0,0,0],{bg:0x30081c,h:.7,d:.5,dc:0xff6050,hc:0x904060});pt(0,0xff2414,160,-2,8,-6);pt(1,0xff5030,34,1.5,4.5,6);C([0,4.6,12.5],[0,5,3.6],[-.3,4.4,0],[0,5,0],46);P.bro.pose({t:tt,face:'evil',hz:.22,wave:ss(.1,.5,s),ws:5})}],
[73.9,()=>{post.black=1}]];
const tim=await(await fetch('timingF.json')).json();await document.fonts.load('800 40px O');
const out=document.getElementById('out');out.width=W;out.height=H;const g=out.getContext('2d');
window.shots=S.map(x=>x[0]);
window.frame=(t)=>{tt=t;const[N]=tim.anch;let i=S.length-1;while(N[i]>t+1e-6)i--;const e=S[i+1]?.[0]??S[i][0]+2;d=e-S[i][0];rs=t-N[i];s=N[i+1]?rs*d/(N[i+1]-N[i]):rs;u=Math.min(1,s/d);post={};
 for(const k in P)P[k].hide();clearPrints();pts.forEach(l=>l.intensity=0);spot.intensity=0;curt.forEach((c,k)=>c.position.x=(k?1:-1)*3);
 S[i][1]();
 for(const f of flies.children){const[a,b,c,p]=f.userData;f.position.set(a+Math.sin(t*.5+p)*1.2,b+Math.sin(t*.7+p*2)*.7,c+Math.cos(t*.4+p)*1.2);f.material.opacity=.35+.5*Math.max(0,Math.sin(t*1.6+p*3));f.material.color.set(i>=S.length-4?0xff5040:p>5?0xc8ff8a:0xbfe0ff)}
 if(post.black){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 comp.render();g.filter=post.sepia?`saturate(${1-post.sepia}) contrast(1.05) brightness(1.1)`:'none';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 const v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.62);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if([28,29,31].includes(i)&&s<.12||i==22&&s<.1){g.fillStyle=`rgba(255,255,255,${.7*(1-s/.12)})`;g.fillRect(0,0,W,H)}
 const ws=tim.words;let k=ws.findLastIndex(w=>w[1]<=t+.02);if(k>=0&&t<Math.max(ws[k][2]+.2,0)){const a=Math.min(1,(t-ws[k][1]+.03)/.1),z=a<1?.55+.55*a:1+.1*Math.max(0,1-(t-ws[k][1]-.07)/.08);g.save();g.translate(W/2,H*.735);g.scale(z,z);g.font=`800 ${W*.098}px O`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=W*.012;g.shadowOffsetY=W*.006;g.lineWidth=W*.021;g.strokeStyle='#0a0a06';g.strokeText(ws[k][0],0,0);g.shadowColor='transparent';g.fillStyle='#e4ff1c';g.fillText(ws[k][0],0,0);g.restore()}
};
window.jpg=(t,q=.93)=>{frame(t);return out.toDataURL('image/jpeg',q).slice(23)};window.ready=1;
