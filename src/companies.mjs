import fs from 'node:fs';import path from 'node:path';import {randomUUID} from 'node:crypto';
export function companyRoot(root){return path.join(root,'data','companies')}
export function companyData(root,id='default'){
 if(id==='default')return path.join(root,'data');
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))throw Error('Invalid company workspace ID');
 const parent=companyRoot(root),target=path.join(parent,id);
 if(!fs.existsSync(target))throw Error('Company workspace not found');
 const actual=fs.realpathSync(target),expected=path.resolve(parent)+path.sep;
 if(!actual.toLowerCase().startsWith(expected.toLowerCase()))throw Error('Company directory escapes workspace');
 return target
}
export function listCompanies(root){const parent=companyRoot(root);return [{id:'default',name:'شرکت اصلی / Main company'},...(fs.existsSync(parent)?fs.readdirSync(parent,{withFileTypes:true}).filter(d=>d.isDirectory()&&/^[a-f0-9-]{36}$/i.test(d.name)).map(d=>{const dir=companyData(root,d.name);let name=d.name;try{name=fs.readFileSync(path.join(dir,'company-name.txt'),'utf8').trim().slice(0,100)}catch{}return {id:d.name,name}}):[])]}
export function createCompany(root,name){name=String(name||'').trim();if(!name||name.length>100||/[\r\n\0]/.test(name))throw Error('Company name: 1–100 characters');const id=randomUUID(),parent=companyRoot(root);fs.mkdirSync(parent,{recursive:true});const dir=path.join(parent,id);fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'company-name.txt'),name,'utf8');return {id,name,data:companyData(root,id)}}
