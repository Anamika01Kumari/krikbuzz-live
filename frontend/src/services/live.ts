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
 let socket:WebSocket|undefined,disposed=false,retry=500,timer=0,last=0,current:Snapshot|undefined,version=0,rankVersion=0
 function apply(s:Snapshot){
 current=s;last=s.balls.at(-1)?.seq||0
 set(s)
 localStorage.cursor=String(last)
 cache.then(db=>db.transaction('cards','readwrite').objectStore('cards').put({...s,mine:[]},'demo')).catch(()=>{})
 }
 const restored=cache.then(db=>new Promise<void>(resolve=>{
 const req=db.transaction('cards').objectStore('cards').get('demo')
 req.onerror=()=>resolve()
 req.onsuccess=()=>{if(!disposed&&!current&&req.result){current=req.result;last=current!.balls.at(-1)?.seq||0;set(current);state('Cached')}resolve()}
 })).catch(()=>{})
 async function ranking(){
 const id=++rankVersion
 try{const {data}=await api.get(match+'leaderboard');if(id===rankVersion&&!disposed)ranks(data)}catch{}
 }
 async function refresh(){
 const id=++version
 const [{data:s},{data:history}]=await Promise.all([api.get(match+'snapshot'),api.get(match+'chat')])
 if(disposed||id!==version)return
 const balls:Ball[]=s.balls.map((x:string)=>JSON.parse(x))
 if(!socket||socket.readyState!==1){
 if(!current||last>(balls.at(-1)?.seq||0))apply({...s,balls,comments:Object.fromEntries(s.comments.map((x:any)=>[x.at,x.text]))})
 }
 if(current && current.session===s.session)apply({...current,mine:s.mine,summaries:s.summaries,comments:{...current.comments,...Object.fromEntries(s.comments.map((x:any)=>[x.at,x.text]))}})
 messages(old=>Array.from(new Map([...history,...old].filter(x=>x.sessionId===s.session).map(x=>[x.id,x])).values()).sort((a,b)=>a.id-b.id).slice(-60))
 void ranking()
 }
 function reconnect(){
 if(disposed)return
 state(navigator.onLine?'Reconnecting':'Offline')
 timer=window.setTimeout(connect,retry);retry=Math.min(15000,retry*2)
 }
 async function connect(){
 try{
 await refresh()
 if(disposed)return
 const ws=socket=new WebSocket((import.meta.env.VITE_WS_BASE_URL||location.origin.replace(/^http/,'ws'))+'/ws?matchId=demo&since='+last)
 let watchdog=window.setTimeout(()=>ws.close(),30000)
 ws.onclose=()=>{clearTimeout(watchdog);reconnect()}
 let crossed=false
 ws.onopen=()=>state('Synchronizing')
 ws.onmessage=e=>{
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
 else if(['summary','prediction_result'].includes(x.type))void refresh().catch(()=>{})
 else if(x.type==='error'||x.type==='heartbeat'&&x.at>last)ws.close()
 else if(x.type==='heartbeat'){
 state('Live');retry=500
 if(crossed){crossed=false;void refresh().catch(()=>{})}
 }
 }
 }catch{reconnect()}
 }
 void restored.then(()=>{if(!disposed)void connect()})
 const offline=()=>{state('Offline');socket?.close()}
 window.addEventListener('offline',offline)
 return ()=>{disposed=true;clearTimeout(timer);socket?.close();window.removeEventListener('offline',offline)}
 },[])
 return {data,status,chat,board}
}


