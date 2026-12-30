import fs from 'node:fs/promises';import path from 'node:path';
import {ROOT,check,dimensions,hash,validateStory,verifyPeak,parseLoudness} from './domain.mjs';
import {runProcess} from './process.mjs';import {generateStory} from './codex.mjs';
import {renderFilm,renderVersion} from './render.mjs';
const python=path.join(ROOT,'.venv/Scripts/python.exe');
const exists=async p=>fs.access(p).then(()=>true,()=>false);
const read=async(file,fallback)=>JSON.parse(await fs.readFile(file,'utf8').catch(()=>JSON.stringify(fallback)));
const write=async(file,value)=>{await fs.mkdir(path.dirname(file),{recursive:true});const temp=`${file}.tmp`;await fs.writeFile(temp,JSON.stringify(value,null,2));await fs.rename(temp,file);};
export class Runner{
  constructor(store){this.store=store;this.active=null;this.stopping=false;}
  kick(){if(!this.active&&!this.stopping){const job=this.store.listJobs().reverse().find(j=>j.status==='queued');if(job){const controller=new AbortController();this.active={id:job.id,controller};this.execute(job,controller.signal).catch(()=>{}).finally(()=>{this.active=null;this.kick();});}}}
  cancel(id){const job=this.store.getJob(id);check(job,'Không tìm thấy tác vụ.');if(this.active?.id===id){this.active.controller.abort();return this.store.updateJob(id,{status:'cancelling'});}return this.store.updateJob(id,{status:'cancelled',error:null});}
  resume(id,approval=false){let j=this.store.getJob(id);check(j&&['failed','interrupted','cancelled','awaiting_approval'].includes(j.status),'Tác vụ chưa thể tiếp tục.');check(!this.store.listJobs().some(x=>x.projectId===j.projectId&&x.id!==id&&['running','queued','awaiting_approval','cancelling'].includes(x.status)),'Project đang có tác vụ khác.');const patch={status:'queued',error:null};if(approval){check(j.status==='awaiting_approval','Tác vụ không chờ duyệt.');const p=this.store.getProject(j.projectId);if(j.stage==='storyboard'){check(p.story,'Storyboard đã thay đổi hoặc chưa được tạo.');patch.approvedStory=hash(p.story);}else if(j.stage==='preview'){check(p.previewRevision===p.revision,'Preview đã thay đổi. Hãy bấm Generate để dựng lại trước khi duyệt.');patch.approvedPreview=j.previewSignature??hash({story:p.story,config:p.config});}}this.store.updateJob(id,patch);this.kick();return this.store.getJob(id);}
  async execute(job,signal){
    const store=this.store;const log=(message,details={})=>store.event(job.id,message,details);
    const stage=(name,progress)=>{if(signal.aborted)throw new Error('Tác vụ đã hủy.');store.updateJob(job.id,{status:'running',stage:name,progress,error:null});log(name);};
    try{
      let p=store.getProject(job.projectId);stage('script',3);
      if(job.kind==='regenerate-scene'&&!job.regenerated){
        const scene=p.story?.scenes.find(s=>s.scene_id===job.sceneId);check(scene,'Không tìm thấy cảnh cần tạo lại.');
        const replacement=await generateStory(p.config,{signal,log,scene,story:p.story,instruction:job.instruction??''});
        p=store.updateProject(p.id,{story:validateStory({...p.story,scenes:p.story.scenes.map(s=>s.scene_id===scene.scene_id?replacement.scenes[0]:s)}),revision:p.revision+1});store.updateJob(job.id,{regenerated:true});
      }else if(!p.story){
        const story=await generateStory(p.config,{signal,log});p=store.updateProject(p.id,{story,config:{...p.config,title:story.title||p.config.title},revision:p.revision+1});
      }
      job=store.getJob(job.id);const story=validateStory(p.story);
      const folder=path.join(ROOT,'episodes',p.id),out=path.join(ROOT,'output',p.id),publicFolder=path.join(ROOT,'public/episodes',p.id);
      await fs.mkdir(out,{recursive:true});await fs.mkdir(publicFolder,{recursive:true});
      const [width,height]=dimensions(p.config.ratio);
      const episode={id:p.id,title:story.title,fps:30,width,height,language:'vi',voices:{narrator:p.config.voice,ti:'Minh Quân',bong:'Mỹ Duyên'},scenes:story.scenes.map(s=>({...s,hold:.55,character_id:['ti','bong']}))};
      await write(path.join(folder,'episode.json'),episode);
      await fs.writeFile(path.join(folder,'script.md'),`# ${story.title}\n\n`+story.scenes.map(s=>`## ${s.label}\n${s.lines.map(l=>`${l.speaker}: ${l.text}`).join('\n')}\n`).join('\n'));
      await fs.writeFile(path.join(folder,'storyboard.md'),story.scenes.map(s=>`## ${s.scene_id}: ${s.label}\n${s.visual}\nAction: ${s.action}; prop: ${s.prop}; camera: ${s.camera}\n`).join('\n'));
      const priorApproval=await read(path.join(folder,'approval.json'),{});
      if(p.config.mode==='assisted'&&job.approvedStory!==hash(story)&&!(priorApproval.mode==='assisted'&&priorApproval.storyHash===hash(story))){store.updateJob(job.id,{status:'awaiting_approval',stage:'storyboard',progress:12});log('Chờ bạn duyệt kịch bản và storyboard trong dashboard.');return;}
      await write(path.join(folder,'approval.json'),{mode:p.config.mode,storyHash:hash(story),authorization:p.config.mode==='automatic'?'Automatic mode selected in local dashboard':'Storyboard accepted in local dashboard',at:new Date().toISOString()});
      const checkpoint=await read(path.join(folder,'checkpoints.json'),{});
      async function cached(name,key,files,work){if(checkpoint[name]===key&&(await Promise.all(files.map(exists))).every(Boolean)){log(`Dùng cache: ${name}.`);return;}await work();if(signal.aborted)throw new Error('Tác vụ đã hủy.');checkpoint[name]=key;await write(path.join(folder,'checkpoints.json'),checkpoint);}
      stage('assets',15);const backgrounds={};
      for(const s of story.scenes)if(s.backgroundAssetId){const a=store.asset(s.backgroundAssetId);check(a&&a.kind==='image'&&await exists(path.join(ROOT,'public',a.src)),`Cảnh ${s.scene_id}: thiếu ảnh nền. Nhập asset có quyền sử dụng rồi chọn lại.`);backgrounds[a.id]=a.src;}
      let musicPath=null;if(p.config.audio.music.enabled){const a=store.asset(p.config.audio.music.assetId);check(a&&a.kind==='music'&&a.rights&&await exists(path.join(ROOT,'public',a.src)),'Thiếu nhạc nền có quyền sử dụng. Nhập file nhạc và chọn lại.');musicPath=a.src;}
      stage('voiceover',22);const voiceKey=hash(episode);
      await cached('voiceover',voiceKey,[path.join(folder,'timing.json'),path.join(folder,'narration.wav')],async()=>{
        await runProcess(python,['tools/prepare_episode.py',p.id],{signal,timeout:15*60000,onLine:l=>{if(l.startsWith('TTS ')||l.startsWith(p.id+':'))log(l);}});
      });
      const timing=await read(path.join(folder,'timing.json'),null);check(timing?.durationInFrames>0,'Không tạo được timing từ giọng đọc.');
      stage('subtitles',42);const soundKinds={discover:'air-pop',conflict:'soft-drop',attempt:'air-swish',realize:'air-pop',resolve:'wood-tap'};
      const cues=[];for(const s of timing.scenes){let src=null;if(s.sfxAssetId){const a=store.asset(s.sfxAssetId);check(a&&a.kind==='sfx'&&await exists(path.join(ROOT,'public',a.src)),`Thiếu SFX ở cảnh ${s.scene_id}.`);src=a.src;}cues.push({scene_id:s.scene_id,kind:soundKinds[s.action],src,frame:s.from+Math.min(10,s.durationInFrames-1),description:`${s.action}: ${s.prop}`});}
      const audioEngine=hash(await fs.readFile(path.join(ROOT,'tools/studio_audio.py'),'utf8'));
      const audioKey=hash({voiceKey,audio:p.config.audio,musicPath,cues,audioEngine});
      await write(path.join(folder,'audio-plan.json'),{settings:p.config.audio,cues,musicPath});
      stage('sound-design',47);const mixPath=path.join(publicFolder,`mix-${audioKey.slice(0,14)}.wav`);
      await cached('sound-design',audioKey,[mixPath],async()=>{await runProcess(python,['tools/studio_audio.py',p.id],{signal,timeout:180000});await fs.copyFile(path.join(publicFolder,'mix.wav'),mixPath);});
      const film={id:p.id,renderVersion:await renderVersion(),sourceRevision:p.revision,title:story.title,style:p.config.style,width,height,fps:30,durationInFrames:timing.durationInFrames,subtitles:p.config.subtitles,scenes:timing.scenes,segments:timing.segments,backgrounds,audioSrc:`episodes/${p.id}/${path.basename(mixPath)}`};
      await write(path.join(folder,'film.json'),film);
      const filmKey=hash(film);const pictureKey=hash({...film,audioSrc:null,sourceRevision:null,scenes:film.scenes.map(s=>({...s,sfxAssetId:null}))});stage('preview',52);
      const render=async quality=>{
        const picture=path.join(out,`${quality}-picture.mp4`);
        await cached(`${quality}-picture`,pictureKey,[picture,...(quality==='preview'?film.scenes.map(s=>path.join(out,`${s.scene_id}.png`)):[])],()=>renderFilm(film,{quality,signal,progress:v=>store.updateJob(job.id,{progress:quality==='preview'?52+Math.floor(v*15):72+Math.floor(v*21)})}));
        await runProcess('ffmpeg',['-v','error','-nostdin','-y','-i',picture,'-i',mixPath,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',path.join(out,`${quality}.mp4`)],{signal,timeout:180000});
      };
      await cached('preview',filmKey,[path.join(out,'preview.mp4')],()=>render('preview'));
      store.updateProject(p.id,{previewRevision:p.revision});const previewSignature=hash({story,config:p.config,filmKey});store.updateJob(job.id,{previewSignature});
      job=store.getJob(job.id);
      if(p.config.mode==='assisted'&&job.approvedPreview!==previewSignature){store.updateJob(job.id,{status:'awaiting_approval',stage:'preview',progress:68});log('Bản preview đã sẵn sàng. Duyệt trong dashboard để xuất bản đầy đủ.');return;}
      stage('render',72);await cached('final',filmKey,[path.join(out,'final.mp4')],()=>render('final'));
      stage('quality-check',94);
      const probe=JSON.parse((await runProcess('ffprobe',['-v','error','-show_format','-show_streams','-of','json',path.join(out,'final.mp4')],{signal})).stdout);
      const video=probe.streams.find(s=>s.codec_type==='video'),audio=probe.streams.find(s=>s.codec_type==='audio');
      check(video?.width===width&&video?.height===height&&video?.codec_name==='h264'&&video?.pix_fmt==='yuv420p'&&video?.r_frame_rate==='30/1'&&audio?.codec_name==='aac','MP4 không đạt yêu cầu codec, fps hoặc kích thước.');
      check(Math.abs(Number(probe.format.duration)-timing.durationInFrames/30)<.2,'Thời lượng render lệch timing.');
      const loudness=await runProcess('ffmpeg',['-hide_banner','-nostdin','-i',path.join(out,'final.mp4'),'-af','loudnorm=I=-17:TP=-1:LRA=11:print_format=json','-f','null','-'],{signal,timeout:120000});
      const levels=parseLoudness(loudness.stderr);const audioReport=await read(path.join(folder,'audio-report.json'),{});verifyPeak(levels.input_tp,audioReport.silent===true);
      await write(path.join(out,'qa.json'),{passed:true,video:{codec:video.codec_name,width,height,fps:video.r_frame_rate,pixelFormat:video.pix_fmt},audio:{codec:audio.codec_name,loudness:levels},duration:Number(probe.format.duration),targetDuration:p.config.duration,actualDuration:timing.durationInFrames/30,timing:'measured per sentence WAV; no word/phoneme alignment',visualQA:'Template output requires human review before publication; automated check covers technical metadata/audio only.',at:new Date().toISOString()});
      await fs.copyFile(path.join(folder,'captions.srt'),path.join(out,'captions.srt'));
      const importedSfx=p.config.audio.sfx.enabled?story.scenes.filter(s=>s.sfxAssetId).map(s=>store.asset(s.sfxAssetId)):[];
      const backgroundRecords=Object.keys(backgrounds).map(id=>store.asset(id));
      const musicRecord=musicPath?store.asset(p.config.audio.music.assetId):null;
      await write(path.join(out,'metadata.json'),{title:story.title,project:p.id,style:p.config.style,rights:{characters:'Original Tí/Bông rigs',sfx:{original:p.config.audio.sfx.enabled?cues.filter(c=>!c.src).map(c=>({kind:c.kind,source:`public/assets/sfx/${c.kind}.wav`,rights:'Original local aperiodic SFX; CStack MIT DSP'})):[],imported:importedSfx},music:musicRecord,backgrounds:backgroundRecords,notice:'Imported rights are declared by the user; the studio does not independently verify licenses.'},source:hash(story),config:p.config});
      store.updateProject(p.id,{finalRevision:p.revision});store.updateJob(job.id,{status:'completed',stage:'export',progress:100,error:null,completedAt:new Date().toISOString(),filmKey});log('MP4 và phụ đề đã xuất. Kiểm tra kỹ thuật đạt.');
    }catch(error){const cancelled=signal.aborted;store.updateJob(job.id,{status:cancelled?'cancelled':'failed',error:cancelled?'Bạn đã hủy tác vụ.':String(error.message).slice(0,2400)});log(cancelled?'Đã hủy.':'Tác vụ dừng do lỗi.',{error:cancelled?'cancelled':String(error.message).slice(0,1500)});}
  }
}
