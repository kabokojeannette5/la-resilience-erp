// Remplacer par l'URL HTTPS du Cloudflare Worker après déploiement.
const API_BASE = 'https://REMPLACER-PAR-VOTRE-WORKER.workers.dev';
const $ = id => document.getElementById(id);
let token = sessionStorage.getItem('lr_token') || '';
let currentUser = null;
const DB_NAME='la-resilience-erp-local', STORE='pending_sales';

function openDB(){return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'local_id'});
  req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
});}
async function addPending(sale){const db=await openDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).add(sale);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
});}
async function getPending(){const db=await openDB();return new Promise((resolve,reject)=>{
  const req=db.transaction(STORE).objectStore(STORE).getAll();
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});}
async function removePending(id){const db=await openDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
});}
async function api(path, options={}) {
  const headers={'Content-Type':'application/json',...(options.headers||{})};
  if(token) headers.Authorization=`Bearer ${token}`;
  const response=await fetch(API_BASE+path,{...options,headers});
  const data=await response.json().catch(()=>({error:'Réponse serveur invalide'}));
  if(!response.ok) throw new Error(data.error||'Erreur serveur');
  return data;
}
function showSession(){
  $('login-panel').hidden=!!token; $('app-panel').hidden=!token;
  $('session-info').textContent=currentUser?`Connecté : ${currentUser.username} — ${currentUser.role}`:'Session active';
}
async function refreshPending(){
  const rows=await getPending(); $('pending-list').innerHTML='';
  rows.forEach(r=>{const li=document.createElement('li');li.textContent=`${r.total_fc} FC — ${r.note||'Sans remarque'}`;$('pending-list').appendChild(li);});
  $('sync-status').textContent=`${rows.length} vente(s) en attente`;
}
$('login').addEventListener('click',async()=>{
  $('login-message').textContent='Connexion…';
  try{const data=await api('/api/login',{method:'POST',body:JSON.stringify({username:$('username').value.trim(),password:$('password').value})});
    token=data.token;currentUser=data.user;sessionStorage.setItem('lr_token',token);showSession();await refreshPending();
  }catch(e){$('login-message').textContent=e.message;}
});
$('logout').addEventListener('click',()=>{token='';currentUser=null;sessionStorage.removeItem('lr_token');showSession();});
$('save-sale').addEventListener('click',async()=>{
  const total=Number($('sale-total').value);
  if(!Number.isSafeInteger(total)||total<=0){$('sale-message').textContent='Saisissez un montant valide en FC.';return;}
  const sale={local_id:crypto.randomUUID(),total_fc:total,note:$('sale-note').value.trim(),created_at:new Date().toISOString()};
  try{
    if(navigator.onLine){await api('/api/sales',{method:'POST',body:JSON.stringify(sale)});$('sale-message').textContent='Vente enregistrée sur le serveur.';}
    else {await addPending(sale);$('sale-message').textContent='Hors connexion : vente enregistrée sur cet appareil.';}
  }catch(e){await addPending(sale);$('sale-message').textContent=`Serveur indisponible : vente gardée localement. ${e.message}`;}
  $('sale-total').value='';$('sale-note').value='';await refreshPending();
});
$('sync-now').addEventListener('click',async()=>{
  if(!token){$('sync-status').textContent='Connectez-vous avant la synchronisation.';return;}
  try{const rows=await getPending();for(const r of rows){await api('/api/sales',{method:'POST',body:JSON.stringify(r)});await removePending(r.local_id);}
    $('sync-status').textContent='Synchronisation terminée.';await refreshPending();
  }catch(e){$('sync-status').textContent=`Synchronisation interrompue : ${e.message}`;}
});
window.addEventListener('online',()=>refreshPending().catch(()=>{}));
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
showSession();refreshPending().catch(()=>{});
