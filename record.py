"""Record the live factory monitor. Start before capture.mjs begin. Python + Pillow + ffmpeg."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from datetime import datetime,timezone
import subprocess as sp, time, json, textwrap, os,sys
from functools import lru_cache
@lru_cache(None)
def font(size,face):
    return ImageFont.truetype(os.environ.get('LAB_FONT_'+face.upper(),'C:/Windows/Fonts/'+face+'.ttf'),size)
def frame(d,events,elapsed):
    im=Image.new('RGB',(1280,720),'#080f1c')
    draw=ImageDraw.Draw(im)
    def label(x,y,s,size=21,color='#d2ddee',face='segoeui'):
        draw.text((x,y),s,font=font(size,face),fill=color)
    mint='#61edc0'
    label(40,25,'FWDAYS    /    CSV-01     •     AGENT RUN    /    '+d.name,21,mint,'consolab')
    label(1010,25,events[0]['at'][11:19]+' UTC   +%03ds'%elapsed,19,'#9dbad8','consola')
    prompt=events[0]['text'].splitlines()
    label(40,62,prompt[0][2:],37,'white','segoeuib')
    for y,line in enumerate(textwrap.wrap(' '.join(prompt[4:7]),98)[:5]):
        label(40,121+29*y,line,21)
    draw.rounded_rectangle((38,282,1242,655),16,fill='#101e30',outline='#34445d')
    code=Path('steps',d.name+'.mjs')
    rows=[('PROMPT','Завдання передано агенту',events[0]['at'])]
    if len(events)==1:
        rows.append(('FILE',str(code)+'   '+(str(code.stat().st_size)+' bytes' if code.exists() else '…'),datetime.now(timezone.utc).isoformat()))
        if code.exists():
            for line in code.read_text(encoding='utf8',errors='replace').splitlines()[:6]:
                rows.append(('',line[:82],''))
    else:
        for e in events[1:]:
            for n,line in enumerate(textwrap.wrap(e['text'],81)[:2]):
                rows.append((e['kind'] if not n else '',line,e['at'] if not n else ''))
    for i,(kind,msg,at) in enumerate(rows[-9:]):
        y=304+i*37
        label(60,y,at[11:19],18,'#8dabc8','consola')
        label(175,y,kind,19,'#ffba72' if kind=='FAIL' else mint,'consolab')
        label(272,y,msg,20,'#f0f5ff','consola')
    label(42,673,'●  '+events[-1]['kind']+'     /     '+('Перевірку завершено' if events[-1]['kind']=='PASS' else 'Живий журнал виконання'),19,mint,'segoeuib')
    label(925,674,'Node.js 24    •    T3 Code',19,'#92acc9','consola')
    return im.tobytes()
active={}
finished=set()
def start(d):
    return sp.Popen(['ffmpeg','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','1','-i','-','-vf','fps=5','-threads','2','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',str(d/'run.mp4')],stdin=sp.PIPE)
while len(finished)<35:
    tick=time.monotonic()
    for log in Path('runs').glob('*/events.jsonl'):
        d=log.parent
        if d in finished:continue
        if d not in active and (d/'run.mp4').exists():finished.add(d);continue
        try:events=[json.loads(x) for x in log.read_text(encoding='utf8').splitlines()]
        except (ValueError,PermissionError):continue
        if not events:continue
        if d not in active:active[d]=[start(d),tick,None]
        proc,t0,end=active[d]
        proc.stdin.write(frame(d,events,round(tick-t0)))
        if events[-1]['kind']=='PASS':
            if end is None:active[d][2]=tick
            elif tick-end>=4:
                proc.stdin.close()
                assert proc.wait()==0
                finished.add(d)
                print(d,flush=True)
    time.sleep(max(0,1-(time.monotonic()-tick)))
