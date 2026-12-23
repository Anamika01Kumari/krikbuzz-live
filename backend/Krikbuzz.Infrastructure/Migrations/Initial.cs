using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
[DbContext(typeof(Store)),Migration("20261222000000_Initial")]
public class Initial:Migration {
 protected override void Up(MigrationBuilder m){
 foreach(var statement in """
CREATE TABLE IF NOT EXISTS Users (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `Name` varchar(512) NOT NULL,
 `Email` varchar(512) NOT NULL,
 `NormalizedEmail` varchar(512) NOT NULL UNIQUE,
 `PasswordHash` varchar(512) NOT NULL,
 `Role` varchar(512) NOT NULL,
 `IsActive` tinyint(1) NOT NULL,
 `CreatedAt` datetime(6) NOT NULL,
 `LastLoginAt` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Teams (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `Name` varchar(512) NOT NULL,
 `ShortName` varchar(512) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Players (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `TeamId` int NOT NULL,
 FOREIGN KEY (TeamId) REFERENCES Teams(Id),
 `Name` varchar(512) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Matches (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `PublicId` varchar(512) NOT NULL UNIQUE,
 `LastSeq` int NOT NULL,
 `NextAt` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Sessions (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `MatchId` int NOT NULL,
 FOREIGN KEY (MatchId) REFERENCES Matches(Id),
 `StartedAt` datetime(6) NOT NULL,
 `Result` varchar(512) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Innings (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `SessionId` int NOT NULL,
 FOREIGN KEY (SessionId) REFERENCES Sessions(Id),
 `Number` int NOT NULL,
 `TeamId` int NOT NULL,
 FOREIGN KEY (TeamId) REFERENCES Teams(Id),
 `Target` int NOT NULL,
 `State` longtext NOT NULL,
 UNIQUE (`SessionId`,`Number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Balls (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `MatchId` int NOT NULL,
 FOREIGN KEY (MatchId) REFERENCES Matches(Id),
 `SessionId` int NOT NULL,
 FOREIGN KEY (SessionId) REFERENCES Sessions(Id),
 `InningsId` int NOT NULL,
 FOREIGN KEY (InningsId) REFERENCES Innings(Id),
 `Seq` int NOT NULL,
 `Payload` longtext NOT NULL,
 `CreatedAt` datetime(6) NOT NULL,
 UNIQUE (`MatchId`,`Seq`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Predictions (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `UserId` int NOT NULL,
 FOREIGN KEY (UserId) REFERENCES Users(Id),
 `SessionId` int NOT NULL,
 FOREIGN KEY (SessionId) REFERENCES Sessions(Id),
 `Innings` int NOT NULL,
 `Over` int NOT NULL,
 `Bucket` varchar(512) NOT NULL,
 `Points` int NOT NULL,
 `Actual` int NOT NULL,
 UNIQUE (`UserId`,`SessionId`,`Innings`,`Over`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Chats (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `UserId` int NOT NULL,
 FOREIGN KEY (UserId) REFERENCES Users(Id),
 `SessionId` int NOT NULL,
 FOREIGN KEY (SessionId) REFERENCES Sessions(Id),
 `Text` longtext NOT NULL,
 `CreatedAt` datetime(6) NOT NULL,
 INDEX (UserId,CreatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Comments (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `BallId` int NOT NULL UNIQUE,
 FOREIGN KEY (BallId) REFERENCES Balls(Id),
 `Text` longtext NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Questions (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `UserId` int NOT NULL,
 FOREIGN KEY (UserId) REFERENCES Users(Id),
 `SessionId` int NOT NULL,
 FOREIGN KEY (SessionId) REFERENCES Sessions(Id),
 `Question` longtext NOT NULL,
 `Answer` longtext NOT NULL,
 `Seq` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Summaries (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `InningsId` int NOT NULL UNIQUE,
 FOREIGN KEY (InningsId) REFERENCES Innings(Id),
 `Text` longtext NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS Subscriptions (
 `Id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
 `Endpoint` varchar(512) NOT NULL UNIQUE,
 `Keys` longtext NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO Matches(PublicId,LastSeq,NextAt) VALUES ('demo',0,UTC_TIMESTAMP());
INSERT IGNORE INTO Teams(Name,ShortName) VALUES ('India','IND'),('Australia','AUS');
INSERT INTO Players(TeamId,Name) SELECT Id,'Rohit Sharma' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Rohit Sharma');
INSERT INTO Players(TeamId,Name) SELECT Id,'Shubman Gill' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Shubman Gill');
INSERT INTO Players(TeamId,Name) SELECT Id,'Virat Kohli' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Virat Kohli');
INSERT INTO Players(TeamId,Name) SELECT Id,'Suryakumar Yadav' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Suryakumar Yadav');
INSERT INTO Players(TeamId,Name) SELECT Id,'Rishabh Pant' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Rishabh Pant');
INSERT INTO Players(TeamId,Name) SELECT Id,'Hardik Pandya' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Hardik Pandya');
INSERT INTO Players(TeamId,Name) SELECT Id,'Ravindra Jadeja' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Ravindra Jadeja');
INSERT INTO Players(TeamId,Name) SELECT Id,'Axar Patel' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Axar Patel');
INSERT INTO Players(TeamId,Name) SELECT Id,'Kuldeep Yadav' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Kuldeep Yadav');
INSERT INTO Players(TeamId,Name) SELECT Id,'Jasprit Bumrah' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Jasprit Bumrah');
INSERT INTO Players(TeamId,Name) SELECT Id,'Arshdeep Singh' FROM Teams WHERE ShortName='IND' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Arshdeep Singh');
INSERT INTO Players(TeamId,Name) SELECT Id,'Travis Head' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Travis Head');
INSERT INTO Players(TeamId,Name) SELECT Id,'David Warner' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='David Warner');
INSERT INTO Players(TeamId,Name) SELECT Id,'Mitchell Marsh' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Mitchell Marsh');
INSERT INTO Players(TeamId,Name) SELECT Id,'Glenn Maxwell' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Glenn Maxwell');
INSERT INTO Players(TeamId,Name) SELECT Id,'Josh Inglis' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Josh Inglis');
INSERT INTO Players(TeamId,Name) SELECT Id,'Tim David' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Tim David');
INSERT INTO Players(TeamId,Name) SELECT Id,'Marcus Stoinis' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Marcus Stoinis');
INSERT INTO Players(TeamId,Name) SELECT Id,'Pat Cummins' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Pat Cummins');
INSERT INTO Players(TeamId,Name) SELECT Id,'Mitchell Starc' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Mitchell Starc');
INSERT INTO Players(TeamId,Name) SELECT Id,'Adam Zampa' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Adam Zampa');
INSERT INTO Players(TeamId,Name) SELECT Id,'Josh Hazlewood' FROM Teams WHERE ShortName='AUS' AND NOT EXISTS(SELECT 1 FROM Players WHERE Name='Josh Hazlewood');
""".Split(';',StringSplitOptions.RemoveEmptyEntries|StringSplitOptions.TrimEntries)) m.Sql(statement);
 }
 protected override void Down(MigrationBuilder m)=>throw new NotSupportedException();
}
