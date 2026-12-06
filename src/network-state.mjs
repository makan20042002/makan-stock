import fs from 'node:fs';import path from 'node:path';
export function clearStoppedNetworkMarker(data){const file=path.join(data,'running.json');if(!fs.existsSync(file))return;let r;try{r=JSON.parse(fs.readFileSync(file,'utf8'))}catch{throw Error('Unreadable running.json; ask the administrator to inspect it before starting')}
if(!Number.isInteger(r.pid)||r.pid<=0)throw Error('Invalid server process marker');
try{process.kill(r.pid,0)}catch(e){if(e.code!=='ESRCH')throw e;fs.unlinkSync(file);return}
throw Error('Stop the active server with Stop-AnbarOne.cmd before starting network mode');}
