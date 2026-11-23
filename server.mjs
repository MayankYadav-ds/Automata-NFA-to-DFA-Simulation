import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files=new Map([
  ['/',['index.html','text/html']],
  ...['main','core','graph','examples'].map(s=>['/src/'+s+'.mjs',['src/'+s+'.mjs','text/javascript']]),
  ['/src/styles.css',['src/styles.css','text/css']]
]);
const port=Number(process.env.AUTOMATALAB_PORT ?? 4173);
createServer(async (req,res)=>{
  const file=files.get(req.url.split('?')[0]);
  if(!file){res.writeHead(404).end();return;}
  try{
    const data=await readFile(new URL(file[0],import.meta.url));
    res.writeHead(200,{'Content-Type':file[1]+'; charset=utf-8'}).end(data);
  }catch{res.writeHead(500).end('Could not load application file.');}
}).listen(port,'127.0.0.1',()=>console.log('AutomataLab is running at http://127.0.0.1:'+port));