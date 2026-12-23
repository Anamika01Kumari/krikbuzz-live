using Microsoft.EntityFrameworkCore;
public class Store(DbContextOptions<Store> options):DbContext(options){
 public DbSet<Users> Users => Set<Users>();
 public DbSet<Teams> Teams => Set<Teams>();
 public DbSet<Players> Players => Set<Players>();
 public DbSet<Matches> Matches => Set<Matches>();
 public DbSet<Sessions> Sessions => Set<Sessions>();
 public DbSet<Innings> Innings => Set<Innings>();
 public DbSet<Balls> Balls => Set<Balls>();
 public DbSet<Predictions> Predictions => Set<Predictions>();
 public DbSet<Chats> Chats => Set<Chats>();
 public DbSet<Comments> Comments => Set<Comments>();
 public DbSet<Questions> Questions => Set<Questions>();
 public DbSet<Summaries> Summaries => Set<Summaries>();
 public DbSet<Subscriptions> Subscriptions => Set<Subscriptions>();

 protected override void OnModelCreating(ModelBuilder b){
 b.Entity<Users>().HasIndex(x=>x.NormalizedEmail).IsUnique();
 b.Entity<Teams>().HasIndex(x=>x.ShortName).IsUnique();
 b.Entity<Players>().HasOne<Teams>().WithMany().HasForeignKey(x=>x.TeamId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Matches>().HasIndex(x=>x.PublicId).IsUnique();
 b.Entity<Sessions>().HasOne<Matches>().WithMany().HasForeignKey(x=>x.MatchId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Innings>().HasOne<Sessions>().WithMany().HasForeignKey(x=>x.SessionId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Innings>().HasOne<Teams>().WithMany().HasForeignKey(x=>x.TeamId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Innings>().HasIndex(x=>new {x.SessionId,x.Number}).IsUnique();
 b.Entity<Balls>().HasOne<Matches>().WithMany().HasForeignKey(x=>x.MatchId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Balls>().HasOne<Sessions>().WithMany().HasForeignKey(x=>x.SessionId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Balls>().HasOne<Innings>().WithMany().HasForeignKey(x=>x.InningsId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Balls>().HasIndex(x=>new {x.MatchId,x.Seq}).IsUnique();
 b.Entity<Predictions>().HasOne<Users>().WithMany().HasForeignKey(x=>x.UserId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Predictions>().HasOne<Sessions>().WithMany().HasForeignKey(x=>x.SessionId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Predictions>().HasIndex(x=>new {x.UserId,x.SessionId,x.Innings,x.Over}).IsUnique();
 b.Entity<Chats>().HasOne<Users>().WithMany().HasForeignKey(x=>x.UserId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Chats>().HasOne<Sessions>().WithMany().HasForeignKey(x=>x.SessionId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Comments>().HasOne<Balls>().WithMany().HasForeignKey(x=>x.BallId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Comments>().HasIndex(x=>x.BallId).IsUnique();
 b.Entity<Questions>().HasOne<Users>().WithMany().HasForeignKey(x=>x.UserId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Questions>().HasOne<Sessions>().WithMany().HasForeignKey(x=>x.SessionId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Summaries>().HasOne<Innings>().WithMany().HasForeignKey(x=>x.InningsId).OnDelete(DeleteBehavior.Restrict);
 b.Entity<Summaries>().HasIndex(x=>x.InningsId).IsUnique();
 b.Entity<Subscriptions>().HasIndex(x=>x.Endpoint).IsUnique();

 }
 public async Task<Matches> Lock()=>(await Matches.FromSqlRaw("SELECT * FROM Matches WHERE PublicId='demo' FOR UPDATE").ToListAsync()).Single();
}
