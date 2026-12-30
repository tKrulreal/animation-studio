import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Camera, Layer} from '../kit/camera';
import {Student} from '../characters/Student';
import {Bread, Filling, Ruler} from '../components/Props';
import {Kitchen, Table} from '../scenes/Kitchen';
import {episode, Scene} from '../episode';

// Board poses only. Final acting, prop contacts and transitions follow board approval.
export const Keyframe=({scene}: {scene:Scene})=>{
  const n=Number(scene.scene_id.slice(1));
  return <>
    <Camera background="#f4ecd8"><Kitchen/>
      <Layer depth={1}>
        <Student id="ti" x={290} y={854} expression={n===5?'happy':n===6?'surprised':scene.character_expression} rightHand={n===1?[150,233]:n===5?[120,130]:[130,270]}/>
        <Student id="bong" x={785} y={850} expression={scene.character_expression} leftHand={n===3?[-150,230]:n===6?[-120,120]:[-123,270]}/>
        <Table/>
        {n===1&&<><Bread x={532} y={1190}/><Ruler x={535} y={1100} width={330}/></>}
        {n===2&&<><Bread x={360} y={1200} scale={.65}/><Bread x={720} y={1200} scale={.65}/><Filling x={716} y={1162} scale={.6}/></>}
        {n===3&&<><Bread x={348} y={1200} scale={.65}/><Bread x={740} y={1200} scale={.65}/><Filling x={538} y={1080} scale={.7}/></>}
        {(n===4||n===5)&&<><path d="M498 1244 L517 1188 L560 1188 L584 1244Z" fill="#d58476" stroke="#263b37" strokeWidth={5}/><g transform={`rotate(${n===4?-8:0} 540 1170)`}><Ruler x={540} y={1170} width={650}/><Bread x={308} y={1113} scale={.67} filled={n===4}/><Bread x={773} y={1113} scale={.67} filled={n===4}/></g>{n===4&&<Filling x={552} y={1257} scale={.9}/>}</>}
        {n===6&&<><Bread x={322} y={1220} scale={.65} filled={false}/><Bread x={789} y={1220} scale={.65} filled={false}/><Filling x={545} y={1201} scale={1.55}/><Filling x={548} y={1165} scale={1.2}/></>}
        {n===7&&<><Bread x={535} y={1240} scale={1.06} filled={false}/>{[0,1,2,3].map(i=><Filling key={i} x={535+(i%2?6:-6)} y={1190-i*44} scale={1.5}/ >)}<Bread x={535} y={1000} scale={1.06} filled={false}/></>}
      </Layer>
    </Camera>
    <div style={{position:'absolute',top:196,left:78,color:'#597463',fontFamily:'Arial',fontSize:28,fontWeight:700,letterSpacing:4}}>CHUYỆN PHÒNG TRỌ / 01</div>
    <div style={{position:'absolute',top:266,left:74,right:100,color:'#263b37',fontFamily:'Arial',fontSize:n===1?82:62,fontWeight:900,lineHeight:1.1}}>{n===1?<>NỬA Ổ BÁNH.<br/>ĐỦ CÔNG BẰNG?</>:scene.label}</div>
    <div style={{position:'absolute',left:78,top:n===1?470:413,fontFamily:'Arial',fontSize:25,color:'#687c6b'}}>Tí & Bông · {String(n).padStart(2,'0')} / 07</div>
  </>;
};

const Captions=()=>{
  const frame=useCurrentFrame();
  const cap=episode.captions.find(c=>frame/episode.fps*1000>=c.startMs&&frame/episode.fps*1000<c.endMs);
  return cap?<div style={{position:'absolute',top:1455,left:68,width:842,minHeight:146,display:'flex',alignItems:'center',justifyContent:'center',padding:'23px 28px',boxSizing:'border-box',background:'#263b37',borderRadius:22,color:'#fff9ea',fontFamily:'Arial',fontSize:48,lineHeight:1.23,fontWeight:700,textAlign:'center',boxShadow:'0 7px 0 #1a2b26'}}>{cap.text}</div>:null;
};
const Picture=()=>{
  const frame=useCurrentFrame();
  const scene=episode.scenes.find(s=>frame>=s.from&&frame<s.from+s.durationInFrames)??episode.scenes.at(-1)!;
  return <Keyframe scene={scene}/>;
};
export const Storyboard=({captions=true}: {captions?:boolean})=><AbsoluteFill style={{background:'#f4ecd8'}}>
  <Picture/>
  {episode.segments.map((segment,i)=><Sequence key={i} from={segment.from} durationInFrames={segment.durationInFrames} name={`${segment.scene_id} · ${segment.speaker}`}><Audio src={staticFile(segment.src)}/></Sequence>)}
  {captions&&<Captions/>}
  <div style={{position:'absolute',bottom:95,left:78,fontFamily:'Arial',fontSize:27,color:'#6e7967',letterSpacing:2}}>STORYBOARD · CHỜ DUYỆT NỘI DUNG & PHONG CÁCH</div>
</AbsoluteFill>;
