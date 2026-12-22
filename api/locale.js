module.exports=(req,res)=>{
 if(req.method!=='GET')return res.status(405).end();
 const country=String(req.headers['x-vercel-ip-country']||'').toUpperCase();
 const spanish=new Set(['AR','BO','CL','CO','CR','CU','DO','EC','SV','GT','HN','MX','NI','PA','PY','PE','PR','UY','VE','ES','GQ']);
 const lang=country==='BR'||country==='PT'?'pt':spanish.has(country)?'es':country?'en':null;
 res.setHeader('Cache-Control','private, no-store');res.status(200).json({lang});
};
