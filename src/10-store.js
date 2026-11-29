/* ---------- the pictures, kept in IndexedDB on the device ----------
   A picture is {id, t, tpl, img, thumb}: id = when it was begun, tpl = the template it colours in ('' for a blank sheet),
   img = the colour layer as PNG, thumb = a small view for the gallery. Without IndexedDB the pictures only live until the app closes. */
const DB={db:null,mem:new Map(),
  open(){return new Promise(res=>{let done=0;const fin=ok=>{if(!done){done=1;res(ok);}};
    try{const r=indexedDB.open('paintpond',1);
      r.onupgradeneeded=()=>{r.result.createObjectStore('pics',{keyPath:'id'});};
      r.onsuccess=()=>{DB.db=r.result;DB.db.onversionchange=()=>{};fin(true);};
      r.onerror=r.onblocked=()=>fin(false);}catch(e){fin(false);}
    setTimeout(()=>fin(false),4000);});},
  run(mode,fn){return new Promise(res=>{
    try{const t=DB.db.transaction('pics',mode),q=fn(t.objectStore('pics'));let out;
      if(q)q.onsuccess=()=>{out=q.result;};
      t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>res(undefined);}catch(e){res(undefined);}});},
  put(p){if(!DB.db){DB.mem.set(p.id,p);return Promise.resolve();}return DB.run('readwrite',s=>s.put(p));},
  get(id){if(!DB.db)return Promise.resolve(DB.mem.get(id));return DB.run('readonly',s=>s.get(id));},
  del(id){if(!DB.db){DB.mem.delete(id);return Promise.resolve();}return DB.run('readwrite',s=>s.delete(id));},
  all(){const sort=a=>(a||[]).sort((x,y)=>y.id-x.id);          // newest first
    if(!DB.db)return Promise.resolve(sort([...DB.mem.values()]));return DB.run('readonly',s=>s.getAll()).then(sort);}
};
