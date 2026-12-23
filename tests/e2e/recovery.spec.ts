import {expect,test} from '@playwright/test'

test.use({serviceWorkers:'block'})
test('server wake, cached restart and socket recovery',async({page})=>{
 let unavailable=true,attempts=0,active=0,peak=0,snapshots=0
 page.on('request',r=>{if(r.url().endsWith('/demo/snapshot'))snapshots++})
 await page.route('**/api/health',async route=>{
   attempts++
   peak=Math.max(peak,++active)
   try{
     if(!unavailable)return await route.continue()
     await new Promise(resolve=>setTimeout(resolve,600))
     await route.fulfill({status:503,body:'Starting'})
   }finally{active--}
 })
 let disconnect:()=>void
 await page.routeWebSocket(/\/ws\?/,ws=>{
   const upstream=ws.connectToServer()
   disconnect=()=>{void ws.close();void upstream.close()}
 })
 await page.goto('/live')
 await expect(page.getByText(/Waking up the match server/)).toBeVisible()
 await expect.poll(()=>attempts).toBeGreaterThanOrEqual(2)
 expect(snapshots).toBe(0)
 expect(peak).toBe(1)
 unavailable=false
 const tag=page.locator('.tag')
 await expect(tag).toHaveText('LIVE')
 const cursor=await page.evaluate(()=>Number(localStorage.cursor))
 unavailable=true
 await page.reload()
 await expect(tag).toHaveText('CACHED')
 await expect(page.locator('.team.active')).toBeVisible()
 unavailable=false
 await expect(tag).toHaveText('LIVE')
 unavailable=true
 disconnect!()
 await expect(tag).toHaveText('CACHED')
 unavailable=false
 await expect(tag).toHaveText('LIVE')
 await expect.poll(()=>page.evaluate(()=>Number(localStorage.cursor))).toBeGreaterThan(cursor)
})
