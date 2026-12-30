import fs from 'node:fs/promises';import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import {ROOT,hash,inside} from './domain.mjs';
let bundlePromise,bundleVersion;
export async function renderVersion(){const files=['src/studio/render-entry.tsx','src/studio/StudioFilm.tsx','src/studio/StageProp.tsx','src/characters/Student.tsx','shared/styles.json','package.json'];return hash(await Promise.all(files.map(file=>fs.readFile(path.join(ROOT,file),'utf8'))));}
export async function syncRenderAssets(bundlePath,film,publicRoot=path.join(ROOT,'public')){for(const relative of new Set([film.audioSrc,...Object.values(film.backgrounds??{})].filter(Boolean))){const source=inside(publicRoot,relative),target=inside(path.join(bundlePath,'public'),relative);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(source,target);}}
export async function renderFilm(film,{quality='preview',signal,progress=()=>{}}={}){
  const {makeCancelSignal}=await import('@remotion/renderer');
  const cancel=makeCancelSignal();const abort=()=>cancel.cancel();const timer=setTimeout(abort,30*60000);
  if(signal?.aborted)throw new Error('Tác vụ đã hủy.');signal?.addEventListener('abort',abort,{once:true});
  try{
    const version=await renderVersion();if(bundleVersion!==version){bundleVersion=version;bundlePromise=null;}
    const emptyPublic=path.join(ROOT,'tools/cache/render-empty-public');await fs.mkdir(emptyPublic,{recursive:true});
    bundlePromise??=bundle({entryPoint:path.join(ROOT,'src/studio/render-entry.tsx'),publicDir:emptyPublic,outDir:path.join(ROOT,'tools/cache',`dashboard-bundle-${version.slice(0,12)}`)}).catch(e=>{bundlePromise=null;throw e;});
    const serveUrl=await bundlePromise;await syncRenderAssets(serveUrl,film);const inputProps={film};
    const composition=await selectComposition({serveUrl,id:'StudioFilm',inputProps});
    const output=path.join(ROOT,'output',film.id);await fs.mkdir(output,{recursive:true});
    const started=Date.now();const target=path.join(output,`${quality}-picture.mp4`);
    await renderMedia({composition,serveUrl,inputProps,outputLocation:target,codec:'h264',muted:true,pixelFormat:'yuv420p',crf:quality==='final'?18:26,scale:quality==='final'?1:.5,concurrency:2,imageFormat:'png',colorSpace:'bt709',isProduction:false,cancelSignal:cancel.cancelSignal,onProgress:({progress:p})=>progress(p)});
    if(quality==='preview')for(const scene of film.scenes){if(signal?.aborted)throw new Error('Tác vụ đã hủy.');await renderStill({composition,serveUrl,inputProps,output:path.join(output,`${scene.scene_id}.png`),frame:scene.from+Math.min(20,scene.durationInFrames-1),scale:.35,imageFormat:'png'});}
    await fs.writeFile(path.join(output,`${quality}-render.json`),JSON.stringify({quality,elapsedSeconds:(Date.now()-started)/1000,concurrency:2,width:film.width,height:film.height,frames:film.durationInFrames,at:new Date().toISOString()},null,2));
    return target;
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
