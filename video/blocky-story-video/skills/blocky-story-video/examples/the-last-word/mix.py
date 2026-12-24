import numpy as np,wave,json
sr=48000;SP=json.load(open('timing.json')).get('speed',1.2);K=SP/1.2;D=49.8/K;N=int(sr*D);t=np.arange(N)/sr;rng=np.random.default_rng(5)
LW={}
for w in json.load(open('timing.json'))['words']:LW.setdefault(w[3],[]).append(w)
W=lambda l,k:LW[l][k][1]
w=wave.open('nar.wav');v=np.frombuffer(w.readframes(10**9),np.int16)/32768;v=np.interp(np.arange(len(v)*2)/2,np.arange(len(v)),v)[:N];v=np.pad(v,(0,N-len(v)));v/=np.abs(v).max();v=np.tanh(v*1.7)/np.tanh(1.7);v*=10**(-18.5/20)/(.85*np.sqrt(np.mean(v**2)))
L=np.zeros(N);R=np.zeros(N)
def put(x,at,g=1,pan=0):
    i=max(0,int(at*sr));x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-max(0,pan));R[i:i+len(x)]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def nz(d,lo,hi):
    n=int(d*sr);f=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);f*=np.exp(-(np.log(np.maximum(q,1)/np.sqrt(lo*hi))/np.log(hi/lo)*1.6)**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
iv=lambda p,x:np.interp(t,p,x)
box=W(16,3);end=49.4/K;hit=W(13,2)
dk=iv([0,W(1,3),W(1,5),W(2,0),W(8,0),W(10,0),W(11,0),hit,W(14,1),W(15,5),W(15,11),box-.6,box,D],[.12,.3,.7,.2,.45,.5,.8,1.2,.7,.5,.8,.3,0,0])
for f,g,p in((55,.5,0),(55.4,.4,1),(82.4,.2,2),(116.5,.13,.5),(130.8,.08,1.4)):
    m=np.sin(2*np.pi*f*t+p+.4*np.sin(2*np.pi*.11*t+p))*(.75+.25*np.sin(2*np.pi*.09*t+3*p));L+=m*g*.16*dk;R+=np.roll(m,900)*g*.16*dk
def bell(f,d=2.4):x=T(d);return(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-6*x)+.15*np.sin(2*np.pi*f*5.4*x)*np.exp(-14*x))*np.exp(-2.2*x)
def pad(fs,d):x=T(d);e=np.minimum(1,x/.9)*np.minimum(1,(d-x)/1.0);return sum(np.sin(2*np.pi*f*x+i)+.4*np.sin(2*np.pi*f*1.003*x)+.18*np.sin(4*np.pi*f*x) for i,f in enumerate(fs))*e/len(fs)

# one tune all the way: a plain music box in the day scenes, full and warm once the tapes are found
mel=[523.3,659.3,784,659.3,880,784,659.3,587.3,523.3,587.3,659.3,784,587.3,523.3,493.9,523.3];a=.25;k=0
while a<W(10,0)-.5:
    if not W(1,3)-.1<a<W(2,0)-.1 and not W(8,5)-.3<a<W(9,0):
        q=bell(mel[k%16]);put(q,a,.05,.35 if k%2 else -.35);put(q,a+.33,.014,-.5 if k%2 else .5)
    k+=1;a+=.6
for l,c in((3,[110,220,261.6,329.6]),(5,[87.3,174.6,220,261.6]),(7,[110,164.8,220,261.6]),(9,[73.4,146.8,220,349.2])):
    n=W(l+2 if l<9 else 10,0)-W(l,0);put(pad(c,n+.8),W(l,0),.15,-.1)
put(pad([110,164.8,220,261.6],W(16,0)-W(15,5)+.6),W(15,5),.24)
a=box;k=0
while a<end-.6:
    q=bell(mel[k%16]);put(q,a,.085,.35 if k%2 else -.35);put(q,a+.3,.02,-.5 if k%2 else .5);k+=1;a+=.54
n=(end-box)/4
for i,c in enumerate([[130.8,196,261.6,329.6],[110,164.8,220,329.6],[87.3,174.6,261.6,349.2],[130.8,196,261.6,392]]):put(pad(c,n+1),box-.05+i*n,.3,-.1);put(pad([q*1.002 for q in c],n+1),box-.05+i*n,.2,.3)
def boom(d=2.2,f=46):x=T(d);return np.sin(2*np.pi*(f*x+6*(1-np.exp(-9*x))))*np.exp(-2.2*x)
def whoosh(d=.45):x=T(d);return nz(d,500,3000)*np.sin(np.pi*x/d)**2
def sting(d=1.8):x=T(d);return sum(np.sin(2*np.pi*f*x*(1+.004*np.sin(37*x)))for f in(622,659,932,988,1245))/5*np.exp(-2.2*x)*np.minimum(1,x*60)

for at,g in((W(1,3),.5),(W(4,7),.45),(W(13,0),.5),(W(13,2),.7),(W(15,11),.75)):put(boom(),at,g)
put(sting(),W(13,0)-.04,.1);put(sting(),W(15,11),.06)
for at in(W(0,7),W(0,13),W(1,0),W(2,5),W(2,7),W(2,9),W(5,5),W(8,5),W(10,0),W(12,0),W(15,0),W(17,0),W(17,4)):put(whoosh(),at-.25,.08)
def clack(f,d=.35):x=T(d);return(np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*2.31*x)+.4*np.sin(2*np.pi*f*3.87*x))*np.exp(-26*x)

# number ticking down: talking kids, "I love you", the kid's shout, mom's last three, and the flashback run-down
tick=lambda f=1500:clack(f,.12)
for o in(0,.38,.62,.9):put(tick(),W(0,13)+o/K,.09)
for o in(.17,.34,.51):put(tick(1300),W(5,5)+o/K,.07)
for q in LW[8][5:]:put(tick(1200),q[1],.07)
for q in LW[13]:put(clack(700,.4),q[1],.2)
for i in range(16):put(tick(1700-50*i),W(18,0)+i*.065/K,.05)
for x0 in(W(2,5),W(2,5)+.24):put(whoosh(.2),x0,.05)
for a in np.arange(W(2,9),W(3,0)-.1,.13):put(nz(.1,1500,6000)*np.exp(-T(.1)*25),a,.06)
for a in list(np.arange(W(10,0),W(11,0)-.2,np.pi/12))+list(np.arange(W(15,5),W(15,5)+1.1,np.pi/12)):put(nz(.12,150,1400)*np.exp(-T(.12)*35),a,.16)
# truck: engine swell, horn, skid, pass-by
t0=W(11,0);t1=W(14,0)+1.75/K;x=T(t1+1.3-t0);y=t1-t0
en=(sum(np.sin(2*np.pi*f*x+2*np.sin(2*np.pi*13*x))for f in(48,71,96))/3+.5*nz(len(x)/sr,60,500)[:len(x)])*np.where(x<y,.12+.88*(x/y)**3,np.exp(-3.2*(x-y)));put(en,t0,.3,.1)
def horn(d):x=T(d);return sum(np.sign(np.sin(2*np.pi*f*x))*.4+np.sin(2*np.pi*f*x) for f in(311,392))/3*np.minimum(1,x*40)*np.minimum(1,(d-x)*12)
put(horn(.4),W(12,0)-.35,.1,.1);put(horn(1.0),W(14,0)-.05,.13)
x=T(.9);put((np.sin(2*np.pi*(1500*x-220*x*x)+3*np.sin(2*np.pi*47*x))*.4+nz(.9,1200,4500)*.6)*np.exp(-2.6*x),W(14,0)+.05,.1);put(whoosh(.9),t1-.45,.32)
x=T(.4);th=np.sin(2*np.pi*60*x)*np.exp(-12*x)
put(th,W(14,0)+.62/K,.4)
x=T(.7);put(nz(.7,400,2500)*np.sin(np.pi*x/.7),W(16,3)-.1,.12)            # box slides out
put(clack(420,.2),W(17,0)+.03,.3);put(nz(end-W(17,0)-.3,2500,7000)*.5,W(17,0)+.1,.018)  # tape click and hiss
hs=T(.25);hb=np.sin(2*np.pi*52*hs)*np.exp(-16*hs);a=W(11,0)
while a<W(13,0)-.1:put(hb,a,.5);put(hb,a+.17,.32);a+=.5
e=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same');duck=1-.52*np.minimum(1,np.interp(t,np.arange(len(e))*.01,e)*9);fade=iv([0,.15,48.2/K,49.4/K],[0,1,1,0])
o=np.stack([np.tanh(v*.85+q*duck*fade*.5)for q in(L,R)],1);o*=.94/np.abs(o).max()
z=wave.open('mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((o*32767).astype(np.int16).tobytes());z.close()
rm=lambda q:20*np.log10(np.sqrt(np.mean(q**2))+1e-9);print('voice',round(rm(v*.85),1),'bed',round(rm((L*duck*fade*.5)),1),'bed after box',round(rm((L*duck*fade*.5)[int(box*sr):]),1))
