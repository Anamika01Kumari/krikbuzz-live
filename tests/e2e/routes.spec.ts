import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

// The preview already falls back to index.html. Check the deploy rule too,
// and block service workers so the offline shell cannot hide a server 404.
test.use({serviceWorkers:'block'})
test('Vercel SPA routes support direct entry and refresh',async({page})=>{
 const config=JSON.parse(readFileSync(join(__dirname,'../../frontend/vercel.json'),'utf8'))
 expect(config.rewrites).toContainEqual({source:'/(.*)',destination:'/index.html'})
 const routes:Record<string,string>={
  '/':'Live matches','/login':'Welcome back','/signup':'Join the crowd',
  '/profile':'Welcome back','/admin':'Administrator access required',
  '/unauthorized':'Administrator access required'
 }
 for(const name of ['live','scorecard','commentary','predict','leaderboard','chat','ai','offline'])
  routes['/'+name]='Match centre'
 for(const [path,heading] of Object.entries(routes)){
  await test.step(path,async()=>{
   for(const navigate of [()=>page.goto(path),()=>page.reload()]){
    const response=await navigate()
    expect(response?.status()).toBe(200)
    expect(new URL(page.url()).pathname).toBe(path)
    await expect(page.locator('main h1')).toHaveText(heading)
    if(heading==='Match centre'||path==='/')await expect(page.locator('.team.active')).toBeVisible()
   }
  })
 }
})
