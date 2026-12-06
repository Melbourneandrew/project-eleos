import test from 'node:test'
import assert from 'node:assert/strict'
import worker,{analyze} from './worker.mjs'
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
