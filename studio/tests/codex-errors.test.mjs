import {test} from 'node:test';import assert from 'node:assert/strict';import {codexErrorMessage} from '../codex.mjs';
test('quota/auth errors from official JSONL get actionable messages without treating other events as logs',()=>{
  assert.match(codexErrorMessage({type:'error',message:'You have hit your usage limit'}),/hạn mức/);
  assert.match(codexErrorMessage({type:'turn.failed',error:{message:'Unauthorized: sign in required'}}),/codex login/);
  assert.match(codexErrorMessage({type:'error',message:'ECONNRESET'}),/ECONNRESET/);
  assert.equal(codexErrorMessage({type:'item.completed',item:{type:'reasoning',text:'[ignored]'}}),null);
});
