import React from 'react';
import {Student} from './Student';

// Standalone React usage example for the shared cast rig. Import into an SVG scene.
export const CharacterExample=()=> <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{background:'#f4ecd8'}}>
  <Student id="ti" x={290} y={854} expression="happy" rightHand={[150,233]}/>
  <Student id="bong" x={785} y={850} expression="suspicious" leftHand={[-123,270]}/>
</svg>;
