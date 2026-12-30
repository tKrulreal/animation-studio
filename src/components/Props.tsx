import React from 'react';
const ink='#263b37';
export const Grip=({x,y}: {x:number;y:number})=><g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={4} strokeLinecap="round"><path d="M-15 8 Q-22 -5 -10 -12 L8 -12 Q22 -9 18 7 Q5 18 -15 8Z" fill="#f3ba8c"/><path d="M-5 -6 L4 1 M3 -8 L11 -2" stroke="#c78362" strokeWidth={3}/></g>;
export const Bread = ({x,y,scale=1,filled=true,rotate=0}: {x:number;y:number;scale?:number;filled?:boolean;rotate?:number}) => <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} stroke={ink} strokeWidth={5} strokeLinejoin="round">
  <path d="M-133 16 Q-148 -18 -117 -39 Q-12 -66 119 -37 Q148 -24 135 16 Z" fill="#e7a856"/>
  <path d="M-130 11 Q-21 -3 134 9 L126 41 Q13 62 -119 39 Z" fill="#f4d394"/>
  {filled && <><path d="M-126 4 L-103 -6 L-77 5 L-54 -4 L-28 3 L-8 -6 L20 2 L42 -9 L67 2 L96 -5 L126 6 L125 17 L-125 17 Z" fill="#67a561"/><path d="M-110 17 L119 17" stroke="#d27f61" strokeWidth={19}/><path d="M-116 30 L124 28" stroke="#f9e4b4" strokeWidth={11}/></>}
  <path d="M-79 -27 l15 -13 M-22 -30 l15 -14 M38 -29 l15 -13 M91 -23 l13 -11" stroke="#fff0c1" strokeWidth={8} strokeLinecap="round"/>
</g>;
export const Ruler=({x,y,rotate=0,width=460}: {x:number;y:number;rotate?:number;width?:number})=><g transform={`translate(${x} ${y}) rotate(${rotate})`} stroke={ink} strokeWidth={4}><rect x={-width/2} y={-13} width={width} height={34} rx={5} fill="#f1c65c"/>{Array.from({length:24},(_,i)=><path key={i} d={`M${-width/2+12+i*(width-24)/23} -10 v${i%3===0?20:11}`} strokeWidth={2}/>)}</g>;
export const Filling=({x,y,scale=1}: {x:number;y:number;scale?:number})=><g transform={`translate(${x} ${y}) scale(${scale})`} stroke={ink} strokeWidth={4}><path d="M-70 0 l20 -22 17 14 18 -26 19 12 28 -9 22 16 19 -1 15 24 Z" fill="#69a766"/><path d="M-56 -17 Q0 -49 54 -20 L51 -1 Q-3 10 -58 -2 Z" fill="#df9b79"/><path d="M-46 -26 L33 -46 L43 -28 L-40 -9 Z" fill="#a8c77c"/><path d="M-12 -29 l42 -17" stroke="#e66e52" strokeWidth={13}/></g>;
export const BreadHalf=({x,y,filled=true,rotate=0,scale=1}: {x:number;y:number;filled?:boolean;rotate?:number;scale?:number})=><g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} stroke={ink} strokeWidth={5} strokeLinejoin="round">
  <path d="M-99 -25 Q-105 -51 -60 -57 L53 -57 Q100 -57 104 -25 L96 22 Q72 48 -56 41 Q-94 35 -99 -25Z" fill="#dca050"/>
  <path d="M-96 -27 Q-84 -53 -45 -49 L50 -49 Q86 -51 99 -27 Q90 -5 55 1 L-52 1 Q-87 -5 -96 -27Z" fill="#ffe0a0"/>
  <path d="M-78 -27 Q-71 -41 -42 -38 L45 -38 Q71 -40 81 -26 Q65 -11 34 -11 L-38 -11 Q-69 -13 -78 -27Z" fill={filled?'#9b5e44':'#b98245'} stroke="none"/>
  {!filled&&<path d="M-67 -25 Q-48 -32 -25 -27 L29 -29 Q55 -33 68 -24 L44 -17 L-43 -17Z" fill="#f6d599" stroke="none"/>}
  {filled&&<><path d="M-81 -28 l18 -15 18 9 19 -12 21 9 20 -10 20 10 22 -7 17 16" fill="none" stroke="#69a765" strokeWidth={16}/><path d="M-65 -24 L63 -24" stroke="#e8a37a" strokeWidth={17}/><path d="M-48 -37 L35 -45" stroke="#b7cf82" strokeWidth={12}/></>}
  <path d="M-66 12 l18 13 M-22 16 l17 13 M22 17 l18 11 M62 11 l14 8" fill="none" stroke="#ffe3a1" strokeWidth={7} strokeLinecap="round"/>
</g>;
