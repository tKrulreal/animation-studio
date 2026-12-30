import {defineConfig,type ProxyOptions} from 'vite';
// Dev-only same-origin proxy. Production is served directly by the loopback backend.
const local:ProxyOptions={target:'http://127.0.0.1:3210',changeOrigin:true,configure(proxy){proxy.on('proxyReq',req=>{if(req.getHeader('origin'))req.setHeader('origin','http://127.0.0.1:3210');});}};
export default defineConfig({root:'dashboard',base:'/',publicDir:false,build:{outDir:'dist',emptyOutDir:true},server:{host:'127.0.0.1',port:3211,proxy:{'/api':local,'/episodes':local,'/assets/imported':local,'/assets/sfx':local}}});
