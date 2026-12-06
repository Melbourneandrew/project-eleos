const json=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}})
export async function analyze(text,ai){
 const [scores,guard]=await Promise.all([ai.run('@cf/huggingface/distilbert-sst-2-int8',{text}),ai.run('@cf/meta/llama-guard-3-8b',{messages:[{role:'user',content:text}],max_tokens:24})])
 if(!Array.isArray(scores))throw Error('Invalid sentiment response')
 const score=scores.find(v=>String(v.label).toUpperCase()==='POSITIVE')?.score
 const judgment=typeof guard?.response==='string'?guard.response.trim().split(/\s/)[0]?.toLowerCase():undefined
 if(!Number.isFinite(score)||score<0||score>1||!['safe','unsafe'].includes(judgment))throw Error('Invalid response')
 return {sentiment:score>.65?'Positive':score<.35?'Negative':'Mixed',flagged:judgment==='unsafe'}
}
export default {async fetch(req,env){
 const u=new URL(req.url)
 if(env.ENVIRONMENT==='staging'&&(!env.STAGING_KEY||req.headers.get('authorization')!=='Bearer '+env.STAGING_KEY))return json({error:'Private staging'},401)
 if(u.pathname==='/api/analyze'){
  if(req.method!=='POST')return json({error:'POST required'},405)
  if(req.headers.get('origin')&&req.headers.get('origin')!==u.origin)return json({error:'Invalid origin'},403)
  if(!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415)
  const reader=req.body?.getReader();if(!reader)return json({error:'Missing text'},400)
  let size=0;const chunks=[];for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return json({error:'Text too large'},413)}chunks.push(value)}
  let text;try{text=JSON.parse(await new Blob(chunks).text()).text}catch{}
  if(typeof text!=='string'||!text.trim()||text.length>800)return json({error:'Enter 1–800 characters'},400)
  try{
   const ip=req.headers.get('CF-Connecting-IP')||'unknown';if(!(await env.RATE.limit({key:ip})).success)return json({error:'Try later'},429)
   const claimed=await env.BUDGET.prepare("INSERT INTO daily_usage(day,calls) VALUES(date('now'),1) ON CONFLICT(day) DO UPDATE SET calls=calls+1 WHERE calls < ?").bind(Number(env.DAILY_LIMIT)).run()
   if(!claimed.meta.changes)return json({error:'Try later'},429)
   return json(await analyze(text,env.AI))
  }catch{return json({error:'Analysis unavailable'},503)}
 }
 const playground=['/playground','/playground/'].includes(u.pathname)||u.pathname.startsWith('/playground-assets/')
 if(!playground){
  const headers=new Headers(req.headers);headers.delete('x-eleos-service');headers.delete('authorization')
  if(env.ENVIRONMENT==='staging')headers.set('authorization','Bearer '+env.SOCIAL_KEY)
  else headers.set('x-eleos-service',env.SOCIAL_KEY)
  return env.SOCIAL.fetch(new Request(req,{headers}))
 }
 if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405)
 if(u.pathname==='/'||u.pathname==='/playground'||u.pathname==='/playground/')u.pathname='/index.html'
 if(u.pathname!=='/index.html'&&!u.pathname.startsWith('/playground-assets/'))return json({error:'Not found'},404)
 const r=await env.ASSETS.fetch(new Request(u,req));const h=new Headers(r.headers)
 h.set('content-security-policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
 h.set('referrer-policy','no-referrer');h.set('x-content-type-options','nosniff');return new Response(r.body,{status:r.status,headers:h})
}}
