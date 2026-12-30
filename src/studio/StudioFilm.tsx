import React from 'react';
import {AbsoluteFill,Img,Sequence,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {Student} from '../characters/Student';
import {StageProp} from './StageProp';
import type {FilmData,TimingScene} from './types';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const Stage=({scene,film}:{scene:TimingScene;film:FilmData})=>{
  const raw=useCurrentFrame();const paper=film.style==='paper-cutout',depth=film.style==='storytelling-25d';
  const frame=paper?Math.floor(raw/3)*3:raw;const t=frame/Math.max(scene.durationInFrames-1,1);
  const p=interpolate(t,[.1,.65],[0,1],clamp);const wobble=scene.action==='conflict'?Math.sin(frame*.35)*12*(1-p*.5):0;
  const move=scene.action==='attempt'?interpolate(p,[0,1],[-145,125]):0;
  const lifted=scene.action==='resolve'?p*95:0;
  const together=scene.action==='resolve'?p*(scene.prop==='umbrella'?115:65):0;
  const tiX=scene.action==='attempt'?215+270*p:285+together;
  const rightHand:[number,number]=scene.action==='attempt'?[100,230]:scene.action==='resolve'?(scene.prop==='umbrella'?[140,220]:[86,240]):[175,285];
  const leftHand:[number,number]=scene.action==='attempt'?[-110-30*p,265-35*p]:scene.action==='resolve'?(scene.prop==='umbrella'?[-140,220]:[-96,240]):[-180,290];
  const entry=scene.action==='discover'?spring({frame,fps:30,config:{damping:16}}):1;
  const segment=film.segments.find(s=>raw+scene.from>=s.from&&raw+scene.from<s.from+s.durationInFrames);
  const mouth=(id:string)=>segment?.speaker===id?Math.min(1,(segment.envelope[raw+scene.from-segment.from]??0)*6):0;
  const zoom=scene.camera==='close'?1.14:1+(.025*p);const pan=scene.camera==='pan'?interpolate(t,[0,1],[-26,26]):0;
  const bg=scene.backgroundAssetId?film.backgrounds[scene.backgroundAssetId]:null;
  const fade=scene.transition==='fade'?interpolate(frame,[0,10],[0,1],clamp):1;
  const slide=scene.transition==='slide'?interpolate(frame,[0,12],[75,0],clamp):0;
  return <AbsoluteFill style={{opacity:fade,translate:`${slide}px 0`,background:paper?'#e6d9bd':depth?'#d6e8ef':'#d7e7f1'}}>
    {bg&&<Img src={staticFile(bg)} style={{width:'100%',height:'100%',objectFit:'cover',opacity:.65}}/>}
    <svg viewBox="0 0 1080 1200" preserveAspectRatio="xMidYMid slice" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
      <defs><filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves={3} seed={12}/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".1"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter><filter id="stage-shadow"><feDropShadow dx={paper?10:0} dy={paper?13:18} stdDeviation={paper?2:12} floodColor="#304852" floodOpacity={.22}/></filter></defs>
      {!bg&&<>
        <g transform={`translate(${depth?-pan*.6:0} 0)`} opacity={.65}>
          <path d={paper?'M-30 480L185 384L345 463L550 369L770 421L1110 344V1200H-30Z':'M-60 540Q150 265 390 480Q700 230 1150 510V1200H-60Z'} fill={paper?'#b7b999':'#a6c4c6'} />
          <path d="M120 460V225H355V490M735 440V180H985V470" fill={paper?'#cfbea2':'#c0d3d9'}/>
          <path d="M152 260H207V330H152ZM262 260H317V330H262ZM780 225H845V310H780ZM880 225H945V310H880Z" fill={paper?'#9f987e':'#e6f0ed'}/>
        </g>
        <path d="M-100 725Q500 620 1200 740V1300H-100Z" fill={paper?'#c8b995':'#c3d3bd'} />
        {depth&&<><ellipse cx={540} cy={1230} rx={1000} ry={520} fill="#a4baae"/><path d="M-10 1100L1090 950M-10 1200L1090 1020M-10 1200L530 780M1090 1200L630 780" stroke="#8ea89c" strokeWidth={3} opacity={.5}/></>}
        {paper&&<><path d="M0 915L205 887L480 923L740 882L1080 905V1200H0Z" fill="#b7a788" filter="url(#stage-shadow)"/><rect width={1080} height={1200} fill="#e8ddc6" opacity={.18} filter="url(#paper-grain)"/></>}
      </>}
    </svg>
    <svg viewBox="0 0 1080 1100" style={{position:'absolute',left:0,top:'21%',width:'100%',height:'67%',overflow:'visible'}}>
      {scene.prop==='umbrella'&&<g stroke="#7d9aa9" strokeWidth={4} opacity={.5}>{Array.from({length:28},(_,i)=>{const x=(i*97)%1080,y=(i*149+frame*12)%1000;return <path key={i} d={`M${x} ${y}l-9 30`}/>;})}</g>}
      <g transform={`translate(${pan} ${depth?-p*7:0}) translate(540 560) scale(${zoom}) translate(-540 -560)`} filter={paper||depth?'url(#stage-shadow)':undefined}>
        {(scene.prop==='plant'||scene.prop==='book')&&<g stroke="#665b4b" strokeWidth={7} fill="#c4996c"><path d="M385 710H695V733H385Z"/><path d="M412 733V842M667 733V842" fill="none" strokeWidth={13}/></g>}
        <Student id="ti" x={tiX} y={295+Math.sin(frame*.065)*3} expression={scene.expression} mouth={mouth('ti')} blink={frame%115<4} look={.7} headTilt={scene.action==='realize'?-7:0} lean={scene.action==='attempt'?p*4:0} rightHand={rightHand} leftHand={[-100,280]}/>
        <Student id="bong" x={805-together} y={295+Math.sin(frame*.065+1)*3} expression={scene.expression} mouth={mouth('bong')} blink={(frame+43)%127<4} look={-.7} headTilt={scene.action==='realize'?5:0} leftHand={leftHand} rightHand={[110,280]}/>
        <ellipse cx={540+move} cy={844} rx={155} ry={26} fill="#3c5a51" opacity={.15}/>
        <g transform={`translate(${540+move} ${(scene.prop==='umbrella'?355:600)-lifted+wobble}) rotate(${wobble}) scale(${entry*(scene.prop==='umbrella'?2:1)})`}><StageProp kind={scene.prop} progress={p} phase={scene.action}/></g>
        {scene.action==='attempt'&&scene.prop==='book'&&<g transform={`translate(${540+move} ${interpolate(p,[0,1],[200,465])}) rotate(${interpolate(p,[0,1],[-25,0])}) scale(.6)`}><StageProp kind="plant" progress={p}/></g>}
        {scene.action==='realize'&&<g transform="translate(540 420)" stroke="#e2ad48" strokeWidth={9} strokeLinecap="round" opacity={Math.sin(p*Math.PI)}><path d="M0-60V-110M-65-35L-95-75M65-35L95-75"/></g>}
        {scene.action==='resolve'&&scene.prop==='umbrella'&&<><g transform="translate(470 620) scale(.48)"><StageProp kind="book" progress={1}/></g><g transform="translate(650 650) scale(.55)"><StageProp kind="plant" progress={1}/></g></>}
      </g>
      {depth&&<g transform={`translate(${-pan*1.4} 0)`} fill="#658a78" opacity={.7}><path d="M-50 1090Q-90 850 60 900Q120 1020-50 1090M1110 1100Q1010 880 1170 850Z"/></g>}
    </svg>
    <div style={{position:'absolute',top:'7%',left:'7%',right:'7%',fontFamily:'Arial',fontSize:film.width*(film.height>film.width?.055:.03),lineHeight:1.18,fontWeight:800,color:'#304852'}}>{scene.label}</div>
  </AbsoluteFill>;
};
export const StudioFilm=({film}:{film:FilmData})=>{
  const frame=useCurrentFrame();const {width}=useVideoConfig();
  const segment=film.segments.find(s=>frame>=s.from&&frame<s.from+s.durationInFrames);
  const paper=film.style==='paper-cutout';
  return <AbsoluteFill style={{background:'#d7e7f1'}}>
    {film.scenes.map(scene=><Sequence key={scene.scene_id} name={scene.label} from={scene.from} durationInFrames={scene.durationInFrames}><Stage scene={scene} film={film}/></Sequence>)}
    {film.audioSrc&&<Audio src={staticFile(film.audioSrc)}/>}
    {film.subtitles&&segment&&<div style={{position:'absolute',bottom:'14%',left:'7%',width:'86%',padding:'2.3% 3%',boxSizing:'border-box',background:paper?'#fff6df':'#304852',color:paper?'#524c3e':'#fff8e9',fontFamily:'Arial',fontWeight:700,fontSize:Math.min(52,width*(film.height>film.width?.044:.023))*(segment.caption.text.length>110?.78:1),lineHeight:1.3,textAlign:'center',borderRadius:paper?2:16,boxShadow:paper?'8px 10px 0 #8b7b5860':'0 6px 0 #1d333a'}}>{segment.caption.text}</div>}
  </AbsoluteFill>;
};
