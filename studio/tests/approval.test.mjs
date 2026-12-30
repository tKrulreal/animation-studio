import {test} from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,rmSync} from 'node:fs';import path from 'node:path';
import {Store} from '../store.mjs';import {Runner} from '../runner.mjs';import {validateProject} from '../domain.mjs';
test('a modified project cannot approve an older preview',()=>{
  const dir=mkdtempSync(path.join(process.cwd(),'tools/tmp/approval-test-'));const store=new Store(path.join(dir,'db.sqlite'));
  try{const p=store.createProject(validateProject({idea:'Hạt mầm'}));store.updateProject(p.id,{previewRevision:1,revision:2});const job=store.enqueue(p.id);store.updateJob(job.id,{status:'awaiting_approval',stage:'preview'});const runner=new Runner(store);assert.throws(()=>runner.resume(job.id,true),/preview.*thay đổi/i);assert.equal(store.getJob(job.id).status,'awaiting_approval');}finally{store.close();rmSync(dir,{recursive:true,force:true});}
});
