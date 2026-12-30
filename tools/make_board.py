"""Windows contact board adapted from CStack remotion-film/board.py (MIT)."""
import json
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
episode=json.loads((ROOT/'episodes/ep001/timing.json').read_text('utf-8'))
out=ROOT/'output/ep001'
W,H,TH=324,576,160
cols=4
sheet=Image.new('RGB',(cols*W,2*(H+TH)+110),'#263b37')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
bold=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',25)
small=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',17)
draw.text((24,22),'EP 001 · CHIA BÁNH MÌ CHO CÔNG BẰNG',font=bold,fill='#fff5dc')
draw.text((24,62),f'Storyboard để duyệt · {episode["duration"]:.2f}s · 7 cảnh · Audio local đã tạo',font=font,fill='#d1d9c2')
for i,scene in enumerate(episode['scenes']):
    x,y=(i%cols)*W,110+(i//cols)*(H+TH)
    image=Image.open(out/f'{scene["scene_id"]}.png').convert('RGB').resize((W,H))
    sheet.paste(image,(x,y))
    draw.text((x+12,y+H+12),f'{scene["scene_id"].upper()} · {scene["from"]/30:.1f}–{(scene["from"]+scene["durationInFrames"])/30:.1f}s',font=bold,fill='#f1c56a')
    summary=' '.join(line['text'] for line in scene['lines'])
    for j,line in enumerate(textwrap.wrap(summary,width=36)[:5]):
        draw.text((x+12,y+H+47+j*21),line,font=small,fill='#fff5dc')
sheet.save(out/'storyboard.png')
print(out/'storyboard.png')
