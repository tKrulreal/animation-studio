// Real sequential renders of the additional styles, including an image imported AFTER bundling.
import fs from 'node:fs/promises';import path from 'node:path';
import {ROOT} from '../studio/domain.mjs';import {renderFilm} from '../studio/render.mjs';import {runProcess} from '../studio/process.mjs';
const base='http://127.0.0.1:3210';const boot=await(await fetch(base+'/api/bootstrap')).json();
const state=await(await fetch(base+'/api/state')).json();const projectId=process.argv[2]??state.projects.find(p=>p.previewRevision===p.revision)?.id;
if(!projectId)throw new Error('Cần một project đã có preview. Truyền ID qua dòng lệnh.');
const original=JSON.parse(await fs.readFile(path.join(ROOT,'episodes',projectId,'film.json'),'utf8'));
const headers={'Content-Type':'application/json','X-Studio-Token':boot.token};
const results=[];let image;
for(const [style,width,height] of [['2d-cartoon',1920,1080],['storytelling-25d',1080,1080]]){
  const film={...original,id:`style-check-${style}`,style,width,height,durationInFrames:90,scenes:[{...original.scenes[3],scene_id:'s01',from:0,durationInFrames:45},{...original.scenes[4],scene_id:'s02',from:45,durationInFrames:45}],segments:[],audioSrc:undefined,backgrounds:{}};
  if(image){film.backgrounds[image.id]=image.src;film.scenes[0].backgroundAssetId=image.id;}
  const target=await renderFilm(film,{quality:'preview'});
  const probe=JSON.parse((await runProcess('ffprobe',['-v','error','-show_streams','-show_format','-of','json',target])).stdout);
  results.push({style,rendered:true,width:probe.streams[0].width,height:probe.streams[0].height,duration:Number(probe.format.duration),imageImportedAfterFirstBundle:Boolean(image),target});
  console.log(JSON.stringify(results.at(-1)));
  if(!image){
    const bytes=await fs.readFile(path.join(ROOT,'output',original.id,'s03.png'));
    const response=await fetch(base+'/api/assets',{method:'POST',headers,body:JSON.stringify({name:'qa-original-background.png',kind:'image',rights:'Original Animation Studio scene frame; reused solely for import/render QA, no third-party art.',base64:bytes.toString('base64')})});
    if(!response.ok)throw new Error(await response.text());image=await response.json();
    const sound=await fs.readFile(path.join(ROOT,'public/assets/sfx/wood-tap.wav'));
    const sfx=await fetch(base+'/api/assets',{method:'POST',headers,body:JSON.stringify({name:'qa-original-wood-tap.wav',kind:'sfx',rights:'Original local non-musical SFX from Animation Studio EP001; CStack MIT DSP utilities.',base64:sound.toString('base64')})});if(!sfx.ok)throw new Error(await sfx.text());
  }
}
await fs.mkdir(path.join(ROOT,'output/dashboard-qa'),{recursive:true});await fs.writeFile(path.join(ROOT,'output/dashboard-qa/styles.json'),JSON.stringify(results,null,2));
