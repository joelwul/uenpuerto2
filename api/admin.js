const crypto=require('node:crypto');
const secret=()=>process.env.BP_ADMIN_SESSION_SECRET;
const eq=(a,b)=>{const x=crypto.createHash('sha256').update(String(a)).digest(),y=crypto.createHash('sha256').update(String(b)).digest();return crypto.timingSafeEqual(x,y)};
const sign=p=>crypto.createHmac('sha256',secret()).update(p).digest('base64url');
function token(){const p=Buffer.from(JSON.stringify({expires:Date.now()+8*3600e3,nonce:crypto.randomBytes(24).toString('hex')})).toString('base64url');return p+'.'+sign(p)}
function logged(req){try{const v=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith('bp_admin='))?.slice(9),[p,s]=v.split('.');return !!p&&eq(sign(p),s)&&JSON.parse(Buffer.from(p,'base64url')).expires>Date.now()}catch{return false}}
const cookie=(t,max)=>'bp_admin='+t+'; Max-Age='+max+'; Path=/api/admin; HttpOnly; Secure; SameSite=Strict';
async function rpc(name,p){const key=(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY);const r=await fetch(process.env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json'},body:JSON.stringify(p)});if(!r.ok)throw Error('database');return r.json()}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
 const password=process.env.BP_ADMIN_PASSWORD;
 if(!secret()||secret().length<32||!password||password.length<12||!process.env.SUPABASE_URL||!(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY))return res.status(503).json({error:'Configuración pendiente. Revisá las variables privadas de Vercel y Supabase.'});
 if(req.method==='POST'){
  try{if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return res.status(403).json({error:'Origen inválido'})}catch{return res.status(403).end()}
  let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body}catch{return res.status(400).end()}
  if(b?.action==='logout'){res.setHeader('Set-Cookie',cookie('',0));return res.status(200).json({ok:true})}
  if(b?.action!=='login'||typeof b.password!=='string'||b.password.length>256)return res.status(400).end();
  // One-way keyed fingerprint for rate limiting only, never stored in the analytics table.
  const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
  const bucket=crypto.createHmac('sha256',secret()).update(ip).digest('hex');
  try{if(!await rpc('bp_allow_login',{p_bucket:bucket}))return res.status(429).json({error:'Demasiados intentos. Volvé a probar en 15 minutos.'})}catch{return res.status(503).json({error:'No se pudo acceder a la base de datos.'})}
  if(!eq(b.password,password))return res.status(401).json({error:'Contraseña incorrecta.'});
  res.setHeader('Set-Cookie',cookie(token(),28800));return res.status(200).json({ok:true});
 }
 if(req.method!=='GET')return res.status(405).end();
 if(!logged(req))return res.status(401).json({error:'Iniciá sesión.'});
 const days=Number(req.query?.days)||7;if(![1,7,30,90].includes(days))return res.status(400).json({error:'Período incorrecto.'});
 try{return res.status(200).json(await rpc('bp_dashboard',{p_days:days}))}catch{return res.status(503).json({error:'No se pudieron cargar las estadísticas. Revisá la configuración de Supabase.'})}
};
