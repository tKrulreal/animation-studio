import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {check, identifier} from './domain.mjs';
const now=()=>new Date().toISOString();
const parse=r=>r?JSON.parse(r.data):null;
export class Store{
  constructor(file){
    mkdirSync(path.dirname(file),{recursive:true});this.db=new DatabaseSync(file);
    this.db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY AUTOINCREMENT,job_id TEXT NOT NULL,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY,data TEXT NOT NULL);');
    for(const job of this.listJobs())if(['running','cancelling'].includes(job.status))this.updateJob(job.id,{status:'interrupted',error:'Studio đã dừng giữa chừng. Bấm Tiếp tục để chạy lại bước đang dang dở.'});
  }
  close(){this.db.close();}
  listProjects(){return this.db.prepare('SELECT data FROM projects ORDER BY rowid DESC').all().map(parse);}
  getProject(id){return parse(this.db.prepare('SELECT data FROM projects WHERE id=?').get(identifier(id)));}
  createProject(config){const p={id:`p-${randomUUID()}`,config,story:null,revision:1,createdAt:now(),updatedAt:now()};this.db.prepare('INSERT INTO projects VALUES(?,?)').run(p.id,JSON.stringify(p));return p;}
  updateProject(id,patch){const p=this.getProject(id);check(p,'Không tìm thấy project.');const next={...p,...patch,id,updatedAt:now()};this.db.prepare('UPDATE projects SET data=? WHERE id=?').run(JSON.stringify(next),id);return next;}
  listJobs(){return this.db.prepare('SELECT data FROM jobs ORDER BY rowid DESC').all().map(parse);}
  getJob(id){return parse(this.db.prepare('SELECT data FROM jobs WHERE id=?').get(identifier(id)));}
  enqueue(projectId,kind='generate',extra={}){check(this.getProject(projectId),'Project không tồn tại.');check(!this.listJobs().some(j=>j.projectId===projectId&&['queued','running','awaiting_approval'].includes(j.status)),'Project đang có tác vụ. Hãy hủy hoặc duyệt tác vụ đó trước.');const j={id:`j-${randomUUID()}`,projectId,kind,status:'queued',stage:'queued',progress:0,createdAt:now(),updatedAt:now(),...extra};this.db.prepare('INSERT INTO jobs VALUES(?,?)').run(j.id,JSON.stringify(j));return j;}
  updateJob(id,patch){const j=this.getJob(id);check(j,'Không tìm thấy tác vụ.');const next={...j,...patch,id,updatedAt:now()};this.db.prepare('UPDATE jobs SET data=? WHERE id=?').run(JSON.stringify(next),id);return next;}
  event(id,message,details={}){this.db.prepare('INSERT INTO events(job_id,data) VALUES(?,?)').run(id,JSON.stringify({at:now(),message,...details}));}
  events(id){return this.db.prepare('SELECT data FROM events WHERE job_id=? ORDER BY seq DESC LIMIT 150').all(identifier(id)).map(parse).reverse();}
  listAssets(){return this.db.prepare('SELECT data FROM assets ORDER BY rowid DESC').all().map(parse);}
  asset(id){return parse(this.db.prepare('SELECT data FROM assets WHERE id=?').get(identifier(id)));}
  addAsset(asset){this.db.prepare('INSERT INTO assets VALUES(?,?)').run(asset.id,JSON.stringify(asset));return asset;}
}
