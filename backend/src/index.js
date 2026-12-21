import { hashPassword, verifyPassword, signToken, verifyToken } from './security.js';

const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}});
async function body(req){try{return await req.json()}catch{return {}}}
async function auth(req,env){
  const h=req.headers.get('Authorization')||'';const token=h.startsWith('Bearer ')?h.slice(7):'';
  const payload=await verifyToken(token,env.JWT_SECRET||'');
  if(!payload)return null;
  const user=await env.DB.prepare('SELECT id, username, role, active FROM users WHERE id=?').bind(payload.sub).first();
  return user&&user.active?user:null;
}
export default {
 async fetch(req,env){
  if(req.method==='OPTIONS')return json({ok:true});
  const url=new URL(req.url);
  if(url.pathname==='/api/health')return json({ok:true,service:'LA RÉSILIENCE ERP API'});
  if(url.pathname==='/api/login'&&req.method==='POST'){
    const b=await body(req);if(!b.username||!b.password)return json({error:'Identifiant et mot de passe requis.'},400);
    const user=await env.DB.prepare('SELECT id,username,password_hash,role,active FROM users WHERE username=?').bind(b.username).first();
    if(!user||!user.active||!(await verifyPassword(b.password,user.password_hash)))return json({error:'Identifiants incorrects.'},401);
    const token=await signToken({sub:user.id,role:user.role},env.JWT_SECRET||'');
    return json({token,user:{id:user.id,username:user.username,role:user.role}});
  }
  const user=await auth(req,env);if(!user)return json({error:'Authentification requise.'},401);
  if(url.pathname==='/api/me')return json({user:{id:user.id,username:user.username,role:user.role}});
  if(url.pathname==='/api/sales'&&req.method==='POST'){
    const b=await body(req);const total=Number(b.total_fc);
    if(!Number.isSafeInteger(total)||total<=0||!b.local_id)return json({error:'Données de vente invalides.'},400);
    try{
      await env.DB.prepare('INSERT INTO sales(id,total_fc,note,cashier_id,created_at) VALUES(?,?,?,?,?)')
       .bind(b.local_id,total,String(b.note||''),user.id,b.created_at||new Date().toISOString()).run();
    }catch(e){if(String(e).includes('UNIQUE'))return json({ok:true,duplicate:true});throw e;}
    await env.DB.prepare('INSERT INTO audit_log(user_id,action,entity,entity_id) VALUES(?,?,?,?)')
      .bind(user.id,'SALE_CREATED','sales',b.local_id).run();
    return json({ok:true});
  }
  if(url.pathname==='/api/sales'&&req.method==='GET'){
    const rows=await env.DB.prepare('SELECT s.id,s.total_fc,s.note,s.created_at,u.username AS cashier FROM sales s JOIN users u ON u.id=s.cashier_id ORDER BY s.created_at DESC LIMIT 100').all();
    return json({sales:rows.results||[]});
  }
  return json({error:'Route introuvable.'},404);
 }
};
