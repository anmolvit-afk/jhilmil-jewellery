# python icons.py picture.png   Makes the launcher icons and the Play Store icon
import sys,os
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).convert('RGB');R='android/app/src/main/res/';os.makedirs('store',exist_ok=True)
c=lambda f:im.crop((int(1024*f),)*2+(int(1024*(1-f)),)*2)
c(.12).resize((512,512),3).save('store/icon-512.png')
for n,d in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
    p=R+'mipmap-'+n+'/';os.makedirs(p,exist_ok=True);im.resize((int(108*d),)*2,3).save(p+'ic_launcher_foreground.png')
    s=int(48*d);b=c(.12).resize((s*4,s*4),3)
    for f,r in(('ic_launcher',s*.8),('ic_launcher_round',s*2)):
        m=Image.new('L',(s*4,s*4),0);ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),r,fill=255);o=b.convert('RGBA');o.putalpha(m);o.resize((s,s),3).save(p+f+'.png')
