import sys,json,subprocess,os,base64,re,wave,numpy as np
sr=48000;J,O,Q=sys.argv[1],sys.argv[2],float(sys.argv[3]);L=[l.rstrip('\n').rsplit('|',1) for l in open('script.txt') if l.strip()];T=' '.join(x for x,_ in L)
if not os.path.exists(J):
    b=dict(text=T,model_id='eleven_multilingual_v2',seed=21,voice_settings=dict(stability=.3,similarity_boost=.8,style=.35,speed=1.1))
    r=subprocess.run(['curl','-sS','--max-time','80','-w','\n%{http_code}','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
    body,c=r.rsplit('\n',1);print(c)
    if c!='200':raise SystemExit(body[:400])
    open(J,'w').write(body)
j=json.load(open(J));open(O+'_raw.mp3','wb').write(base64.b64decode(j['audio_base64']))
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',O+'_raw.mp3','-af',f'aresample=48000,asetrate={int(48000*Q)},aresample=48000:filter_size=64','-f','s16le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.int16)/32768
al=j['alignment'];W=[];cur=''
for c,x,y in zip(al['characters']+[' '],al['character_start_times_seconds']+[0],al['character_end_times_seconds']+[0]):
    if c.isspace():
        if cur:W.append([cur,cs/Q,ce/Q])
        cur=''
    else:
        if not cur:cs=x
        cur+=c;ce=y
ws=[(w,i) for i,(x,_) in enumerate(L) for w in x.split()];assert [w for w,_ in ws]==[w[0] for w in W]
for q,(w,i) in zip(W,ws):q.append(i)
h=240;env=np.array([np.sqrt((a[k:k+h]**2).mean()) for k in range(0,len(a)-h,h)]);quiet=env<env.max()*.012
# real pauses, measured in the audio; reshape their length only in the middle of silence
P=[];k=0
while k<len(quiet):
    if quiet[k]:
        e=k
        while e<len(quiet) and quiet[e]:e+=1
        if (e-k)*h/sr>.09:P.append((k*h/sr,e*h/sr))
        k=e
    else:k+=1
def warp(ps):
    out=[];pos=0.;sh=[]
    for s,e,tgt in ps:
        c=(s+e)/2;n=e-s;d=tgt-n
        if d<0:
            b=a[int(pos*sr):int((c+d/2)*sr)].copy();nx=c-d/2
        else:
            b=a[int(pos*sr):int(c*sr)].copy();nx=c
        m=min(480,len(b));b[-m:]*=np.linspace(1,0,m);out.append(b)
        if d>0:out.append(np.zeros(int(d*sr)))
        sh.append((c,d));pos=nx
    out.append(a[int(pos*sr):].copy());
    for i in range(1,len(out)):
        m=min(480,len(out[i]));out[i][:m]*=np.linspace(0,1,m)
    return np.concatenate(out),sh
ps=[]
for s,e in P:
    c=(s+e)/2;prev=[q for q in W if (q[1]+q[2])/2<c];nxt=[q for q in W if (q[1]+q[2])/2>c]
    if not prev:tg=.1
    elif not nxt:tg=min(e-s,.5)
    elif prev[-1][3]!=nxt[0][3]:tg=float(L[prev[-1][3]][1])+.26
    else:tg=min(e-s,.42 if prev[-1][0][-1] in '.!?"' else .3)
    ps.append((s,e,tg/float(sys.argv[4])))
o,sh=warp(ps);f=lambda t:t+sum(d for c,d in sh if c<t)
n=[[re.sub(r'[.,:"?!]','',q[0]),round(f(q[1]),3),round(f(q[2]),3),q[3]] for q in W]
o=o/np.abs(o).max()*.9;w=wave.open(O+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype(np.int16).tobytes());w.close()
E=n[-1][2]+3.7;json.dump(dict(words=n,speed=round(1.2*49.6/E,4)),open(O+'_timing.json','w'))
print('raw %.1fs -> voice ends %.1f, %d wpm'%(W[-1][2],n[-1][2],len(n)/n[-1][2]*60))
print(' '.join('%d:%d'%(s,len(k)/(k[-1][2]-k[0][1])*60) for s in range(len(L)) for k in[[w for w in n if w[3]==s]]))
