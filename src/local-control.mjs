// Local process control only. HTTPS peers are pinned before any HTTP headers,
// including the shutdown secret, are sent. Remote UI keeps normal TLS validation.
import http from 'node:http';import https from 'node:https';
export function localControl(r,route,method='GET'){
 if(!['/api/health','/api/shutdown'].includes(route)||!Number.isInteger(r.port)||r.port<1||r.port>65535)throw Error('Invalid local control endpoint');
 const secure=r.scheme==='https';if(secure&&!/^[a-fA-F0-9:]{64,95}$/.test(r.fingerprint||''))throw Error('Network marker has no certificate fingerprint');
 return new Promise((resolve,reject)=>{const req=(secure?https:http).request({host:'127.0.0.1',port:r.port,path:route,method,agent:false,...(secure?{rejectUnauthorized:false}:{}),headers:{connection:'close',...(method==='POST'?{'x-stop-secret':r.secret}:{})}},res=>{let body='';res.on('data',x=>body+=x);res.on('end',()=>{try{resolve({ok:res.statusCode===200,status:res.statusCode,body:JSON.parse(body)})}catch(e){reject(e)}})});req.setTimeout(3000,()=>req.destroy(Error('Local server timeout')));req.on('error',reject);
 if(secure)req.on('socket',socket=>socket.once('secureConnect',()=>{const expected=r.fingerprint.replaceAll(':','').toUpperCase(),actual=(socket.getPeerCertificate().fingerprint256||'').replaceAll(':','').toUpperCase();if(actual!==expected){req.destroy(Error('Local server certificate changed'));return}req.end()}));else req.end();
 });
}
