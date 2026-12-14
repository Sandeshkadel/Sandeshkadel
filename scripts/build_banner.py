from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import math, random, os

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS=os.path.join(ROOT,'assets')
W,H=960,432
cutout=Image.open(os.path.join(ASSETS,'portrait-cutout.webp')).convert('RGBA')
# Use an antialiased working portrait, scaled to the left panel dimensions.
portrait_w=320
portrait_h=round(portrait_w*cutout.height/cutout.width)
cutout=cutout.resize((portrait_w,portrait_h),Image.Resampling.LANCZOS)
# Greyscale, high contrast digital silhouette keeps the face and suit legible.
gray_rgb=ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(cutout.convert('RGB')).enhance(0)).enhance(1.32)).enhance(1.22)
gray=gray_rgb.convert('RGBA')
gray.putalpha(cutout.getchannel('A'))
# Smaller sampling image for the binary glyph portrait.
sample=cutout.resize((260,386),Image.Resampling.LANCZOS)
pix=sample.load()
font_mono=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',7)
font_small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',9)
font_tiny=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',6)
font_title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',39)
font_bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
font_role=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
font_body=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
font_card=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
font_micro=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',7)

# Binary glyph positions within the portrait, in local output coordinates.
points=[]
for y in range(0,386,3):
    for x in range(0,260,3):
        r,g,b,a=pix[x,y]
        if a < 48: continue
        lum=(r*.2126+g*.7152+b*.0722)/255
        # Make the black suit visible as a subtle character texture too.
        strength=.28+lum*.72
        points.append((x,y, strength, '1' if ((x*3+y*7)%2) else '0'))

# Stable digital rain layout and code fragments in the background.
columns=[]
for i in range(0,W,22):
    rnd=random.Random(i*17+9)
    columns.append((i,rnd.randint(-H,H),rnd.randint(5,15),rnd.uniform(.12,.3),rnd.randint(0,1)))

cards=[
    ('What I do',['I build web, mobile and','AI products for Nepali','businesses and startups.']),
    ('My stack',['Flask, FastAPI, Node.js','React, React Native','JavaScript, Three.js, GSAP']),
    ('Highlight',['SafeGuard, an award-','recognized family safety','solution built for impact.']),
    ('Shipped',['SafeGuard','LudoKing','IELTS assessment tools']),
    ('Into',['AI, automation, emerging','technology and tech','communities.'])
]

def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def make_frame(frame_no, progress, glow_center=None):
    im=Image.new('RGB',(W,H),(2,5,11))
    d=ImageDraw.Draw(im,'RGBA')
    # Very soft blue gradient haze on the left and green tint near the details.
    haze=Image.new('RGBA',(W,H),(0,0,0,0)); hd=ImageDraw.Draw(haze,'RGBA')
    hd.ellipse((-230,40,420,760),fill=(20,65,103,28))
    hd.ellipse((500,-300,1200,360),fill=(31,71,41,12))
    haze=haze.filter(ImageFilter.GaussianBlur(75)); im=Image.alpha_composite(im.convert('RGBA'),haze)
    d=ImageDraw.Draw(im,'RGBA')

    # Falling binary rain, with moving column phases per frame.
    for col,(x,base,length,alpha,phase) in enumerate(columns):
        y=base%(H+length*17)-length*17
        for j in range(length):
            yy=y+j*17
            if -10 < yy < H+10:
                a=int(255*alpha*(1-j/(length+1)))
                color=(145,185,225,a)
                if j==0: color=(190,222,255,min(255,a+42))
                d.text((x,yy),str((col+j+phase+frame_no)%2),font=font_small,fill=color)

    # Faint code-like labels at left edge, as seen in the source video.
    code_lines=['// build above','// decoding identity','git commit -m "never stop"','<-- create -->']
    for i,line in enumerate(code_lines):
        d.text((12,68+i*78),line,font=font_micro,fill=(117,144,171,58))

    # Portrait panel outline.
    d.rounded_rectangle((12,17,357,H-17),radius=22,outline=(120,152,188,64),width=1)
    d.text((28,28),'PORTRAIT / 001',font=font_micro,fill=(158,185,211,145))
    d.line((28,43,109,43),fill=(157,190,220,100),width=1)

    # Binary particle build: characters fly from above/outside towards their image pixels.
    px,py=0,0
    total=len(points)
    visible=int(total*(.05 + .95*progress))
    # Deterministic ordering by coarse height bands so the face outlines form first.
    ordered=sorted(enumerate(points), key=lambda pair: ((pair[1][1]*7 + pair[1][0]*3) % 997, pair[0]))
    # Add the grayscale cutout under the glyphs as the image resolves.
    # Full opacity arrives late so the first frames clearly show a binary assembly.
    if progress > .45:
        alpha=int(255*min(1,(progress-.45)/.52)*.44)
        ghost=gray.copy(); ghost.putalpha(ghost.getchannel('A').point(lambda a:int(a*alpha/255)))
        im.alpha_composite(ghost,(0,H-portrait_h))
        d=ImageDraw.Draw(im,'RGBA')

    # Draw a dense pointillist field of binary digits, gradually converging.
    for order,(idx,(x,y,strength,bit)) in enumerate(ordered[:visible]):
        tx=px + x*(portrait_w/260)
        ty=H-portrait_h + py + y*(portrait_h/386)
        if progress < .96:
            phase=(idx*37+frame_no*19)%997 / 997
            travel=1-progress
            sx=tx + (phase-.5)*260*travel
            sy=ty - (90+phase*240)*travel
            xx=sx+(tx-sx)*min(1,progress*1.3)
            yy=sy+(ty-sy)*min(1,progress*1.3)
        else:
            xx,yy=tx,ty
        alpha=int(175*strength*(.3+.7*progress))
        if y < 125: rgb=(203,218,231,alpha)
        elif y < 215: rgb=(164,190,216,alpha)
        else: rgb=(133,160,187,alpha)
        d.text((xx,yy),bit,font=font_tiny,fill=rgb)

    # The finished portrait is a crisp glyph mosaic, not just a flat picture.
    if progress >= .86:
        alpha=int(255*min(1,(progress-.86)/.14)*.24)
        ghost=gray.copy(); ghost.putalpha(ghost.getchannel('A').point(lambda a:int(a*alpha/255)))
        im.alpha_composite(ghost,(0,H-portrait_h))
        d=ImageDraw.Draw(im,'RGBA')

    # Local colour reveal inside one soft cursor spotlight on final frames.
    if glow_center is not None:
        color_layer=cutout.copy()
        color_layer.thumbnail((portrait_w,portrait_h),Image.Resampling.LANCZOS)
        # Use a radial alpha mask so only the cursor area reveals true photo colour.
        mask=Image.new('L',(W,H),0)
        md=ImageDraw.Draw(mask)
        gx,gy=glow_center
        for radius in range(58,0,-2):
            alpha=int(255*(1-radius/60)**.6)
            md.ellipse((gx-radius,gy-radius,gx+radius,gy+radius),fill=alpha)
        layer=Image.new('RGBA',(W,H),(0,0,0,0))
        layer.alpha_composite(color_layer,(0,H-portrait_h))
        layer.putalpha(mask)
        im=Image.alpha_composite(im,layer)
        d=ImageDraw.Draw(im,'RGBA')
        d.ellipse((gx-60,gy-60,gx+60,gy+60),outline=(201,238,81,180),width=1)

    # Right side title and profile descriptor.
    d.text((385,64),'Sandesh Kadel',font=font_title,fill=(242,246,251,255))
    # Highlight the surname with a restrained lime stripe under the name.
    d.rounded_rectangle((385,116,526,119),radius=2,fill=(201,238,81,205))
    d.text((386,137),'Full-stack developer',font=font_bold,fill=(245,248,251,255))
    d.text((386,158),'Computer Engineering student',font=font_body,fill=(158,169,184,255))
    d.text((386,179),'Kathmandu, Nepal',font=font_body,fill=(158,169,184,255))
    d.text((386,205),'Small steps. Big dreams.',font=font_body,fill=(151,192,231,255))

    # Five information cards, matching the composition in the supplied video.
    x_positions=[375,558,741]
    y_top=224; card_w=171; card_h=84; gap_y=9
    for i,(title,lines) in enumerate(cards):
        if i<3:
            x=x_positions[i]; y=y_top
        else:
            x=x_positions[i-3]; y=y_top+card_h+gap_y
        # Space second row over the two left columns like in the video.
        rounded(d,(x,y,x+card_w,y+card_h),12,(7,12,22,242),(74,93,117,48),1)
        d.text((x+13,y+11),title,font=font_card,fill=(201,238,81,255))
        for li,line in enumerate(lines):
            d.text((x+13,y+33+li*13),line,font=font_body,fill=(173,184,199,255))

    # Fine vignette and scan texture.
    overlay=Image.new('RGBA',(W,H),(0,0,0,0)); od=ImageDraw.Draw(overlay)
    for y in range(0,H,4):
        od.line((0,y,W,y),fill=(120,150,182,8),width=1)
    im=Image.alpha_composite(im,overlay)
    d=ImageDraw.Draw(im,'RGBA')
    d.rectangle((0,H-2,W,H),fill=(201,238,81,150))
    return im.convert('P',palette=Image.Palette.ADAPTIVE,colors=32)

frames=[]
phases=[.05,.20,.38,.58,.78,.94,1.0,1.0,1.0,1.0]
glows=[None,None,None,None,None,None,(145,170),(225,255),(145,170),(225,255)]
for i,(p,glow) in enumerate(zip(phases,glows)):
    frames.append(make_frame(i,p,glow))

out=os.path.join(ASSETS,'profile-overview.gif')
frames[0].save(out,save_all=True,append_images=frames[1:],duration=[260,260,260,260,260,260,360,360,360,360],loop=0,optimize=True,disposal=1)
print(out,os.path.getsize(out),len(frames))
# Export first and completed frames for inspection.
frames[0].convert('RGB').save(os.path.join(ASSETS,'banner-frame-first.jpg'),quality=92)
frames[6].convert('RGB').save(os.path.join(ASSETS,'banner-frame-final.jpg'),quality=92)
