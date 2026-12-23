using Microsoft.EntityFrameworkCore;
using System.Text.Json;
public static class Wire {
 static readonly JsonSerializerOptions Settings=new(JsonSerializerDefaults.Web);
 public static string Json(object o)=>JsonSerializer.Serialize(o,Settings);
 public static Card Read(Innings i)=>JsonSerializer.Deserialize<Card>(i.State,Settings)!;
}
public class Simulator(IServiceScopeFactory scopes,IConfiguration cfg,Feed feed,ILogger<Simulator> log):BackgroundService {
 protected override async Task ExecuteAsync(CancellationToken ct){
 while(!ct.IsCancellationRequested){
 try{
 if(cfg.GetValue("Simulation:Enabled",true))await Step(false);
 }catch(Exception e){log.LogError(e,"Simulation interrupted");}
 await Task.Delay(200,ct);
 }
 }
 public async Task Step(bool force){
 using var scope=scopes.CreateScope();
 var db=scope.ServiceProvider.GetRequiredService<Store>();
 await using var tx=await db.Database.BeginTransactionAsync();
 var match=await db.Lock();
 if(!force&&match.NextAt>DateTime.UtcNow)return;
 var session=await db.Sessions.OrderByDescending(x=>x.Id).FirstOrDefaultAsync();
 bool fresh=session==null||session.Result!="";
 if(fresh){
 session=new Sessions{MatchId=match.Id};
 db.Add(session);await db.SaveChangesAsync();
 }
 var sid=session!.Id;
 var i=await db.Innings.Where(x=>x.SessionId==sid).OrderByDescending(x=>x.Id).FirstOrDefaultAsync();
 var card=i==null?null:Wire.Read(i);
 if(card==null||card.Done){
 var teams=await db.Teams.OrderBy(x=>x.Id).Take(2).ToArrayAsync();
 int n=card==null?1:2;
 async Task<Line[]> Lines(int id)=>await db.Players.Where(x=>x.TeamId==id).OrderBy(x=>x.Id).Select(x=>new Line{Name=x.Name}).ToArrayAsync();
 card=new Card{Bat=await Lines(teams[n-1].Id),Bowl=await Lines(teams[2-n].Id),Target=card==null?0:card.Runs+1,Limit=6*cfg.GetValue("Simulation:OversPerInnings",20)};
 i=new Innings{SessionId=sid,Number=n,TeamId=teams[n-1].Id,Target=card.Target};
 db.Add(i);await db.SaveChangesAsync();
 }
 var outcome=Card.Draw(cfg.GetSection("Simulation:Weights").Get<int[]>()??[32,34,9,1,12,5,4,2,1]);
 if(card.FreeHit&&outcome=="W")outcome="0";
 int over=card.Over,number=card.LegalBalls%6+1;
 string batsman=card.Bat[card.A].Name,partner=card.Bat[card.B].Name,bowler=card.Bowl[card.Bowler].Name;
 int runs=card.Apply(outcome);
 i!.State=Wire.Json(card);
 if(!card.Started||card.Done){
 foreach(var p in await db.Predictions.Where(p=>p.SessionId==sid&&p.Innings==i.Number&&p.Points<0).ToListAsync()){
 if(p.Over==over){
 p.Actual=card.Started?card.OverRuns:card.LastOver;
 p.Points=Card.Points(p.Bucket,p.Actual,cfg.GetValue("AdjacentPoints",3));
 }else if(card.Done)p.Points=-2;
 }
 }
 if(card.Done&&i.Number==2)session.Result=card.Runs>=card.Target?"Australia won":card.Runs==card.Target-1?"Tie":"India won";
 var now=DateTime.UtcNow;
 match.NextAt=now.AddSeconds(Math.Clamp(cfg.GetValue("Simulation:IntervalSeconds",2),1,3));
 var seq=++match.LastSeq;
 db.Add(new Balls{Seq=seq,SessionId=sid,MatchId=match.Id,InningsId=i.Id,CreatedAt=now,
 Payload=Wire.Json(new{type="ball",matchId="demo",seq,session=sid,innings=i.Number,over,number,outcome,batsman,partner,bowler,runs,isWicket=outcome=="W",isLegal=outcome is not ("WD" or "NB"),score=card,result=session.Result,createdAt=now,fresh})});
 await db.SaveChangesAsync();await tx.CommitAsync();
 feed.Publish(new{type="tick"});
 }
}
