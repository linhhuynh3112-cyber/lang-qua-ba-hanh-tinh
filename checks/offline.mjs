import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const path='dist/offline.js',src=readFileSync(path,'utf8');
const files=readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile())
 .map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/')).filter(file=>file!==path).sort();
const hashes=Object.fromEntries(files.map(file=>[
 file.slice('dist/'.length),'sha256-'+createHash('sha256').update(readFileSync(file)).digest('base64')
]));
// Changing only the worker must also produce a separate installation cache.
const template=src.replace(/const version=[\s\S]*?const scope=/,'const scope=');
const index=JSON.stringify(hashes,null,1);
const version=createHash('sha256').update(template).update(index).digest('hex').slice(0,16);
const result=template.replace('const scope=',()=>
 "const version='"+version+"';\nconst assets="+index+";\nconst scope=");
if(process.argv.includes('--check')){
 if(result!==src)throw Error('Run node checks/offline.mjs to refresh the offline cache.');
}else writeFileSync(path,result);
