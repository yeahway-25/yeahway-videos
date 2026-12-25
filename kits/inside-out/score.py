"""Story-driven score: the sun's roar is the music. Loud, dead silent, loud, night calm, tension, roar, quiet."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s for s in J}; D=S['S28']['end']; N=int(D*SR)+4800; t=np.arange(N)/SR; rng=np.random.default_rng(3)
def bp(x,a,b,o=2): return signal.sosfilt(signal.butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return signal.sosfilt(signal.butter(o,f,'low',fs=SR,output='sos'),x)
def env(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
n=rng.standard_normal(N)
# roar: detuned saw voices through 'aah' formants + furnace noise
sw=np.zeros(N)
for f0,g in [(146,1),(149.5,1),(221,.8),(293,.6),(299,.5),(74,.9)]:
    f=f0*(1+.02*np.sin(2*np.pi*5.7*t+f0)+.012*lp(rng.standard_normal(N),9)*40/6); sw+=g*signal.sawtooth(2*np.pi*np.cumsum(f)/SR)
roar=1.0*bp(sw,560,900)+.75*bp(sw,1000,1400)+.3*bp(sw,2300,3000)+.35*lp(sw,240); roar/=np.abs(roar).max()
fur=lp(n,420,3); fur/=np.abs(fur).max(); roar=np.tanh(2*(roar*.8+fur*.8*(.75+.25*np.sin(2*np.pi*17*t))))
a=lambda k:S[k]['at']; e=.012
hit=a('S06')+.36
g=env([(0,.95),(a('S02')-e,.85),(a('S02'),0),(a('S03')-e,0),(a('S03'),.13),(a('S04')+.35,.1),(a('S04')+.5,0),(a('S05')+.4,0),(a('S06')-.02,.12),(a('S06')+.1,.03),(hit-e,.03),(hit,1),(a('S07')+.5,.75),(a('S08'),.42),(a('S09'),.42),(a('S09')+.1,.7),(a('S10'),.5),(a('S13'),.5),(a('S13')+.5,.42),(a('S13')+1.35,.05),(a('S13')+1.6,0),
 (a('S17'),0),(a('S17')+.6,.10),(a('S18')+.4,.14),(a('S18')+1.1,0),(a('S19')-e,0),(a('S19')+.05,.55),(a('S20'),.55),(a('S21'),.5),(a('S21')+.05,.2),(a('S22')-e,.25),(a('S22')+.03,.9),(a('S23a'),.6),(a('S27'),.6),(a('S28')-e,.62),(a('S28'),0),(D,0)])
x=roar*g*.62
def add(sig,at,gain):
    i=int(at*SR); m=min(len(sig),N-i); 
    if m>0: x[i:i+m]+=sig[:m]*gain
def pl(f,d,k=7,h=.35): q=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*q)+h*np.sin(4*np.pi*f*q))*np.exp(-q*k/d)*np.minimum(1,q/.004)
# day groove: urgent low pulse, 150 bpm eighths, minor
b=60/150/2; T0=hit; k=0
while T0+k*b<a('S13')+.7:
    f=[73.4,73.4,87.3,73.4,98,98,87.3,65.4][(k//2)%8]; add(pl(f*(2 if k%2 else 1),.18,6,.7),T0+k*b,.42)
    if k%8==4: q=np.arange(int(.12*SR))/SR; add(bp(rng.standard_normal(len(q)),900,4000)*np.exp(-q*40),T0+k*b,.35)
    k+=1
# night: warm electric-piano plucks
b=.3; T0=a('S14')+.35; ch=[[261.6,329.6,392,493.9],[220,261.6,329.6,392]]; k=0
while T0+k*b<a('S17')-.1:
    c=ch[(k//8)%2]; add(pl(c[[0,2,1,3,2,1,3,2][k%8]],1.1,6,.25),T0+k*b,.26)
    if k%8==0: add(pl(c[0]/2,2,4,.2),T0+k*b,.3)
    if T0+k*b>a('S15') and k%2==0: add(pl(82.4,.16,7,.3),T0+k*b,.4)
    k+=1
# night air: crickets
cr=np.sin(2*np.pi*3900*t)*(np.sin(2*np.pi*22*t)>0)*(np.mod(t,.62)<.3); x+=lp(cr,5000)*env([(0,0),(a('S14'),0),(a('S14')+.4,.05),(a('S15'),.03),(a('S17')-.1,.02),(a('S17'),0),(D,0)])
# tension drone + ticking
dr=sum(np.sin(2*np.pi*f*t+np.sin(t*.7))*q for f,q in [(55,.5),(58.3,.35),(82.4,.25),(110,.12)]); x+=dr*env([(0,0),(a('S17')-.05,0),(a('S17')+.2,.45),(a('S18')+1.2,.45),(a('S19'),.2),(a('S22'),.35),(a('S27'),.2),(a('S28')-e,.1),(a('S28'),0),(D,0)])
for i in range(9): add(pl(1050 if i%2 else 880,.05,6,.2),a('S19')+.06+i*.115,.3)
# quiet street: one soft breeze
br=bp(n,250,900); br/=np.abs(br).max(); x+=br*env([(0,0),(a('S02'),0),(a('S02')+.1,.12),(a('S03')-.05,.12),(a('S03'),0),(a('S28'),0),(a('S28')+.15,.12),(D-.1,.1),(D,0)])
x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
