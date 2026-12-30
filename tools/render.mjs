import path from 'node:path';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia, renderStill} from '@remotion/renderer';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const mode=process.argv[2]??'board';
if(!['board','animatic','preview','final','mute-test'].includes(mode)) throw new Error('Mode: board | animatic | preview | final | mute-test');
const episode=JSON.parse(await fs.readFile('episodes/ep001/timing.json','utf8'));
const output=path.join(root,'output/ep001');
await fs.mkdir(output,{recursive:true});
if(['preview','final','mute-test'].includes(mode)) {
  const approval=JSON.parse(await fs.readFile('episodes/ep001/approval.json','utf8').catch(()=>'{"approved":false}'));
  if(approval.approved!==true) throw new Error('Cần người dùng duyệt storyboard trước khi dựng/render bản hoàn chỉnh.');
  const hash=createHash('sha256').update(await fs.readFile('episodes/ep001/episode.json')).digest('hex');
  if(approval.episode_sha256!==hash)throw new Error('Kịch bản đã đổi sau khi duyệt. Cần duyệt lại phần nội dung thay đổi.');
}
const start=performance.now();
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),outDir:path.join(root,'tools/cache/bundle')});
const id=['board','animatic'].includes(mode)?'EP001-Storyboard':'EP001-Final';
const inputProps=mode==='mute-test'?{captions:false}:{};
const composition=await selectComposition({serveUrl,id,inputProps});
if(mode==='board') {
  for(const scene of episode.scenes) {
    const frame=scene.from+Math.min(30,scene.durationInFrames-1);
    const outputPath=path.join(output,`${scene.scene_id}.png`);
    await renderStill({composition,serveUrl,output:outputPath,frame,scale:.5,imageFormat:'png'});
    console.log(`Board ${scene.scene_id} at ${frame}`);
  }
} else {
  const picture=path.join(output,`${mode}-picture.mp4`);
  await renderMedia({composition,serveUrl,codec:'h264',audioCodec:'aac',inputProps,
    outputLocation:picture,scale:mode==='final'?1:.5,
    crf:mode==='final'?18:26,pixelFormat:'yuv420p',concurrency:3,
    colorSpace:'bt709',imageFormat:'png',muted:true,isProduction:false,
    onProgress:(()=>{let last=-1;return ({progress})=>{const pc=Math.floor(progress*5)*20;if(pc!==last){last=pc;process.stdout.write(`${pc}% `);}}})()});
  if(mode!=='mute-test')execFileSync(path.join(root,'.venv/Scripts/python.exe'),['tools/master_media.py',picture,'episodes/ep001/narration.wav',path.join(output,`${mode}.mp4`)],{stdio:'inherit'});
}
const metrics={mode,composition:id,seconds:Math.round((performance.now()-start)/1000*10)/10,
  cpu:process.cpuUsage(),memory:process.memoryUsage(),concurrency:3,scale:mode==='final'?1:.5,
  measured_resources:'Node controller memory/CPU only; renderer child processes not included',
  completedAt:new Date().toISOString()};
await fs.writeFile(path.join(output,`${mode}-render.json`),JSON.stringify(metrics,null,2));
console.log(`\n${mode} finished in ${metrics.seconds}s`);
