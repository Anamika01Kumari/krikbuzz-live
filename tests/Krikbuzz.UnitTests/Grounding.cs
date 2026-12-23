using Xunit;

public class Grounding {
    [Fact]
    public void PreventCrossDeliverySubstitution() {
        string[][] permitted = [["one run"], ["wicket"]];
        Assert.Null(Gemini.Validate("""{"item0":"wicket","item1":"one run"}""",permitted));
        Assert.Null(Gemini.Validate("""{"item0":"one run"}""",permitted));
        Assert.Null(Gemini.Validate("""{"item0":"one run","item1":"six runs"}""",permitted));
    }

    [Fact]
    public void CommentaryUsesOnlyRecordedFacts() {
        var payload=Wire.Json(new { bowler="Bowler", batsman="Batter", outcome="WD", score=new {runs=53} });
        var lines=Writer.Choices(payload);
        Assert.All(lines,line=>Assert.Contains("wide",line));
        Assert.Contains(lines,line=>line.Contains("53"));
        Assert.DoesNotContain(lines,line=>line.Contains("wicket"));
    }

    [Fact]
    public void RetryWindowIsSharedAcrossCalls() {
        var quota=new GeminiQuota();
        Assert.False(quota.CoolingDown);
        quota.Pause(TimeSpan.FromSeconds(60));
        Assert.True(quota.CoolingDown);
    }
}
