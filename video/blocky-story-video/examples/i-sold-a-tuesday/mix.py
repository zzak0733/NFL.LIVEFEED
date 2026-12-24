# voice untouched + light effects. No music here: the song goes on with stick.sh
import numpy as np,wave,json
sr=48000;rng=np.random.default_rng(5);LW={}
for w in json.load(open('timing.json'))['words']:LW.setdefault(w[3],[]).append(w)
W=lambda l,k:LW[l][k][1]
E=LW[17][7][2]+3.1;D=E+.05;N=int(sr*D)
v=np.frombuffer(wave.open('nar.wav').readframes(10**9),np.int16)/32768;v=v[:N];v=np.pad(v,(0,N-len(v)))
L=np.zeros(N);R=np.zeros(N)
def put(x,at,g=1,pan=0):
    i=max(0,int(at*sr));x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-max(0,pan));R[i:i+len(x)]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def nz(d,lo,hi):
    n=int(d*sr);f=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);f*=np.exp(-(np.log(np.maximum(q,1)/np.sqrt(lo*hi))/np.log(hi/lo)*1.6)**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
def bell(f,d=1.6):x=T(d);return(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-6*x))*np.exp(-3*x)*np.minimum(1,x*800)
def boom(d=1.6,f=46):x=T(d);return np.sin(2*np.pi*(f*x+6*(1-np.exp(-9*x))))*np.exp(-2.6*x)
def whoosh(d=.4):x=T(d);return nz(d,500,3000)*np.sin(np.pi*x/d)**2
def clack(f,d=.3):x=T(d);return(np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*2.31*x))*np.exp(-26*x)
for at in(W(0,7),W(1,0),W(1,7),W(2,8),W(3,0),W(4,0),W(4,4),W(4,7),W(5,3),W(6,0),W(7,4),W(8,4),W(12,17),W(13,0),W(14,0),W(15,5),W(17,0)):put(whoosh(),at-.22,.1)
for i,f in enumerate((1047,1319,1568)):put(bell(f),W(0,7)+.12+i*.07,.05,.3)         # day floats out
for i in range(5):put(nz(.07,2000,7000)*np.exp(-T(.07)*40),W(0,14)+i*.07,.1)          # cash
for i,f in enumerate((1568,1175,880)):put(bell(f),W(0,17)+i*.12,.045,-.2)             # memory floats off
put(clack(520),W(1,6)-.03,.22);put(bell(1760,1),W(1,6),.04)
put(clack(480),W(2,7)-.1,.25)
for a in(W(2,12)-.15,W(2,12)+.02):put(bell(2350,.7),a,.09,.3)                         # bike bell
for l,k in((4,2),(4,6)):put(boom(.7,44),W(l,k),.16)
for k in(11,12):put(clack(1250,.25),W(4,k),.16,.2)                                     # two plates
put(boom(1.2,40),W(5,7),.18)
for i in range(7):put(nz(.1,150,1400)*np.exp(-T(.1)*38),W(6,0)+.05+i*.2,.17)          # running
put(clack(210,.4),W(6,6)-.12,.35);put(nz(.5,700,1900)*np.sin(np.pi*T(.5)/.5)*.5,W(6,6),.08)
put(clack(600),W(7,3),.2);put(boom(1,42),W(7,6),.32)
put(nz(1.7,300,1800)*np.sin(np.pi*(T(1.7)/1.7)**1.6)**2,0,.2)                    # wind on the way down
h=T(.25);hb=np.sin(2*np.pi*52*h)*np.exp(-16*h)
a=W(8,0)
while a<W(9,0)-.2:put(hb,a,.42);put(hb,a+.16,.27);a+=.46
put(boom(2.2),W(9,2)-.03,.75);put(bell(1047,2.2),W(9,2),.06)
put(whoosh(.7),W(10,0)-.45,.14);put(bell(1568,1.4),W(10,0),.05)
put(boom(1.6,40),W(11,5),.3)
put(nz(.25,1500,6000)*np.sin(np.pi*T(.25)/.25),W(12,0)+.05,.07)                       # pockets
for o,g in((.1,.3),(.24,.36)):put(clack(900,.2),W(12,7)-.05+o,g)                          # light switch
put(boom(.9,44),W(12,7)+.2,.4)
for i,f in enumerate((1047,1319,1568,2093)):put(bell(f,2),W(13,0)-.05+i*.12,.05,(i-1.5)/4)
put(bell(2350,.7),W(14,2),.06,.3);put(clack(300,.3),W(14,6),.2)
put(boom(2.2),W(15,8)-.03,.75);put(bell(784,2.2),W(15,8),.06)
for i in range(20):put(clack(760-22*i,.18),W(16,0)-.05+(.42+i/20*1.55)/.93,.13,(i%5-2)/4) # jars going out
for k in(6,7):put(clack(1250,.25),W(17,k),.16,.2)
put(boom(2.4,38),LW[17][7][2]+1.45,.45);put(bell(1047,2.5),LW[17][7][2]+1.5,.045)
fade=np.interp(np.arange(N)/sr,[0,E-.75,E-.05],[1,1,0])
o=np.stack([v+np.tanh(q*.5)*fade for q in(L,R)],1);o*=.94/np.abs(o).max()
z=wave.open('mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((o*32767).astype(np.int16).tobytes());z.close()
