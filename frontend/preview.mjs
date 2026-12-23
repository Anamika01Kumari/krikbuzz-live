import {preview} from 'vite'
const server=await preview({configFile:false,preview:{
 host:'localhost',port:Number(process.env.PREVIEW_PORT||5173),strictPort:true,
 proxy:{'/api':'http://localhost:5000','/ws':{target:'ws://localhost:5000',ws:true}}
}})
server.printUrls()

