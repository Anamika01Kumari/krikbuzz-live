// Isolated rendering check. This fixture does not exercise the API or wire protocol.
import {createServer} from 'node:http'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
const profile=mkdtempSync(join(tmpdir(),'krik-smoke-'))
const team=Array.from({length:11},(_,i)=>({name:'Test player '+i,balls:1,runs:1,fours:0,sixes:0,overs:'0.1',economy:6,maidens:0,wickets:0,strikeRate:100}))
const ball={session:1,seq:1,innings:1,over:1,number:1,outcome:'1',batsman:'Test player 0',bowler:'Test player 10',createdAt:new Date().toISOString(),score:{bat:team,bowl:team,a:1,b:0,bowler:10,limit:120,next:2,runs:1,wickets:0,overs:'0.1',runRate:6,extras:0,partnership:1}}
const server=createServer((req,res)=>{
 const path=req.url
 if(path.startsWith('/api/')){
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify(path.endsWith('snapshot')?{session:1,balls:[JSON.stringify(ball)],mine:[],comments:[],summaries:[]}:[]))
 }else if(/^\/(assets\/[\w.-]+|icon.svg|manifest.webmanifest)$/.test(path)){
 res.setHeader('Content-Type',path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':path.endsWith('svg')?'image/svg+xml':'application/json')
 res.end(readFileSync(new URL('../frontend/dist'+path,import.meta.url)))
 }else if(path==='/live'){
 res.setHeader('Content-Type','text/html')
 res.end(readFileSync(new URL('../frontend/dist/index.html',import.meta.url),'utf8')+'<script>setTimeout(()=>document.body.dataset.layout=document.documentElement.scrollWidth<=innerWidth?"fits":"overflow",700)</script>')
 }else{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1')
await new Promise(resolve=>server.once('listening',resolve))
try{
 for(const width of [375,1280]){
 const {stdout}=await promisify(execFile)(process.argv[2],['--headless','--disable-background-networking','--disable-gpu','--in-process-gpu','--no-first-run','--user-data-dir='+profile,'--window-size='+width+',850','--virtual-time-budget=1500','--dump-dom','http://127.0.0.1:'+server.address().port+'/live'],{timeout:18000,windowsHide:true})
 assert(stdout.includes('Test player 1'), 'scorecard missing')
 assert(stdout.includes('data-layout="fits"'),'page overflows')
 console.log('Rendered scorecard within requested window',width)
 }
}finally{server.closeAllConnections();server.close()}

