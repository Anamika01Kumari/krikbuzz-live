using Microsoft.EntityFrameworkCore;
using WebPush;
using System.Net;
public record Device(string Endpoint,Dictionary<string,string> Keys,bool Disable);
public class Alerts(IServiceScopeFactory scopes,IConfiguration cfg,ILogger<Alerts> log):BackgroundService {
 public static void Routes(RouteGroupBuilder group){
 group.MapPost("/push",async Task<IResult>(Device d,Store db,IConfiguration cfg)=>{
 if(string.IsNullOrEmpty(cfg["Push:PrivateKey"]))return Results.StatusCode(503);
 if(!Uri.TryCreate(d.Endpoint,UriKind.Absolute,out var uri)||uri.Scheme!="https"||!uri.IsDefaultPort||d.Endpoint.Length>512||
 !(uri.Host is "fcm.googleapis.com" or "updates.push.services.mozilla.com" or "web.push.apple.com"||uri.Host.EndsWith(".notify.windows.com"))||!d.Keys.ContainsKey("auth")||!d.Keys.ContainsKey("p256dh"))return Results.BadRequest();
 var row=await db.Subscriptions.SingleOrDefaultAsync(s=>s.Endpoint==d.Endpoint);
 if(d.Disable){if(row!=null)db.Remove(row);}
 else if(row==null)db.Add(new Subscriptions{Endpoint=d.Endpoint,Keys=Wire.Json(d.Keys)});
 await db.SaveChangesAsync();return Results.Ok();
 }).RequireAuthorization();
 }
 protected override async Task ExecuteAsync(CancellationToken ct){
 if(string.IsNullOrEmpty(cfg["Push:PrivateKey"]))return;
 int cursor=-1;
 using var client=new WebPushClient();
 while(!ct.IsCancellationRequested){
 using var owner=scopes.CreateScope();
 await using var lease=await WorkerLease.Try(owner.ServiceProvider.GetRequiredService<Store>(),"Alerts",ct);
 if(lease==null){await Task.Delay(2000,ct);continue;}
 while(!ct.IsCancellationRequested&&await lease.PingAsync(ct)){
 try{
 using var scope=scopes.CreateScope();
 var db=scope.ServiceProvider.GetRequiredService<Store>();
 if(cursor<0)cursor=await db.Matches.Select(m=>m.LastSeq).FirstAsync(ct);
 foreach(var b in await db.Balls.Where(b=>b.Seq>cursor).OrderBy(b=>b.Seq).Take(50).ToListAsync(ct)){
 cursor=b.Seq;
 if(!b.Payload.Contains("\"isWicket\":true"))continue;
 foreach(var d in await db.Subscriptions.ToListAsync(ct)){
 try{
 var keys=System.Text.Json.JsonSerializer.Deserialize<Dictionary<string,string>>(d.Keys)!;
 await client.SendNotificationAsync(new PushSubscription(d.Endpoint,keys["p256dh"],keys["auth"]),Wire.Json(new{b.Seq}),new VapidDetails(cfg["Push:Subject"],cfg["Push:PublicKey"],cfg["Push:PrivateKey"]));
 }catch(WebPushException e)when(e.StatusCode==HttpStatusCode.Gone){db.Remove(d);await db.SaveChangesAsync(ct);}
 }
 }
 }catch(Exception e){log.LogWarning("Push delivery failed {Error}",e.GetType().Name);}
 await Task.Delay(1000,ct);
 }
 }
}
}
