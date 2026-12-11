import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=createHash('sha256');
const files=readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile()&&f.name!=='offline.js')
 .map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/')).sort();
for(const file of files)hash.update(file).update(readFileSync(file));
const name='lang-ba-hanh-tinh-'+hash.digest('hex').slice(0,14);
const assets=['./',...files.map(f=>f.replace(/^dist\//,'./'))];
const path='dist/offline.js',src=readFileSync(path,'utf8');
const result=src.replace(/const cacheName=[\s\S]*?const scope=/,
 "const cacheName='"+name+"';\nconst assets="+JSON.stringify(assets,null,1)+";\nconst scope=");
if(process.argv.includes('--check')){
 if(result!==src)throw Error('Run node checks/offline.mjs to refresh the offline cache.');
}else writeFileSync(path,result);
