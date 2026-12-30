import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {Camera, Layer, shake} from '../kit/camera';
import {Student, StudentProps} from '../characters/Student';
import {Bread, BreadHalf, Filling, Grip, Ruler} from '../components/Props';
import {Kitchen,Table} from './Kitchen';
import {Scene} from '../episode';
import {bezierTravel,lineCue,mix,pop,progress,spoken} from '../animations/motion';

type Point=[number,number];
const Label=({x,y,text,scale=1}: {x:number;y:number;text:string;scale?:number})=>{const width=Math.max(170,text.length*23+36);return <g transform={`translate(${x} ${y}) scale(${scale})`}><rect x={-width/2} y={-32} width={width} height={66} rx={18} fill="#fbf2dd" stroke="#30493b" strokeWidth={4}/><text y={12} textAnchor="middle" fill="#30493b" fontSize={33} fontFamily="Arial" fontWeight={800}>{text}</text></g>;};
const Eraser=()=><g stroke="#263b37" strokeWidth={5} strokeLinejoin="round"><path d="M497 1243 L518 1187 L561 1187 L584 1243Z" fill="#d58476"/><path d="M509 1210 L574 1210 L584 1243 L497 1243Z" fill="#75989b"/><text x={540} y={1233} fill="#fff4dc" stroke="none" textAnchor="middle" fontFamily="Arial" fontSize={19} fontWeight={700}>GÔM</text></g>;
const ClearedScale=()=><><Ruler x={400} y={1320} width={650}/><g transform="translate(300 0)"><Eraser/></g></>;
const Spark=({x,y,scale=1}: {x:number;y:number;scale?:number})=><g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#d39a39" strokeWidth={8} strokeLinecap="round"><path d="M0 -35 V-64 M24 -26 L47 -50 M34 0 H64 M-25 -26 L-47 -50 M-34 0 H-64"/></g>;

export const StoryAction=({scene}: {scene:Scene})=>{
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const local=frame-scene.from, n=Number(scene.scene_id.slice(1));
  const talkTi=spoken(frame,'ti'),talkBong=spoken(frame,'bong');
  const breathe=Math.sin(frame*.055)*2;
  const ti:StudentProps={id:'ti',x:290,y:854+breathe,expression:'happy',leftHand:[-104,297],rightHand:[115,295],mouth:talkTi,blink:(frame+17)%137<4,look:1,headTilt:Math.sin(frame*.035)*1.2};
  const bong:StudentProps={id:'bong',x:785,y:850-breathe,expression:'happy',leftHand:[-115,295],rightHand:[104,298],mouth:talkBong,blink:(frame+63)%149<4,look:-1,headTilt:Math.sin(frame*.04+1)*1.4};
  let art:React.ReactNode=null;
  const cue=(index:number)=>lineCue(scene,index);
  // Hand targets remain in each character's unrotated local space.
  const tiHand=(p:Point)=>{ti.rightHand=[p[0]-ti.x,p[1]-ti.y];};
  const bongHand=(p:Point)=>{bong.leftHand=[p[0]-bong.x,p[1]-bong.y];};
  const p=progress;
  if(n===1){
    const m=p(frame,cue(1)-9,27),rx=mix(285,540,m),ry=mix(1175,1105,m);
    tiHand([rx-138,ry+5]);bongHand([690,1168]);ti.headTilt=-5*m;
    art=<><Bread x={540} y={1190}/><Ruler x={rx} y={ry} rotate={mix(-64,0,m)} width={650}/>{m>.8&&<Label x={540} y={1041} text="½ + ½" scale={pop(frame,cue(1)+18,fps)}/>}</>;
  } else if(n===2){
    const split=p(frame,cue(0)+10,30),left=mix(477,350,split),right=mix(603,730,split);
    const objection=p(frame,cue(1)+3,14);
    tiHand([left+64,1166]);bongHand([mix(right-65,570,objection),mix(1165,1070,objection)]);
    bong.expression='suspicious';bong.headTilt=-7*objection;
    ti.expression=objection>.4?'surprised':'happy';
    art=<><BreadHalf x={left} y={1190}/><BreadHalf x={right} y={1190}/><Filling x={left+20} y={1140} scale={.62}/>{objection>.2&&<><path d="M570 1040 Q483 1030 402 1095" fill="none" stroke="#d97957" strokeWidth={7} strokeDasharray="12 9"/><path d="M401 1078 L394 1105 L420 1098" fill="none" stroke="#d97957" strokeWidth={7}/></>}</>;
  } else if(n===3){
    const move=bezierTravel(frame,cue(0)+9,38,[370,1140],[730,1140],95);
    const complain=p(frame,cue(1),18);
    const pass=p(frame,cue(0)+28,18);
    tiHand([mix(Math.min(move[0]-22,522),410,pass),mix(move[1]+9,1100,pass)]);
    bongHand([mix(mix(610,move[0]+18,pass),560,complain),mix(mix(1070,move[1]+9,pass),1075,complain)]);
    ti.expression='annoyed';bong.expression='suspicious';ti.headTilt=complain*6;
    art=<><BreadHalf x={350} y={1190}/><BreadHalf x={730} y={1190}/><Filling x={move[0]} y={move[1]} scale={.62}/><path d="M303 1130 L386 1140" stroke="#a6c477" strokeWidth={17} strokeLinecap="round"/>{complain>.6&&<Label x={540} y={1010} text="CẢ DƯA?!" scale={pop(frame,cue(1)+9,fps)}/>}</>;
  } else if(n===4){
    const setup=p(frame,cue(0)+8,28),shiftAt=cue(2);
    const move=p(frame,shiftAt,34),move2=p(frame,shiftAt+36,32);
    const angle=mix(0,-9,setup)*(1-move)+Math.sin((frame-shiftAt)*.13)*7*move*(1-move2)+mix(0,5,move2);
    const centreY=mix(1220,1165,setup);
    const endpoints=(x:number):Point=>[540+Math.cos(angle*Math.PI/180)*x,centreY+Math.sin(angle*Math.PI/180)*x];
    const left=endpoints(-231),right=endpoints(231);
    const filling1=bezierTravel(frame,shiftAt,34,[left[0],left[1]-54],[532,1250],105);
    const filling2=bezierTravel(frame,shiftAt+36,32,[right[0],right[1]-54],[555,1219],85);
    const release1=p(frame,shiftAt+20,14),release2=p(frame,shiftAt+56,12);
    tiHand([mix(filling1[0]-20,419,release1),mix(Math.min(1175,filling1[1]+12),1086,release1)]);
    bongHand([mix(filling2[0]+20,670,release2),mix(Math.min(1175,filling2[1]+12),1110,release2)]);
    ti.expression=bong.expression='focused';ti.headTilt=angle*.35;bong.headTilt=angle*.35;
    art=<><Eraser/><g transform={`translate(540 ${centreY}) rotate(${angle})`}><Ruler x={0} y={0} width={650}/><BreadHalf x={-231} y={-40} filled={move<.1}/><BreadHalf x={231} y={-40} filled={move2<.1}/></g>{move>.05&&<Filling x={filling1[0]} y={filling1[1]} scale={.8}/ >}{move2>.05&&<Filling x={filling2[0]} y={filling2[1]} scale={.78}/ >}{move>.05&&release1<.05&&<Grip x={filling1[0]-20} y={filling1[1]+12}/ >}{move2>.05&&release2<.05&&<Grip x={filling2[0]+20} y={filling2[1]+12}/ >}<Label x={540} y={1000} text={move2>.9?'CHƯA ĐỀU':'CÂN ĐI!'} scale={.82}/></>;
  } else if(n===5){
    const settle=5*(1-p(frame,cue(0)+10,24));
    const cheer=p(frame,cue(1),17),notice=p(frame,cue(2),20);
    const clear=p(frame,scene.from+scene.durationInFrames-24,23);
    ti.expression=notice>.45?'surprised':'happy';bong.expression=notice>.3?'surprised':'focused';
    ti.rightHand=[mix(120,98,cheer),mix(264,112,cheer)];bong.leftHand=[mix(-120,-145,notice),mix(265,196,notice)];
    ti.headTilt=notice*7;bong.headTilt=-notice*8;
    if(clear>.05){tiHand([mix(400,400,clear),mix(1050,1180,clear)]);bongHand([690,mix(1050,1180,clear)]);}
    art=<><g transform={`translate(${300*clear} 0)`}><Eraser/></g><g transform={`translate(${-140*clear} ${155*clear}) rotate(${settle} 540 1165)`}><Ruler x={540} y={1165} width={650}/></g><BreadHalf x={mix(309,330,clear)} y={mix(1125,1210,clear)} filled={false} rotate={settle}/><BreadHalf x={mix(771,760,clear)} y={mix(1125,1210,clear)} filled={false} rotate={settle}/><Filling x={532} y={1250} scale={.8}/><Filling x={555} y={1219} scale={.78}/>{cheer>.1&&notice<.5&&<Label x={540} y={1025} text="ĐỀU RỒI!" scale={pop(frame,cue(1),fps)}/ >}{notice>.4&&clear<.1&&<Label x={540} y={1010} text="NHÂN ĐÂU?" scale={pop(frame,cue(2)+8,fps)}/>}</>;
  } else if(n===6){
    const discover=p(frame,cue(0)+5,24),idea=p(frame,cue(1),20);
    ti.expression='surprised';bong.expression=idea>.4?'idea':'surprised';
    ti.headTilt=mix(1,10,discover);bong.headTilt=mix(-9,4,idea);
    tiHand([410,1100]);bong.leftHand=[mix(-137,-100,idea),mix(267,98,idea)];
    art=<><ClearedScale/><BreadHalf x={330} y={1210} filled={false}/><BreadHalf x={760} y={1210} filled={false}/><Filling x={532} y={1250} scale={.8}/><Filling x={555} y={1219} scale={.78}/>{idea>.2&&<Spark x={902} y={740} scale={pop(frame,cue(1)+4,fps)}/>}</>;
  } else {
    const gather=p(frame,cue(0)+5,25),stack=p(frame,cue(1)-12,35);
    const biteAt=cue(2)-20,bite=p(frame,biteAt,16)*(1-p(frame,biteAt+24,22));
    const bottom=bezierTravel(frame,cue(0)+5,25,[330,1210],[540,1234],60);
    const top=bezierTravel(frame,cue(1)-12,35,[760,1210],[540,1050],140);
    const fillingA:Point=[mix(532,540,gather),mix(1250,1187,gather)];
    const fillingB:Point=[mix(555,540,stack),mix(1219,1129,stack)];
    ti.x=290+bite*68;bong.x=785-bite*68;
    ti.headTilt=bite*13;bong.headTilt=-bite*13;
    ti.mouth=Math.max(talkTi,bite*.95);bong.mouth=Math.max(talkBong,bite*.95);
    tiHand([mix(bottom[0]-70,430,stack),mix(Math.min(1170,bottom[1]-8),1145,stack)]);
    bongHand([top[0]+mix(-70,70,stack),Math.min(1175,top[1]-5)]);
    ti.expression=bong.expression='happy';
    art=<><ClearedScale/><BreadHalf x={bottom[0]} y={bottom[1]} filled={false}/><Filling x={fillingA[0]} y={fillingA[1]} scale={1.15}/><Filling x={fillingB[0]} y={fillingB[1]} scale={1.15}/><BreadHalf x={top[0]} y={top[1]} filled={false} rotate={mix(-20,180,stack)}/><Grip x={top[0]+mix(-70,70,stack)} y={Math.min(1175,top[1]-5)}/>{stack>.9&&<><Spark x={540} y={945} scale={Math.min(1,pop(frame,cue(1)+20,fps))}/><Label x={540} y={1370} text="CÙNG ĂN!" scale={pop(frame,cue(2),fps)}/></>}</>;
  }
  const close=['table-close','scale-close','pile-close'].includes(scene.camera),zoom=close?1.13:1.01;
  const zoomDelta=n===1?.025*p(frame,cue(1),60):n===6?.04*p(frame,cue(0),40):0;
  return <Camera fr={frame} cam={{x:540,y:close?1015:965,zoom:zoom+zoomDelta}}
    shake={n===5?shake(frame,cue(2)+5,5,10):undefined} background="#f4ecd8">
    <Kitchen/>
    <Layer depth={1}>
      <Student {...ti}/><Student {...bong}/><Table/>{art}
    </Layer>
  </Camera>;
};
