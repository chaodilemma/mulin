# usage: python3 buildep.py N out.mp4   (run in ~/mN; needs narr.mp3 subs.ass planN.json ../urls_all.json; clips cached in ~/clips)
import json,subprocess,os,sys
N=sys.argv[1];out=sys.argv[2]
plan=json.load(open(f'plan{N}.json'));urls=json.load(open('/home/user/urls_all.json'))
os.makedirs('/home/user/clips',exist_ok=True);os.makedirs('seg',exist_ok=True)
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]).decode().strip())
lst=[];missing=[]
for k,e in enumerate(plan):
  a,b,i=e[:3];ss=e[3] if len(e)>3 else 0;fsp=e[4] if len(e)>4 else None;xvf=e[5] if len(e)>5 else ''
  if str(i) not in urls: missing.append(i);continue
  src=f'/home/user/clips/{i}.mp4'
  if not os.path.exists(src): subprocess.run(['curl','-sfL','-o',src,urls[str(i)]],check=True)
  need=b-a;L=dur(src)-ss;sp=fsp if fsp else min(max(L/need,1.0),1.6)
  o=f'seg/{k:02d}_{i}_{ss}_{fsp}_{abs(hash(xvf))%9999}.mp4'
  if not os.path.exists(o):
    vf=(xvf+',' if xvf else '')+f'setpts=PTS/{sp:.4f},scale=1280:720,fps=30,tpad=stop_mode=clone:stop_duration={need+1:.2f},format=yuv420p'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',src,'-vf',vf,'-t',f'{need:.3f}','-an','-c:v','libx264','-preset','veryfast','-crf','20',o+'.t.mp4'],check=True);os.rename(o+'.t.mp4',o)
  lst.append(f"file '{o}'")
if missing: print('MISSING',missing);sys.exit(2)
open('list.txt','w').write('\n'.join(lst))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','list.txt','-c','copy','video.mp4'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','video.mp4','-i','narr.mp3','-map','0:v','-map','1:a','-vf','ass=subs.ass:fontsdir=/home/user/.fonts','-c:v','libx264','-preset','veryfast','-crf','21','-c:a','aac','-b:a','192k','-t',f'{plan[-1][1]:.3f}',out],check=True)
print('done',plan[-1][1])
