"""Chase score: plucked-string sprint, stops dead for the gags, sneaky pizzicato for the trap, near silence while waiting, then the sprint again."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s['at'] for s in J}; D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(5)
def add(sig,at,g):
    i=int(at*SR)
    if i<0 or i>=N: return
    m=min(len(sig),N-i); x[i:i+m]+=sig[:m]*g
memo={}
def pluck(f,d=.5,bright=.5):
    k=(round(f,1),d,bright)
    if k not in memo:
        p=int(SR/f); b=signal.lfilter([bright],[1,-(1-bright)],rng.uniform(-1,1,p)); n=int(d*SR); e=np.zeros(n); e[:p]=b
        y=signal.lfilter([1],np.r_[1,np.zeros(p-1),-.4975,-.4975],e); memo[k]=y/np.abs(y).max()*np.minimum(1,(n-np.arange(n))/(.05*SR))
    return memo[k]
def knock(f,d=.06): q=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*q)*np.exp(-q*70)
def kick(): q=np.arange(int(.16*SR))/SR; return np.sin(2*np.pi*(52*q+2.2*(1-np.exp(-q*40))))*np.exp(-q*18)
def shake(): q=np.arange(int(.05*SR))/SR; b,a=signal.butter(2,[3500/24000,8000/24000],'band'); return signal.lfilter(b,a,rng.standard_normal(len(q)))*np.exp(-q*70)
n=lambda m:440*2**((m-69)/12)
def sprint(a,b,key=0,g=1.):
    s=60/168/2; riff=[57,64,69,64,60,64,72,64,55,62,67,62,59,62,71,62]; bass=[45,45,43,43]; k=0
    while a+k*s<b-.02:
        t=a+k*s; add(pluck(n(riff[k%16]+key),.35,.6),t,.34*g)
        if k%2==0: add(kick(),t,.5*g); add(pluck(n(bass[(k//4)%4]+key-(5 if k%4 else 0)),.4,.35),t,.5*g)
        else: add(shake(),t,.35*g)
        if k%8 in(3,6): add(knock(900),t,.3*g)
        k+=1
def sneak(a,b,key=0,g=1.):
    s=.24; seq=[45,None,52,None,48,None,51,50]; k=0
    while a+k*s<b-.02:
        m=seq[k%8]
        if m: add(pluck(n(m+key),.22,.3),a+k*s,.6*g); add(pluck(n(m+12+key),.16,.5),a+k*s,.25*g)
        if k%4==2: add(knock(620),a+k*s,.25*g)
        k+=1
def chord(at,ms,g=.4,d=1.6):
    for i,m in enumerate(ms): add(pluck(n(m),d,.5),at+i*.02,g)
sprint(0,S['S07']); sneak(S['S07']+.1,S['S09']); chord(S['S09']+.2,[48,55,60,64,67],.3); chord(S['S10']+.05,[53,60,65,69,72],.3); chord(S['S11']+.3,[55,62,67,71,74],.3)
sneak(S['S12'],S['S14']); chord(S['S14'],[44,50,56],.45,.9); sprint(S['S15'],S['S17'],2); sneak(S['S17'],S['S18'],2); sprint(S['S18'],S['S19'],2,.8); sprint(S['S20'],S['S21'],3); chord(S['S21']+.05,[42,48],.4,.6)
sneak(S['S22']+.05,S['S28'],0,1.15)
for i in range(8): add(knock(1050 if i%2 else 820),S['S28']+.1+i*.32,.35)
# roll into the click
a,b=S['S31'],S['S32']; k=0; t=a
while t<b-.05: add(pluck(n(57+k%2*7),.2,.6),t,.15+.3*(t-a)/(b-a)); add(shake(),t,.5*(t-a)/(b-a)); t+=.07; k+=1
chord(S['S32']+.03,[48,55,60,64,67,72],.45); chord(S['S33'],[53,60,65,69,72,77],.4,1.3)
sneak(S['S34'],S['S35'],5); chord(S['S35']+.05,[47,53,59],.4,.8); add(pluck(n(45),.9,.3),S['S36']+.05,.6); sprint(S['S37'],S['S38']+.45,3,1.1); chord(S['S38']+.55,[48,55,60,64,67,72],.4,1.2)
x=signal.lfilter(*signal.butter(2,5200/24000,'low'),x); x=np.tanh(x*1.3); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
