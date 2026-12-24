"""Narration + word timing.  python3 say.py [voice] [speed]   (default: heart 1.2)
script.txt: one line per beat, "text|pause". Writes nar.wav and timing.json."""
import sys;sys.path.insert(0,'stub')
import re,json,wave,subprocess,numpy as np,onnxruntime as ort
from misaki import en
from pocketsphinx import Decoder
VOICES=dict(bella=2,heart=3,nicole=6,fenrir=14,liam=15,michael=16,onyx=17,puck=18,george=26)
voice=sys.argv[1] if len(sys.argv)>1 else 'heart';F=float(sys.argv[2]) if len(sys.argv)>2 else 1.2
BASE=1.15 if voice=='michael' else 1.1   # the model's own pace; F is applied on top, keeping pitch
sr=24000;S=ort.InferenceSession('voice/model.onnx');B=np.fromfile('voice/voices.bin','f').reshape(-1,510,256)
T={}
for l in open('voice/tokens.txt',encoding='utf8'):
    a,b=l.rstrip('\n').rsplit(' ',1);T[a or ' ']=int(b)
g=en.G2P(trf=False,british=False,fallback=None)   # whole-sentence pronunciation: this is what stops it sounding choppy
L=[l.rstrip('\n').rsplit('|',1) for l in open('script.txt') if l.strip()]
def line(p):
    t=[T[c] for c in p if c in T];a=S.run(None,{'tokens':np.array([[0,*t,0]],np.int64),'style':B[VOICES[voice],len(t)-1][None],'speed':np.array([BASE],'f')})[0].ravel()
    ix=np.where(np.abs(a)>.004)[0];a=a[max(0,ix[0]-1000):ix[-1]+2400].copy();a[:600]*=np.linspace(0,1,600);a[-600:]*=np.linspace(1,0,600);return a
def align(a,cl):
    D=len(a)/sr;y=np.interp(np.arange(0,D,1/16000),np.arange(len(a))/sr,a);y=y/np.abs(y).max()*.7
    for pad,ns in((4000,.0008),(6000,.002),(2400,.0004),(8000,.004)):
        z=np.pad(y,pad);z=z+np.random.default_rng(0).normal(0,ns,len(z));d=Decoder(lm=None,loglevel='FATAL',samprate=16000,beam=1e-120,wbeam=1e-100,pbeam=1e-120)
        try:
            d.set_align_text(' '.join(cl));d.start_utt();d.process_raw((z*32000).clip(-32767,32767).astype(np.int16).tobytes(),full_utt=True);d.end_utt()
            s=[(q.start_frame/100-pad/16000,q.end_frame/100-pad/16000) for q in d.seg() if q.word[0] not in '<[']
            if len(s)==len(cl):return s
        except Exception:pass
    print('WARNING: guessed word times for:',' '.join(cl));c=np.cumsum([0]+[len(w)+2 for w in cl]);c=c/c[-1]*D;return list(zip(c[:-1],c[1:]))
off=.2;out=[np.zeros(4800)];words=[]
for i,(x,gap) in enumerate(L):
    p=g(x)[0]
    if '❓' in p:print('WARNING: unknown word (will be skipped) in:',x)
    a=line(p);ws=x.split();n=int(float(gap)*.75*sr)
    for w,s in zip(ws,align(a,[re.sub(r"[^a-z']",'',w.lower()) for w in ws])):words.append([re.sub(r'[.,:"?!]','',w),round((off+max(0,s[0]))/F,3),round((off+s[1])/F,3),i])
    out+=[a,np.zeros(n)];off+=(len(a)+n)/sr
a=np.concatenate(out);a=a/np.abs(a).max()*.9
w=wave.open('raw.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a*32767).astype(np.int16).tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f'atempo={F}','nar.wav'],check=True)
json.dump(dict(words=words,speed=F),open('timing.json','w'));print(f'{voice} {F}x: {off/F:.1f} seconds, {len(words)} words')
