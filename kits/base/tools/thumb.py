# thumb.py frame.jpg out.jpg "WHITE LINE" "YELLOW LINE"  -> 1080x1920 thumbnail, text over the caption band
import os, sys
from PIL import Image, ImageDraw, ImageFont
src, out, l1, l2 = sys.argv[1:5]
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'Inter-Black.otf')
im = Image.open(src).convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
def line(text, y, col, size=160):
    f = ImageFont.truetype(FONT, size)
    while d.textlength(text, font=f) > 1000:
        size -= 4; f = ImageFont.truetype(FONT, size)
    d.text(((1080 - d.textlength(text, font=f)) / 2, y), text, font=f, fill=col, stroke_width=max(10, size // 9), stroke_fill='#000000')
y1, y2 = (int(v) for v in (sys.argv[5:7] if len(sys.argv) > 6 else (1180, 1380)))
line(l1, y1, '#FFFFFF'); line(l2, y2, '#FFE14A')
im.save(out, quality=90)
