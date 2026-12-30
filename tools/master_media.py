"""Mux the original WAV with rendered picture and static peak-safe voice gain."""
import argparse
import json
import re
import subprocess
from pathlib import Path


def measure(source:Path,duplicate_mono=False)->dict:
    filters=('pan=stereo|c0=c0|c1=c0,' if duplicate_mono else '')
    command=['ffmpeg','-hide_banner','-nostdin','-i',str(source),'-af',
             filters+'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','NUL']
    result=subprocess.run(command,check=True,capture_output=True,text=True)
    matches=re.findall(r'\{\s*"input_i".*?\}',result.stderr,re.S)
    if not matches:
        raise RuntimeError('Không đọc được báo cáo loudness FFmpeg')
    return json.loads(matches[-1])


def master(picture:Path,voice:Path,target:Path)->dict:
    source=measure(voice,duplicate_mono=True)
    # Preserve performance dynamics. Aim -16 LUFS, with 2 dB true-peak headroom.
    gain=min(-16-float(source['input_i']),-2-float(source['input_tp']))
    command=['ffmpeg','-hide_banner','-nostdin','-y','-i',str(picture),'-i',str(voice),
             '-map','0:v:0','-map','1:a:0','-c:v','copy','-af',f'pan=stereo|c0=c0|c1=c0,volume={gain:.4f}dB',
             '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',str(target)]
    subprocess.run(command,check=True,capture_output=True)
    output=measure(target)
    report={'source':source,'output':output,'static_gain_db':gain,
            'method':'static gain limited by true peak; no compressor or music',
            'audio_source':str(voice),'target':str(target)}
    target.with_name(target.stem+'-audio-qa.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    print(f'Audio: {output["input_i"]} LUFS, {output["input_tp"]} dBTP; gain {gain:.2f} dB')
    return report


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('picture',type=Path)
    parser.add_argument('voice',type=Path)
    parser.add_argument('target',type=Path)
    args=parser.parse_args()
    master(args.picture,args.voice,args.target)
