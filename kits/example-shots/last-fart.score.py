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
W=json.load(open('data/words.json')); g=lambda p,l:[w['s'] for w in W if w['line']==l and w['w'].lower().startswith(p)][0]; Wtwo=g('two',8); Wgoes=g('goes',15)
hit(0,[48,55,60,64],.5); groove(.1,a('S02'),138,[36,41],[[64,67,72],[65,69,72]],stab='b',cg=.1)
lullaby(a('S02'),a('S03'),150,[72,76,79,84,79,76],.26)
uke(a('S03'),a('S04'),120)
sneaky(a('S04'),a('S05')-.05,104,[45,0,52,0,51,0,48,0]); hit(a('S05'),[60,64,67,72],.4,.6); uke(a('S05')+.25,a('S06')-.1,150)
hit(a('S06'),[36,42,48],.45,.5); groove(a('S06')+.1,a('S07'),124,[40],[[64,67,70]],stab='b',cg=.1)
sneaky(a('S07'),a('S08')-.1,116,[52,53,54,55,56,57,58,59])
lullaby(a('S08'),a('S09'),132,[60,64,67,71,72,76,79,83],.3)
for i,m in enumerate([60,64,67,72,76,79]): add(brass(m,a('S11')-a('S09')-.1)*.5,a('S09')+i*.05,.16)
groove(a('S10'),a('S11')-.05,140,[36],[[67,72,76]],stab='b',cg=.12)
uke(a('S11'),a('S13')-.05,126)
hit(a('S13'),[36,42,48],.5,.5); groove(a('S13')+.1,a('S14')-.25,124,[40],[[64,67,70]],stab='b',cg=.1); hit(Wtwo,[33,39,45,51],.6,.7)
groove(a('S14'),a('S17')-.05,144,[41,43,45,48],[[65,69,72],[67,71,74],[69,72,76],[72,76,79]],stab='b',cg=.12)
uke(a('S17')+.1,a('S18')-.05,92)
sneaky(a('S18'),a('S19'),112,[45,0,46,0,45,0,51,0]); hit(a('S19'),[60,64,67,72],.45,.7); uke(a('S19')+.4,a('S20'),126)
lullaby(a('S20'),a('S21'),110,[57,60,64,60],.3)
q=T(a('S22')-a('S21')); L=len(q)/SR; add(flt(signal.sawtooth(2*np.pi*(55*q+45*q**2/L)),'low',900)*np.minimum(1,.2+q/L),a('S21'),.34)
for i in range(6): add(kick(),a('S21')+i*(a('S22')-a('S21'))/6,.2+.07*i)
groove(a('S22'),a('S24')-.05,184,[48,50,52,53],[[72,76,79],[74,77,81],[76,79,83],[77,81,84]],stab='b',cg=.13)
groove(a('S24'),a('S26')-.05,112,[36,39],[[60,63,67],[63,67,70]],stab='b',cg=.12)
lullaby(a('S26'),a('S27')-.02,100,[72,0,76,0,79,0,76,0],.22)
W27=a('S27'); groove(W27,Wgoes-.03,150,[36,41],[[64,67,72],[65,69,72]],stab='b',cg=.14)
for k in ('S28','S29','S30'): add(pl(45,.5,5),a(k),.4); add(kick(),a(k),.5)
hit(a('S31')+1.25,[48,55,60,64],.45,.5)
x=np.tanh(x*1.1); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*31000).astype(np.int16))
