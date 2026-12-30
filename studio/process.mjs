import {spawn,execFile} from 'node:child_process';
import {ROOT} from './domain.mjs';
export function codexEnvironment(source=process.env){const env={...source};for(const key of Object.keys(env))if(/^(OPENAI_|AZURE_OPENAI_|CODEX_API_KEY$|CODEX_ACCESS_TOKEN$)/i.test(key))delete env[key];return env;}
export async function retryTransient(work,{signal,onRetry=()=>{}}={}){
  if(signal?.aborted)throw new Error('Tác vụ đã hủy.');
  try{return await work();}catch(error){if(signal?.aborted||!/(ECONNRESET|ETIMEDOUT|EAI_AGAIN|temporar|503)/i.test(String(error.message)))throw error;onRetry();await new Promise(r=>setTimeout(r,500));if(signal?.aborted)throw new Error('Tác vụ đã hủy.');return work();}
}
export function runProcess(bin,args,{signal,timeout=60000,cwd=ROOT,env=process.env,input,onLine,maxOutput=2_000_000}={}){
  return new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(new Error('Tác vụ đã hủy.'));return;}
    const child=spawn(bin,args,{cwd,env,windowsHide:true,shell:false,stdio:['pipe','pipe','pipe']});
    let stdout='',stderr='',lines='',reason=null,closed=false;
    const stop=message=>{if(closed||reason)return;reason=message;if(process.platform==='win32'&&child.pid)execFile('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{windowsHide:true},()=>{});else child.kill('SIGKILL');};
    const abort=()=>stop('Tác vụ đã hủy.');signal?.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(()=>stop('Tác vụ quá thời gian cho phép.'),timeout);
    child.stdout.on('data',chunk=>{stdout=(stdout+chunk).slice(-maxOutput);if(onLine){lines+=chunk;let end;while((end=lines.indexOf('\n'))>=0){onLine(lines.slice(0,end));lines=lines.slice(end+1);}}});
    child.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-maxOutput);});
    const finish=(error)=>{closed=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);if(error)reject(error);else if(reason)reject(new Error(reason));else resolve({stdout,stderr});};
    child.on('error',error=>finish(new Error(`Không khởi động được ${bin}: ${error.code??'lỗi'}`)));
    child.on('close',code=>{if(closed)return;finish(reason?new Error(reason):code===0?null:new Error(`Tiến trình ${bin} kết thúc với mã ${code}. ${stderr.slice(-1600).replace(/Bearer\s+\S+/gi,'Bearer [hidden]')}`));});
    child.stdin.on('error',()=>{});child.stdin.end(input??'');
  });
}
