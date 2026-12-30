import {Easing, interpolate, spring} from 'remotion';
import {episode, Scene} from '../episode';

// CStack remotion-film conventions: absolute frame cues, eased progress and springs.
// Vietnamese captions use Unicode; cues anchor to separately measured utterances,
// not estimated word timestamps.
export const progress=(frame:number,at:number,duration=18)=>interpolate(frame,[at,at+Math.max(1,duration)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,.8,.22,1)});
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const pop=(frame:number,at:number,fps:number)=>spring({frame:frame-at,fps,config:{damping:14,stiffness:170,mass:.7}});
export const lineCue=(scene:Scene,index:number)=>episode.segments.filter(s=>s.scene_id===scene.scene_id)[index]?.from??scene.from;
export const spoken=(frame:number,id:string)=>{
  const segment=episode.segments.find(s=>s.speaker===id&&frame>=s.from&&frame<s.from+s.durationInFrames);
  if(!segment)return 0;
  return Math.min(1,(segment.envelope[frame-segment.from]??0)*8);
};
export const bezierTravel=(frame:number,at:number,duration:number,from:[number,number],to:[number,number],lift=80):[number,number]=>{
  const t=progress(frame,at,duration);
  return [mix(from[0],to[0],t),mix(from[1],to[1],t)-Math.sin(t*Math.PI)*lift];
};
