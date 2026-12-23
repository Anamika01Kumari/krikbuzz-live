using System.Collections.Concurrent;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

public class Feed(IServiceScopeFactory scopes,IConfiguration cfg,ILogger<Feed> log):BackgroundService {
 readonly ConcurrentDictionary<WebSocket,Channel<string>> clients=new();
 readonly SemaphoreSlim wake=new(0,1);
 IConnectionMultiplexer? redis;
 static RedisChannel topic=RedisChannel.Literal("krikbuzz.demo");
 public int Cursor {get;private set;}
 void Local(string data){
 if(data.Contains("\"type\":\"tick\"")){
 try{wake.Release();}catch(SemaphoreFullException){}
 return;
 }
 foreach(var pair in clients)if(!pair.Value.Writer.TryWrite(data))pair.Key.Abort();
 }
 public void Publish(object value){
 string data=Wire.Json(value);
 if(redis?.IsConnected==true){
 try{redis.GetSubscriber().Publish(topic,data,CommandFlags.FireAndForget);return;}catch(RedisException){}
 }
 Local(data);
 }
 protected override async Task ExecuteAsync(CancellationToken ct){
 using(var scope=scopes.CreateScope())Cursor=await scope.ServiceProvider.GetRequiredService<Store>().Matches.Select(m=>m.LastSeq).FirstAsync(ct);
 var heartbeat=DateTime.UtcNow;
 while(!ct.IsCancellationRequested){
 try{
 if(redis==null&&cfg.GetValue<bool>("Redis:Enabled")){
 _=Connect(); 
 }
 using var scope=scopes.CreateScope();
 var db=scope.ServiceProvider.GetRequiredService<Store>();
 var rows=await db.Balls.AsNoTracking().Where(b=>b.Seq>Cursor).OrderBy(b=>b.Seq).Take(256).ToListAsync(ct);
 foreach(var row in rows){
 Local(row.Payload);Cursor=row.Seq;
 using var doc=JsonDocument.Parse(row.Payload);
 var root=doc.RootElement;
 var score=root.GetProperty("score");
 void Signal(string type)=>Local(Wire.Json(new{type,at=row.Seq}));
 if(root.GetProperty("fresh").GetBoolean())Signal("match_start");
 if(!score.GetProperty("started").GetBoolean()||score.GetProperty("done").GetBoolean()){Signal("prediction_result");Signal("leaderboard");}
 if(score.GetProperty("done").GetBoolean())Signal("innings_end");
 if(root.GetProperty("result").GetString()!="")Signal("match_end");
 }
 if(DateTime.UtcNow>=heartbeat){Local(Wire.Json(new{type="heartbeat",at=Cursor}));heartbeat=DateTime.UtcNow.AddSeconds(15);}
 }catch(Exception e){log.LogError(e,"Feed retry");}
 await wake.WaitAsync(250,ct);
 }
 }
 int connecting;
 async Task Connect(){
 if(Interlocked.Exchange(ref connecting,1)!=0)return;
 try{
 var connection=await ConnectionMultiplexer.ConnectAsync(cfg["Redis:ConnectionString"]!);
 await connection.GetSubscriber().SubscribeAsync(topic,(_,v)=>Local(v.ToString()));
 redis=connection;
 }catch(Exception e){log.LogWarning(e,"Redis unavailable");await Task.Delay(5000);}
 finally{Interlocked.Exchange(ref connecting,0);}
 }
 public async Task Stream(HttpContext ctx,Store db,int since){
 using var ws=await ctx.WebSockets.AcceptWebSocketAsync();
 var q=Channel.CreateBounded<string>(512);
 clients[ws]=q;
 using var stop=CancellationTokenSource.CreateLinkedTokenSource(ctx.RequestAborted);
 var ct=stop.Token;
 async Task Listen(){
 try{while((await ws.ReceiveAsync(new ArraySegment<byte>(new byte[256]),ct)).MessageType!=WebSocketMessageType.Close){}}
 catch(WebSocketException){}finally{stop.Cancel();}
 }
 var listener=Listen();
 async Task Send(string data){
 using var timeout=CancellationTokenSource.CreateLinkedTokenSource(ct);
 timeout.CancelAfter(5000);
 await ws.SendAsync(new ArraySegment<byte>(Encoding.UTF8.GetBytes(data)),WebSocketMessageType.Text,true,timeout.Token);
 }
 try{
 int high=await db.Matches.Select(x=>x.LastSeq).FirstAsync(ct);
 if(since>high){await Send(Wire.Json(new{type="error",error="Invalid cursor"}));return;}
 while(since<high){
 var batch=await db.Balls.AsNoTracking().Where(x=>x.Seq>since&&x.Seq<=high).OrderBy(x=>x.Seq).Take(128).ToListAsync(ct);
 if(batch.Count==0)return;
 foreach(var b in batch){if(b.Seq!=since+1)return;await Send(b.Payload);since=b.Seq;}
 }
 await Send(Wire.Json(new{type="heartbeat",at=high}));
 await foreach(var data in q.Reader.ReadAllAsync(ct)){
 using var doc=JsonDocument.Parse(data);
 if(doc.RootElement.TryGetProperty("seq",out var seq)){
 if(seq.GetInt32()<=since)continue;
 if(seq.GetInt32()!=++since)return;
 }
 await Send(data);
 }
 }catch(Exception e)when(e is OperationCanceledException or WebSocketException){}
 finally{
 clients.TryRemove(ws,out _);
 if(ws.State==WebSocketState.CloseReceived)try{await ws.CloseOutputAsync(WebSocketCloseStatus.NormalClosure,"",CancellationToken.None);}catch(WebSocketException){}
 stop.Cancel();try{await listener;}catch(OperationCanceledException){}
 }
 }
}
