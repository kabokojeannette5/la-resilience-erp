const enc=new TextEncoder();
const b64url=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function hmac(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
export async function signToken(payload,secret){
 if(!secret||secret.length<32)throw new Error('JWT_SECRET doit contenir au moins 32 caractères.');
 const head=b64url(enc.encode(JSON.stringify({alg:'HS256',typ:'JWT'})));
 const data=b64url(enc.encode(JSON.stringify({...payload,exp:Math.floor(Date.now()/1000)+86400})));
 const input=`${head}.${data}`;const sig=await crypto.subtle.sign('HMAC',await hmac(secret),enc.encode(input));
 return `${input}.${b64url(sig)}`;
}
export async function verifyToken(token,secret){
 try{if(!secret||secret.length<32)return null;const [h,p,s]=token.split('.');if(!h||!p||!s)return null;
  const input=`${h}.${p}`;const ok=await crypto.subtle.verify('HMAC',await hmac(secret),unb64(s),enc.encode(input));
  if(!ok)return null;const payload=JSON.parse(new TextDecoder().decode(unb64(p)));
  return payload.exp>Date.now()/1000?payload:null;
 }catch{return null;}
}
export async function hashPassword(password){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},key,256);
 return `pbkdf2$210000$${b64url(salt)}$${b64url(bits)}`;
}
export async function verifyPassword(password,stored){
 try{const [kind,it,salt,expected]=stored.split('$');if(kind!=='pbkdf2')return false;
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:unb64(salt),iterations:Number(it),hash:'SHA-256'},key,256);
  const a=b64url(bits),b=expected;if(a.length!==b.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
 }catch{return false;}
}
