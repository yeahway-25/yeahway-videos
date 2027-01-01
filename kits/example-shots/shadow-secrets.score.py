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
hit(0,[45,48,52,57],.5); groove(.1,a('S04'),136,[33,38],[[57,60,64],[57,62,65]],stab='b',cg=.1)
sneaky(a('S04'),a('S06')-.03,120,[45,0,52,0,51,0,48,0]); hit(a('S05'),[42,48,54],.3,.35)
uke(a('S06'),a('S08')-.05,132)
lullaby(a('S08'),a('S09'),104,[72,0,71,0,69,0,71,0],.24); lullaby(a('S09'),a('S10'),120,[69,76,81,76],.22)
sneaky(a('S10'),a('S12')-.03,108,[45,0,52,0,51,0,48,0]); hit(a('S12'),[60,64,67,72],.4,.6)
uke(a('S13'),a('S16')-.05,138)
lullaby(a('S16'),a('S18')-.05,112,[57,64,69,72,71,69,64,60],.28)
hit(a('S18'),[33,40,45],.5,.6); drone(a('S18'),a('S21')-.03,33,.34,.5)
for k in range(8): add(kick(),a('S18')+k*(a('S21')-a('S18'))/8,.2+.06*k)
sneaky(a('S21'),a('S22'),150,[57,58,59,60,61,62,63,64])
drone(a('S24')+.12,a('S27')-.12,28,.5,.35); hit(a('S25'),[28,35,40],.4,.8); hit(a('S26'),[29,36,41],.45,.7)
for k in ('S27','S28','S29'): hit(a(k),[36,43,48,54],.6,.7)
groove(a('S27'),a('S30')-.03,168,[36,37],[[60,63,66],[61,64,67]],stab='b',cg=.12); hit(a('S30'),[36,42],.4,.4)
hit(a('S31'),[60,64,67,72],.5,.8); uke(a('S31')+.2,a('S33')-.03,140)
groove(a('S33'),a('S35')-.05,124,[36,39],[[60,63,67],[63,67,70]],stab='b',cg=.12)
for k,ms in enumerate([[60,64,67],[60,64,67],[65,69,72],[67,71,74]]):
    for m in ms: add(brass(m,.5)*.5,a('S35')+k*.28,.2)
lullaby(a('S36'),a('S37')-.25,96,[60,0,64,0,67,0,71,0],.24)
hit(a('S37')+.95,[45,51,57],.4,.4)
x=np.tanh(x*1.1); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*31000).astype(np.int16))
