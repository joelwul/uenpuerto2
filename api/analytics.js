const clean=(v,n=100)=>typeof v==='string'?v.replace(/[\x00-\x1f\x7f]/g,'').slice(0,n):'';
const allowed=new Set(['visit','click','whatsapp','detail','form_submit','section','depth']);
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 const origin=req.headers.origin;
 if(origin){try{if(new URL(origin).host!==req.headers.host)return res.status(403).end()}catch{return res.status(403).end()}}
 const base=process.env.SUPABASE_URL,key=(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY);
 if(!base||!key)return res.status(204).end(); // production remains usable before configuration
 let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body}catch{return res.status(400).end()}
 if(!b||!allowed.has(b.event)||!/^[-\w]{8,80}$/.test(b.visit||''))return res.status(400).end();
 const path=['/','/pt-br','/pt-br/','/en','/en/'].includes(b.path)?b.path:'/';
 const geo=(name)=>{const v=req.headers[name];try{return clean(decodeURIComponent(typeof v==='string'?v:''),80)}catch{return ''}};
 const row={visit_id:clean(b.visit,80),event:clean(b.event),label:clean(b.label),path,lang:['es','pt','en'].includes(b.lang)?b.lang:'es',device:['mobile','desktop'].includes(b.device)?b.device:'unknown',source:clean(b.source),country:geo('x-vercel-ip-country'),city:geo('x-vercel-ip-city')};
 try{const r=await fetch(base.replace(/\/$/,'')+'/rest/v1/bp_events',{method:'POST',headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)});return res.status(r.ok?204:503).end()}catch{return res.status(503).end()}
};
