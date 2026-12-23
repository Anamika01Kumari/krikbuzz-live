import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r','').trim()
test('Postman covers required REST routes and supporting routes',()=>{
 const collection=JSON.parse(read('tests/Krikbuzz.postman_collection.json'))
 const code=read('backend/Krikbuzz.Api/Program.cs')+read('backend/Krikbuzz.Api/BackgroundServices/Alerts.cs')
 const routes=Array.from(code.matchAll(/(app|auth|match|group)\.Map(Get|Post)\("([^"]+)"/g),([,group,method,path])=>method.toUpperCase()+' '+({app:'',auth:'/api/auth',match:'/api/matches/demo',group:'/api/matches/demo'})[group]+path)
 const requests=collection.item.map(x=>x.request.method+' '+x.request.url.replace('{{api}}','/api').split('?')[0])
 assert(routes.includes('GET /ws'))
 assert.equal(requests.length,13)
 assert.deepEqual(routes.filter(x=>x!=='GET /ws').sort(),requests.sort())
})
test('SQL scripts match the embedded migration',()=>{
 const ddl=read('database/schema.sql').split('USE krikbuzz_live;')[1].trim()
 const seed=read('database/seed.sql')
 const migration=read('backend/Krikbuzz.Infrastructure/Migrations/Initial.cs')
 assert(migration.includes(ddl+'\n'+seed))
 assert.equal(seed.match(/INSERT INTO Players/g).length,22)
 assert(ddl.includes('UNIQUE (`MatchId`,`Seq`)'))
 assert(ddl.includes('UNIQUE (`UserId`,`SessionId`,`Innings`,`Over`)'))
})
test('README links resolve',()=>{
 for(const [,path] of read('README.md').matchAll(/\]\(([^)]+)\)/g))assert(read(path).length>0)
})
