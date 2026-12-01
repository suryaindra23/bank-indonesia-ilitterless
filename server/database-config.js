export function databaseConnectionString(env=process.env){
 const source=env.DATABASE_CONNECTION_ENV||'DATABASE_URL';
 if(!['DATABASE_URL','POSTGRES_URL'].includes(source))throw Object.assign(Error('DATABASE_CONNECTION_ENV harus DATABASE_URL atau POSTGRES_URL.'),{code:'DATABASE_CONFIG_INVALID'});
 const value=env[source];
 if(!value&&env.DATABASE_CONNECTION_ENV)throw Object.assign(Error('Variabel koneksi database yang dipilih belum diisi.'),{code:'DATABASE_CONFIG_MISSING'});
 if(value){let valid=false;try{valid=['postgres:','postgresql:'].includes(new URL(value).protocol);}catch{}
  if(!valid)throw Object.assign(Error('Koneksi database harus menggunakan protokol PostgreSQL.'),{code:'DATABASE_CONFIG_INVALID'});
 }
 return value;
}
