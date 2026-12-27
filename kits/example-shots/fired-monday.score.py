"""Office-comedy score built from data/shots.json: party funk, sneaky exits, disco, ukulele, villain march."""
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
maj=[[64,67,71],[69,72,76]]
hit(0,[48,55,60,64],.5); groove(.12,a('S05'),126,[36,41],[[64,67,70],[65,69,75]],stab='b',cg=.09)
q=T(max(.3,a('S07')-a('S05'))); add(np.sin(2*np.pi*(98*q-9*q**2))*.5*np.exp(-q*1.2),a('S05'),.35)
sneaky(a('S07'),a('S12'),132,[60,0,63,64,67,0,64,0,65,0,68,69,72,0,69,63])
for k in('S08','S09','S10'): hit(a(k),[48,54],.2,.2)
groove(a('S12'),a('S14'),128,[43,41],[[67,71,74],[65,69,72]],stab='b',cg=.1,bg=.36)
q=T(.9); add(np.sin(2*np.pi*(330*q-120*q**2)+3*np.sin(2*np.pi*6*q))*np.exp(-q*1.5),a('S14')+.05,.13)
hit(a('S15')+.2,[36,42,48],.4,.6)
uke(a('S16'),a('S18'),138)
sneaky(a('S18'),a('S23'),112,[57,0,0,60,56,0,0,59])
q=T(a('S25')-a('S23')); L=len(q)/SR; add(flt(signal.sawtooth(2*np.pi*(55*q+45*q**2/L)),'low',900)*np.minimum(1,.2+q/L),a('S23'),.4); 
for i in range(10): add(kick(),a('S23')+i*.13,.25+.05*i)
hit(a('S24'),[36,42,48,54],.6,.6)
groove(a('S25'),a('S26'),176,[45],drum=1); uke(a('S26'),a('S28'),104)
def march(t0,t1,bpm,g=1):
    b=60/bpm/2; k=0; M=[45,52,45,52,44,52,44,52]; mel=[57,0,60,57,64,0,63,0]
    while t0+k*b<t1-.05:
        add(bass(M[k%8]-(12 if k%2==0 else 0),b*.9),t0+k*b,.36*g); 
        if mel[k%8]: add(brass(mel[k%8],min(b*1.2,t1-t0-k*b)),t0+k*b,.2*g)
        add(kick() if k%2==0 else snare(),t0+k*b,.4*g); k+=1
march(a('S28'),a('S31'),124)
w=lambda k,l:next(z['s'] for z in json.load(open('data/words.json')) if z['line']==l and z['w'].lower().startswith(k))
six=w('six',17); t=a('S31')+.05
while t<six-.05: add(pl(84,.05,40),t,.4); t+=.16
hit(six,[33,39,45,51],.7,1.0)
groove(a('S32'),a('S34'),126,[36,41],[[64,67,70],[65,69,75]],stab='b',cg=.09)
p=w('probably',19); sneaky(a('S34'),p,120,[57,0,56,0]); hit(p+.05,[45,48,51,54],.3,.4); hit(p+.55,[33,45,48,52],.5,.7)
x=np.tanh(x*1.1); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*31000).astype(np.int16))
