import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920))
d = ImageDraw.Draw(im)
F = '/root/faceless-shorts/cart/fonts/Inter-Black.otf'
def line(text, y, col, size):
    f = ImageFont.truetype(F, size)
    while d.textlength(text, font=f) > 1000:
        size -= 4; f = ImageFont.truetype(F, size)
    w = d.textlength(text, font=f)
    d.text(((1080 - w) / 2, y), text, font=f, fill=col, stroke_width=max(10, size // 9), stroke_fill='#000000')
line('HE GOT PAID', 1180, '#FFFFFF', 160)
line('TO PUSH THIS?!', 1380, '#FFE14A', 160)
im.save(out, quality=90)
