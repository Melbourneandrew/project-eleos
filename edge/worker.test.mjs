import test from 'node:test'
import assert from 'node:assert/strict'
import {Effect} from 'effect'
import worker from './runtime/index.ts'
import {analyze as classify} from './runtime/analysis.ts'
const analyze=(...args)=>Effect.runPromise(classify(...args))
test('classifies both results and rejects missing moderation',async()=>{
 const ai={run:async model=>model.includes('distil')?[{label:'POSITIVE',score:.91}]:{response:'safe'}}
 assert.deepEqual(await analyze('sunshine',ai),{sentiment:'Positive',flagged:false})
 await assert.rejects(analyze('x',{run:async()=>[]}))
})
test('staging is closed without its secret and foreign-origin requests fail',async()=>{
 assert.equal((await worker.fetch(new Request('https://x/'),{ENVIRONMENT:'staging'})).status,401)
 assert.equal((await worker.fetch(new Request('https://x/api/analyze',{method:'POST',headers:{origin:'https://y'}}),{})).status,403)
})
test('refuses invalid inputs and stops before analysis at the shared budget',async()=>{
 const call=(text,env)=>worker.fetch(new Request('https://x/api/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text})}),env)
 assert.equal((await call('a'.repeat(801),{})).status,400)
 const env={RATE:{limit:async()=>({success:true})},BUDGET:{prepare:()=>({bind:()=>({run:async()=>({meta:{changes:0}})})})},DAILY_LIMIT:'100'}
 assert.equal((await call('example',env)).status,429)
})
test('gateway strips caller-supplied internal credentials and preserves the social URL',async()=>{
 const res=await worker.fetch(new Request('https://eleos.test/u/test',{headers:{'x-eleos-service':'fake',authorization:'Bearer fake'}}),{ENVIRONMENT:'production',SOCIAL_KEY:'server-side',SOCIAL:{fetch:async r=>new Response([r.url,r.headers.get('x-eleos-service'),r.headers.get('authorization')].join('|'))}})
 assert.equal(await res.text(),'https://eleos.test/u/test|server-side|')
})
