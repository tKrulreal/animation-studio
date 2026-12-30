import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import path from 'node:path';
import {Store} from '../store.mjs';import {createStudioServer} from '../server.mjs';
test('HTTP service blocks foreign origin/CSRF, validates mutations and serves persistent state',async()=>{
  const folder=mkdtempSync(path.join(process.cwd(),'tools/tmp/http-test-'));const store=new Store(path.join(folder,'db.sqlite'));
  const runner={kick(){},cancel(){},resume(){}};const server=createStudioServer({store,runner});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}`;
  try{
    assert.equal((await fetch(base+'/api/state',{headers:{Origin:'https://evil.test'}})).status,403);
    assert.equal((await fetch(base+'/api/projects',{method:'POST',body:'{}'})).status,403);
    const boot=await (await fetch(base+'/api/bootstrap')).json();
    const headers={'Content-Type':'application/json','X-Studio-Token':boot.token,Origin:base};
    const created=await fetch(base+'/api/projects',{method:'POST',headers,body:JSON.stringify({idea:'Hạt mầm',style:'paper-cutout'})});assert.equal(created.status,201);
    const p=await created.json();assert.ok(p.id);
    const bad=await fetch(base+'/api/assets',{method:'POST',headers,body:JSON.stringify({name:'bad.exe',kind:'music',rights:'my own',base64:'ZGF0YQ=='})});assert.equal(bad.status,400);
    const playlist=await fetch(base+'/api/assets',{method:'POST',headers,body:JSON.stringify({name:'playlist.mp3',kind:'sfx',rights:'test fixture only',base64:Buffer.from('#EXTM3U\n#EXT-X-TARGETDURATION:3\nhttp://127.0.0.1:9/no-audio\n').toString('base64')})});assert.equal(playlist.status,400);assert.equal(store.listAssets().length,0);
    assert.equal((await fetch(base+'/api/projects/'+p.id,{method:'PUT',headers,body:JSON.stringify({config:{...p.config,style:'oil-painting'}})})).status,400);
    assert.equal((await (await fetch(base+'/api/state')).json()).projects.length,1);
    assert.equal((await fetch(base+'/api/projects/'+p.id+'/files/nope.txt')).status,400);
  }finally{await new Promise(r=>server.close(r));store.close();rmSync(folder,{recursive:true,force:true});}
});
