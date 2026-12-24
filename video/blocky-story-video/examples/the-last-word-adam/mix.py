import numpy as np,wave,json,os
NM=bool(os.environ.get('NOMUSIC'))
sr=48000;SP=json.load(open('timing.json')).get('speed',1.2);K=SP/1.2;D=49.8/K;N=int(sr*D);t=np.arange(N)/sr;rng=np.random.default_rng(5)
LW={}
for w in json.load(open('timing.json'))['words']:LW.setdefault(w[3],[]).append(w)
W=lambda l,k:LW[l][k][1]
w=wave.open('nar.wav');v=np.frombuffer(w.readframes(10**9),np.int16)/32768;v=v[:N];v=np.pad(v,(0,N-len(v)));v/=np.abs(v).max();v=np.tanh(v*1.7)/np.tanh(1.7);v*=10**(-18.5/20)/(.85*np.sqrt(np.mean(v**2)))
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
    m=np.sin(2*np.pi*f*t+p+.4*np.sin(2*np.pi*.11*t+p))*(.75+.25*np.sin(2*np.pi*.09*t+3*p));L+=m*g*.16*dk*(not NM);R+=np.roll(m,900)*g*.16*dk*(not NM)
def bell(f,d=2.4):x=T(d);return(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-6*x)+.15*np.sin(2*np.pi*f*5.4*x)*np.exp(-14*x))*np.exp(-2.2*x)
def pad(fs,d):x=T(d);e=np.minimum(1,x/.9)*np.minimum(1,(d-x)/1.0);return sum(np.sin(2*np.pi*f*x+i)+.4*np.sin(2*np.pi*f*1.003*x)+.18*np.sin(4*np.pi*f*x) for i,f in enumerate(fs))*e/len(fs)

# score: plucked strings + marimba town, music box for mom, cello for the truck, lullaby for the tapes
ML=np.zeros(N);MR=np.zeros(N)
def mp(x,at,g,pan=0):
    i=max(0,int(at*sr));x=x[:max(0,N-i)];ML[i:i+len(x)]+=x*g*(1-max(0,pan));MR[i:i+len(x)]+=x*g*(1+min(0,pan))
mf=lambda n:440*2**((n-69)/12)
_c={}
def pizz(n,d=.8):
    if n in _c:return _c[n]
    p=int(sr/mf(n));b=rng.uniform(-1,1,p)
    for _ in range(5):b=.5*(b+np.roll(b,1))
    b-=b.mean();o=[];dec=.5**(1/(mf(n)*.13))
    for _ in range(int(d*sr/p)):o.append(b);b=dec*(.5*b+.25*np.roll(b,1)+.25*np.roll(b,-1))
    x=np.concatenate(o);x*=np.minimum(1,np.arange(len(x))/90);y=T(len(x)/sr+.001)[:len(x)];x=x/np.abs(x).max()+.5*np.sin(2*np.pi*mf(n)*y)*np.exp(-9*y);_c[n]=x*np.minimum(1,(len(x)-np.arange(len(x)))/600);return _c[n]
def mar(n,d=.7):x=T(d);f=mf(n);return(np.sin(2*np.pi*f*x)*np.exp(-7*x)+.28*np.sin(2*np.pi*3.93*f*x)*np.exp(-26*x))*np.minimum(1,x*900)
def cel(n,d=2.):x=T(d);f=mf(n);return(np.sin(2*np.pi*f*x)+.22*np.sin(2*np.pi*4*f*x)*np.exp(-9*x)+.1*np.sin(2*np.pi*2*f*x))*np.exp(-3*x)*np.minimum(1,x*700)
def cello(n,d,at=.12,rel=.35):
    x=T(d);f=mf(n);ph=2*np.pi*f*x+.03*f/65*np.sin(2*np.pi*5.3*x)*np.minimum(1,x*2);y=np.zeros(len(x))
    for h in range(1,14):
        q=f*h;y+=np.sin(h*ph+h*.7)/h**1.15*(1+.9*np.exp(-((q-280)/120)**2)+.5*np.exp(-((q-600)/200)**2))*np.exp(-q/2600)
    return y*np.minimum(1,x/at)*np.minimum(1,(d-x)/rel)*.4
# 1 town: C - Am - F - G bounce at 100 bpm
B=.6;ch=[(48,(64,67,72)),(45,(64,69,72)),(41,(65,69,72)),(43,(62,67,71))]
tune=[76,None,79,76,72,None,76,None,77,76,77,81,79,None,74,None]
def town(a0,a1,k0=0):
    a=a0;k=k0
    while a<a1-.12:
        r,c=ch[(k//4)%4]
        if k%2==0:mp(pizz(r if k%4==0 else r+7),a,.5,-.15);mp(mar(r+12),a,.16,.3)
        else:
            for i,n in enumerate(c):mp(pizz(n),a+i*.008,.2,.25)
        n=tune[k%16]
        if n:mp(cel(n+12),a,.14,-.3);mp(mar(n),a,.15,.2)
        a+=B/2;k+=1
    return k
kk=town(.08,W(1,3)-.15);town(W(2,0)-.02,W(3,0)-.25,0)
# 2 mom: the same tune, slow and minor on a music box
sad=[76,72,69,72,74,71,67,None,72,69,65,69,71,68,64,None];sc=[(45,57,60,64),(43,55,59,62),(41,53,57,60),(40,52,56,59)]
a=W(3,0)-.1;k=0;stop=W(8,3)
while a<stop:
    n=sad[k%16]
    if n:mp(cel(n+12,2.6),a,.2,.3 if k%2 else -.3)
    if k%4==0:
        c=sc[(k//4)%4];d=min(2.3,stop+.25-a)
        if d>.8:mp(cello(c[0],d,.4,.5),a,.17,-.1);[mp(pizz(q),a+.03+i*.11,.11,.2) for i,q in enumerate(c[1:])]
    a+=.5;k+=1
mp(cello(45,W(10,0)-W(9,0)+.3,.5,.4),W(9,0),.22);mp(cello(52,W(10,0)-W(9,0)+.3,.6,.4),W(9,0),.14,.3)
for i,n in enumerate((76,72,71,69)):mp(cel(n+12,2.6),W(9,0)+.1+i*.62,.15,.2)
# 3 truck: short low bows that climb, then nothing at all before "Behind you"
a=W(10,0);dip1=W(13,0)-.62;i=0
while a<dip1-.15:
    q=(a-W(10,0))/(dip1-W(10,0));n=(33,33,36,33,34,33,38,36)[i%8]+12+(1 if q>.6 else 0);mp(cello(n,.26,.02,.08),a,.2+.28*q,-.15);mp(cello(n+12,.24,.02,.08),a,.08+.16*q,.25);a+=.2;i+=1
for n in(45,46,51,57):mp(cello(n,W(14,0)-W(13,0)+.9,.05,.8),W(13,0),.17,(n-50)/20)
mp(cello(45,W(15,11)-W(15,0)+.1,.5,.25),W(15,0),.2);mp(cello(53,W(15,11)-W(15,5)+.1,.4,.25),W(15,5),.15,.25)
# 4 tapes: low cello swells in, then the town tune comes back as a lullaby
lul=[72,76,79,76,81,79,76,None,77,76,74,77,79,74,71,None];lc=[(48,55,64),(45,52,60),(41,48,57),(43,50,59)]
mp(cello(41,box-W(16,0)+.8,.7,.8),W(16,0)-.05,.24);mp(cello(48,box-W(16,0)+.8,.8,.8),W(16,0)-.05,.16,.2)
a=box;k=0;last=end-2.6
while a<last:
    n=lul[k%16]
    if n:mp(cel(n+12,2.8),a,.24,.3 if k%2 else -.3);mp(bell(mf(n+12),2.4),a,.05,-.2)
    if k%4==0:
        c=lc[(k//4)%4]
        for i,q in enumerate(c):mp(cello(q,2.35,.4,.55),a,(.17,.12,.12)[i],(-.2,.1,.3)[i]);mp(pizz(q+12),a+.02+i*.13,.12,.2)
    a+=.5;k+=1
for i,q in enumerate((48,55,64,72)):mp(cello(q,end-a+.2,.4,1.2),a,.14,(i-1.5)/5)
for i,q in enumerate((72,76,79,84)):mp(cel(q+12,3),a+i*.17,.2,(i-1.5)/4)
# small room, then the hard silences
def verb(x,seed):
    r=np.random.default_rng(seed);n=int(1.5*sr);h=r.normal(size=n)*np.exp(-4.6*np.arange(n)/sr);h[:int(.012*sr)]=0;m=1<<int(np.ceil(np.log2(N+n)));F=np.fft.rfft(h);q=np.fft.rfftfreq(m,1/sr);y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m)/(1+(q/3800)**2),m)[:N];return y/np.sqrt((h**2).sum())
mm=(ML+MR)/2;ML,MR=ML+.3*verb(mm,1),MR+.3*verb(mm,2)
gate=np.ones(N)
def cut(p,q,lo=0.):
    global gate
    gate=np.minimum(gate,iv([p-.08,p,q-.03,q],[1,lo,lo,1]))
cut(W(1,3)-.05,W(2,0)-.06);cut(W(8,5)-.4,W(9,0)-.05);cut(dip1,W(13,0)-.02);cut(W(15,11)-.02,W(16,0)-.05)
MG=0 if NM else .62
L+=ML*gate*MG;R+=MR*gate*MG
def boom(d=2.2,f=46):x=T(d);return np.sin(2*np.pi*(f*x+6*(1-np.exp(-9*x))))*np.exp(-2.2*x)
def whoosh(d=.45):x=T(d);return nz(d,500,3000)*np.sin(np.pi*x/d)**2
def sting(d=1.8):x=T(d);return sum(np.sin(2*np.pi*f*x*(1+.004*np.sin(37*x)))for f in(622,659,932,988,1245))/5*np.exp(-2.2*x)*np.minimum(1,x*60)

for at,g in((W(1,3),.5),(W(4,7),.45),(W(13,0),.5),(W(13,2),.7),(W(15,15),.95)):put(boom(),at,g)
put(sting(),W(13,0)-.04,.1);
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
dg=iv([dip1-.12,dip1+.05,W(13,0)-.03,W(13,0)],[1,.1,.1,1]);L*=dg;R*=dg
for at in(W(0,8),W(0,16),W(4,7)):put(bell(1568,1.2),at,.05)
for at in(W(2,0),W(2,3),W(3,0),W(3,8),W(6,6),W(7,3),W(9,2),W(16,5),W(17,0)):put(boom(.9,40),at,.2)
e=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same');duck=1-.52*np.minimum(1,np.interp(t,np.arange(len(e))*.01,e)*9);fade=iv([0,.15,48.2/K,49.4/K],[0,1,1,0])
o=np.stack([np.tanh(v*.85+q*duck*fade*.5)for q in(L,R)],1);o*=.94/np.abs(o).max()
z=wave.open('mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((o*32767).astype(np.int16).tobytes());z.close()
rm=lambda q:20*np.log10(np.sqrt(np.mean(q**2))+1e-9);print('voice',round(rm(v*.85),1),'bed',round(rm((L*duck*fade*.5)),1),'bed after box',round(rm((L*duck*fade*.5)[int(box*sr):]),1))
