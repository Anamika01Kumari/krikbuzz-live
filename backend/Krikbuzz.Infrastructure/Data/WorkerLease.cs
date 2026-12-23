using Microsoft.EntityFrameworkCore;
using MySqlConnector;

// Dedicated physical connection releases its advisory lock even when the worker throws.
public static class WorkerLease {
 public static async Task<MySqlConnection?> Try(Store db,string name,CancellationToken ct){
 var config=new MySqlConnectionStringBuilder(db.Database.GetConnectionString() ?? throw new InvalidOperationException("Missing MySQL connection string")){Pooling=false};
 var connection=new MySqlConnection(config.ConnectionString);
 try{
 await connection.OpenAsync(ct);
 using var cmd=new MySqlCommand("SELECT GET_LOCK(@name,0)",connection);
 cmd.Parameters.AddWithValue("@name","krikbuzz_live."+name);
 if(Convert.ToInt32(await cmd.ExecuteScalarAsync(ct))==1)return connection;
 }catch{await connection.DisposeAsync();throw;}
 await connection.DisposeAsync();
 return null;
 }
}

