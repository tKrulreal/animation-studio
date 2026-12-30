import http from 'node:http';import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';import {execFile} from 'node:child_process';import {pathToFileURL} from 'node:url';
import {ROOT,styles,characters,VOICES,PROPS,ACTIONS,check,inside,identifier,validateProject,validateStory,hash} from './domain.mjs';
import {Store} from './store.mjs';import {Runner} from './runner.mjs';import {authStatus} from './codex.mjs';import {runProcess} from './process.mjs';import {imageProviders} from './image-providers.mjs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4','.srt':'text/plain; charset=utf-8','.wasm':'application/wasm'};
const send=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
async function body(req){let chunks=[],length=0;for await(const chunk of req){length+=chunk.length;if(length>29_000_000)throw new Error('File vượt giới hạn 20 MB.');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString()||'{}');}
async function file(req,res,target,attachment=false){
  const stat=await fsp.stat(target);check(stat.isFile(),'Không phải file.');const size=stat.size;
  const headers={'Content-Type':types[path.extname(target).toLowerCase()]??'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
  if(attachment)headers['Content-Disposition']=`attachment; filename="${path.basename(target)}"`;
  const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range??'');
  if(req.headers.range&&!match){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}
  if(match){const start=Number(match[1]),end=match[2]?Math.min(size-1,Number(match[2])):size-1;if(start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});fs.createReadStream(target,{start,end}).pipe(res);}else{res.writeHead(200,{...headers,'Content-Length':size});fs.createReadStream(target).pipe(res);}
}
export function createStudioServer({store,runner,onShutdown}){
  const token=randomBytes(32).toString('hex');
  function editable(id){const p=store.getProject(id);check(p,'Không tìm thấy project.');check(!store.listJobs().some(j=>j.projectId===id&&['queued','running','cancelling'].includes(j.status)),'Đang xử lý project. Hủy hoặc chờ tác vụ xong để sửa.');return p;}
  function cancelWaiting(id){for(const j of store.listJobs())if(j.projectId===id&&j.status==='awaiting_approval')runner.cancel(j.id);}
  return http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'");
    const port=serverPort(req);const allowed=[`127.0.0.1:${port}`,`localhost:${port}`];
    if(!allowed.includes(req.headers.host)||req.headers.origin&&!allowed.some(h=>req.headers.origin===`http://${h}`)){send(res,403,{error:'Yêu cầu phải đến từ dashboard localhost.'});return;}
    if(!['GET','HEAD'].includes(req.method)&&req.headers['x-studio-token']!==token){send(res,403,{error:'Thiếu quyền của phiên dashboard. Tải lại trang.'});return;}
    try{
      const url=new URL(req.url,`http://${req.headers.host}`);const route=decodeURIComponent(url.pathname);check(!route.includes('\0')&&!route.includes('\\'),'Đường dẫn không hợp lệ.');
      if(req.method==='GET'&&route==='/api/health'){send(res,200,{app:'animation-studio',version:'0.2.0'});return;}
      if(req.method==='POST'&&route==='/api/shutdown'){check(onShutdown,'Không thể dừng phiên này qua HTTP.');send(res,200,{stopping:true});setTimeout(onShutdown,50);return;}
      if(req.method==='GET'&&route==='/api/bootstrap'){send(res,200,{token,styles,characters,voices:VOICES,props:PROPS,actions:ACTIONS,imageProviders,auth:await authStatus(),version:'0.2.0'});return;}
      if(req.method==='GET'&&route==='/api/auth'){send(res,200,await authStatus());return;}
      if(req.method==='GET'&&route==='/api/state'){send(res,200,{projects:store.listProjects(),jobs:store.listJobs(),assets:store.listAssets()});return;}
      if(req.method==='POST'&&route==='/api/projects'){const config=validateProject(await body(req));send(res,201,store.createProject(config));return;}
      let m=route.match(/^\/api\/projects\/([\w-]+)$/);
      if(m&&req.method==='GET'){
        const p=store.getProject(m[1]);check(p,'Không tìm thấy project.');let film=null;try{film=JSON.parse(await fsp.readFile(path.join(ROOT,'episodes',p.id,'film.json'),'utf8'));if(film.sourceRevision!==p.revision)film=null;}catch{}
        send(res,200,{...p,film,previewReady:p.previewRevision===p.revision,finalReady:p.finalRevision===p.revision});return;
      }
      if(m&&req.method==='PUT'){
        const p=editable(m[1]),input=await body(req);const config=validateProject(input.config??p.config);
        const story=input.story===null?null:input.story?validateStory(input.story):config.idea!==p.config.idea||config.script!==p.config.script?null:p.story;
        send(res,200,store.updateProject(p.id,{config,story,revision:p.revision+1,archived:Boolean(input.archived)}));return;
      }
      m=route.match(/^\/api\/projects\/([\w-]+)\/(generate|regenerate-scene|open-output)$/);
      if(m&&req.method==='POST'){
        const p=store.getProject(m[1]);check(p,'Không tìm thấy project.');const input=await body(req);
        if(m[2]==='open-output'){const folder=path.join(ROOT,'output',p.id);await fsp.mkdir(folder,{recursive:true});execFile('explorer.exe',[folder],{windowsHide:true},()=>{});send(res,200,{opened:true});return;}
        editable(p.id);check(p.config.idea||p.config.script||p.story,'Nhập ý tưởng hoặc kịch bản trước.');cancelWaiting(p.id);
        const extra={};if(m[2]==='regenerate-scene'){identifier(input.sceneId);check(p.story?.scenes.some(s=>s.scene_id===input.sceneId),'Cảnh không tồn tại.');check(typeof input.instruction==='string'&&input.instruction.length<=2000,'Yêu cầu sửa cảnh tối đa 2000 ký tự.');extra.sceneId=input.sceneId;extra.instruction=input.instruction;}
        const j=store.enqueue(p.id,m[2]==='generate'?'generate':'regenerate-scene',extra);runner.kick();send(res,202,j);return;
      }
      m=route.match(/^\/api\/projects\/([\w-]+)\/files\/([^/]+)$/);
      if(m&&req.method==='GET'){check(store.getProject(m[1]),'Không tìm thấy project.');check(/^(?:final\.mp4|preview\.mp4|captions\.srt|qa\.json|metadata\.json|s\d{2}\.png)$/.test(m[2]),'File không được phép truy cập.');await file(req,res,path.join(ROOT,'output',m[1],m[2]),url.searchParams.has('download'));return;}
      m=route.match(/^\/api\/jobs\/([\w-]+)\/(events|cancel|resume|approve)$/);
      if(m){if(m[2]==='events'&&req.method==='GET'){send(res,200,store.events(m[1]));return;}if(req.method==='POST'){let job;if(m[2]==='cancel')job=runner.cancel(m[1]);else if(['resume','approve'].includes(m[2]))job=runner.resume(m[1],m[2]==='approve');else throw new Error('Thao tác không hợp lệ.');send(res,200,job);return;}}
      if(route==='/api/assets'&&req.method==='POST'){
        const input=await body(req);check(['image','music','sfx'].includes(input.kind),'Loại asset không hợp lệ.');
        check(typeof input.name==='string'&&input.name.length>0&&input.name.length<=140,'Tên file tối đa 140 ký tự.');check(typeof input.rights==='string'&&input.rights.trim().length>=8&&input.rights.length<=1500,'Ghi nguồn và quyền sử dụng (ít nhất 8 ký tự).');
        const ext=path.extname(input.name).toLowerCase();check((input.kind==='image'?['.png','.jpg','.jpeg','.webp']:['.wav','.mp3','.m4a','.ogg']).includes(ext),'Định dạng file chưa hỗ trợ.');
        check(typeof input.base64==='string'&&/^[a-zA-Z0-9+/=\r\n]+$/.test(input.base64),'File không hợp lệ.');const bytes=Buffer.from(input.base64,'base64');check(bytes.length>0&&bytes.length<=20_000_000,'File phải từ 1 byte đến 20 MB.');
        const id=`a-${randomUUID()}`;const src=`assets/imported/${id}${ext}`,target=inside(path.join(ROOT,'public'),src);await fsp.mkdir(path.dirname(target),{recursive:true});await fsp.writeFile(target,bytes,{flag:'wx'});
        try{const probe=JSON.parse((await runProcess('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-format_whitelist','wav,mp3,mov,ogg,png_pipe,jpeg_pipe,webp_pipe','-show_streams','-show_format','-of','json',target],{timeout:15000})).stdout);const s=probe.streams.find(s=>s.codec_type===(input.kind==='image'?'video':'audio'));check(s,'File không chứa ảnh/âm thanh như đã chọn.');if(input.kind==='image')check(['png','mjpeg','webp'].includes(s.codec_name)&&s.width<=8192&&s.height<=8192&&s.width*s.height<=20000000,'Ảnh phải là PNG/JPEG/WebP tối đa 20 megapixel.');else check(Number(probe.format.duration)<=600,'Âm thanh tối đa 10 phút.');const asset=store.addAsset({id,name:input.name,kind:input.kind,src,rights:input.rights.trim(),sha256:hash(bytes),bytes:bytes.length,duration:Number(probe.format.duration)||null,createdAt:new Date().toISOString()});send(res,201,asset);}catch(e){await fsp.unlink(target).catch(()=>{});throw e;}return;
      }
      if(req.method==='GET'&&/^\/(assets\/(imported|sfx)\/|episodes\/p-[\w-]+\/)/.test(route)){await file(req,res,inside(path.join(ROOT,'public'),route.slice(1)));return;}
      if(req.method==='GET'&&!route.startsWith('/api/')){const relative=route==='/'?'index.html':route.slice(1);await file(req,res,inside(path.join(ROOT,'dashboard/dist'),relative));return;}
      send(res,404,{error:'Không tìm thấy chức năng.'});
    }catch(error){if(!res.headersSent)send(res,error.code==='ENOENT'?404:400,{error:String(error.message).slice(0,2400)});else res.destroy();}
  });
}
function serverPort(req){return req.socket.localPort;}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const store=new Store(path.join(ROOT,'studio-data/studio.sqlite'));const runner=new Runner(store);const server=createStudioServer({store,runner,onShutdown:()=>void stop()});
  server.listen(Number(process.env.STUDIO_PORT??3210),'127.0.0.1',()=>{console.log(`Animation Studio: http://127.0.0.1:${server.address().port}`);runner.kick();});
  let stopping=false;const stop=async()=>{if(stopping)return;stopping=true;runner.stopping=true;if(runner.active)runner.active.controller.abort();server.close();while(runner.active)await new Promise(r=>setTimeout(r,100));store.close();process.exit(0);};process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
