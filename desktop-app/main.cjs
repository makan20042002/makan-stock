const {app,BrowserWindow,Menu,dialog,shell}=require('electron');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync,spawn}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const dataRoot=path.join(root,'data');fs.mkdirSync(dataRoot,{recursive:true});
app.setName('MAKAN STOCK');app.setPath('userData',path.join(dataRoot,'desktop'));
app.setAppUserModelId('tech.makanlab.stock');
const desktopMarker=path.join(dataRoot,'desktop','main.json');
const windows=new Map(),servers=new Map();let quitting=false;
const companyArg=args=>{let value=args.find(a=>a.startsWith('--company='))?.slice(10);let at=args.indexOf('--company');if(!value&&at>=0)value=args[at+1];value=value||'default';if(!/^(default|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i.test(value))throw Error('Invalid company ID');return value};
const dataFor=id=>id==='default'?dataRoot:path.join(dataRoot,'companies',id);
const node=path.join(root,'runtime','node.exe'),launcher=path.join(root,'src','launcher.mjs');
const run=args=>execFileSync(node,[launcher,...args],{cwd:root,windowsHide:true,stdio:'ignore',timeout:25000});
const safeExternal=url=>{try{const u=new URL(url);if(u.protocol==='https:'&&!u.username&&!u.password)shell.openExternal(u.href);else if(u.protocol==='mailto:'&&u.pathname==='makan20042002@gmail.com')shell.openExternal(u.href)}catch{}};
function windowFor(url,id,parent){
 const origin=new URL(url).origin,win=new BrowserWindow({width:1360,height:900,minWidth:720,minHeight:560,title:'برنامه انبارداری ماکان — MAKAN STOCK',icon:path.join(root,'dist','icon.ico'),show:false,backgroundColor:'#f4f7f6',...(parent?{parent}:{}),webPreferences:{partition:'persist:makan-'+id,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,plugins:true}});
 const ses=win.webContents.session;
 ses.setPermissionCheckHandler((_wc,permission,requestingOrigin)=>requestingOrigin===origin&&permission==='media');
 ses.setPermissionRequestHandler((wc,permission,callback,details)=>{if(permission!=='media'||new URL(wc.getURL()).origin!==origin||details.mediaTypes?.some(t=>t!=='video'))return callback(false);dialog.showMessageBox(win,{type:'question',buttons:['اجازه / Allow','لغو / Cancel'],defaultId:1,cancelId:1,title:'اسکن بارکد / Barcode scan',message:'اجازه استفاده از دوربین برای اسکن بارکد؟\nAllow the camera for barcode scanning?'}).then(r=>callback(r.response===0)).catch(()=>callback(false))});
 win.webContents.on('will-attach-webview',e=>e.preventDefault());
 win.webContents.on('will-navigate',(event,target)=>{if(new URL(target).origin!==origin){event.preventDefault();safeExternal(target)}});
 win.webContents.setWindowOpenHandler(({url:target})=>{try{const u=new URL(target);if(u.origin===origin&&['/manual-fa.pdf','/network-guide-fa.pdf'].includes(u.pathname))windowFor(target,id,win);else safeExternal(target)}catch{}return {action:'deny'}});
 if(!ses.makanDownloads){ses.makanDownloads=true;ses.on('will-download',(_event,item)=>item.setSaveDialogOptions({defaultPath:path.join(app.getPath('downloads'),path.basename(item.getFilename()))}))}
 win.once('ready-to-show',()=>{if(process.env.MAKAN_DESKTOP_QA!=='1')win.show()});
 win.webContents.on('did-fail-load',(_e,code,description,validatedURL,isMainFrame)=>{if(isMainFrame&&code!==-3)dialog.showErrorBox('MAKAN STOCK','بارگذاری برنامه انجام نشد. برنامه را ببندید و دوباره اجرا کنید.\n'+description)});
 if(process.env.MAKAN_DESKTOP_QA==='1'&&['/manual-fa.pdf','/network-guide-fa.pdf'].includes(new URL(url).pathname))win.webContents.once('did-finish-load',()=>setTimeout(async()=>{try{fs.writeFileSync(path.join(dataRoot,'desktop-guide-qa.json'),JSON.stringify({url:win.webContents.getURL(),contentType:await win.webContents.executeJavaScript('document.contentType')}));fs.writeFileSync(path.join(dataRoot,'desktop-guide-qa.png'),(await win.webContents.capturePage()).toPNG())}catch(e){fs.writeFileSync(path.join(dataRoot,'desktop-guide-error.txt'),String(e))}},1500));
 win.loadURL(url);return win
}
async function openCompany(id){
 if(windows.has(id)&&!windows.get(id).isDestroyed()){let w=windows.get(id);if(w.isMinimized())w.restore();w.show();w.focus();return}
 if(id!=='default'&&!fs.existsSync(dataFor(id)))throw Error('Company workspace not found');
 const runningFile=path.join(dataFor(id),'running.json');let existed=fs.existsSync(runningFile);run(['--company',id,'--no-browser']);
 const info=JSON.parse(fs.readFileSync(runningFile,'utf8'));servers.set(id,{...info,owned:!existed});
 const base='http://127.0.0.1:'+info.port,win=windowFor(base,id);windows.set(id,win);
 win.on('closed',()=>windows.delete(id));
 if(process.env.MAKAN_DESKTOP_QA==='1'){
  win.webContents.once('did-finish-load',async()=>{try{
   const result=await win.webContents.executeJavaScript(`({title:document.title,nodeAvailable:typeof require!=='undefined',url:location.href,setup:!!document.querySelector('[name=username]')})`);
   fs.writeFileSync(path.join(dataFor(id),'desktop-qa.json'),JSON.stringify({...result,desktop:true,electron:process.versions.electron,chromium:process.versions.chrome,company:id,sandbox:win.webContents.getLastWebPreferences().sandbox,nodeIntegration:win.webContents.getLastWebPreferences().nodeIntegration}));
   const image=await win.webContents.capturePage();fs.writeFileSync(path.join(dataFor(id),'desktop-qa.png'),image.toPNG());
   if(process.env.MAKAN_DESKTOP_QA_EXIT==='1')app.quit();
  }catch(e){fs.writeFileSync(path.join(dataFor(id),'desktop-qa-error.txt'),String(e));app.quit()}})
 }
}
async function dispatchArgs(args){const report=args.find(a=>a.startsWith('--report='))?.slice(9);if(report){if(!/^consolidation-[a-f0-9-]{36}\.html$/.test(report))throw Error('Invalid report');windowFor(pathToFileURL(path.join(dataRoot,'reports',report)).href,'report');return}if(args.includes('--network')){const value=fs.readFileSync(path.join(dataRoot,'server-url.txt'),'utf8').trim(),url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Use a valid HTTPS server root URL');const key='remote-'+crypto.createHash('sha256').update(url.origin).digest('hex').slice(0,16);if(windows.has(key)&&!windows.get(key).isDestroyed()){const parent=windows.get(key);parent.focus();if(args.includes('--guide')||args.includes('--network-guide'))windowFor(url.origin+(args.includes('--network-guide')?'/network-guide-fa.pdf':'/manual-fa.pdf'),key,parent);return}const win=windowFor(url.origin,key);windows.set(key,win);win.on('closed',()=>windows.delete(key));if(args.includes('--guide')||args.includes('--network-guide'))windowFor(url.origin+(args.includes('--network-guide')?'/network-guide-fa.pdf':'/manual-fa.pdf'),key,win);return}let id=companyArg(args);await openCompany(id);if(args.includes('--guide')||args.includes('--network-guide'))windowFor('http://127.0.0.1:'+servers.get(id).port+(args.includes('--network-guide')?'/network-guide-fa.pdf':'/manual-fa.pdf'),id,windows.get(id))}
if(!app.requestSingleInstanceLock()){app.quit()}else{
 app.on('second-instance',(_event,args)=>{if(args.includes('--quit')){app.quit();return}app.whenReady().then(()=>dispatchArgs(args)).catch(e=>dialog.showErrorBox('MAKAN STOCK',e.message))});
 app.whenReady().then(()=>{
  if(process.argv.includes('--quit')){app.quit();return}
  fs.mkdirSync(path.dirname(desktopMarker),{recursive:true});fs.writeFileSync(desktopMarker,JSON.stringify({pid:process.pid}));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
   {label:'برنامه / App',submenu:[{label:'شرکت‌ها / Companies',click:()=>spawn(path.join(root,'MAKAN-STOCK.exe'),['--companies'],{cwd:root,detached:true,windowsHide:true,stdio:'ignore'}).unref()},{label:'اتصال به سرور / Server connection',click:()=>spawn(path.join(root,'MAKAN-STOCK.exe'),['--connect'],{cwd:root,detached:true,windowsHide:true,stdio:'ignore'}).unref()},{label:'گزارش شرکت‌ها / Consolidated report',click:()=>spawn(path.join(root,'MAKAN-STOCK.exe'),['--consolidate'],{cwd:root,detached:true,windowsHide:true,stdio:'ignore'}).unref()},{type:'separator'},{label:'خروج / Quit',accelerator:'Alt+F4',click:()=>app.quit()}]},
   {label:'چاپ / Print',accelerator:'CmdOrCtrl+P',click:()=>BrowserWindow.getFocusedWindow()?.webContents.print({printBackground:true})},
   {label:'ویرایش / Edit',submenu:[{role:'undo'},{role:'redo'},{type:'separator'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]},
   {label:'نمایش / View',submenu:[{role:'reload'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{role:'togglefullscreen'}]},
   {label:'راهنما / Help',submenu:[{label:'راهنمای فارسی PDF',click:()=>{let win=BrowserWindow.getFocusedWindow();if(win){let u=new URL(win.webContents.getURL());if(u.protocol==='file:')dispatchArgs(['--guide']).catch(e=>dialog.showErrorBox('MAKAN STOCK',String(e)));else windowFor(u.origin+'/manual-fa.pdf','guide',win)}}},{label:'راهنمای شبکه ۲ تا ۴ رایانه',click:()=>{let win=BrowserWindow.getFocusedWindow();if(win){let u=new URL(win.webContents.getURL());if(u.protocol==='file:')dispatchArgs(['--network-guide']).catch(e=>dialog.showErrorBox('MAKAN STOCK',String(e)));else windowFor(u.origin+'/network-guide-fa.pdf','network-guide',win)}}},{label:'درباره / About',click:()=>dialog.showMessageBox({type:'info',title:'MAKAN STOCK 1.6.1',message:'برنامه انبارداری ماکان\nMakan · MAKAN LAB\nmakanlab.tech\nmakan20042002@gmail.com\nMIT License'})}]}
  ]));return dispatchArgs(process.argv);
 }).catch(e=>{dialog.showErrorBox('MAKAN STOCK',e.message);app.quit()});
 app.on('will-quit',()=>{try{if(JSON.parse(fs.readFileSync(desktopMarker,'utf8')).pid===process.pid)fs.unlinkSync(desktopMarker)}catch{}});
 app.on('window-all-closed',()=>app.quit());
 app.on('before-quit',event=>{if(quitting)return;event.preventDefault();quitting=true;Promise.all([...servers].filter(([,s])=>s.owned).map(async([,s])=>{try{await fetch('http://127.0.0.1:'+s.port+'/api/shutdown',{method:'POST',headers:{'x-stop-secret':s.secret},signal:AbortSignal.timeout(2500)})}catch{}})).finally(()=>app.quit())});
}
