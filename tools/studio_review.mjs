// Caption-free early/late frames for a mute/motion review of an existing project.
import fs from 'node:fs/promises';import path from 'node:path';
import {bundle} from '@remotion/bundler';import {selectComposition,renderStill} from '@remotion/renderer';
import {ROOT,identifier} from '../studio/domain.mjs';import {syncRenderAssets,renderVersion} from '../studio/render.mjs';
const id=identifier(process.argv[2]);const film=JSON.parse(await fs.readFile(path.join(ROOT,'episodes',id,'film.json'),'utf8'));film.subtitles=false;delete film.audioSrc;
const output=path.join(ROOT,'output',id,'mute-review');await fs.mkdir(output,{recursive:true});
const empty=path.join(ROOT,'tools/cache/render-empty-public');await fs.mkdir(empty,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(ROOT,'src/studio/render-entry.tsx'),publicDir:empty,outDir:path.join(ROOT,'tools/cache',`review-${(await renderVersion()).slice(0,12)}`)});
await syncRenderAssets(serveUrl,film);const inputProps={film};const composition=await selectComposition({serveUrl,id:'StudioFilm',inputProps});
for(const s of film.scenes)for(const [name,fraction]of [['early',.12],['late',.85]])await renderStill({composition,serveUrl,inputProps,frame:s.from+Math.floor(s.durationInFrames*fraction),output:path.join(output,`${s.scene_id}-${name}.png`),scale:.25,imageFormat:'png'});
console.log(output);
