"""Contact frames and dense motion strips extracted from the actual encoded video."""
import argparse
import json
import subprocess
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]


def extract(video:Path,frame:int,target:Path,width=360)->None:
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(video),'-vf',
                    f'select=eq(n\\,{frame}),scale={width}:-1','-frames:v','1','-fps_mode','vfr',str(target)],check=True,capture_output=True)


def sheets(video:Path)->None:
    data=json.loads((ROOT/'episodes/ep001/timing.json').read_text('utf-8'))
    out=video.parent/(video.stem+'-frames')
    out.mkdir(exist_ok=True)
    font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',19)
    sheet=Image.new('RGB',(4*270,7*(480+34)),'#263b37')
    draw=ImageDraw.Draw(sheet)
    for row,scene in enumerate(data['scenes']):
        for col,fraction in enumerate([.12,.38,.64,.88]):
            frame=scene['from']+round((scene['durationInFrames']-1)*fraction)
            target=out/f'{scene["scene_id"]}-{col}.png'
            extract(video,frame,target,270)
            sheet.paste(Image.open(target).convert('RGB'),(col*270,row*514))
            draw.text((col*270+9,row*514+486),f'{scene["scene_id"]} · {frame/30:.2f}s',font=font,fill='#fff4da')
    sheet.save(video.parent/(video.stem+'-motion-sheet.png'))
    extract(video,0,out/'first.png',540)
    extract(video,data['durationInFrames']-1,out/'last.png',540)
    print(video.parent/(video.stem+'-motion-sheet.png'))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('video',type=Path)
    sheets(parser.parse_args().video.resolve())
