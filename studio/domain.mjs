import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const styles=JSON.parse(fs.readFileSync(path.join(ROOT,'shared/styles.json'),'utf8'));
export const characters=JSON.parse(fs.readFileSync(path.join(ROOT,'shared/characters.json'),'utf8'));
export const VOICES=['Anh Khôi','Minh Quân','Mỹ Duyên'];
export const ACTIONS=['discover','conflict','attempt','realize','resolve'];
export const PROPS=['plant','book','clock','umbrella','coin','heart','ticket','cup','star','bag'];
export function check(ok,message){if(!ok)throw new Error(message);}
export function inside(root,relative){
  check(typeof relative==='string'&&!/^(?:[a-z]:|[\\/])/i.test(relative),'Đường dẫn tuyệt đối không được phép.');
  const target=path.resolve(root,relative.replaceAll('\\','/'));
  check(target.startsWith(path.resolve(root)+path.sep),'Đường dẫn vượt phạm vi cho phép.');return target;
}
export function hash(value){return createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');}
export function verifyPeak(value,silent=false){const n=Number(value);check((silent&&value==='-inf')||(Number.isFinite(n)&&n<=-.8),'Audio vượt giới hạn true peak hoặc không đo được.');return true;}
export function parseLoudness(output){const matches=output.match(/\{\s*"input_i"\s*:[\s\S]*?\}/g);check(matches?.length,'Không đọc được báo cáo loudness FFmpeg.');return JSON.parse(matches.at(-1));}
export function identifier(value){check(typeof value==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(value),'ID không hợp lệ.');return value;}
function text(value,max,label,fallback=''){const v=value??fallback;check(typeof v==='string'&&v.length<=max,`${label}: tối đa ${max} ký tự.`);return v.trim();}
function number(value,min,max,fallback){const n=value??fallback;check(typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max,'Giá trị số ngoài giới hạn.');return n;}
function track(value,enabled,volume){check(value===undefined||(value&&typeof value==='object'),'Lớp âm thanh không hợp lệ.');return {enabled:value?.enabled===undefined?enabled:Boolean(value.enabled),volume:number(value?.volume,0,1.5,volume),fadeIn:number(value?.fadeIn,0,5,.15),fadeOut:number(value?.fadeOut,0,5,.4)};}
export function validateProject(data){
  check(data&&typeof data==='object','Project không hợp lệ.');
  const style=data.style??'2d-cartoon';check(styles.some(s=>s.id===style&&s.status==='ready'),'Style này chưa được triển khai.');
  check(['9:16','16:9','1:1'].includes(data.ratio??'9:16'),'Tỷ lệ video không hợp lệ.');
  check((data.language??'vi')==='vi','Hiện chỉ có giọng Việt local.');
  check(VOICES.includes(data.voice??VOICES[0]),'Giọng đọc chưa được hỗ trợ.');
  check(['automatic','assisted'].includes(data.mode??'assisted'),'Chế độ không hợp lệ.');
  const music=track(data.audio?.music,false,.2);
  const assetId=data.audio?.music?.assetId??null;if(assetId!==null)identifier(assetId);
  if(music.enabled)check(assetId,'Chưa chọn file nhạc có quyền sử dụng trong thư viện.');
  return {title:text(data.title,140,'Tiêu đề','Video mới'),idea:text(data.idea,12000,'Ý tưởng'),script:text(data.script,12000,'Kịch bản'),style,duration:number(data.duration,15,90,40),ratio:data.ratio??'9:16',language:'vi',voice:data.voice??VOICES[0],mode:data.mode??'assisted',subtitles:data.subtitles!==false,audio:{voice:track(data.audio?.voice,true,.9),sfx:track(data.audio?.sfx,true,.6),music:{...music,assetId,loop:data.audio?.music?.loop!==false,duck:data.audio?.music?.duck!==false}}};
}
export function validateStory(data){
  check(data&&Array.isArray(data.scenes)&&data.scenes.length>0&&data.scenes.length<=10,'Storyboard cần 1–10 cảnh.');
  const seen=new Set();const scenes=data.scenes.map((s,i)=>{
    const id=identifier(s.scene_id??`s${String(i+1).padStart(2,'0')}`);check(!seen.has(id),'ID cảnh bị trùng.');seen.add(id);
    check(ACTIONS.includes(s.action),'Hành động chưa có trong template.');check(PROPS.includes(s.prop),'Đạo cụ chưa có trong template.');
    check(['happy','focused','surprised','annoyed','idea','suspicious'].includes(s.expression),'Biểu cảm chưa hỗ trợ.');
    check(['wide','close','pan'].includes(s.camera),'Camera không hợp lệ.');check(['cut','fade','slide'].includes(s.transition),'Transition không hợp lệ.');
    check(Array.isArray(s.lines)&&s.lines.length>0&&s.lines.length<=6,'Mỗi cảnh cần 1–6 câu.');
    const lines=s.lines.map(l=>{check(['narrator','ti','bong'].includes(l.speaker),'Nhân vật chưa có trong thư viện.');const value=text(l.text,300,'Lời thoại');check(value,'Lời thoại không được rỗng.');return {speaker:l.speaker,text:value};});
    const assetId=s.backgroundAssetId??null;if(assetId!==null)identifier(assetId);
    const sfxId=s.sfxAssetId??null;if(sfxId!==null)identifier(sfxId);
    return {scene_id:id,label:text(s.label,80,'Nhãn cảnh'),visual:text(s.visual,500,'Hình ảnh'),action:s.action,prop:s.prop,expression:s.expression,camera:s.camera,transition:s.transition,backgroundAssetId:assetId,sfxAssetId:sfxId,lines};
  });
  check(scenes.reduce((n,s)=>n+s.lines.reduce((a,l)=>a+l.text.length,0),0)<=6000,'Kịch bản quá dài cho Shorts.');
  return {title:text(data.title,140,'Tiêu đề'),scenes};
}
export function dimensions(ratio){return ratio==='16:9'?[1920,1080]:ratio==='1:1'?[1080,1080]:[1080,1920];}
