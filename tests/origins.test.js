import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedRequestOrigin} from '../server/origins.js';
test('canonical origin accepts trailing slash configuration and exact additional domain',()=>{
 const config={canonical:'https://bankindonesia-gamma.vercel.app/',additional:'https://cobilitterlessindonesia.vercel.app'};
 assert.equal(allowedRequestOrigin('https://bankindonesia-gamma.vercel.app',config),true);
 assert.equal(allowedRequestOrigin('https://cobilitterlessindonesia.vercel.app',config),true);
 for(const origin of ['null','https://evil.example','https://cobilitterlessindonesia.vercel.app.evil.example','http://cobilitterlessindonesia.vercel.app','https://cobilitterlessindonesia.vercel.app:444','https://evil.example@cobilitterlessindonesia.vercel.app','https://cobilitterlessindonesia.vercel.app/path'])assert.equal(allowedRequestOrigin(origin,config),false);
});
test('fallback applies only without configured canonical origin',()=>{
 assert.equal(allowedRequestOrigin('http://127.0.0.1:5173',{fallback:'http://127.0.0.1:5173'}),true);
 assert.equal(allowedRequestOrigin('https://evil.example',{canonical:'https://cobilitterlessindonesia.vercel.app',fallback:'https://evil.example'}),false);
});
