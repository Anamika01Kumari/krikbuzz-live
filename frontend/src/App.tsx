import {useEffect,useState,useRef,FormEvent} from 'react'
import {Link,NavLink,useLocation,useNavigate} from 'react-router-dom'
import {Moon,Sun,Radio,MessagesSquare,Mic,Sparkles,Trophy,Target,House,Bell,ArrowUpRight,UserCircle} from 'lucide-react'
import {api,match,useLive,Ball,Line} from './services/live'
import './styles/main.css'

const teams=['India','Australia']
const tabs=['Live','Scorecard','Commentary','Predict','Leaderboard','Chat','AI']
const link=(s:string)=>s==='Home'?'/':'/'+s.toLowerCase()
const nav=(s:string)=><NavLink key={s} to={link(s)}>{s==='AI'?'Ask AI':s==='Predict'?'Predictions':s}</NavLink>
const error=(e:any)=>e.response?.data?.error||({401:'Check your login details.',429:'Too many requests. Try again shortly.',503:'Service unavailable. Please retry later.'} as any)[e.response?.status]||'Connection failed. Please retry.'
function Auth({signup}:{signup:boolean}){
 const [notice,set]=useState(''),[busy,wait]=useState(false)
 async function submit(e:FormEvent<HTMLFormElement>){
 e.preventDefault();wait(true)
 try{
 const {data}=await api.post('/auth/'+(signup?'signup':'login'),Object.fromEntries(new FormData(e.currentTarget)))
 sessionStorage.token=data.token;sessionStorage.user=JSON.stringify(data.user);location.assign('/live')
 }catch(e){set(error(e));wait(false)}
 }
 return <form className="box auth" onSubmit={submit}><h1>{signup?'Join the crowd':'Welcome back'}</h1>
 {signup&&<input name="name" required minLength={2} placeholder="Display name" aria-label="Name"/>}
 <input name="email" required type="email" placeholder="Email" aria-label="Email"/>
 <input name="password" required minLength={8} type="password" placeholder="Password" aria-label="Password"/>
 <button disabled={busy}>{signup?'Sign up':'Log in'}</button><p role="alert">{notice}</p><Link to={signup?'/login':'/signup'}>{signup?'Already registered? Log in':'Create your account'}</Link></form>
}
function Stats({ball,full=false}:{ball:Ball,full?:boolean}){
 const c=ball.score
 function table(bowl:boolean){
 const fields:(keyof Line)[]=bowl?['overs','maidens','runs','wickets','economy']:['runs','balls','fours','sixes','strikeRate']
 return <div className="scroll"><table><thead><tr>{[bowl?'Bowler':'Batter',...(bowl?['O','M','R','W','Econ']:['R','B','4s','6s','SR'])].map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{(bowl?c.bowl:c.bat).map((p,i)=>(full||c.done||(bowl?i===c.bowler:[c.a,c.b].includes(i)))&&<tr key={p.name}><td>{p.name}{!bowl&&!c.done&&i===c.a?' *':''}</td>{fields.map(k=><td key={k}>{p[k]}</td>)}</tr>)}</tbody></table></div>
 }
 return <section className="box"><h2>{teams[ball.innings-1]} · {c.runs}/{c.wickets} <small>({c.overs})</small></h2>{table(false)}{table(true)}</section>
}
function Bubble({x}:{x:string}){return <span className={'ball x'+x}>{x}</span>}
export default function App(){
 const {data,status,chat,board}=useLive()
 const path=useLocation().pathname.slice(1)||'home',go=useNavigate()
 const user=JSON.parse(sessionStorage.user||'null')
 const [dark,theme]=useState(localStorage.theme==='dark'),[toast,notify]=useState(''),[busy,work]=useState(''),[picked,pick]=useState<any>(),[text,type]=useState(''),[question,ask]=useState(''),[answers,reply]=useState<string[]>([]),[listening,listen]=useState(false),[push,enable]=useState(localStorage.push==='yes')
 const bottom=useRef<HTMLDivElement>(null)
 const [chatError,setChatError]=useState('')
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);localStorage.theme=dark?'dark':'light'},[dark])
 useEffect(()=>{bottom.current?.scrollTo(0,bottom.current.scrollHeight)},[chat,answers,path])
 useEffect(()=>{if(toast){const t=setTimeout(()=>notify(''),4000);return()=>clearTimeout(t)}},[toast])
 useEffect(()=>{if(sessionStorage.token){
 const payload=JSON.parse(atob(sessionStorage.token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))
 const timer=setTimeout(logout,Math.max(0,payload.exp*1000-Date.now()));return()=>clearTimeout(timer)
 }},[])
 function logout(){sessionStorage.clear();location.assign('/')}
 async function send(route:string,body:any){
 if(!user){go('/login');return}
 if(busy)return
 if(route==='chat')setChatError('')
 work(route)
 try{
 const {data:r}=await api.post(match+route,body)
 if(route==='chat')type('')
 if(route==='ask'&&r.source==='unavailable'){notify('Gemini is unavailable. Retry when the provider is connected.');return}
 if(route==='ask'){reply(old=>[...old,body.question,r.answer]);ask('')}
 if(route==='predictions'){pick(r);notify('Prediction locked in')}
 if(route==='simulate')notify('Delivery requested')
 }catch(e){
   if(route==='chat')setChatError(error(e))
   else notify(error(e))
 }finally{work('')}
 }
 async function alerts(){
 try{
 if(!('PushManager' in window)||!import.meta.env.VITE_VAPID_PUBLIC_KEY)throw Error()
 if(import.meta.env.MODE!=='production')return notify('Use the production preview on localhost:5174 to enable alerts.')
 if(!push && await Notification.requestPermission()!=='granted')return notify('Allow notifications in your browser to receive wickets.')
 const reg=await navigator.serviceWorker.getRegistration()
 if(!reg?.active)return notify('Offline installation is still in progress. Retry after refresh.')
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:import.meta.env.VITE_VAPID_PUBLIC_KEY})
 await api.post(match+'push',{...sub.toJSON(),disable:push})
 if(push)await sub.unsubscribe()
 localStorage.push=push?'no':'yes';enable(!push)
 }catch{notify('Notifications unavailable. Check permission and push configuration.')}
 }
 function voice(){
 const Speech=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition
 if(!Speech)return notify('Voice input is unavailable in this browser.')
 const rec=new Speech();rec.lang='en-IN';rec.onresult=(e:any)=>ask(e.results[0][0].transcript)
 rec.onend=()=>listen(false);rec.onerror=()=>notify('Microphone unavailable. Type your question instead.')
 try{rec.start();listen(true)}catch{listen(false);notify('Voice recognition could not start. Type your question instead.')}
 }
 function content(){
 if(path==='login'||path==='signup')return <Auth key={path} signup={path==='signup'}/>
 if(path==='unauthorized'||path==='admin'&&user?.role!=='admin')return <h1>Administrator access required</h1>
 if(path==='profile')return user?<section className="box"><h1>{user.name}</h1>{user.email} · {user.role}<p><button onClick={alerts}><Bell/>{push?'Disable':'Enable'} wicket alerts</button></p><button onClick={logout}>Log out</button></section>:<Auth signup={false}/>
 if(path==='admin')return <section className="box"><h1>Simulation · demo</h1><button disabled={!!busy} onClick={()=>send('simulate',{})}>Generate delivery</button></section>
 if(!['home','offline',...tabs.map(x=>x.toLowerCase())].includes(path))return <h1>404 · Page not found</h1>
 const b=data?.balls.at(-1)
 const connection=status==='Offline'?'Offline · Waiting for a connection':status==='Synchronizing'?'Synchronizing live scores':'Waking up the match server…'
 if(!b||!data)return <>
 <div className="heading"><h1>Match centre</h1></div>
 <section className="hero" role="status">
 <h2>{connection}</h2>
 <p>Scores will appear automatically when connected.</p>
 <div aria-hidden="true" className="mt-6 space-y-4 motion-safe:animate-pulse">
 {[1,2].map(n=><div key={n} className="flex justify-between"><div className="h-6 w-1/3 rounded bg-white/20"/><div className="h-6 w-1/4 rounded bg-white/20"/></div>)}
 <div className="h-3 w-2/3 rounded bg-white/20"/>
 </div></section></>
 const c=b.score,first=data.balls.slice().reverse().find(x=>x.innings===1),home=path==='home',live=status==='Live'&&path!=='offline'
 const chosen=[...data.mine,picked].find(x=>x?.sessionId===b.session&&x.innings===b.innings&&x.over===c.next)
 const prediction=<section className="box"><h2><Target/>Predict the over</h2>
 {c.done||c.next>c.limit/6?<p>Predictions reopen next innings.</p>:<>
 <p>How many runs in over <strong>{c.next}</strong>?</p><div className="flex gap-2">{['0-5','6-10','11+'].map(bucket=><button className={'pick '+(chosen?.bucket===bucket?'selected':'')} key={bucket} disabled={!live||!!busy||!!chosen} onClick={()=>send('predictions',{session:b.session,innings:b.innings,over:c.next,bucket})}>{bucket}</button>)}</div>
 <small>{chosen?'Prediction saved':'Exact +10 pts · Adjacent +3 pts'}</small></>}
 {data.mine.filter(x=>x.points>=0).slice(-3).map(x=><p key={x.id}>Over {x.over} · {x.actual} runs · +{x.points} pts</p>)}</section>
 const leaderboard=<section className="box"><h2><Trophy/>Leaderboard</h2>{!board.length&&<p>Rankings appear after the first scored over.</p>}{board.map(x=><div key={x.id} className={'rank '+(x.id==user?.id?'me':'')}><strong>{x.rank<=3?['🥇','🥈','🥉'][x.rank-1]:x.rank}</strong><div>{x.name}<small>{x.correctPredictions}/{x.totalPredictions} · {x.accuracy}%</small></div><b>{x.totalPoints} pts</b></div>)}</section>
 const fan=<section className="box"><h2><MessagesSquare/>Fan chat</h2><div className="thread" role="log" aria-label="Fan messages" ref={path==='ai'?undefined:bottom}>{!chat.length&&<p>Start the conversation.</p>}{chat.map(x=><p key={x.id} data-message-id={x.id}><b>{x.name}</b> · {new Date(x.createdAt.endsWith('Z')?x.createdAt:x.createdAt+'Z').toLocaleTimeString()}<br/><span>{x.text}</span></p>)}</div>
 {chatError&&<p role="alert">{chatError}</p>}
 <form onSubmit={e=>{e.preventDefault();send('chat',{text})}}><input required maxLength={300} aria-label="Message" placeholder="Join the discussion" value={text} onChange={e=>type(e.target.value)}/><button disabled={!live||!!busy}>Send</button></form></section>
 const ai=<section className="box"><h2><Sparkles/>Ask the match</h2><div ref={path==='ai'?bottom:undefined} className="thread">{answers.map((a,i)=><p key={i} className={i%2?'bot':'mine'}>{a}</p>)}{busy==='ask'&&'Checking the scorecard…'}</div>
 {['Who is the top scorer?','What is the run rate?'].map(q=><button key={q} className="soft" onClick={()=>ask(q)}>{q}</button>)}
 <form onSubmit={e=>{e.preventDefault();send('ask',{question})}}><input aria-label="Question" required value={question} maxLength={300} onChange={e=>ask(e.target.value)} placeholder="Ask a question"/><button type="button" disabled={listening} aria-label="Dictate" onClick={voice}>{listening?'Listening…':<Mic/>}</button><button disabled={!live||!!busy}>{toast&&question?'Retry':'Ask'}</button></form><button className="soft" onClick={()=>reply([])}>Clear conversation</button></section>
 const commentary=<section className="box"><h2><Radio/>Ball by ball</h2>{data.balls.slice(path==='commentary'?0:-8).reverse().map(x=><div className="event" key={x.seq}><small>{x.over-1}.{x.number}</small><Bubble x={x.outcome}/><div>{data.comments[x.seq]||x.bowler+' to '+x.batsman+' · '+x.outcome}<small>{data.comments[x.seq]?'AI commentary':'Factual fallback'} · Innings {x.innings}</small></div></div>)}</section>
 const scorecard=<>{[first,b.innings===2?b:null].map(x=>x&&<Stats full ball={x} key={x.innings}/> )}{data.summaries.map(s=><section className="box" key={s.sessionId+'-'+s.number}><h2>Match {s.sessionId} · Innings {s.number} summary</h2>{s.text}</section>)}</>
 const panels:Record<string,React.ReactNode>={scorecard,offline:scorecard,commentary,predict:prediction,leaderboard,chat:fan,ai}
 return <>
 <div className="heading"><h1>{home?'Live matches':'Match centre'}</h1><span>{live?'● Live feed':(path==='offline'?'Cached':connection)+' · Last update '+new Date(b.createdAt).toLocaleTimeString()}</span></div>
 <div className="gridview"><div>
 <article className="hero"><div className="flex justify-between"><span role="status" className="tag">{live?<><i/> LIVE</>:'CACHED'}</span>T20 &nbsp; / &nbsp; MATCH {b.session} &nbsp; / &nbsp; INNINGS {b.innings}</div>
 {teams.map((t,i)=><div key={t} className={'team '+(b.innings===i+1?'active':'')}><span className={'crest c'+i}>{i?'AUS':'IND'}</span>{t}<strong>{i===1&&!c.target?'Yet to bat':<>{(i?c:first?.score)?.runs}/{(i?c:first?.score)?.wickets} <em>({(i?c:first?.score)?.overs})</em></>}</strong></div>)}
 <div className="metrics">CRR <b>{c.runRate}</b> {c.target>0&&<>Target <b>{c.target}</b> RRR <b>{c.required}</b></>} Extras <b>{c.extras}</b> Partnership <b>{c.partnership}</b></div>
 <p aria-live="polite">{b.result||(c.done?'Innings complete':c.target?'Australia need '+(c.target-c.runs)+' from '+(c.limit-c.legalBalls)+' balls':c.bat[c.a].name+' *  &  '+c.bat[c.b].name+'   ·   '+c.bowl[c.bowler].name)}</p>
 </article><section className="recent"><b>Recent</b>{data.balls.filter(x=>x.innings===b.innings).slice(-8).map(x=><Bubble key={x.seq} x={x.outcome}/>)}</section>
 {home?<div className="actions"><Link to="/live">Watch live <ArrowUpRight/></Link><Link to="/scorecard">Scorecard</Link></div>:<nav aria-label="Match sections" className="tabs">{tabs.map(nav)}</nav>}
 {panels[path]||<><Stats ball={b}/>{commentary}</>}
 </div><aside>{path!=='predict'&&prediction}{path!=='leaderboard'&&leaderboard}{path!=='chat'&&fan}{path!=='ai'&&ai}</aside></div></>
 }
 return <><a className="skip" href="#content">Skip to match content</a><header><div className="wrap"><Link className="brand" to="/"><img src="/icon.svg" width="36" alt=""/>Krikbuzz <b>Live</b></Link>
 <nav aria-label="Primary">{['Live','Scorecard','Predict','Leaderboard','AI'].map(nav)}</nav>
 <button aria-label="Toggle theme" className="soft" onClick={()=>theme(!dark)}>{dark?<Sun/>:<Moon/>}</button>
 {user?<details><summary aria-label="Account"><UserCircle/></summary><div className="box"><Link to="/profile">Profile</Link>{user.role==='admin'&&<Link to="/admin">Admin</Link>}<button onClick={logout}>Log out</button></div></details>:<Link className="login" to="/login">Log in</Link>}</div></header>
 <main id="content" tabIndex={-1} className="wrap">{content()}</main>{toast&&<div role="status" className="toast">{toast}</div>}
 <footer aria-label="Mobile navigation">{[House,Radio,Target,MessagesSquare,Sparkles].map((Icon,i)=>{const t=['Home','Live','Predict','Chat','AI'][i];return <NavLink key={t} to={link(t)}><Icon/>{t}</NavLink>})}</footer></>
}

