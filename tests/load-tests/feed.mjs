import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const base='http://localhost:5000'
const snapshot=async()=>JSON.parse((await (await fetch(base+'/api/matches/demo/snapshot')).json()).balls.at(-1)).seq
const start=await snapshot()
const clients=Array.from({length:50},()=>({last:start,received:[],latencies:[],replay:0}))
let duplicates=0,order=0,connected=0
function open(c,high=0){
 return new Promise((ok,fail)=>{
 const t=Date.now()
 const ws=c.ws=new WebSocket(base.replace('http','ws')+'/ws?matchId=demo&since='+c.last)
 ws.onopen=()=>{connected++;ok()}
 ws.onerror=()=>fail(Error('socket error'))
 ws.onclose=()=>connected--
 ws.onmessage=e=>{
 const b=JSON.parse(e.data)
 if(b.type!=='ball')return
 if(c.received.includes(b.seq))duplicates++
 if(b.seq!==c.last+1)order++
 c.received.push(b.seq);c.last=b.seq
 if(b.seq===high)c.replay=Date.now()-t
 if(b.seq>high)c.latencies.push([b.seq,Date.now()-Date.parse(b.createdAt)])
 }
 })
}
await Promise.all(clients.map(c=>open(c)))
const live=await snapshot()
await sleep(6500)
clients.slice(0,5).forEach(c=>c.ws.close())
await sleep(8500)
const high=await snapshot()
await Promise.all(clients.slice(0,5).map(c=>open(c,high)))
await sleep(8000)
const end=await snapshot()
await sleep(1000)
const latency=clients.flatMap(c=>c.latencies.filter(([s])=>s>live&&s<=end).map(x=>x[1])).sort((a,b)=>a-b)
const percentile=p=>latency[Math.ceil(latency.length*p)-1]
const missing=clients.reduce((n,c)=>n+end-start-new Set(c.received.filter(s=>s<=end)).size,0)
const result={connected,generated:end-start,received:clients.reduce((n,c)=>n+c.received.filter(s=>s<=end).length,0),missing,duplicates,order,average:latency.reduce((a,b)=>a+b,0)/latency.length,p95:percentile(.95),p99:percentile(.99),max:latency.at(-1),reconnectMs:clients.slice(0,5).map(c=>c.replay)}
console.log(result)
clients.forEach(c=>c.ws.close())
assert(connected===50&&end>high&&missing+duplicates+order===0&&result.max<1000&&result.reconnectMs.every(x=>x>0))
