"""Parachute score: wind + galloping pizzicato that stops dead on every 'No', tea-time harpsichord, music box, lovely swell, ukulele picnic."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s for s in J}; D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(5)
a=lambda k:S[k]['at']
def add(sig,at,g):
    i=int(at*SR); m=min(len(sig),N-i)
    if m>0 and i>=0: x[i:i+m]+=sig[:m]*g
q=lambda d: np.arange(int(d*SR))/SR
def piz(f,d=.3): t=q(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*14)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*25))*np.exp(-t*13)*np.minimum(1,t/.003)
def uke(f,d=.6): t=q(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+4*k))/k for k in (1,2,3,4))*np.minimum(1,t/.002)
def harp(f,d=.5): t=q(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+k*1.5))/k**.7 for k in range(1,8))*.45*np.minimum(1,t/.002)
def box(f): t=q(1.2); return (np.sin(2*np.pi*f*t)+.3*np.sin(6*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*4)*np.minimum(1,t/.003)
def pad(f,d): t=q(d); return sum(signal.sawtooth(2*np.pi*f*k*t) for k in (1,1.004,.997))*.3*np.minimum(1,t/(d*.45))*np.minimum(1,(d-t)/.35)
def kick(): t=q(.22); return np.sin(2*np.pi*np.cumsum(55+90*np.exp(-t*30))/SR)*np.exp(-t*13)
def shk(): t=q(.06); return signal.sosfilt(signal.butter(2,[3000,5500],'band',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*55)
def chase(t0,t1,up=0,g=1,b=.115):
    r=2**(up/12); bs=[110,110,164.8,110,130.8,130.8,196,130.8,146.8,146.8,220,146.8,164.8,164.8,155.6,164.8]; ml=[440,0,523,659,0,523,440,0,587,0,698,880,0,831,659,0]; k=0
    while t0+k*b<t1-.04:
        T=t0+k*b
        if k%4!=1: add(piz(bs[k%16]*r),T,.5*g)
        if ml[k%16]: add(piz(ml[k%16]*r,.22),T,.32*g)
        if k%4==0: add(kick(),T,.6*g)
        add(shk(),T,.2*g); k+=1
chase(0,a('S03')); add(piz(110,.5),a('S03')+.04,.7)
chase(a('S04'),a('S06'),1)
t=q(a('S08')-a('S07')); add(np.sin(2*np.pi*np.cumsum(330-150*t/t[-1])/SR)*np.minimum(1,t/.05)*(.7+.3*np.sin(2*np.pi*8*t)),a('S07'),.22)
chase(a('S08'),a('S10'),2)
def tea(t0,t1,b=.17):
    m=[784,659,523,659,784,1047,988,880,698,587,494,587,698,880,784,0]; ba=[130.8,196,130.8,196,146.8,196,98,196]; k=0
    while t0+k*b<t1-.05:
        if m[k%16]: add(harp(m[k%16]),t0+k*b,.27)
        if k%2==0: add(harp(ba[(k//2)%8]),t0+k*b,.4)
        k+=1
tea(a('S10'),a('S13')); 
for i,f in enumerate((294,330,370)): add(piz(f,.4),a('S13')+.15+i*.36,.45)
chase(a('S14'),a('S16'),4,1.1,.1)
tea(a('S17'),a('S19')); chase(a('S19'),a('S21'),5,1.1,.1)
k=0
while a('S21')+k*.21<a('S23')-.15: add(box([523,659,784,1047,784,659,587,698,880,1175,880,698,784][k%13]),a('S21')+k*.21,.34); k+=1
# ticking hush, then the lovely sky
k=0
while a('S23')+k*.24<a('S27'): add(piz([220,207.6][k%2]*2,.2),a('S23')+k*.24,.32); add(kick(),a('S23')+k*.24,.45); k+=1
d=a('S30')-a('S27')
for f in (130.8,196,261.6,329.6,392,587.3): add(pad(f,d),a('S27'),.16)
for i,f in enumerate((523,659,784,988,1175,1319,1568)): add(box(f),a('S28')+i*.16,.22)
f0=a('S30'); 
for f in (174.6,220,261.6,349.2,440): add(pad(f,1.7),f0-.02,.13)
b=.158; ch=[[349,440,523],[392,494,587],[330,392,523],[349,440,523]]; k=0
while f0+.35+k*b<a('S35')-.12:
    T=f0+.35+k*b; c=ch[(k//8)%4]; p=[0,2,1,2,0,2,1,2][k%8]; add(uke(c[p]),T,.33)
    if k%4==0: add(uke(c[0]/2,.7),T,.4); add(kick(),T,.35)
    if k%8 in (0,3,6): add(uke(c[(k//3)%3]*2,.5),T,.2)
    add(shk(),T,.2 if k%2 else .1); k+=1
add(piz(110,.5),a('S35')+.04,.8)
# wind until the canopy opens
w=signal.sosfilt(signal.butter(2,[250,1300],'band',fs=SR,output='sos'),rng.standard_normal(N)); T=np.arange(N)/SR; g=np.where(T<f0,.75+.25*np.sin(2*np.pi*.7*T),0.0)
for p0,p1,v in ((a('S21'),a('S23'),0),(a('S28'),a('S30'),.35)): g=np.where((T>p0)&(T<p1),g*v,g)
g=np.convolve(g[::480],np.ones(8)/8,'same').repeat(480)[:N]; g=np.pad(g,(0,N-len(g))); x+=w/np.abs(w).max()*g*.42
x=signal.sosfilt(signal.butter(2,5500,'low',fs=SR,output='sos'),x); x=np.tanh(x*.9); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
