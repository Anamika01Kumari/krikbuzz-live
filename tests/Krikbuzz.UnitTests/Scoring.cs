using Xunit;
using System.Text.Json;
public class Scoring {
 static Card New()=>new(){Bat=Enumerable.Range(1,11).Select(_=>new Line()).ToArray(),Bowl=Enumerable.Range(1,11).Select(_=>new Line()).ToArray()};
 [Theory]
 [InlineData(6,"1.0")][InlineData(12,"2.0")][InlineData(14,"2.2")][InlineData(17,"2.5")]
 public void Overs(int n,string text)=>Assert.Equal(text,Card.Format(n));
 [Theory][InlineData("WD")][InlineData("NB")]
 public void IllegalStartsOver(string x){
 var c=New();c.Apply(x);Assert.Equal(0,c.LegalBalls);Assert.Equal(1,c.Extras);Assert.Equal(2,c.Next);Assert.Equal(0,c.RunRate);
 }
 [Fact]public void Rotation(){
 var c=New();c.Apply("1");Assert.Equal(1,c.A);
 foreach(var x in new[]{"2","4","6","0","W"})c.Apply(x);
 Assert.Equal(13,c.Runs);Assert.Equal(13,c.RunRate);Assert.Equal(1,c.Wickets);Assert.Equal(0,c.A);Assert.Equal(2,c.B);Assert.Equal(9,c.Bowler);Assert.Equal(13,c.LastOver);
 Assert.Equal(1,c.Bat[1].Sixes);Assert.Equal(1,c.Bowl[10].Wickets);
 }
 [Fact]public void Transition(){
 var c=New();c.Limit=6;
 for(int i=0;i<6;i++)c.Apply("0");
 Assert.True(c.Done);Assert.Equal(1,c.Bowl[10].Maidens);
 var chase=New();chase.Target=c.Runs+1;chase.Apply("WD");Assert.True(chase.Done);
 }
 [Fact]public void AllOut(){
 var c=New();for(int i=0;i<10;i++)c.Apply("W");
 Assert.True(c.Done);Assert.Throws<InvalidOperationException>(()=>c.Apply("1"));
 }
 [Theory][InlineData("0-5",5,10)][InlineData("6-10",11,3)][InlineData("11+",0,0)][InlineData("11+",11,10)]
 public void Points(string bucket,int runs,int score)=>Assert.Equal(score,Card.Points(bucket,runs));
 [Fact]public void Persistence(){
 var c=New();c.Apply("NB");var copy=Wire.Read(new Innings{State=Wire.Json(c)});
 Assert.True(copy.FreeHit);Assert.Equal(1,copy.Runs);Assert.Equal(2,copy.Next);
 }
 [Fact]public void Fact(){
 using var b=JsonDocument.Parse(Wire.Json(new{bowler="Pat",batsman="Gill",outcome="W"}));
 Assert.Equal("Pat to Gill — wicket",Answers.Fact(b.RootElement));
 }
}
