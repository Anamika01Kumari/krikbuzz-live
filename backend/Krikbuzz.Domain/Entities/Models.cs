public class Users {
 public int Id {get;set;}
 public string Name {get;set;}="";
 public string Email {get;set;}="";
 public string NormalizedEmail {get;set;}="";
 public string PasswordHash {get;set;}="";
 public string Role {get;set;}="";
 public bool IsActive {get;set;}=true;
 public DateTime CreatedAt {get;set;}=DateTime.UtcNow;
 public DateTime LastLoginAt {get;set;}=DateTime.UtcNow;
}
public class Teams {
 public int Id {get;set;}
 public string Name {get;set;}="";
 public string ShortName {get;set;}="";
}
public class Players {
 public int Id {get;set;}
 public int TeamId {get;set;}
 public string Name {get;set;}="";
}
public class Matches {
 public int Id {get;set;}
 public string PublicId {get;set;}="";
 public int LastSeq {get;set;}
 public DateTime NextAt {get;set;}=DateTime.UtcNow;
}
public class Sessions {
 public int Id {get;set;}
 public int MatchId {get;set;}
 public DateTime StartedAt {get;set;}=DateTime.UtcNow;
 public string Result {get;set;}="";
}
public class Innings {
 public int Id {get;set;}
 public int SessionId {get;set;}
 public int Number {get;set;}
 public int TeamId {get;set;}
 public int Target {get;set;}
 public string State {get;set;}="";
}
public class Balls {
 public int Id {get;set;}
 public int MatchId {get;set;}
 public int SessionId {get;set;}
 public int InningsId {get;set;}
 public int Seq {get;set;}
 public string Payload {get;set;}="";
 public DateTime CreatedAt {get;set;}=DateTime.UtcNow;
}
public class Predictions {
 public int Id {get;set;}
 public int UserId {get;set;}
 public int SessionId {get;set;}
 public int Innings {get;set;}
 public int Over {get;set;}
 public string Bucket {get;set;}="";
 public int Points {get;set;}=-1;
 public int Actual {get;set;}=-1;
}
public class Chats {
 public int Id {get;set;}
 public int UserId {get;set;}
 public int SessionId {get;set;}
 public string Text {get;set;}="";
 public DateTime CreatedAt {get;set;}=DateTime.UtcNow;
}
public class Comments {
 public int Id {get;set;}
 public int BallId {get;set;}
 public string Text {get;set;}="";
}
public class Questions {
 public int Id {get;set;}
 public int UserId {get;set;}
 public int SessionId {get;set;}
 public string Question {get;set;}="";
 public string Answer {get;set;}="";
 public int Seq {get;set;}
}
public class Summaries {
 public int Id {get;set;}
 public int InningsId {get;set;}
 public string Text {get;set;}="";
}
public class Subscriptions {
 public int Id {get;set;}
 public string Endpoint {get;set;}="";
 public string Keys {get;set;}="";
}
