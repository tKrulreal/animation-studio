import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {inside, validateProject, validateStory, verifyPeak,parseLoudness} from '../domain.mjs';
import {Store} from '../store.mjs';

const valid={title:'Cây ở cửa sổ',idea:'Một hạt mầm',style:'paper-cutout',duration:35,ratio:'9:16',language:'vi',voice:'Anh Khôi',mode:'automatic'};
test('project rejects unsupported styles, voices and oversized input',()=>{
  assert.equal(validateProject(valid).audio.music.enabled,false);
  for(const patch of [{style:'3d-cartoon'},{voice:'unknown'},{language:'en'},{duration:999},{idea:'x'.repeat(13000)}])assert.throws(()=>validateProject({...valid,...patch}));
});
test('paths stay inside the allowed directory',()=>{
  assert.equal(inside('D:/studio','safe/a.json'),path.resolve('D:/studio/safe/a.json'));
  for(const p of ['../other/file','/Windows','C:\\secret','..\\secret'])assert.throws(()=>inside('D:/studio',p));
});
test('story rejects invalid characters, duplicate IDs and oversized speech',()=>{
  const scene={scene_id:'s01',label:'Hạt mầm',visual:'Hạt ở trên tay',action:'discover',prop:'plant',expression:'happy',camera:'wide',transition:'cut',backgroundAssetId:null,lines:[{speaker:'ti',text:'Tớ sẽ trồng nó.'}]};
  assert.equal(validateStory({title:'Hạt mầm',scenes:[scene]}).scenes.length,1);
  for(const scenes of [[{...scene,action:'run arbitrary code'}],[scene,scene],[{...scene,lines:[{speaker:'other',text:'a'}]}],[{...scene,lines:[{speaker:'ti',text:'a'.repeat(301)}]}]])assert.throws(()=>validateStory({title:'a',scenes}));
});
test('SQLite persists projects and recovers only interrupted jobs',()=>{
  const folder=mkdtempSync(path.join(process.cwd(),'tools/tmp/store-test-'));
  let store=new Store(path.join(folder,'studio.sqlite'));
  try{
    const p=store.createProject(validateProject(valid));
    const j=store.enqueue(p.id,'generate');store.updateJob(j.id,{status:'running',stage:'voiceover',progress:40});
    const p2=store.createProject(validateProject(valid));const cancelling=store.enqueue(p2.id,'generate');store.updateJob(cancelling.id,{status:'cancelling'});
    store.close();store=new Store(path.join(folder,'studio.sqlite'));
    assert.equal(store.getProject(p.id).config.idea,valid.idea);
    assert.equal(store.getJob(j.id).status,'interrupted');
    assert.equal(store.getJob(j.id).stage,'voiceover');
    assert.equal(store.getJob(cancelling.id).status,'interrupted');
    assert.throws(()=>store.enqueue('missing','generate'));
  }finally{store.close();rmSync(folder,{recursive:true,force:true});}
});
test('silence is permitted only when audio mix is intentionally silent',()=>{
  assert.equal(verifyPeak('-inf',true),true);assert.equal(verifyPeak('-1.5',false),true);
  assert.throws(()=>verifyPeak('-inf',false));assert.throws(()=>verifyPeak('0.1',false));
});
test('FFmpeg loudness parser tolerates trailing muxer statistics',()=>{assert.equal(parseLoudness('progress\n{ "input_i":"-17", "input_tp":"-2" }\n[out#0] video:100KiB\nframe=679').input_tp,'-2');assert.throws(()=>parseLoudness('invalid'));});
test('older queued jobs remain visible to the runner and project lock beyond 100 history rows',()=>{
  const folder=mkdtempSync(path.join(process.cwd(),'tools/tmp/history-test-'));const store=new Store(path.join(folder,'db.sqlite'));
  try{const first=store.createProject(validateProject(valid));const old=store.enqueue(first.id);for(let i=0;i<101;i++){const p=store.createProject(validateProject(valid));store.enqueue(p.id);}assert.equal(store.listJobs().length,102);assert.ok(store.listJobs().some(j=>j.id===old.id));assert.throws(()=>store.enqueue(first.id));}finally{store.close();rmSync(folder,{recursive:true,force:true});}
});
