"""Render the invitation from the two playable loadouts and the nave."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import math, os
root=Path(__file__).resolve().parents[1]/'assets'
font=os.environ.get('VESPER_KR',str(Path.home()/'.local/share/fonts/NotoSansKR.ttf'))
serif=os.environ.get('VESPER_SERIF','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
w,h=1200,630
bg=Image.open(root/'court.webp').crop((388,76,2012,929)).resize((w,h)).filter(ImageFilter.GaussianBlur(2))
bg=ImageEnhance.Brightness(bg).enhance(.55)
d=ImageDraw.Draw(bg,'RGBA')
for i in range(540,0,-2):
 d.ellipse((336-i,310-i,336+i,310+i),fill=(9,9,25,2))
gold='#eaba79'
for radius in (263,267,293):
 d.ellipse((336-radius,315-radius,336+radius,315+radius),outline=(226,188,114,108),width=1)
for i in range(24):
 a=i*math.pi/12
 d.line([(336+r*math.cos(a),315+r*math.sin(a)) for r in (267,289 if i%3==0 else 278)],fill=gold,width=2)
def label(x,y,txt,px,color,face=font,bold=0):
 f=ImageFont.truetype(face,px)
 d.text((x+2,y+4),txt,font=f,anchor='mm',fill='#0a091a',stroke_width=bold+2)
 d.text((x,y),txt,font=f,anchor='mm',fill=color,stroke_width=bold)
label(336,151,'V E S P E R',39,gold,serif)
label(336,264,'만 종',131,'#fff3d3',font,3)
label(336,377,'침 묵 의   성 당',40,gold,font,1)
label(336,469,'1–4인 협동  ·  핵앤슬래시',26,'#8aeade',font,1)
for name,size,x,y in [('maul',859,937,112),('warden',1030,715,72)]:
 a=Image.open(root/(name+'-portrait.webp')).resize((size,size),Image.Resampling.LANCZOS)
 # helmet anchor measured on the same 960 by 960 turntable
 a=a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 left=x-round(size*(.38 if name=='maul' else .333))
 top=y-round(.215*size)
 shade=Image.new('RGB',a.size,'#060512')
 bg.paste(shade,(left-5,top+14),a.getchannel('A').filter(ImageFilter.GaussianBlur(14)))
 bg.paste(a,(left,top),a)
for i in range(90):d.line((0,540+i,w,540+i),fill=(7,5,21,round(208*(i/90)**1.8)))
for k in (15,21):d.rectangle((k,k,w-k,h-k),outline=gold,width=2 if k==15 else 1)
for x in (18,w-18):
 for y in (18,h-18):
  d.polygon([(x-11,y),(x,y-15),(x+11,y),(x,y+15)],fill=gold)
bg.save(root/'invitation.jpg',quality=92,optimize=True)
bg.thumbnail((600,315))
if os.getenv('PROOF'):bg.save(os.environ['PROOF'])
