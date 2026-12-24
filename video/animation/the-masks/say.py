import sys;sys.path.insert(0,'stub')
import numpy as np,onnxruntime as o,wave,json
from misaki import en
from concurrent.futures import ThreadPoolExecutor
K='../m/kokoro-multi-lang-v1_0/';sr=24000
so=o.SessionOptions();so.intra_op_num_threads=2
S=o.InferenceSession(K+'model.onnx',so);B=np.fromfile(K+'voices.bin','f').reshape(-1,510,256)
T={}
for l in open(K+'tokens.txt',encoding='utf8'):
    l=l.rstrip('\n');a,b=l.rsplit(' ',1);T[a if a else ' ']=int(b)
g=en.G2P(trf=False,british=False,fallback=None)
L=[l.rstrip('\n').rsplit('|',1) for l in open('script.txt')];P=[g(x)[0] for x,_ in L]
bad={c for p in P for c in p if c not in T};print('unknown symbols',bad,'| unread words',[p for p in P if '❓' in p])
def line(p,v,sp):
    t=[T[c] for c in p if c in T];a=S.run(None,{'tokens':np.array([[0,*t,0]],np.int64),'style':B[v,len(t)-1][None],'speed':np.array([sp],'f')})[0].ravel()
    ix=np.where(np.abs(a)>.004)[0];a=a[max(0,ix[0]-1000):ix[-1]+2400].copy();n=600;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n);return a
def full(q):
    n,v,sp=q;o_=[np.zeros(4800)]
    for p,(_,gp) in zip(P,L):o_+=[line(p,v,sp),np.zeros(int(float(gp)*.75*sr))]
    a=np.concatenate(o_);a=a/np.abs(a).max()*.9
    w=wave.open(n+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a*32767).astype(np.int16).tobytes());w.close();return n,round(len(a)/sr,1)
if __name__=='__main__':
    V=[('1-Heart',3,1.1),('2-Michael',16,1.15),('3-Puck',18,1.1),('4-Bella',2,1.1)]
    with ThreadPoolExecutor(2) as ex:print(list(ex.map(full,V)))
