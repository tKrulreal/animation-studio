let token='';
export function setToken(value:string){token=value;}
export async function api(url:string,method='GET',data?:unknown){const r=await fetch('/api'+url,{method,headers:method==='GET'?{}:{'Content-Type':'application/json','X-Studio-Token':token},...(data===undefined?{}:{body:JSON.stringify(data)})});const body=await r.json();if(!r.ok)throw new Error(body.error??'Không thể kết nối Studio.');return body;}
