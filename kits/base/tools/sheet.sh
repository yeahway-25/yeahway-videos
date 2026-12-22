# sheet.sh <dir> "<times>"  -> <dir>.jpg
rm -rf review/$1; IFS=, read -ra A <<< "$2"; n=${#A[@]}; h=$(( (n+1)/2 ))
a=$(IFS=,; echo "${A[*]:0:h}"); b=$(IFS=,; echo "${A[*]:h}")
export SOFTWARE_GL=1 QS='&res=0.4&aa=0&shadow=1024'
node tools/capture.mjs frames review/$1 "$a" 2>&1 | grep -v "proxy\|gvt1" & node tools/capture.mjs frames review/$1 "$b" 2>&1 | grep -v "proxy\|gvt1" & wait
python3 - "$1" "$2" <<'P'
import sys
from PIL import Image,ImageDraw
d,ts=sys.argv[1:];ts=[float(x) for x in ts.split(',')];c=8;r=-(-len(ts)//c)
S=Image.new('RGB',(c*244,r*430))
for i,t in enumerate(ts):
    im=Image.open(f'review/{d}/t{t:.2f}.jpg').resize((240,426));ImageDraw.Draw(im).text((4,4),f'{t:.2f}',fill='red');S.paste(im,((i%c)*244,i//c*430))
S.save(f'review/{d}.jpg',quality=88)
P
