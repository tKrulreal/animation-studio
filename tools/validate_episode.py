"""Validate authored data, measured WAV timing, subtitles and optional rendered media."""
from __future__ import annotations
import argparse
import hashlib
import json
import subprocess
import wave
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
REQUIRED={'scene_id','narration','dialogue','character_id','character_expression',
          'character_action','background_id','props','camera','transition','audio_cues','duration'}


def validate_data(data:dict, public:Path, full_voice:Path) -> dict:
    fps=data['fps']
    scene_end=0
    known=set()
    for scene in data['scenes']:
        missing=REQUIRED-set(scene)
        assert not missing, f'{scene.get("scene_id")}: thiếu {missing}'
        assert scene['scene_id'] not in known, 'Trùng scene ID'
        known.add(scene['scene_id'])
        assert scene['from']==scene_end, 'Scene có khoảng trống hoặc overlap'
        assert scene['durationInFrames']>0
        assert abs(scene['duration']-scene['durationInFrames']/fps)<1e-8
        scene_end+=scene['durationInFrames']
    assert scene_end==data['durationInFrames']
    assert 30<=scene_end/fps<=60, 'EP001 phải dài 30–60s'
    previous_end=0
    for seg in data['segments']:
        assert seg['scene_id'] in known
        src=(public/seg['src']).resolve()
        assert src.is_relative_to(public.resolve()), 'Audio path vượt thư mục public'
        with wave.open(str(src),'rb') as f:
            duration=f.getnframes()/f.getframerate()
        assert abs(duration-seg['duration'])<1e-5
        assert 0<=seg['durationInFrames']/fps-duration<1/fps+1e-7
        assert seg['from']>=previous_end, 'Thoại bị overlap'
        previous_end=seg['from']+seg['durationInFrames']
        cap=seg['caption']
        assert cap['text'].strip()
        assert abs(cap['startMs']/1000-seg['from']/fps)<1e-6
        assert abs((cap['endMs']-cap['startMs'])/1000-duration)<1e-5
    assert [seg['caption'] for seg in data['segments']]==data['captions']
    assert [line['text'] for scene in data['scenes'] for line in scene['lines']]==[c['text'] for c in data['captions']]
    with wave.open(str(full_voice),'rb') as f:
        voice_duration=f.getnframes()/f.getframerate()
    assert abs(voice_duration-scene_end/fps)<1/48000+1e-6, 'WAV tổng không khớp timeline'
    return {'ok':True,'scenes':len(known),'caption_units':len(data['captions']),
            'duration':scene_end/fps,'timing':'measured sentence WAVs; no word alignment'}


def check_approval(episode:Path,approval:Path)->bool:
    doc=json.loads(approval.read_text('utf-8'))
    return doc.get('approved') is True and doc.get('episode_sha256')==hashlib.sha256(episode.read_bytes()).hexdigest()


def probe_video(path:Path,expected_width:int,expected_height:int,frames:int)->dict:
    result=subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],check=True,capture_output=True,text=True)
    doc=json.loads(result.stdout)
    video=next(s for s in doc['streams'] if s['codec_type']=='video')
    audio=next(s for s in doc['streams'] if s['codec_type']=='audio')
    assert video['codec_name']=='h264'
    assert audio['codec_name']=='aac'
    assert (video['width'],video['height'])==(expected_width,expected_height)
    assert video['pix_fmt']=='yuv420p'
    assert video['r_frame_rate']=='30/1'
    assert int(video['nb_frames'])==frames
    subprocess.run(['ffmpeg','-v','error','-i',str(path),'-f','null','NUL'],check=True,capture_output=True)
    return doc


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('episode',choices=['ep001'])
    parser.add_argument('--video',type=Path)
    parser.add_argument('--scale',type=float,default=1)
    args=parser.parse_args()
    folder=ROOT/'episodes'/args.episode
    data=json.loads((folder/'timing.json').read_text('utf-8'))
    report=validate_data(data,ROOT/'public',folder/'narration.wav')
    report['storyboard_approved']=check_approval(folder/'episode.json',folder/'approval.json')
    if args.video:
        report['ffprobe']=probe_video(args.video,round(data['width']*args.scale),round(data['height']*args.scale),data['durationInFrames'])
    report_path=ROOT/'output'/args.episode/('qa-'+(args.video.stem if args.video else 'data')+'.json')
    report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k!='ffprobe'},ensure_ascii=False,indent=2))
