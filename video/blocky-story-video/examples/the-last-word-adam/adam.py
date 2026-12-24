import json,subprocess,os,base64,re,wave,numpy as np
R=1.3;sr=48000
L=[l.rstrip('\n').rsplit('|',1) for l in open('script.txt') if l.strip()];T='\n'.join(x for x,_ in L);print(len(T),'chars',len(T.split()),'words')
if not os.path.exists('adam.json'):
    b=dict(text=T,model_id='eleven_multilingual_v2',seed=3,voice_settings=dict(stability=.4,similarity_boost=.75,style=.3,speed=1.0))
    r=subprocess.run(['curl','-sS','-w','\n%{http_code}','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
    body,c=r.rsplit('\n',1);print(c)
    if c!='200':raise SystemExit(body[:400])
    open('adam.json','w').write(body)
j=json.load(open('adam.json'));open('adam_raw.mp3','wb').write(base64.b64decode(j['audio_base64']))
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','adam_raw.mp3','-af',f'asetrate={int(44100*R)},aresample={sr}','-f','s16le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.int16)/32768
al=j['alignment'];W=[];cur=''
for c,x,y in zip(al['characters']+[' '],al['character_start_times_seconds']+[0],al['character_end_times_seconds']+[0]):
    if c.isspace():
        if cur:W.append([cur,cs/R,ce/R])
        cur=''
    else:
        if not cur:cs=x
        cur+=c;ce=y
ws=[(w,i) for i,(x,_) in enumerate(L) for w in x.split()];assert [w for w,_ in ws]==[w[0] for w in W],'word mismatch'
for q,(w,i) in zip(W,ws):q.append(i)
print('raw end %.1f'%W[-1][2])
# gap between lines: at least the script pause (scaled), at most 0.25 more
off=.15-W[0][1];out=[];pos=0;n=[q[:] for q in W];cut=0.;segs=[]
f=[k for k in range(len(W)) if k==0 or W[k][3]!=W[k-1][3]]
bounds=[max(0,W[0][1]-.05)]
for k in f[1:]:bounds.append((W[k-1][2]+W[k][1])/2)
bounds.append(len(a)/sr);t=.1
for s in range(len(f)):
    st,en=bounds[s],bounds[s+1];ks=[k for k in range(len(W)) if W[k][3]==s];s0=max(st,W[ks[0]][1]-.06);e0=min(en,W[ks[-1]][2]+.14) if s<len(f)-1 else min(en,W[ks[-1]][2]+.4)
    b=a[int(s0*sr):int(e0*sr)].copy();m=240;b[:m]*=np.linspace(0,1,m);b[-m:]*=np.linspace(1,0,m)
    for k in ks:n[k][1]=round(t+W[k][1]-s0,3);n[k][2]=round(t+W[k][2]-s0,3)
    g=max(0,float(L[s][1])*.72-.12);out+=[b,np.zeros(int(g*sr))];t+=len(b)/sr+int(g*sr)/sr
a=np.concatenate([np.zeros(int(.1*sr))]+out);a=a/np.abs(a).max()*.9
w=wave.open('nar.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a*32767).astype(np.int16).tobytes());w.close()
for q in n:q[0]=re.sub(r'[.,:"?!]','',q[0])
E=n[-1][2]+3.7;json.dump(dict(words=n,speed=round(1.2*49.6/E,4)),open('timing.json','w'))
print('voice ends %.1f, video %.1fs, %d wpm'%(n[-1][2],E,len(n)/n[-1][2]*60));print([(q[0],q[1]) for k,q in enumerate(n) if k in f])
