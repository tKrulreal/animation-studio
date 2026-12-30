import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {episode} from '../episode';
import {StoryAction} from '../scenes/StoryAction';

const Picture=()=>{
  const frame=useCurrentFrame();
  const scene=episode.scenes.find(s=>frame>=s.from&&frame<s.from+s.durationInFrames)??episode.scenes.at(-1)!;
  const opening=scene.scene_id==='s01';
  return <><StoryAction scene={scene}/>
    <div style={{position:'absolute',top:196,left:78,color:'#597463',fontFamily:'Arial',fontSize:28,fontWeight:700,letterSpacing:4}}>CHUYỆN PHÒNG TRỌ / 01</div>
    <div style={{position:'absolute',top:opening?265:278,left:74,right:100,color:'#263b37',fontFamily:'Arial',fontSize:opening?82:58,fontWeight:900,lineHeight:1.13}}>{opening?<>NỬA Ổ BÁNH.<br/>ĐỦ CÔNG BẰNG?</>:scene.label}</div>
  </>;
};
const Captions=()=>{
  const frame=useCurrentFrame();
  const segment=episode.segments.find(s=>frame>=s.from&&frame<s.from+s.durationInFrames);
  if(!segment)return null;
  const color=segment.speaker==='ti'?'#abd9c5':segment.speaker==='bong'?'#f5d581':'#fff9ea';
  return <div style={{position:'absolute',top:1455,left:68,width:842,minHeight:146,display:'flex',alignItems:'center',justifyContent:'center',padding:'23px 28px',boxSizing:'border-box',background:'#263b37',borderRadius:22,color,fontFamily:'Arial',fontSize:48,lineHeight:1.23,fontWeight:700,textAlign:'center',boxShadow:'0 7px 0 #1a2b26'}}>{segment.caption.text}</div>;
};
export const Film=({captions=true}: {captions?:boolean})=><AbsoluteFill style={{background:'#f4ecd8'}}>
  <Picture/>
  {episode.segments.map((segment,i)=><Sequence key={i} from={segment.from} durationInFrames={segment.durationInFrames} name={`${segment.scene_id} · ${segment.speaker}`}><Audio src={staticFile(segment.src)}/></Sequence>)}
  {captions&&<Captions/>}
</AbsoluteFill>;
