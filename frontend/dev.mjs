import {build,createServer} from 'vite'
import {resolve} from 'node:path'
import tailwind from 'tailwindcss'
process.env.NODE_ENV='development'
// Use Rollup for dependency preparation when esbuild cannot traverse ancestor directories.
const entries={
 react:"export {useEffect,useState,useRef} from 'react'",
 'react/jsx-dev-runtime':"export {jsxDEV,Fragment} from 'react/jsx-dev-runtime'",
 'react/jsx-runtime':"export {jsx,jsxs,Fragment} from 'react/jsx-runtime'",
 'react-dom/client':"export {createRoot} from 'react-dom/client'",
 'react-router-dom':"export {BrowserRouter,Link,NavLink,useLocation,useNavigate} from 'react-router-dom'",
 axios:"export {default} from 'axios'",
 'lucide-react':"export {Moon,Sun,Radio,MessagesSquare,Mic,Sparkles,Trophy,Target,House,Bell,ArrowUpRight,UserCircle} from 'lucide-react'"
}
const outDir='node_modules/.krik-dev'
const file=name=>name.replaceAll('/','-')
await build({configFile:false,mode:'development',define:{'process.env.NODE_ENV':'"development"'},
 plugins:[{name:'local-deps',resolveId(id){if(id.includes('local:'))return id.slice(id.lastIndexOf('local:'))},load(id){if(id.startsWith('local:'))return entries[id.slice(6).replaceAll('\\','/')]}}],
 build:{outDir,emptyOutDir:false,minify:false,lib:{
 entry:Object.fromEntries(Object.keys(entries).map(name=>[file(name),'local:'+name])),
 formats:['es'],fileName:(_,name)=>name+'.js'
 }}
})
const server=await createServer({
 configFile:false,
 optimizeDeps:{noDiscovery:true,include:[]},
 resolve:{alias:Object.keys(entries).map(name=>({find:new RegExp('^'+name+'$'),replacement:resolve(outDir,file(name)+'.js').replaceAll('\\','/')}))},
 css:{postcss:{plugins:[tailwind({content:['./src/**/*.tsx']})]}},
 server:{host:'localhost',port:5173,strictPort:true,proxy:{
 '/api':'http://localhost:5000',
 '/ws':{target:'ws://localhost:5000',ws:true}
 }}
})
await server.listen()
server.printUrls()


