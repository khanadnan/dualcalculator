import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('dist'),port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.xml':'application/xml','.txt':'text/plain','.svg':'image/svg+xml'};
createServer(async(req,res)=>{let p;try{p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=resolve(root,'.'+p);if(file!==root&&!file.startsWith(root+sep))throw Error('Invalid path');if(p==='/')file=resolve(root,'index.html');else if(!extname(file))file=file.replace(/\/$/,'')+'.html';const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await readFile(resolve(root,'404.html')))}}).listen(port,'0.0.0.0',()=>console.log('DuoCalc preview: http://localhost:'+port));
