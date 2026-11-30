/* Banco local IndexedDB. O adaptador pode ser trocado por uma API nas próximas etapas. */
(() => {
  const DB_NAME = 'drims-dragon-draw';
  const DB_VERSION = 4;
  const KEY = 'drims-dragon-draw-stage1-v1';
  let connection;
  function open() {
    if (connection) return connection;
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('session')) db.createObjectStore('session', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('draws')) db.createObjectStore('draws', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('dragons')) db.createObjectStore('dragons', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('backgrounds')) db.createObjectStore('backgrounds', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio', { keyPath: 'id' });
      };
      request.onsuccess = () => { const db=request.result; db.onversionchange=()=>{db.close();connection=null;}; resolve(db); };
      request.onerror = () => reject(request.error);
    });
    return connection;
  }
  async function read() {
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction('session').objectStore('session').get('current');
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  }
  async function write(value) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('session', 'readwrite');
      tx.objectStore('session').put({ id: 'current', value, updatedAt: new Date().toISOString() });
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
    });
  }
  async function recordDraw(draw) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('draws', 'readwrite');
      tx.objectStore('draws').put(draw);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
  }
  async function history() {
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction('draws').objectStore('draws').getAll();
      request.onsuccess = () => resolve(request.result.sort((a,b) => b.completedAt.localeCompare(a.completedAt)));
      request.onerror = () => reject(request.error);
    });
  }
  async function saveDragon(dragon) { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('dragons','readwrite');tx.objectStore('dragons').put(dragon);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  async function getDragons() { const db=await open(); return new Promise((resolve,reject)=>{const r=db.transaction('dragons').objectStore('dragons').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
  async function removeDragon(id) { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('dragons','readwrite');tx.objectStore('dragons').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  async function saveBackground(background) { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('backgrounds','readwrite');tx.objectStore('backgrounds').put(background);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  async function getBackground(id='custom') { const db=await open(); return new Promise((resolve,reject)=>{const r=db.transaction('backgrounds').objectStore('backgrounds').get(id);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);}); }
  async function removeBackground(id='custom') { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('backgrounds','readwrite');tx.objectStore('backgrounds').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  async function saveAudio(audio) { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('audio','readwrite');tx.objectStore('audio').put(audio);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  async function getAudio(id) { const db=await open(); return new Promise((resolve,reject)=>{const r=db.transaction('audio').objectStore('audio').get(id);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);}); }
  async function removeAudio(id) { const db=await open(); return new Promise((resolve,reject)=>{const tx=db.transaction('audio','readwrite');tx.objectStore('audio').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); }
  window.DrimsDB = { read, write, recordDraw, history, saveDragon, getDragons, removeDragon, saveBackground, getBackground, removeBackground, saveAudio, getAudio, removeAudio, legacyKey: KEY };
})();
