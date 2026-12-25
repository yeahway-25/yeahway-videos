"""Crab hotel score: sneaky pizzicato, midnight rumble, stomping reveal, island steel pans, lullaby, tiptoe finale."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); S={s['id']:s for s in J}; D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(5)
a=lambda k:S[k]['at']
def add(sig,at,g):
    i=int(at*SR); m=min(len(sig),N-i)
    if m>0 and i>=0: x[i:i+m]+=sig[:m]*g
def q(d): return np.arange(int(d*SR))/SR
def piz(f,d=.32): t=q(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*14)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*25))*np.exp(-t*13)*np.minimum(1,t/.003)
def pan(f,d=.7): t=q(d); return (np.sin(2*np.pi*f*t)+.45*np.sin(4.02*np.pi*f*t)*np.exp(-t*8)+.2*np.sin(6.03*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*6)*np.minimum(1,t/.004)
def brass(f,d=.5):
    t=q(d); s=sum(signal.sawtooth(2*np.pi*f*k*t) for k in (1,1.006)); return signal.sosfilt(signal.butter(2,900,'low',fs=SR,output='sos'),s)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12)*.4
def box(f): t=q(1.2); return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*3*t)*np.exp(-t*9))*np.exp(-t*4)*np.minimum(1,t/.003)
def shk(): t=q(.07); return signal.sosfilt(signal.butter(2,[3000,5500],'band',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*50)
def kick(): t=q(.25); return np.sin(2*np.pi*np.cumsum(50+80*np.exp(-t*30))/SR)*np.exp(-t*12)
def sneak(t0,t1,b=.25,g=1):
    bass=[98,0,147,0,116.5,0,146.8,0,87.3,0,130.8,0,98,0,92.5,0]; mel=[392,0,466,392,0,587,554,0,523,0,466,440,0,392,0,370]; k=0
    while t0+k*b<t1-.05:
        T=t0+k*b
        if bass[k%16]: add(piz(bass[k%16],.45),T,.55*g)
        if mel[k%16]: add(piz(mel[k%16]),T,.3*g)
        if k%4==2: add(shk(),T,.25*g)
        k+=1
sneak(0,a('S10'),.21)
for i in range(4): add(kick(),a('S11')+i*.36,.9); add(brass(73.4*(1+i*.06),.34),a('S11')+i*.36,.5)
k=0
while a('S12')+k*.11<a('S14'): add(piz([587,554,523,494,466,440,415,392][k%8]*(1 if k<8 else .75)),a('S12')+k*.11,.33); k+=1
t=q(a('S15')-a('S14')); dr=sum(np.sin(2*np.pi*f*t) for f in (110,116.5,164.8))*np.minimum(1,t/.8)*(.6+.4*np.sin(2*np.pi*9*t)); add(dr,a('S14'),.16)
# reveal: stomp + brass march
c=S['S16']['at']; b=.36; k=0; mel=[196,0,196,233,261.6,0,233,196]
while c+k*b/2<a('S18a')-.05:
    if k%2==0: add(kick(),c+k*b/2,1); add(brass([49,73.4][(k//2)%2]*2,.28),c+k*b/2,.5)
    if mel[k%8]: add(brass(mel[k%8]*2,.2),c+k*b/2,.42)
    add(shk(),c+k*b/2,.3); k+=1
# island pans
b=.17; c0=a('S18a'); ch=[[523,659,784],[587,698,880],[523,659,784],[494,587,784]]; k=0
while c0+k*b<a('S21')-.05:
    cc=ch[(k//8)%4]; p=[0,None,1,2,None,1,2,None][k%8]
    if p is not None: add(pan(cc[p]),c0+k*b,.33)
    if k%4==0: add(piz(cc[0]/4,.4),c0+k*b,.6)
    add(shk(),c0+k*b,.35 if k%2 else .18); k+=1
# lullaby
k=0
while a('S21')+k*.27<a('S24')-.1: add(box([784,659,523,659,784,880,784,659][k%8]),a('S21')+k*.27,.3); k+=1
sp=a('S24')+ .75; k=0
while a('S24')+k*.36<sp: add(kick(),a('S24')+k*.36,.9); add(brass(98 if k%2==0 else 147,.28),a('S24')+k*.36,.5); k+=1
for i,f in enumerate([261.6,329.6,392,523,659,784,1046]): add(pan(f,1.2),a('S25')+.35+i*.07,.3); 
for f in (261.6,329.6,392): add(brass(f,1.0),a('S25')+.85,.32)
# question: two dry plucks, then tiptoe finale
add(piz(196,.5),a('S26')+.1,.4); add(piz(185,.5),a('S26')+.6,.4); add(piz(174.6,.5),a('S27')+.1,.4)
sneak(a('S28'),D-.45,.17,1.1); add(piz(98,.6),D-.42,.7); add(piz(392,.6),D-.42,.4)
x=signal.sosfilt(signal.butter(2,5500,'low',fs=SR,output='sos'),x); x=np.tanh(x*.9); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
