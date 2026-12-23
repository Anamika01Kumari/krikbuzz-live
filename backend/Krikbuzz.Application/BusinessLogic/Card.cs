public class Line {
 public string Name {get;set;}="";
 public int Runs {get;set;}
 public int Balls {get;set;}
 public int Fours {get;set;}
 public int Sixes {get;set;}
 public int Maidens {get;set;}
 public int Wickets {get;set;}
 public string Overs=>Card.Format(Balls);
 public double StrikeRate=>Card.Rate(Runs,Balls,100);
 public double Economy=>Card.Rate(Runs,Balls);
}
public class Card {
 public Line[] Bat {get;set;}=[];
 public Line[] Bowl {get;set;}=[];
 public int Limit {get;set;}=120;
 public int Runs {get;set;}
 public int Wickets {get;set;}
 public int LegalBalls {get;set;}
 public int Extras {get;set;}
 public int Partnership {get;set;}
 public int A {get;set;}
 public int B {get;set;}=1;
 public int Target {get;set;}
 public int OverRuns {get;set;}
 public int LastOver {get;set;}=-1;
 public bool Started {get;set;}
 public bool FreeHit {get;set;}
 public int Over=>LegalBalls/6+1;
 public int Next=>Over+(Started?1:0);
 public int Bowler=>10-(Over-1)%5;
 public bool Done=>LegalBalls>=Limit||Wickets>=10||Target>0&&Runs>=Target;
 public string Overs=>Format(LegalBalls);
 public double RunRate=>Rate(Runs,LegalBalls);
 public double Required=>Rate(Math.Max(0,Target-Runs),Limit-LegalBalls);
 public static string Format(int n)=>$"{n/6}.{n%6}";
 public static double Rate(int r,int n,int factor=6)=>n<=0?0:Math.Round((double)r*factor/n,2);
 public static string[] Buckets=["0-5","6-10","11+"];
 public static int Points(string bucket,int runs,int adjacent=3)=>Math.Abs(Array.IndexOf(Buckets,bucket)-(runs<=5?0:runs<=10?1:2)) switch {0=>10,1=>adjacent,_=>0};
 public static string Draw(int[] weights){
 int pick=Random.Shared.Next(weights.Sum());
 string[] outcomes=["0","1","2","3","4","6","W","WD","NB"];
 for(int i=0;i<9;i++)if((pick-=weights[i])<0)return outcomes[i];
 throw new InvalidOperationException();
 }
 public int Apply(string x){
 if(Done)throw new InvalidOperationException();
 var bat=Bat[A];var bowl=Bowl[Bowler];
 Started=true;
 bool extra=x is "WD" or "NB";
 int r=extra?1:x=="W"?0:int.Parse(x);
 Runs+=r;Partnership+=r;OverRuns+=r;bowl.Runs+=r;
 if(x!="WD")bat.Balls++;
 if(extra){Extras++;FreeHit|=x=="NB";return r;}
 FreeHit=false;
 LegalBalls++;bowl.Balls++;bat.Runs+=r;
 if(x=="4")bat.Fours++;
 if(x=="6")bat.Sixes++;
 if(x=="W"){
 Wickets++;bowl.Wickets++;Partnership=0;
 if(Wickets<10)A=Wickets+1;
 }
 if(r%2==1)(A,B)=(B,A);
 if(LegalBalls%6==0){
 if(OverRuns==0)bowl.Maidens++;
 LastOver=OverRuns;OverRuns=0;Started=false;
 (A,B)=(B,A);
 }
 return r;
 }
}
