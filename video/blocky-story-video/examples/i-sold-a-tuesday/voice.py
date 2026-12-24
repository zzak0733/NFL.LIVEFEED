# B's own recording: 1.4x resample, nothing else done to the voice. Only gap lengths change.
import json,base64,subprocess,re,numpy as np
Q=1.4;sr=48000;j=json.load(open('adam.json'));open('v4/raw.mp3','wb').write(base64.b64decode(j['audio_base64']))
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
h=240;env=np.array([np.sqrt((a[k:k+h]**2).mean()) for k in range(0,len(a)-h,h)]);qt=env<env.max()*.012;P=[];k=0
while k<len(qt):
    if qt[k]:
        e=k
        while e<len(qt) and qt[e]:e+=1
        if (e-k)*h/sr>.1:P.append((k*h/sr,e*h/sr))
        k=e
    else:k+=1
big={9:.75,11:.7,12:.55,8:.4};out=[];pos=0;sh=[]
for s,e in P:
    c=(s+e)/2;pv=[q for q in W if (q[1]+q[2])/2<c];nx=[q for q in W if (q[1]+q[2])/2>c]
    if not pv or not nx:continue
    n=e-s;end=pv[-1][3]!=nx[0][3];tg=big[pv[-1][3]] if end and pv[-1][3] in big else min(n,.3 if end else .2);d=tg-n
    if abs(d)<.02:continue
    if d<0:b=a[int(pos*sr):int((c+d/2)*sr)].copy();pos=c-d/2
    else:b=a[int(pos*sr):int(c*sr)].copy();pos=c
    b[-480:]*=np.linspace(1,0,480);out.append(b)
    if d>0:out.append(np.zeros(int(d*sr)))
    sh.append((c,d))
out.append(a[int(pos*sr):].copy())
for x in out[1:]:
    m=min(480,len(x));x[:m]*=np.linspace(0,1,m)
o=np.concatenate(out);f=lambda t:t+sum(d for c,d in sh if c<t)
n=[[re.sub(r'[.,:"?!]','',q[0]),round(f(q[1]),3),round(f(q[2]),3),q[3]] for q in W];json.dump(dict(words=n),open('v4/timing.json','w'))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','48000','-ac','1','-i','-','-f','lavfi','-i','anoisesrc=color=brown:sample_rate=48000:amplitude=0.02:seed=4','-filter_complex','[1]highpass=f=120,lowpass=f=5000,volume=-16dB[n];[0]asplit[d][w];[w]aecho=0.8:0.7:17|29|43:0.10|0.07|0.05,volume=0.3[r];[d][r][n]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14.1:TP=-1.2','-ar','48000','-ac','1','-b:a','192k','v4/B-smooth.mp3'],input=(o*32767).clip(-32767,32767).astype(np.int16).tobytes(),check=True)
print('%.1fs'%(len(o)/sr),'%d wpm'%(len(n)/n[-1][2]*60))
