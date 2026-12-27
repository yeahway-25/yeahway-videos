"""Moon heist score: frantic pizzicato for the theft, a sneaky tango for the suspects, clock-bare countdown, music-box waltz for the moon."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s['at'] for s in J}; D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(3)
def add(sig,at,g):
    i=int(at*SR)
    if i<0 or i>=N: return
    m=min(len(sig),N-i); x[i:i+m]+=sig[:m]*g
n=lambda m:440*2**((m-69)/12); memo={}
def pluck(m,d=.4,b=.5):
    k=(m,d,b)
    if k not in memo:
        f=n(m); p=int(SR/f); e=np.zeros(int(d*SR)); e[:p]=signal.lfilter([b],[1,b-1],rng.uniform(-1,1,p)); y=signal.lfilter([1],np.r_[1,np.zeros(p-1),-.497,-.497],e); memo[k]=y/np.abs(y).max()*np.minimum(1,(len(y)-np.arange(len(y)))/(.05*SR))
    return memo[k]
def bell(m,d=1.1):
    q=np.arange(int(d*SR))/SR; f=n(m); return (np.sin(2*np.pi*f*q)+.35*np.sin(2*np.pi*f*3*q)*np.exp(-q*9)+.15*np.sin(2*np.pi*f*5.4*q)*np.exp(-q*20))*np.exp(-q*4)*np.minimum(1,q/.003)
def reed(m,d):
    q=np.arange(int(d*SR))/SR; f=n(m); v=1+.004*np.sin(2*np.pi*5.5*q); y=sum(np.sin(2*np.pi*f*h*v*q)/h for h in (1,2,3,4,5)); return y*np.minimum(1,q/.03)*np.minimum(1,(d-q)/.06)*.5
def thump(): q=np.arange(int(.15*SR))/SR; return np.sin(2*np.pi*(55*q+2*(1-np.exp(-q*40))))*np.exp(-q*20)
def rush(a,b,g=1.):
    s=60/176/2; r=[62,65,69,74,73,69,65,61]; k=0
    while a+k*s<b-.02:
        add(pluck(r[k%8]+(12 if k%16>11 else 0),.25,.6),a+k*s,.32*g)
        if k%2==0: add(thump(),a+k*s,.4*g); add(pluck([38,38,45,43][(k//2)%4],.3,.35),a+k*s,.45*g)
        k+=1
def tango(a,b,key=0,g=1.):
    s=60/126/2; bass=[38,None,None,38,45,None,45,None,37,None,None,37,45,None,43,None]; mel=[(0,69,2),(3,68,1),(4,69,2),(7,72,1),(8,70,3),(12,67,2),(14,64,2)]; k=0
    while a+k*s<b-.05:
        t=a+k*s; m=bass[k%16]
        if m: add(pluck(m+key,.3,.4),t,.6*g); add(thump(),t,.3*g)
        if k%4==2: [add(pluck(c+key,.14,.6),t,.16*g) for c in (57,62,65)]
        for q,mm,dd in mel:
            if k%16==q and t+dd*s<b: add(reed(mm+key,dd*s*.9),t,.11*g)
        k+=1
def waltz(a,b,key=0,g=1.):
    s=60/150; ch=[(48,64,67),(45,60,64),(53,60,65),(43,59,65)]; mel=[76,79,84,81,None,76,77,81,86,83,79,77]; k=0
    while a+k*s<b-.05:
        t=a+k*s; c=ch[(k//3)%4]
        if k%3==0: add(pluck(c[0]+key,.6,.35),t,.45*g)
        else: add(pluck(c[1]+key,.2,.5),t,.16*g); add(pluck(c[2]+key,.2,.5),t,.16*g)
        if mel[k%12]: add(bell(mel[k%12]+key),t,.2*g)
        k+=1
rush(0,S['S06']); tango(S['S06']+.1,S['S17']); 
for i,m in enumerate((38,44,50)): add(pluck(m,1.,.4),S['S17']+.05+i*.03,.4)
c=[s['at'] for s in J if 'countdown' in s.get('note','')] or [S['S18c0'],S['S19c1'],S['S10c2']]
for i,t in enumerate(c): add(pluck(38+i,.5,.3),t,.5); add(reed(62+i,.7),t,.05+.03*i)
waltz(S['S22'],S['S24'],0,.9); tango(S['S24'],S['S25'],2)
t=S['S25']; k=0
while t<S['S26']-.03: add(pluck(62+k%2,.12,.6),t,.15+.02*k); t+=.055; k+=1
tango(S['S27'],S['S28'],3,.9); waltz(S['S28']+.05,S['S29'],5,1.2)
for i,m in enumerate((55,51,46,43)): add(pluck(m,.35,.5),S['S29']+.27*(i+1),.5)
waltz(S['S31'],S['S33'],-3,.7); waltz(S['S33'],S['S34'],0,1.1); rush(S['S34'],S['S36'],.8); waltz(S['S36'],D-.75,0,1.1)
for i,m in enumerate((60,64,67,72,76,84)): add(bell(m,1.6),D-.72+i*.045,.16)
x=signal.lfilter(*signal.butter(2,5200/24000,'low'),x); x=np.tanh(x*1.3); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
