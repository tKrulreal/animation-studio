import React from 'react';

/** Rig units: SVG px, origin=head centre, +y down. Positive rotation=clockwise.
 * Hands use local xy targets and a two-link IK arm; head/clothes are shared in every shot.
 * Props are rendered in the scene at the hand's world point. No clocks or random state.
 */
type Point = [number, number];
export type StudentProps = {
  id: 'ti' | 'bong'; x: number; y: number; expression?: string;
  leftHand?: Point; rightHand?: Point; mouth?: number; blink?: boolean; lean?: number; look?:number; headTilt?:number;
};
const ink = '#263b37';
const skin = '#f3ba8c';

function elbow(shoulder: Point, target: Point, side: number): Point {
  const dx = target[0] - shoulder[0], dy = target[1] - shoulder[1];
  const distance = Math.max(1, Math.hypot(dx, dy));
  const d = Math.min(distance, 208), h = Math.sqrt(Math.max(0, 108 ** 2 - (d / 2) ** 2));
  return [shoulder[0] + dx / distance * d / 2 - dy / distance * h * side,
    shoulder[1] + dy / distance * d / 2 + dx / distance * h * side];
}

const Arm = ({shoulder, hand, side, sleeve}: {shoulder: Point; hand: Point; side: number; sleeve: string}) => {
  const joint = elbow(shoulder, hand, side);
  const path = `M${shoulder.join(' ')} L${joint.join(' ')} L${hand.join(' ')}`;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d={path} fill="none" stroke={ink} strokeWidth={42}/>
    <path d={path} fill="none" stroke={skin} strokeWidth={29}/>
    <path d={`M${shoulder.join(' ')} L${(shoulder[0] + joint[0]) / 2} ${(shoulder[1] + joint[1]) / 2}`} stroke={sleeve} strokeWidth={42}/>
    <ellipse cx={hand[0]} cy={hand[1]} rx={22} ry={17} fill={skin} stroke={ink} strokeWidth={5}/>
    <path d={`M${hand[0]-8} ${hand[1]-3} l10 6`} stroke="#c78362" strokeWidth={3}/>
  </g>;
};

export const Student = ({id, x, y, expression='happy', leftHand=[-105,295], rightHand=[105,295], mouth=0, blink=false, lean=0,look=0,headTilt=0}: StudentProps) => {
  const girl = id === 'bong', shirt = girl ? '#e9b849' : '#43867b';
  const surprise = ['surprised','idea'].includes(expression), focused = ['focused','suspicious','annoyed'].includes(expression);
  return <g transform={`translate(${x} ${y}) rotate(${lean} 0 210)`} stroke={ink} strokeWidth={6} strokeLinejoin="round">
    <ellipse cx={0} cy={545} rx={105} ry={15} fill="#31574e" opacity={.14} stroke="none"/>
    <path d="M-59 280 L-63 492 L-7 492 L6 320 L21 492 L78 492 L65 280 Z" fill={girl?'#637a80':'#3f5457'}/>
    <path d="M-68 481 Q-106 487 -105 514 L-6 514 L-7 485 Z M20 482 L18 514 L119 514 Q113 485 75 483 Z" fill="#faf0dc"/>
    <path d="M-79 140 Q-14 112 69 140 L94 300 Q-5 322 -94 298 Z" fill={shirt}/>
    <path d="M-29 118 L-28 148 Q0 170 29 148 L26 116" fill={skin}/>
    <path d="M-22 154 Q1 173 26 153" fill="none" stroke={girl?'#b8812c':'#285f57'} strokeWidth={5}/>
    {girl ? <path d="M-43 190 L43 190 L34 260 L-35 260 Z" fill="#f8d883" stroke="#b78638" strokeWidth={4}/> : <g transform="translate(40 204)" strokeWidth={3}><path d="M0 -16 L5 -5 L18 -4 L8 5 L10 18 L0 11 L-12 17 L-9 4 L-17 -5 L-4 -7 Z" fill="#f4d486"/></g>}
    <Arm shoulder={[-76,164]} hand={leftHand} side={1} sleeve={shirt}/>
    <Arm shoulder={[76,164]} hand={rightHand} side={-1} sleeve={shirt}/>
    <g transform={`rotate(${headTilt} 0 110)`}>
    {girl && <><ellipse cx={-7} cy={-30} rx={106} ry={121} fill="#38413b"/><circle cx={63} cy={-123} r={41} fill="#38413b"/><path d="M35 -119 Q68 -107 83 -128" stroke="#e28362" strokeWidth={15}/></>}
    <ellipse cx={-84} cy={19} rx={17} ry={27} fill={skin}/><ellipse cx={84} cy={19} rx={17} ry={27} fill={skin}/>
    <path d="M-79 -51 Q-5 -106 77 -55 L82 33 Q78 104 8 120 Q-66 112 -81 53 Z" fill={skin}/>
    {girl ? <path d="M-85 -14 Q-93 -86 -39 -98 Q36 -126 85 -66 L88 -5 Q31 -18 11 -66 Q-25 -19 -85 -14 Z" fill="#38413b"/> : <path d="M-89 -15 L-98 -68 L-77 -66 L-85 -106 L-48 -98 L-20 -124 L-1 -105 L43 -112 L46 -93 L81 -89 L93 -24 L61 -39 L48 -66 Q-8 -35 -64 -44 L-71 -3 Z" fill="#38413b"/>}
    <ellipse cx={-53} cy={49} rx={22} ry={12} fill="#e89476" opacity={.55} stroke="none"/>
    <ellipse cx={55} cy={49} rx={22} ry={12} fill="#e89476" opacity={.55} stroke="none"/>
    <path d={focused?'M-57 -12 L-22 -3 M23 -2 L58 -14':'M-57 -10 Q-37 -21 -22 -12 M23 -12 Q42 -23 59 -10'} fill="none" strokeWidth={7} strokeLinecap="round"/>
    {blink ? <path d="M-53 14 L-26 14 M27 14 L55 14" strokeWidth={7} strokeLinecap="round"/> : <g transform={`translate(${look*6} 0)`}><ellipse cx={-39} cy={14} rx={surprise?13:9} ry={surprise?18:13} fill={ink} stroke="none"/><ellipse cx={42} cy={14} rx={surprise?13:9} ry={surprise?18:13} fill={ink} stroke="none"/><circle cx={-36} cy={10} r={3} fill="white" stroke="none"/><circle cx={45} cy={10} r={3} fill="white" stroke="none"/></g>}
    {girl && <g fill="none" strokeWidth={5}><circle cx={-39} cy={17} r={30}/><circle cx={42} cy={17} r={30}/><path d="M-9 15 Q1 8 12 15 M-70 12 L-82 9 M72 12 L83 9"/></g>}
    <path d="M0 21 L-6 42 L8 43" stroke="#c08361" fill="none" strokeWidth={4} strokeLinecap="round"/>
    {mouth > .08 ? <ellipse cx={4} cy={75} rx={17+mouth*9} ry={8+mouth*17} fill="#793e36" strokeWidth={4}/> : surprise ? <ellipse cx={3} cy={76} rx={13} ry={17} fill="#793e36" strokeWidth={4}/> : <path d={focused?'M-17 79 Q1 68 22 77':'M-23 68 Q1 95 28 67'} fill="none" strokeWidth={6} strokeLinecap="round"/>}
    </g>
  </g>;
};
