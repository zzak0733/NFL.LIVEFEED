# B's own recording: 1.4x resample, nothing else done to the voice. Only gap lengths change.
import json,base64,subprocess,re,numpy as np
Q=1.4;TE=1.0;sr=48000;j=json.load(open('adam.json'));open('v4/raw.mp3','wb').write(base64.b64decode(j['audio_base64']))
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','v4/raw.mp3','-af','aresample=48000,asetrate=67200,aresample=48000:filter_size=64','-f','s16le','-ac','1','-ar','48000','-'],capture_output=True).stdout,np.int16)/32768
L=[l.rsplit('|',1)[0] for l in open('s_script.txt') if l.strip()];al=j['alignment'];W=[];cur=''
for c,x,y in zip(al['characters']+[' '],al['character_start_times_seconds']+[0],al['character_end_times_seconds']+[0]):
    if c.isspace():
        if cur:W.append([cur,cs/Q,ce/Q])
        cur=''
    else:
        if not cur:cs=x
        cur+=c;ce=y
ws=[(w,i) for i,x in enumerate(L) for w in x.split()];assert [w for w,_ in ws]==[w[0] for w in W]
for q,(_,i) in zip(W,ws):q.append(i)
# new take of line 2
import wave
z=wave.open('v6/t58.wav');n2=np.frombuffer(z.readframes(10**8),np.int16)/32768;j2=json.load(open('v6/t58.json'))['alignment'];V=[];cur=''
for c,x,y in zip(j2['characters']+[' '],j2['character_start_times_seconds']+[0],j2['character_end_times_seconds']+[0]):
    if c.isspace():
        if cur:V.append([cur,cs/Q,ce/Q,2])
        cur=''
    else:
        if not cur:cs=x
        cur+=c;ce=y
i0=min(i for i,q in enumerate(W) if q[3]==2);i1=max(i for i,q in enumerate(W) if q[3]==2)
def quiet(p,q):
    c=np.arange(int(p*sr),int(q*sr),240);return min(c,key=lambda k:np.sum(a[k-480:k+480]**2))/sr
c0=quiet(W[i0-1][2]-.05,W[i0][1]+.05);c1=quiet(W[i1][2]-.05,W[i1+1][1]+.05)
rm=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));n2=n2*rm(a[int(c0*sr):int(c1*sr)])/rm(n2)
e=np.nonzero(np.abs(n2)>.012)[0];n2=n2[max(0,e[0]-960):e[-1]+3000].copy();lead=max(0,e[0]-960)/sr;n2[:480]*=np.linspace(0,1,480);n2[-2000:]*=np.linspace(1,0,2000)
gp=np.zeros(int(.12*sr));A0=a[:int(c0*sr)].copy();A0[-480:]*=np.linspace(1,0,480);A1=a[int(c1*sr):].copy();A1[:480]*=np.linspace(0,1,480)
o0=len(A0)/sr+.12-lead;d=(len(A0)+len(gp)*2+len(n2))/sr-c1;a=np.concatenate([A0,gp,n2,gp,A1])
W=W[:i0]+[[q[0],q[1]+o0,q[2]+o0,2] for q in V]+[[q[0],q[1]+d,q[2]+d,q[3]] for q in W[i1+1:]]
# whole ending from ONE continuous take
n3=np.frombuffer(wave.open('v11/t58.wav').readframes(10**8),np.int16)/32768;j3=json.load(open('v11/t58.json'))['alignment'];V=[];cur='';ln=12
for c,x,y in zip(j3['characters']+[' '],j3['character_start_times_seconds']+[0],j3['character_end_times_seconds']+[0]):
    if c.isspace():
        if cur:
            V.append([cur,cs/Q,ce/Q,ln])
            if cur[-1]=='.':ln+=1
        cur=''
    else:
        if not cur:cs=x
        cur+=c;ce=y
i0=min(i for i,q in enumerate(W) if q[3]==12);c0=quiet(W[i0-1][2]+.02,W[i0][1]+.03);b0=W[i0-7][1]
n3=n3*rm(a[int(b0*sr):int(c0*sr)])/rm(n3);e=np.nonzero(np.abs(n3)>.012)[0];st=max(0,e[0]-960);n3=n3[st:e[-1]+6000].copy();n3[:480]*=np.linspace(0,1,480);n3[-3000:]*=np.linspace(1,0,3000)
A0=a[:int(c0*sr)].copy();A0[-960:]*=np.linspace(1,0,960);o0=len(A0)/sr+.15-st/sr;a=np.concatenate([A0,np.zeros(int(.15*sr)),n3])
W=W[:i0]+[[q[0],q[1]+o0,q[2]+o0,q[3]] for q in V]
h=240;env=np.array([np.sqrt((a[k:k+h]**2).mean()) for k in range(0,len(a)-h,h)]);qt=env<env.max()*.012;P=[];k=0
while k<len(qt):
    if qt[k]:
        e=k
        while e<len(qt) and qt[e]:e+=1
        if (e-k)*h/sr>.1:P.append((k*h/sr,e*h/sr))
        k=e
    else:k+=1
big={0:.8,1:.8,2:.75,5:.9,7:.7,8:.55,9:1.15,10:.75,11:1.05,12:.55,13:.85,14:.9,15:.6,16:.8};out=[];pos=0;sh=[]
for s,e in P:
    c=(s+e)/2;pv=[q for q in W if (q[1]+q[2])/2<c];nx=[q for q in W if (q[1]+q[2])/2>c]
    if not pv or not nx:continue
    n=e-s;end=pv[-1][3]!=nx[0][3];tg=.5 if pv[-1][0]=='town,' else big[pv[-1][3]] if end and pv[-1][3] in big else (.5 if end else .38 if pv[-1][0][-1] in '.?' else min(n,.22));d=tg-n
    if abs(d)<.02:continue
    if d<0:b=a[int(pos*sr):int((c+d/2)*sr)].copy();pos=c-d/2
    else:b=a[int(pos*sr):int(c*sr)].copy();pos=c
    b[-480:]*=np.linspace(1,0,480);out.append(b)
    if d>0:out.append(np.zeros(int(d*sr)))
    sh.append((c,d))
out.append(a[int(pos*sr):].copy())
for x in out[1:]:
    m=min(480,len(x));x[:m]*=np.linspace(0,1,m)
o=np.concatenate([np.zeros(int(.3*sr))]+out);f=lambda t:t+.3+sum(d for c,d in sh if c<t)
n=[[re.sub(r'[.,:"?!]','',q[0]),round(f(q[1])/TE,3),round(f(q[2])/TE,3),q[3]] for q in W];json.dump(dict(words=n,speed=1.12),open('v11/timing.json','w'))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','48000','-ac','1','-i','-','-f','lavfi','-i','anoisesrc=color=brown:sample_rate=48000:amplitude=0.02:seed=4','-filter_complex','[1]highpass=f=120,lowpass=f=5000,volume=-16dB[n];[0]asplit[d][w];[w]aecho=0.8:0.7:17|29|43:0.10|0.07|0.05,volume=0.3[r];[d][r][n]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14.1:TP=-1.2','-ar','48000','-ac','1','-b:a','192k','v11/voice.mp3'],input=(o*32767).clip(-32767,32767).astype(np.int16).tobytes(),check=True)
print('%.1fs'%(len(o)/sr/TE),'%d wpm'%(len(n)/n[-1][2]*60))
