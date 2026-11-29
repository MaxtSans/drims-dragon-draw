const { app, BrowserWindow, dialog, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml' };
let server;
const appPort=47321;
function startLocalAppServer() {
  const root = app.getAppPath();
  server = http.createServer((req,res)=>{
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); } catch { res.writeHead(400).end(); return; }
    if (pathname === '/') pathname='/index.html';
    const target=path.resolve(root,`.${pathname}`);
    if (!target.startsWith(path.resolve(root)+path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(target,(error,data)=>{if(error){res.writeHead(404).end('Não encontrado');return;}res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(data);});
  });
  return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(appPort,'127.0.0.1',()=>resolve(appPort));});
}
async function createWindow() {
  const port=await startLocalAppServer();
  const window=new BrowserWindow({width:1440,height:940,minWidth:360,minHeight:620,backgroundColor:'#09070d',autoHideMenuBar:true,icon:path.join(app.getAppPath(),'dragon-icon.svg'),webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  window.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith(`http://127.0.0.1:${port}/`))return {action:'allow'};shell.openExternal(url);return {action:'deny'};});
  await window.loadURL(`http://127.0.0.1:${port}/index.html`);
}
const isPrimaryInstance=app.requestSingleInstanceLock();
if(!isPrimaryInstance){app.quit();}
app.whenReady().then(async()=>{
  if(!isPrimaryInstance)return;
  await createWindow();
  if(app.isPackaged){setTimeout(()=>autoUpdater.checkForUpdatesAndNotify().catch(()=>{}),5000);}
  autoUpdater.on('update-downloaded',async()=>{const choice=await dialog.showMessageBox({type:'info',buttons:['Atualizar agora','Mais tarde'],defaultId:0,cancelId:1,title:'Atualização pronta',message:'Uma nova versão do DRIM’S DRAGON DRAW foi baixada.',detail:'O aplicativo será reiniciado para concluir a instalação.'});if(choice.response===0)autoUpdater.quitAndInstall();});
  app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
});
app.on('window-all-closed',()=>{if(server)server.close();if(process.platform!=='darwin')app.quit();});
