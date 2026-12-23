import {classify} from '../utils/sequence'
import axios from 'axios'
import {useEffect,useState} from 'react'
export const api=axios.create({baseURL:(import.meta.env.VITE_API_BASE_URL||'')+'/api',timeout:34000})
api.interceptors.request.use(c=>{
 const token=sessionStorage.token
 if(token)c.headers.Authorization='Bearer '+token
 return c
})
api.interceptors.response.use(r=>r,e=>{
 if(e.response?.status===401&&sessionStorage.token){sessionStorage.clear();location.assign('/login')}
 return Promise.reject(e)
})
export const match='/matches/demo/'
export type Line={name:string,runs:number,balls:number,fours:number,sixes:number,strikeRate:number,overs:string,maidens:number,wickets:number,economy:number}
export type Ball={seq:number,session:number,innings:number,over:number,number:number,outcome:string,batsman:string,bowler:string,result:string,createdAt:string,score:{runs:number,wickets:number,overs:string,legalBalls:number,limit:number,runRate:number,target:number,required:number,partnership:number,extras:number,a:number,b:number,bowler:number,next:number,done:boolean,bat:Line[],bowl:Line[]}}
type Snapshot={session:number,balls:Ball[],comments:Record<number,string>,mine:any[],summaries:any[]}
const cache=new Promise<IDBDatabase>((resolve,reject)=>{
 const req=indexedDB.open('krikbuzz',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('cards')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=reject
})
export function useLive(){
 const [data,set]=useState<Snapshot>(),[status,state]=useState('Connecting'),[chat,messages]=useState<any[]>([]),[board,ranks]=useState<any[]>([])
 useEffect(()=>{
 let socket:WebSocket|undefined,disposed=false,retry=500,timer=0,last=0,current:Snapshot|undefined,controller=new AbortController()
 function apply(s:Snapshot){
 current=s;last=s.balls.at(-1)?.seq||0
 set(s)
 localStorage.cursor=String(last)
 cache.then(db=>db.transaction('cards','readwrite').objectStore('cards').put({...s,mine:[]},'demo')).catch(()=>{})
 }
 void cache.then(db=>new Promise<void>(resolve=>{
 const req=db.transaction('cards').objectStore('cards').get('demo')
 req.onerror=()=>resolve()
 req.onsuccess=()=>{if(!disposed&&!current&&req.result?.balls?.length){current=req.result;last=current!.balls.at(-1)?.seq||0;set(current)}resolve()}
 })).catch(()=>{})
 let auxiliary:AbortController|undefined
 async function extras(session:number){
 auxiliary?.abort()
 auxiliary=new AbortController()
 const {signal}=auxiliary
 void api.get(match+'leaderboard',{signal}).then(({data})=>{
 if(!signal.aborted&&current?.session===session)ranks(data)
 }).catch(()=>{})
 try{
 const {data:history}=await api.get(match+'chat',{signal})
 if(signal.aborted||current?.session!==session)return
 messages(old=>Array.from(new Map([...history,...old].filter(x=>x.sessionId===session).map(x=>[x.id,x])).values()).sort((a,b)=>a.id-b.id).slice(-60))
 }catch{}
 }
 let updating=false,pending=false
 async function refresh(signal:AbortSignal){
 const {data:s}=await api.get(match+'snapshot',{signal})
 if(signal.aborted)return
 const balls:Ball[]=s.balls.map((x:string)=>JSON.parse(x))
 const comments=Object.fromEntries(s.comments.map((x:any)=>[x.at,x.text]))
 // Reconnect from the server snapshot, even when an older card was restored.
 if(!socket)apply({...s,balls,comments})
 else if(current && current.session===s.session)apply({...current,mine:s.mine,summaries:s.summaries,comments:{...current.comments,...comments}})
 if(current?.session===s.session)void extras(s.session)
 }
 async function update(signal:AbortSignal){
 if(updating){pending=true;return}
 updating=true
 try{
 do{pending=false;await refresh(signal)}while(pending&&!signal.aborted)
 }catch{}finally{if(!signal.aborted)updating=false}
 }
 function reconnect(){
 if(disposed)return
 controller.abort();auxiliary?.abort()
 socket=undefined
 clearTimeout(timer)
 state(navigator.onLine?'Reconnecting':'Offline')
 if(!navigator.onLine)return
 timer=window.setTimeout(connect,retry);retry=Math.min(15000,retry*2)
 }
 async function connect(){
 if(disposed||socket)return
 if(!navigator.onLine){state('Offline');return}
 controller.abort();auxiliary?.abort()
 controller=new AbortController()
 const {signal}=controller
 updating=pending=false
 try{
 const health=await fetch(api.defaults.baseURL+'/health',{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store'})
 if(!health.ok|| (await health.json()).status!=='ok')throw Error('Not ready')
 if(signal.aborted)return
 state('Synchronizing')
 await refresh(signal)
 if(signal.aborted)return
 const ws=socket=new WebSocket((import.meta.env.VITE_WS_BASE_URL||location.origin.replace(/^http/,'ws'))+'/ws?matchId=demo&since='+last)
 let watchdog=window.setTimeout(()=>ws.close(),30000)
 ws.onclose=()=>{clearTimeout(watchdog);if(!signal.aborted)reconnect()}
 let crossed=false

 ws.onmessage=e=>{
 if(signal.aborted)return
 clearTimeout(watchdog);watchdog=window.setTimeout(()=>ws.close(),32000)
 const x=JSON.parse(e.data)
 if(disposed||!current)return
 if(x.type==='ball'){
 const action=classify(last,x.seq);if(action==='duplicate')return
 if(action==='gap'){ws.close();return}
 if(x.session!==current.session){crossed=true;current={session:x.session,balls:[],mine:[],comments:{},summaries:[]};messages([]);ranks([])}
 apply({...current,balls:[...current.balls,x]})
 }else if(x.type==='commentary')apply({...current,comments:{...current.comments,[x.at]:x.text}})
 else if(x.type==='chat'&&x.sessionId===current.session)messages(old=>old.some(c=>c.id===x.id)?old:[...old.slice(-59),x])
 else if(['summary','prediction_result'].includes(x.type))void update(signal)
 else if(x.type==='error'||x.type==='heartbeat'&&x.at>last)ws.close()
 else if(x.type==='heartbeat'){
 state('Live');retry=500
 if(crossed){crossed=false;void update(signal)}
 }
 }
 }catch{if(!signal.aborted)reconnect()}
 }
 const offline=()=>{clearTimeout(timer);controller.abort();auxiliary?.abort();socket?.close();socket=undefined;state('Offline')}
 const online=()=>{if(controller.signal.aborted){clearTimeout(timer);void connect()}}
 window.addEventListener('offline',offline)
 window.addEventListener('online',online)
 if(navigator.onLine)void connect();else offline()
 return ()=>{disposed=true;offline();window.removeEventListener('offline',offline);window.removeEventListener('online',online)}
 },[])
 return {data,status,chat,board}
}


