import test from 'node:test';
import assert from 'node:assert/strict';
import {databaseConnectionString} from '../server/database-config.js';
test('production selects the configured Supabase pooler instead of a mistaken HTTPS database URL',()=>{
 const env={DATABASE_URL:'https://dashboard.example/project',POSTGRES_URL:'postgres://user:password@pooler.example:6543/postgres',DATABASE_CONNECTION_ENV:'POSTGRES_URL'};
 assert.equal(databaseConnectionString(env),env.POSTGRES_URL);
 assert.throws(()=>databaseConnectionString({...env,DATABASE_CONNECTION_ENV:'DATABASE_URL'}),{code:'DATABASE_CONFIG_INVALID'});
 assert.throws(()=>databaseConnectionString({...env,POSTGRES_URL:''}),{code:'DATABASE_CONFIG_MISSING'});
 assert.throws(()=>databaseConnectionString({...env,DATABASE_CONNECTION_ENV:'UNTRUSTED_SOURCE'}),{code:'DATABASE_CONFIG_INVALID'});
});
test('local database configuration keeps SQLite fallback and accepts PostgreSQL URLs',()=>{
 assert.equal(databaseConnectionString({}),undefined);
 assert.equal(databaseConnectionString({DATABASE_URL:'postgresql://localhost/test'}),'postgresql://localhost/test');
 assert.throws(()=>databaseConnectionString({DATABASE_URL:'not a URL'}),{code:'DATABASE_CONFIG_INVALID'});
});
