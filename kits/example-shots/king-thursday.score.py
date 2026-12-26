"""Court music for king-thursday: harpsichord + pizzicato march, tension drone when the dragon comes, fanfare for each new king, hush at the tail, harpsichord again for the loop."""
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=48000; S={s['id']:s for s in json.load(open('data/shots.json'))}; D=max(s['end'] for s in S.values()); N=int(D*SR)+4800; t=np.arange(N)/SR; x=np.zeros(N); rng=np.random.default_rng(5); a=lambda k:S[k]['at']
def lp(v,f): return signal.sosfilt(signal.butter(2,f,'low',fs=SR,output='sos'),v)
def add(v,at,g):
    i=int(at*SR); m=min(len(v),N-i)
    if m>0 and i>=0: x[i:i+m]+=v[:m]*g
def harp(f,d=.5): q=np.arange(int(d*SR))/SR; return sum(np.sin(2*np.pi*f*k*q)/k**.8*np.exp(-q*(5+2.2*k)) for k in range(1,9))*np.minimum(1,q/.002)*.45
def pizz(f,d=.35): q=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*q)+.4*np.sin(4*np.pi*f*q))*np.exp(-q*11)*np.minimum(1,q/.004)
def brass(f,d): q=np.arange(int(d*SR))/SR; v=1+.004*np.sin(2*np.pi*5.5*q); return lp(sum(np.sin(2*np.pi*f*k*v*q)/k for k in range(1,8)),2200)*np.minimum(1,q/.03)*np.minimum(1,(d-q)/.08)*.5
def drum(): q=np.arange(int(.4*SR))/SR; return np.sin(2*np.pi*(62+50*np.exp(-q*28))*q)*np.exp(-q*8)
hz=lambda n:440*2**((n-69)/12)
CH=[(43,[67,71,74]),(48,[64,67,72]),(50,[66,69,74]),(43,[67,71,74]),(40,[64,67,71]),(48,[64,67,72]),(50,[66,69,72]),(43,[67,71,74])]
MEL=[79,78,79,83,81,79,78,76,74,76,78,79,81,78,74,79]
def court(t0,t1,g=1,b=60/132/2):
    k=0
    while t0+k*b<t1:
        bass,c=CH[(k//8)%8]; at=t0+k*b
        if k%4==0: add(pizz(hz(bass)),at,.55*g)
        elif k%2==0: [add(pizz(hz(n-12)),at,.13*g) for n in c]
        add(harp(hz(c[[0,2,1,2][k%4]])),at,.13*g)
        if k%2==0: add(harp(hz(MEL[(k//2)%16]),.6),at,.24*g)
        k+=1
def tense(t0,t1,g=1):
    e=np.interp(t,[t0-.05,t0+.1,t1-.08,t1],[0,1,1,0],left=0,right=0); x[:]+=sum(np.sin(2*np.pi*f*t+np.sin(t))*q for f,q in [(55,.5),(58.3,.3),(82.4,.25),(110,.15)])*e*.42*g
    b=.24; k=0
    while t0+k*b<t1: add(pizz(hz([45,45,46,45,48,45,46,44][k%8]),.2),t0+k*b,.3*g); k+=1
def fanfare(at): [add(brass(hz(n),d),at+o,.2) for n,o,d in [(67,0,.13),(67,.15,.1),(72,.27,.55),(76,.27,.55),(79,.27,.55)]]
court(0,a('F03')-.02); fanfare(a('F03')); court(a('F04'),a('F08')-.02,1.05); tense(a('F08')+.1,a('F09')-.05,.5); court(a('F09'),a('F10')-.05,.6)
tense(a('F10')+.1,a('F13')-.12,.8); add(drum(),a('F13'),1.1); tense(a('F13')+.1,a('F17')-.02,1.1)
for k in range(6): add(drum(),a('F14')+k*.42,.55)
fanfare(a('F18')); court(a('F19'),a('F20')-.02,1.15); court(a('F20'),a('F20b')-.05,.5)
for i,n in enumerate([70,69,68,67]): add(pizz(hz(n-12),.5),a('F21')+.15+i*.3,.4)
court(a('F22'),D-.02,1)
x=lp(x,5200); x/=np.abs(x).max(); wavfile.write('audio/court.wav',SR,(x*32000).astype(np.int16))
