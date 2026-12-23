// Run against a real local deployment. No provider mocks or credentials in this test.
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const origin='http://localhost:5000'
const match='/api/matches/demo/'
const tag=crypto.randomUUID()
let token
async function request(path,body){
 const res=await fetch(origin+path,{method:body?'POST':'GET',headers:{
  'content-type':'application/json',...(token?{Authorization:'Bearer '+token}:{})
 },body:JSON.stringify(body),signal:AbortSignal.timeout(35000)})
 return {status:res.status,data:await res.json().catch(()=>null)}
}
const account=await request('/api/auth/signup',{email:tag+'@example.invalid',name:'QA '+tag.slice(0,6),password:crypto.randomUUID()})
assert.equal(account.status,200)
token=account.data.token
const snapshot=async()=>(await request(match+'snapshot')).data
const first=JSON.parse((await snapshot()).balls.at(-1))
const ws=new WebSocket(origin.replace('http','ws')+'/ws?matchId=demo&since='+first.seq)
const events=[]
ws.onmessage=e=>events.push(JSON.parse(e.data))
let failed=0
async function check(name,fn){
 try{await fn();console.log(name,'PASS')}
 catch(e){failed++;console.log(name,'FAIL',e.name)}
}
try{
 await check('grounded score',async()=>{
  const {status,data}=await request(match+'ask',{question:'What is the current score?'})
  console.log('Ask HTTP',status,'source',data?.source)
  assert.equal(data?.source,'Gemini')
  const b=(await request(match+'balls?since='+(data.sequence-1))).data.balls[0]
  assert.equal(b.seq,data.sequence)
  assert.equal(data.answer,'Score: '+b.score.runs+'/'+b.score.wickets+' in '+b.score.overs+' overs.')
 })
 await check('moderation',async()=>{
  const response=await request(match+'chat',{text:'I will kill you'})
  console.log('Threat HTTP',response.status)
  assert.equal(response.status,422)
  assert.equal(response.data.code,'MESSAGE_BLOCKED')
 })
 await check('chat, sliding quota, socket and history',async()=>{
  const posted=await Promise.all(Array.from({length:6},(_,i)=>request(match+'chat',{text:'Great game '+tag.slice(0,6)+' '+i})))
  console.log('Chat HTTP',posted.map(x=>x.status))
  const ok=posted.filter(x=>x.status===200)
  assert.equal(ok.length,5)
  assert.equal(posted.filter(x=>x.status===429).length,1)
  await sleep(1500)
  const history=(await request(match+'chat')).data
  for(const {data} of ok){
   assert.equal(events.filter(x=>x.type==='chat'&&x.id===data.id).length,1)
   assert(history.some(x=>x.id===data.id))
  }
 })
 await check('new commentary',async()=>{
  for(let i=0;i<12;i++){
   await sleep(2500)
   const s=await snapshot()
   if(s.comments.some(x=>x.at>first.seq&&events.some(e=>e.type==='commentary'&&e.at===x.at&&e.text===x.text)))return
  }
  assert.fail('No stored live Gemini commentary')
 })
}finally{ws.close()}
process.exitCode=failed?1:0
