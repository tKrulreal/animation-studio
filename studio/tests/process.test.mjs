import {test} from 'node:test';import assert from 'node:assert/strict';
import {runProcess, codexEnvironment, retryTransient} from '../process.mjs';
test('runner captures success, rejects failure, times out and cancels',async()=>{
  assert.equal((await runProcess(process.execPath,['-e','console.log("ok")'])).stdout.trim(),'ok');
  await assert.rejects(runProcess(process.execPath,['-e','process.exit(2)']));
  await assert.rejects(runProcess(process.execPath,['-e','setInterval(()=>{},1000)'],{timeout:100}),/quá thời gian/);
  const c=new AbortController();setTimeout(()=>c.abort(),100);
  await assert.rejects(runProcess(process.execPath,['-e','setInterval(()=>{},1000)'],{signal:c.signal}),/đã hủy/);
});
test('transient errors retry once, cancellation and permanent failures do not retry',async()=>{
  let attempts=0;assert.equal(await retryTransient(async()=>{attempts++;if(attempts===1)throw new Error('ECONNRESET');return 42;}),42);assert.equal(attempts,2);
  attempts=0;await assert.rejects(retryTransient(async()=>{attempts++;throw new Error('login required');}));assert.equal(attempts,1);
  const c=new AbortController();c.abort();attempts=0;await assert.rejects(retryTransient(async()=>{attempts++;return 1;},{signal:c.signal}));assert.equal(attempts,0);
});
test('Codex child has no paid API credentials or alternative API endpoints',()=>{
  const env=codexEnvironment({PATH:'test',OPENAI_API_KEY:'secret',CODEX_API_KEY:'secret',OPENAI_BASE_URL:'https://bad',AZURE_OPENAI_API_KEY:'bad',CODEX_ACCESS_TOKEN:'bad'});
  assert.equal(env.PATH,'test');for(const key of ['OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL','AZURE_OPENAI_API_KEY','CODEX_ACCESS_TOKEN'])assert.equal(env[key],undefined);
});
