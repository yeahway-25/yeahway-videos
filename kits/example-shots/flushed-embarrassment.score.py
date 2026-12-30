"""Embarrassment score: flush fanfare, party funk, disco, bus chaos, romance, sewer sneak, night lullaby. Built from data/shots.json."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s for s in J}; D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(5)
a=lambda k:S[k]['at']
f=lambda m:440*2**((m-69)/12)
def flt(z,k,c,o=2): return signal.sosfilt(signal.butter(o,c,k,fs=SR,output='sos'),z)
def add(sig,at,g):
    i=int(at*SR); m=min(len(sig),N-i)
    if m>0 and i>=0: x[i:i+m]+=sig[:m]*g
def T(d): return np.arange(int(d*SR))/SR
def bass(m,d): q=T(d); return np.tanh(1.6*flt(signal.sawtooth(2*np.pi*f(m)*q),'low',520))*np.exp(-q*3)*np.minimum(1,(d-q)/.01)
def pl(m,d,k=6): q=T(d); return sum(np.sin(2*np.pi*f(m)*h*q)*g*np.exp(-q*k*h**.5) for h,g in [(1,1),(2,.5),(3,.28),(4,.12)])*np.minimum(1,q/.002)
def brass(m,d): q=T(d); return flt(signal.sawtooth(2*np.pi*f(m)*q)+signal.sawtooth(2*np.pi*f(m)*1.006*q),'low',1700)*.4*np.minimum(1,q/.02)*np.minimum(1,(d-q)/.05)
def kick(): q=T(.22); return np.sin(2*np.pi*(48*q+22*(1-np.exp(-q*30))/3))*np.exp(-q*16)
def snare(): q=T(.18); return (flt(rng.standard_normal(len(q)),'high',1300)*.5+np.sin(2*np.pi*190*q)*.4)*np.exp(-q*24)
def hat(): q=T(.06); return flt(rng.standard_normal(len(q)),'high',7500)*np.exp(-q*70)
def ukes(ch,t,g,up=False):
    for i,m in enumerate(ch[::-1] if up else ch): add(pl(m,.5,9),t+i*.011,g)
def groove(t0,t1,bpm,roots,chords=None,drum=1,stab='pl',bg=.32,cg=.13):
    b=60/bpm/2; k=0
    while t0+k*b<t1-.04:
        t=t0+k*b; r=roots[(k//8)%len(roots)]; d=min(b*.95,t1-t)
        add(bass(r+[0,0,12,0,7,0,10,12][k%8],d),t,bg if k%8 not in(1,5) else bg*.4)
        if drum:
            if k%4==0: add(kick(),t,.6)
            if k%4==2: add(snare(),t,.34)
            add(hat(),t,.12 if k%2 else .07)
        if chords and k%8 in(1,3,4,6):
            for m in chords[(k//8)%len(chords)]: add(pl(m,.28,12) if stab=='pl' else brass(m,min(.13,d)),t,cg)
        k+=1
def sneaky(t0,t1,bpm,notes):
    b=60/bpm/2; k=0
    while t0+k*b<t1-.05:
        n=notes[k%len(notes)]
        if n: add(pl(n,.22,16),t0+k*b,.34); add(pl(n-12,.22,14),t0+k*b,.3)
        if k%2: add(hat(),t0+k*b,.06)
        k+=1
def uke(t0,t1,bpm):
    b=60/bpm/2; k=0; C=[[60,64,67,72],[65,69,72,77],[60,64,67,72],[67,71,74,79]]
    while t0+k*b<t1-.04:
        if k%8 in(0,2,3,5,6,7): ukes(C[(k//8)%4],t0+k*b,.12,k%2==1)
        if k%4==0: add(pl(C[(k//8)%4][0]-24,.4,5),t0+k*b,.42)
        add(hat(),t0+k*b,.05); k+=1
def hit(t,ms,g=.4,d=.5):
    for m in ms: add(brass(m,d)*np.exp(-T(d)*3),t,g/len(ms)*2)
    add(kick(),t,.8)

def lullaby(t0,t1,bpm,notes,g=.26):
    b=60/bpm/2; k=0
    while t0+k*b<t1-.05:
        n=notes[k%len(notes)]
        if n: add(pl(n,.9,3),t0+k*b,g)
        if k%8==0: add(pl(notes[0]-24,1.2,2),t0+k*b,.3)
        k+=1
hit(0,[48,55,60,64],.5); groove(.12,a('S02'),130,[36,41],[[64,67,70],[65,69,75]],stab='b',cg=.09)
q=T(max(.3,a('S03')-a('S02'))); add(np.sin(2*np.pi*(700*q-210*q**2)+2*np.sin(2*np.pi*9*q))*np.exp(-q*.8),a('S02'),.13)
groove(a('S03'),a('S05'),130,[41,43],[[65,69,72],[67,71,74]],stab='b',cg=.1)
sneaky(a('S05'),a('S06')-.1,96,[57,0,0,60,0,56])
groove(a('S06'),a('S07'),130,[36],[[64,67,72]],stab='b',cg=.12)
groove(a('S07'),a('S09'),126,[45,43],[[69,72,76],[67,71,74]],stab='b',cg=.1,bg=.38)
uke(a('S09'),a('S10'),132)
for k in range(int((a('S12')-a('S10'))/.17)): add(pl([60,66,63,69,61,72,58,75][k%8],.3,8),a('S10')+k*.17,.2); add(pl([48,49,53,46][k%4],.3,6),a('S10')+k*.17,.22); add(hat() if k%2 else kick(),a('S10')+k*.17,.3)
lullaby(a('S12'),a('S14'),150,[60,64,67,72,71,67,64,67],.3); hit(a('S14'),[48,54,57],.25,.5)
b=.2
for k in range(int((a('S16')-a('S15'))/b)): add(pl(76 if k%2 else 69,.12,20),a('S15')+k*b,.3)
groove(a('S16'),a('S17'),126,[45],[[69,72,76]],stab='b',cg=.12)
sneaky(a('S17'),a('S19'),120,[60,0,63,64,67,0,64,0,65,0,68,69])
hit(a('S19'),[36,42,48],.4,.5); uke(a('S19')+.3,a('S20')+.6,140)
lullaby(a('S21'),a('S23'),92,[57,0,60,64,0,60,65,0],.3)
q=T(a('S24')-a('S23')); L=len(q)/SR; add(flt(signal.sawtooth(2*np.pi*(55*q+45*q**2/L)),'low',900)*np.minimum(1,.2+q/L),a('S23'),.36)
for i in range(9): add(kick(),a('S23')+i*(a('S24')-a('S23'))/9,.2+.05*i)
hit(a('S24'),[36,42,48,54],.55,.5)
groove(a('S25'),a('S26'),168,[45],drum=1); lullaby(a('S26'),a('S27')-.05,140,[69,68,67,66],.3)
sneaky(a('S27'),a('S30'),108,[45,0,57,0,56,0,52,0])
lullaby(a('S30'),a('S32'),104,[72,0,76,79,0,76,77,0],.24)
hit(a('S32'),[48,54,60],.35,.4)
uke(a('S33'),a('S34'),126); hit(a('S34'),[33,39,45,51],.6,.9); hit(a('S34')+.45,[33,39,45,51],.3,.5)
groove(a('S35'),a('S36'),126,[36,41],[[64,67,70],[65,69,75]],stab='b',cg=.1); sneaky(a('S36'),a('S37'),150,[57,60,56,59])
lullaby(a('S37'),D-.5,100,[69,0,72,0,68,0],.28); hit(D-.42,[33,45,48,51],.35,.4)
x=np.tanh(x*1.1); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*31000).astype(np.int16))
