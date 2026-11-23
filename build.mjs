import {readFile,writeFile} from 'node:fs/promises';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');
const source=await read('index.html');
const css=await read('src/styles.css');
const modules=await Promise.all(['core','examples','graph','main'].map(name=>read('src/'+name+'.mjs')));
const script=modules.map(code=>code.replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')).join('\n');
const output=source.replace('<link rel="stylesheet" href="src/styles.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="src/main.mjs"></script>',()=>'<script type="module">'+script+'</script>');
await writeFile(new URL('AutomataLab.html',import.meta.url),output);
console.log('Wrote AutomataLab.html. Open it in a browser for offline use.');