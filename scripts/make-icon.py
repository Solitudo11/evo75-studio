from PIL import Image, ImageDraw, ImageFont
import os
S=1024
img=Image.new("RGBA",(S,S),(0,0,0,0))
d=ImageDraw.Draw(img)
# rounded square
d.rounded_rectangle([28,28,S-28,S-28], radius=210, fill=(38,34,35,255), outline=(231,198,186,255), width=18)
# subtle inner panel
d.rounded_rectangle([110,170,S-110,S-150], radius=90, fill=(52,46,47,255))
# top wordmark
font_paths=[r"C:\Windows\Fonts\segoeuib.ttf",r"C:\Windows\Fonts\arialbd.ttf"]
font=None
for p in font_paths:
    if os.path.exists(p):
        font=ImageFont.truetype(p, 92); break
if font:
    txt="EVO"
    b=d.textbbox((0,0),txt,font=font)
    d.text(((S-(b[2]-b[0]))/2, 82), txt, font=font, fill=(231,198,186,255))
# keyboard grid
cols,rows=8,4
kw,kh,gap=78,70,16
gw=cols*kw+(cols-1)*gap
x0=(S-gw)//2
y0=330
for r in range(rows):
    for c in range(cols):
        x=x0+c*(kw+gap); y=y0+r*(kh+gap)
        fill=(64,57,58,255)
        outline=None
        if r==0 and c==0:
            fill=(231,198,186,255)
        elif r==3 and c in (3,4):
            fill=(231,198,186,255)
        d.rounded_rectangle([x,y,x+kw,y+kh], radius=14, fill=fill, outline=(43,39,40,255), width=3)
# 75 mark
if font:
    f2=ImageFont.truetype(os.path.basename(font.path) if hasattr(font,'path') else font_paths[0], 150)
    # use matching path
    for p in font_paths:
        if os.path.exists(p):
            f2=ImageFont.truetype(p,150); break
    txt="75"
    b=d.textbbox((0,0),txt,font=f2)
    d.text(((S-(b[2]-b[0]))/2, 735), txt, font=f2, fill=(231,198,186,255))
img.save("assets/evo75-icon.png")
print("saved", img.size)
