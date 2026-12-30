import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {StudioFilm} from './StudioFilm';
import type {FilmData} from './types';
const empty:FilmData={id:'preview',title:'Studio',style:'2d-cartoon',width:1080,height:1920,fps:30,durationInFrames:90,subtitles:true,scenes:[],segments:[],backgrounds:{}};
const Root=()=><Composition id="StudioFilm" component={StudioFilm} fps={30} width={1080} height={1920} durationInFrames={90} defaultProps={{film:empty}} calculateMetadata={({props})=>({width:props.film.width,height:props.film.height,durationInFrames:props.film.durationInFrames,fps:props.film.fps})}/>;
registerRoot(Root);
