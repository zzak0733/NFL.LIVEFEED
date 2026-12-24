import numpy as np,wave,json
sr=48000;D=53.8;N=int(sr*D);t=np.arange(N)/sr;rng=np.random.default_rng(5)
LW={}
for w in json.load(open('timing.json'))['words']:LW.setdefault(w[3],[]).append(w)
W=lambda l,k:LW[l][k][1]
w=wave.open('nar.wav');v=np.frombuffer(w.readframes(10**9),np.int16)/32768;v=np.interp(np.arange(len(v)*2)/2,np.arange(len(v)),v)[:N];v=np.pad(v,(0,N-len(v)));v/=np.abs(v).max()
L=np.zeros(N);R=np.zeros(N)
def put(x,at,g=1,pan=0):
    i=max(0,int(at*sr));x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-max(0,pan));R[i:i+len(x)]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def nz(d,lo,hi):
    n=int(d*sr);f=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);f*=np.exp(-(np.log(np.maximum(q,1)/np.sqrt(lo*hi))/np.log(hi/lo)*1.6)**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
iv=lambda p,x:np.interp(t,p,x)
hug=W(15,8);end=53.3
dk=iv([0,3,10,W(4,12),W(5,0),W(7,0),W(12,0),W(14,0),W(15,0),hug-.3,hug+.6,D],[.4,.5,.4,.45,.95,.8,1,1.15,1.2,.9,0,0])
for f,g,p in((55,.5,0),(55.4,.4,1),(82.4,.2,2),(116.5,.13,.5),(130.8,.08,1.4)):
    m=np.sin(2*np.pi*f*t+p+.4*np.sin(2*np.pi*.11*t+p))*(.75+.25*np.sin(2*np.pi*.09*t+3*p));L+=m*g*.16*dk;R+=np.roll(m,900)*g*.16*dk
wd=nz(D,250,900)*.045;L+=wd;R+=np.roll(wd,7000)
def bell(f,d=2.4):x=T(d);return(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-6*x)+.15*np.sin(2*np.pi*f*5.4*x)*np.exp(-14*x))*np.exp(-2.2*x)
def pad(fs,d):x=T(d);e=np.minimum(1,x/.9)*np.minimum(1,(d-x)/1.0);return sum(np.sin(2*np.pi*f*x+i)+.4*np.sin(2*np.pi*f*1.003*x)+.18*np.sin(4*np.pi*f*x) for i,f in enumerate(fs))*e/len(fs)
# eerie lullaby until the hug; the same tune turns warm afterwards
mot=[440,523.3,659.3,622.3,523.3,440,415.3,493.9];a=.25;k=0
while a<hug-1.6:
    if not W(4,12)-.2<a<W(6,0) and not W(9,0)-.2<a<W(9,7):
        b=bell(mot[k%8]);put(b,a,.05,.4 if k%2 else -.4);put(b,a+.36,.017,-.6 if k%2 else .6)
    k+=1;a+=.62
warm=[523.3,659.3,784,1046.5,784,659.3,587.3,784];a=hug+.15;k=0
while a<end-.6:
    b=bell(warm[k%8]);put(b,a,.085,.4 if k%2 else -.4);put(b,a+.3,.02,-.6 if k%2 else .6);k+=1;a+=.52
ch=[[130.8,196,261.6,329.6],[110,164.8,220,329.6],[87.3,174.6,261.6,349.2],[98,196,246.9,392],[130.8,196,261.6,392]];n=(end-hug)/5
for i,c in enumerate(ch):put(pad(c,n+1.0),hug-.05+i*n,.3,-.1);put(pad([q*1.002 for q in c],n+1),hug-.05+i*n,.2,.3)
def boom(d=2.2,f=46):x=T(d);return np.sin(2*np.pi*(f*x+6*(1-np.exp(-9*x))))*np.exp(-2.2*x)
def whoosh(d=.45):x=T(d);return nz(d,500,3000)*np.sin(np.pi*x/d)**2
def sting(d=1.8):x=T(d);return sum(np.sin(2*np.pi*f*x*(1+.004*np.sin(37*x)))for f in(622,659,932,988,1245))/5*np.exp(-2.2*x)*np.minimum(1,x*60)
for at,g in((W(5,0)-.06,.7),(W(8,13),.4),(W(11,7),.5),(W(12,6),.6),(W(14,0),.75)):put(boom(),at,g)
for at,g in((W(5,0)-.06,.16),(W(12,6),.1),(W(14,0),.15)):put(sting(),at,g)
for at in(W(0,7),W(1,0),W(1,3),W(1,6),W(2,0),W(2,8),W(4,0),W(7,0),W(9,3),W(10,3),W(10,7),W(12,0),W(16,0),W(17,0)):put(whoosh(),at-.25,.09)
def rise(d):x=T(d);return(nz(d,300,4000)*.6+np.sin(2*np.pi*(90*x+60*x**2/d)))*(x/d)**2.5
put(rise(1.6),W(5,0)-1.66,.1);put(rise(2.2),W(14,0)-2.2,.14)
# mask lands on the plate, then wobbles
def clack(f,d=.35):x=T(d);return(np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*2.31*x)+.4*np.sin(2*np.pi*f*3.87*x))*np.exp(-26*x)
f0=W(4,12);
for dt,g in((.27,.3),(.40,.16),(.49,.1),(.55,.06)):put(clack(1150),f0+dt,g)
put(clack(900),W(8,8)-.1,.09)
x=T(.5);thud=np.sin(2*np.pi*70*x)*np.exp(-14*x)+nz(.5,200,1800)*np.exp(-28*x)*.8
for a in np.arange(W(9,0),W(9,3)-.05,np.pi/12):put(nz(.12,120,1100)*np.exp(-T(.12)*30),a,.2)
put(thud,W(9,3)-.02,.5);put(clack(2300,.12),W(9,5),.22);put(clack(1900,.12),W(9,5)+.09,.16)
for dt in(0,.2,.4):put(thud,W(11,5)+.1+dt,.26)
for a in np.arange(W(12,0),W(12,6)+.7,np.pi/12):put(nz(.12,150,1400)*np.exp(-T(.12)*35),a,.13)
for i,o in enumerate((0,.32,.62,.9,1.1,1.25,1.4,1.55,1.65,1.75)):put(clack(1000+60*(i%4),.25),W(13,0)+o+.4,.06,(-.5,.5,.2,-.2)[i%4])
for i in range(10):put(clack(1100+50*(i%4),.2),W(17,0)+(i%5)*.17+.42,.035,(-.5,.5)[i%2])
h=T(.25);hb=np.sin(2*np.pi*52*h)*np.exp(-16*h)
for a in list(np.arange(W(10,0),W(11,7),.62))+list(np.arange(W(15,0),hug-.4,.5)):put(hb,a,.5);put(hb,a+.18,.32)
e=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same');duck=1-.45*np.minimum(1,np.interp(t,np.arange(len(e))*.01,e)*9);fade=iv([0,.15,52.2,53.4],[0,1,1,0])
o=np.stack([np.tanh(v*.85+q*duck*fade*.62)for q in(L,R)],1);o*=.94/np.abs(o).max()
z=wave.open('mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((o*32767).astype(np.int16).tobytes());z.close()
rm=lambda q:20*np.log10(np.sqrt(np.mean(q**2))+1e-9);print('voice',round(rm(v*.85),1),'bed',round(rm((L*duck*fade*.62)),1),'bed after hug',round(rm((L*duck*fade*.62)[int(hug*sr):]),1))
