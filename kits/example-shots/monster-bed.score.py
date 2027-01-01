"""Shadow score: flush fanfare, party funk, disco, bus chaos, romance, sewer sneak, night lullaby. Built from data/shots.json."""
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
def drone(t0,t1,m,g=.3,rise=0):
    q=T(t1-t0); L=len(q)/SR; fr=f(m)*(1+rise*q/L); add(flt(signal.sawtooth(2*np.pi*np.cumsum(fr)/SR),'low',500)*np.minimum(1,q/.1)*np.minimum(1,(L-q)/.05)*(.6+.4*np.sin(2*np.pi*6*q)),t0,g)
hit(0,[45,48,52,57],.5); groove(.1,a('S03')-.02,148,[33,38],[[57,60,64],[57,62,65]],stab='b',cg=.1)
lullaby(a('S03'),a('S04')-.03,96,[69,0,64,0,60,0],.28)
uke(a('S04'),a('S07')-.03,138); lullaby(a('S07'),a('S08')-.05,104,[72,0,76,0,79,0,76,0],.24)
sneaky(a('S08'),a('S09')-.03,120,[45,0,52,0,51,0]); uke(a('S09'),a('S11'),128)
groove(a('S11'),a('S14')-.03,132,[36,41],[[60,64,67],[60,65,69]],cg=.13)
groove(a('S14'),a('S17')-.03,160,[33,36],[[57,60,64],[60,64,67]],stab='b',cg=.12)
drone(a('S17'),a('S18')-.03,33,.3,1.0)
for k in range(8): add(kick(),a('S17')+k*(a('S18')-a('S17'))/8,.2+.06*k)
hit(a('S18'),[28,35,40,46],.6,.9); drone(a('S18')+.1,a('S19'),28,.4)
sneaky(a('S19'),a('S20')-.03,126,[45,0,46,0,45,0,51,0]); hit(a('S20'),[60,64,67,72],.4,.6)
sneaky(a('S21'),a('S22')-.03,120,[48,0,55,0,54,0,51,0]); groove(a('S22'),a('S23')-.03,128,[36,41],[[60,64,67],[60,65,69]],cg=.13)
drone(a('S23'),a('S24')-.05,31,.3,.4); hit(a('S24'),[45,52,57,61],.5,.7); drone(a('S25'),a('S26')-.12,33,.3,1.4)
hit(a('S26')+.02,[60,64,67,72],.5,.8); uke(a('S26')+.15,a('S27')-.03,140)
sneaky(a('S27'),a('S29')-.05,116,[45,0,52,0,51,0,48,0]); hit(a('S30'),[48,55,60],.3,.4); sneaky(a('S30')+.1,a('S31')-.03,116,[48,0,55,0,52,0])
groove(a('S31'),a('S32')-.03,124,[36,39],[[60,63,67],[63,67,70]],stab='b',cg=.12); drone(a('S32'),a('S33')-.05,33,.26)
lullaby(a('S33'),a('S34')-.15,92,[60,0,64,0,67,0,71,0],.22)
for k,ms in enumerate([[60,64,67],[65,69,72],[67,71,76,79]]):
    for z in ms: add(pl(z,.9,4),a('S35')+.25+k*.2,.22)
x=np.tanh(x*1.1); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*31000).astype(np.int16))
