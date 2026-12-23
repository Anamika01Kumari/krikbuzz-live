SELECT MatchId,COUNT(*),MAX(Seq) FROM Balls GROUP BY MatchId;
SELECT SessionId,UserId,SUM(Points) FROM Predictions WHERE Points>=0 GROUP BY SessionId,UserId;
