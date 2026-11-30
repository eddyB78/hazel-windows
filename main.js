const {app,BrowserWindow,Tray,Menu,ipcMain,shell,dialog,nativeImage}=require('electron');
const fs=require('fs'),path=require('path');
if(!app.requestSingleInstanceLock())app.quit();
const CF=()=>path.join(app.getPath('userData'),'config.json');
const DEF=[
{n:"Anciens installeurs -> corbeille",on:1,m:"all",c:[{t:"ext",v:"exe,msi"},{t:"age",v:"30"}],a:"trash",d:""},
{n:"Images",on:1,m:"all",c:[{t:"ext",v:"jpg,jpeg,png,gif,webp,heic,bmp"}],a:"move",d:"Images"},
{n:"Factures",on:1,m:"all",c:[{t:"name",v:"facture"},{t:"ext",v:"pdf"}],a:"movedate",d:"Documents\\Factures\\{year}"},
{n:"Documents",on:1,m:"all",c:[{t:"ext",v:"pdf,doc,docx,xls,xlsx,ppt,pptx,txt,odt,csv"}],a:"move",d:"Documents"},
{n:"Archives",on:1,m:"all",c:[{t:"ext",v:"zip,rar,7z,tar,gz"}],a:"move",d:"Archives"},
{n:"Installeurs",on:1,m:"all",c:[{t:"ext",v:"exe,msi"}],a:"move",d:"Installeurs"},
{n:"Videos et musique",on:1,m:"any",c:[{t:"ext",v:"mp4,mkv,avi,mov"},{t:"ext",v:"mp3,wav,flac,m4a"}],a:"move",d:"Medias"}];
let cfg,win,tray,timer,LOG=[];
function load(){let c={};try{c=JSON.parse(fs.readFileSync(CF(),'utf8'))}catch(e){}
 cfg={rules:c.rules||DEF,source:c.source||app.getPath('downloads'),watch:c.watch!==false,auto:!!c.auto}}
function persist(){try{fs.mkdirSync(path.dirname(CF()),{recursive:true});fs.writeFileSync(CF(),JSON.stringify(cfg,null,1))}catch(e){}}
function say(m){LOG.push(new Date().toLocaleTimeString('fr-FR')+'  '+m);if(LOG.length>300)LOG.shift();if(win&&!win.isDestroyed())win.webContents.send('log',LOG)}
const list=v=>String(v).split(',').map(x=>x.trim().toLowerCase().replace(/^\./,'')).filter(Boolean);
function test(c,n,st){const ext=path.extname(n).slice(1).toLowerCase();
 if(c.t==='ext')return list(c.v).includes(ext);
 if(c.t==='name')return list(c.v).some(w=>n.toLowerCase().includes(w));
 if(c.t==='size')return st.size/1048576>(parseFloat(c.v)||0);
 return (Date.now()-st.mtimeMs)/864e5>(parseFloat(c.v)||0)}
function match(r,n,st){if(!r.on||!r.c.length)return false;const f=c=>test(c,n,st);return r.m==='any'?r.c.some(f):r.c.every(f)}
const pad=x=>String(x).padStart(2,'0');
async function run(dry){let ents;
 try{ents=fs.readdirSync(cfg.source,{withFileTypes:true})}catch(e){say('Dossier introuvable : '+cfg.source);return}
 const tag=dry?'[TEST] ':'';let k=0;
 for(const e of ents){if(!e.isFile())continue;const p=path.join(cfg.source,e.name);let st;
  try{st=fs.statSync(p)}catch(x){continue}
  if(Date.now()-st.mtimeMs<12e4||/\.(crdownload|part|tmp|partial)$/i.test(e.name))continue;
  const r=cfg.rules.find(r=>match(r,e.name,st));if(!r)continue;k++;
  try{
   if(r.a==='trash'){if(!dry)await shell.trashItem(p);say(tag+e.name+'  ->  corbeille');continue}
   const d=st.mtime,rel=(r.d||'Divers').replace('{year}',d.getFullYear()).replace('{month}',pad(d.getMonth()+1));
   const dir=path.resolve(cfg.source,rel),ext=path.extname(e.name);let base=path.basename(e.name,ext);
   if(r.a==='movedate')base=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+base;
   let t=path.join(dir,base+ext),i=1;while(fs.existsSync(t))t=path.join(dir,base+' ('+i++ +')'+ext);
   if(!dry){fs.mkdirSync(dir,{recursive:true});try{fs.renameSync(p,t)}catch(x){fs.copyFileSync(p,t);fs.unlinkSync(p)}}
   say(tag+e.name+'  ->  '+t);
  }catch(x){say('Erreur sur '+e.name+' : '+x.message)}}
 if(!k&&dry)say('[TEST] Rien a ranger pour le moment.')}
function schedule(){clearInterval(timer);if(cfg.watch)timer=setInterval(()=>run(false),60000);
 app.setLoginItemSettings({openAtLogin:cfg.auto,args:['--hidden']});menu()}
function menu(){if(!tray)return;tray.setContextMenu(Menu.buildFromTemplate([
 {label:'Ouvrir Hazel',click:show},{label:'Ranger maintenant',click:()=>run(false)},
 {label:cfg.watch?'Mettre en pause':'Reprendre la surveillance',click:()=>{cfg.watch=!cfg.watch;persist();schedule();if(win)win.webContents.send('log',LOG)}},
 {type:'separator'},{label:'Quitter',click:()=>{app.isQuitting=true;app.quit()}}]))}
function show(){if(!win||win.isDestroyed())mk();win.show();win.focus()}
function mk(){win=new BrowserWindow({width:1100,height:780,show:!process.argv.includes('--hidden'),title:'Hazel pour Windows',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js')}});
 win.loadFile('index.html');win.on('close',e=>{if(!app.isQuitting){e.preventDefault();win.hide()}})}
app.on('second-instance',show);
app.whenReady().then(()=>{load();mk();
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'icon.png')).resize({width:16,height:16}));tray.setToolTip('Hazel pour Windows');tray.on('click',show);
 schedule();say('Hazel demarre. Dossier surveille : '+cfg.source);run(false)});
ipcMain.handle('get',()=>({cfg,log:LOG}));
ipcMain.handle('save',(_,c)=>{cfg=c;persist();schedule()});
ipcMain.handle('run',(_,d)=>run(d));
ipcMain.handle('pick',async()=>{const r=await dialog.showOpenDialog(win,{properties:['openDirectory']});return r.canceled?null:r.filePaths[0]});
