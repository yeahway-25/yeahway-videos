"""Night-light score: heartbeat drone + slow pizz, a hit per sweep, dead silence at the blackout, rumble, then a music-box lullaby; the same lullaby goes sour for mom."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; J=json.load(open('data/shots.json')); D=J[-1]['end']; N=int(D*SR)+4800; x=np.zeros(N); rng=np.random.default_rng(5)
a=lambda k:next(s['at'] for s in J if s['id']==k)
def add(sig,at,g):
    i=int(at*SR); m=min(len(sig),N-i)
    if m>0 and i>=0: x[i:i+m]+=sig[:m]*g
def q(d): return np.arange(int(d*SR))/SR
def piz(f,d=.4): t=q(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*14)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*25))*np.exp(-t*10)*np.minimum(1,t/.003)
def brass(f,d=.5):
    t=q(d); s=sum(signal.sawtooth(2*np.pi*f*k*t) for k in (1,1.006,.995)); return signal.sosfilt(signal.butter(2,700,'low',fs=SR,output='sos'),s)*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.15)*.35
def box(f,dt=0): t=q(1.6); f=f*(1+dt); return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*20))*np.exp(-t*3)*np.minimum(1,t/.003)
def kick(): t=q(.3); return np.sin(2*np.pi*np.cumsum(46+70*np.exp(-t*30))/SR)*np.exp(-t*10)
def drone(t0,t1,fs,g,fi=.3):
    t=q(t1-t0); s=sum(np.sin(2*np.pi*f*t+np.sin(t*1.3+f)*.6)+.35*np.sin(4*np.pi*f*t) for f in fs); add(s*np.minimum(1,t/fi)*np.minimum(1,(t[-1]-t)/.08+1e-6)*(.75+.25*np.sin(2*np.pi*.7*t)),t0,g)
dark=a('S13')-.42
drone(0,dark,(55,82.4,110,130.8),.13,.05)
b=.36; k=0; seq=[220,0,261.6,0,246.9,0,207.7,0]
while k*b<dark-.1:
    T=k*b
    if k%2==0: add(kick(),T,.55+.3*(T/dark))
    if seq[k%8]: add(piz(seq[k%8]*2),T,.3); add(piz(seq[k%8]),T,.3)
    if T>a('S06') and k%2: add(piz(103.8),T,.4)
    k+=1
for s,f in (('S00',55),('S06',61.7),('S07',65.4),('S08',73.4),('S09',87.3)): add(brass(f,.8),a(s),.7); add(brass(f*1.5,.8),a(s),.35)
k=0
while a('S11')+k*.09<dark: add(piz([587,554,523,494][k%4]),a('S11')+k*.09,.3); k+=1
# shaking
drone(a('S14'),a('S16'),(41.2,43.7,61.7),.24); 
for i in range(9): add(kick(),a('S14')+i*.15,.9)
for i,f in enumerate((311,293.7)): add(box(f),a('S16')+.1+i*.42,.3)
# lullaby (3/4, original tune)
c0=a('S19'); b=.215; mel=[659,0,784,0,1046,988,880,0,784,0,659,0,698,0,880,0,1175,1046,988,0,784,0,880,988]; bs=[130.8,98,130.8,98,87.3,110,98,98]; k=0; end=a('S30')
ch={0:(261.6,329.6,392),1:(246.9,293.7,392),2:(261.6,329.6,440),3:(220,261.6,349.2)}
while c0+k*b<end-.05:
    f=mel[k%24]
    if f: add(box(f),c0+k*b,.34)
    if k%6==0: add(piz(bs[(k//6)%8],.8),c0+k*b,.7); 
    if k%6 in (2,4): [add(piz(n,.3),c0+k*b,.13) for n in ch[(k//6)%4]]
    k+=1
drone(c0,end,(130.8,196,261.6),.05,.5)
# sour
T=end
for i,f in enumerate((1046,988,880,831)): add(box(f,-.006*i),T+i*.4,.3)
m=a('S32'); drone(a('S31')+.3,D-.1,(49,51.9,73.4),.14,.8)
for i,(f) in enumerate((49,58.3)): add(brass(f,1.1),(m,a('S33'))[i],1.3); add(brass(f*2.97,1.1),(m,a('S33'))[i],.6); add(kick(),(m,a('S33'))[i],1.3)
for i,f in enumerate((659,784,740)): add(box(f,-.012),a('S33')+.35+i*.22,.32)
x=signal.sosfilt(signal.butter(2,5500,'low',fs=SR,output='sos'),x); x=np.tanh(x*.9); x/=np.abs(x).max(); wavfile.write('audio/score.wav',SR,(x*32000).astype(np.int16))
