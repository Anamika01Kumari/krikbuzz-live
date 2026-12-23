CREATE DATABASE IF NOT EXISTS krikbuzz_live;
USE krikbuzz_live;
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
