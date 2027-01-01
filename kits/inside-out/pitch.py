import json,subprocess,numpy as np
from scipy.io import wavfile
sr,x=wavfile.read('data/raw.wav'); L=json.load(open('data/lines.json'))['lines']; x=x.copy()
for i in (12,14):
    a=int((L[i]['start']-.02)*sr); b=int((L[i]['end']+.06)*sr); wavfile.write('/tmp/a.wav',sr,x[a:b])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/a.wav','-af','rubberband=pitch=0.78','-ar',str(sr),'/tmp/b.wav'],check=True)
    _,y=wavfile.read('/tmp/b.wav')
    if y.ndim>x.ndim: y=y[:,0]
    if y.dtype!=x.dtype: y=(y/32768).astype(x.dtype) if x.dtype.kind=='f' else y.astype(x.dtype)
    n=min(len(y),b-a); x[a:b]=0; x[a:a+n]=y[:n]
wavfile.write('data/narration.wav',sr,x)
