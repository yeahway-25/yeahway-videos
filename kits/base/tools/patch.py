# patch.py F00,F05 renders/v1.mp4 renders/v2.mp4  -> re-render only those shots (ids from data/shots.json) and splice them into v1, with the current data/mix.wav. Same timing as v1 required.
import json,math,subprocess,os,sys
s=json.load(open('data/shots.json'));s=s if isinstance(s,list) else s['shots']
ids=sys.argv[1].split(',');src,dst=sys.argv[2:4];n=int(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',src]).decode().strip().strip(','))
rg=[]
for x in s:
    if x['id'] in ids:
        a,b=math.ceil(x['at']*24-1e-6),min(n,math.ceil(x['end']*24-1e-6))
        if rg and rg[-1][1]==a: rg[-1][1]=b
        else: rg.append([a,b])
print(rg,sum(b-a for a,b in rg))
# split into pieces for 4 workers
pc=[]
for a,b in rg:
    m=max(1,round((b-a)/40)); e=[a+(b-a)*i//m for i in range(m+1)]; pc+=list(zip(e,e[1:]))
env=dict(os.environ,SOFTWARE_GL='1',QS='&res=0.75&aa=0&shadow=2048',FPS='24')
from concurrent.futures import ThreadPoolExecutor
def run(p):
    a,b=p;f=f'renders/x{a}.mp4';r=subprocess.run(['node','tools/capture.mjs','video',f,str(a/24),str(b/24)],env=env,capture_output=True,text=True)
    k=int(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).decode().strip().strip(','));print(a,b,k,flush=True);assert k==b-a,(p,k,r.stdout[-300:]);return f
with ThreadPoolExecutor(3) as ex: fs=list(ex.map(run,pc))
inp=['-i',src];fl=[];lab=[];cur=0;g=0
def old(a,b):
    global g
    if b>a: fl.append(f'[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[g{g}]');lab.append(f'[g{g}]');g+=1
for i,(p,f) in enumerate(zip(pc,fs)):
    old(cur,p[0]);inp+=['-i',f];fl.append(f'[{i+1}:v]setpts=PTS-STARTPTS[p{i}]');lab.append(f'[p{i}]');cur=p[1]
old(cur,n)
fl.append(''.join(lab)+f'concat=n={len(lab)}:v=1:a=0,fps=24[v]')
subprocess.run(['ffmpeg','-loglevel','error','-y',*inp,'-i','data/mix.wav','-filter_complex',';'.join(fl),'-map','[v]','-map',f'{len(pc)+1}:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',dst],check=True);print('PATCHED')
