import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {Storyboard} from './compositions/Storyboard';
import {episode} from './episode';
import {Film} from './compositions/Film';
const Smoke = () => <AbsoluteFill style={{background:'#f5ecd9',justifyContent:'center',alignItems:'center',fontFamily:'Arial',color:'#203b3b'}}><div style={{fontSize:90,fontWeight:800}}>AI Animation Studio</div><div style={{fontSize:42,marginTop:40}}>Đang chuẩn bị storyboard · EP 001</div></AbsoluteFill>;
export const Root = () => <>
  <Composition id="EP001-Final" component={Film} durationInFrames={episode.durationInFrames} fps={episode.fps} width={1080} height={1920} defaultProps={{captions:true}}/>
  <Composition id="EP001-Storyboard" component={Storyboard} durationInFrames={episode.durationInFrames} fps={episode.fps} width={1080} height={1920} defaultProps={{captions:true}}/>
  <Composition id="StudioSmoke" component={Smoke} durationInFrames={90} fps={30} width={1080} height={1920}/>
</>;
