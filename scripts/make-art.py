"""Generate the original CHROMA social card and favicon; no outside assets."""
from PIL import Image, ImageDraw, ImageFont
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets'
ASSETS.mkdir(exist_ok=True)
PALETTE=['#ff7386','#ffae65','#ffd96d','#73d4a8','#699cf8','#ab8ffc','#e38bdb','#ff9d81']
def flower(draw,cx,cy,r):
    for i,c in enumerate(PALETTE):
        a=i*math.pi/4
        points=[]
        for j in range(80):
            t=j/79*2*math.pi
            x=(r*.53+r*.46*math.cos(t)); y=r*.19*math.sin(t)
            points.append((cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)))
        draw.polygon(points,fill=c)
    draw.ellipse((cx-r*.18,cy-r*.18,cx+r*.18,cy+r*.18),fill='#24172d',outline='#ffddaa',width=max(1,int(r*.02)))
    q=r*.095
    draw.polygon([(cx,cy-q),(cx+q*.55,cy),(cx,cy+q),(cx-q*.55,cy)],fill='#ffdfaa')

im=Image.new('RGB',(1200,630));pix=im.load()
for y in range(630):
    for x in range(1200):
        v=max(0,1-math.hypot((x-1040)/800,(y-180)/700))
        pix[x,y]=(int(23+40*v),int(17+10*v),int(30+28*v))
d=ImageDraw.Draw(im)
for inset in (24,33):
    d.rounded_rectangle((inset,inset,1200-inset,630-inset),radius=23,outline='#5c405c',width=1)
d.ellipse((765,105,1135,475),outline='#9b706b',width=2)
d.ellipse((749,89,1151,491),outline='#60445e',width=1)
flower(d,950,290,174)
serif='/usr/share/fonts/truetype/artifacts/playfair-display/PlayfairDisplay_400Regular.ttf'
italic='/usr/share/fonts/truetype/artifacts/playfair-display/PlayfairDisplay_400Regular_Italic.ttf'
sans='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
d.text((76,66),'✦   CHROMA.',font=ImageFont.truetype(bold,32),fill='#ffbd88')
d.text((75,150),'Bring back',font=ImageFont.truetype(serif,84),fill='#fff0eb')
d.text((75,245),'the colour.',font=ImageFont.truetype(italic,93),fill='#ff9d9a')
d.text((80,390),'Mix gulal. Restore the rangoli.',font=ImageFont.truetype(sans,27),fill='#d7c5da')
d.text((80,435),'Five handcrafted Holi puzzles.',font=ImageFont.truetype(sans,25),fill='#d7c5da')
d.text((80,544),'A FESTIVAL GAME BY DVIJ DHAKE',font=ImageFont.truetype(bold,17),fill='#dcbaa7')
im.save(ASSETS/'social-preview.png',optimize=True)
icon=Image.new('RGB',(128,128),'#21172b');flower(ImageDraw.Draw(icon),64,64,60);icon.resize((64,64),Image.Resampling.LANCZOS).save(ASSETS/'favicon.png')
