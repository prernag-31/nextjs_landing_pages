import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHandler} from '../src/server.mjs';

test('PostgreSQL readiness fails privately, recovers, and liveness never accesses storage',async()=>{
 let available=false,calls=0;
 const server=createServer(createHandler({execute:async()=>{},ready:async()=>{calls++;if(!available)throw Error('synthetic-private-db');return true;}}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try {
  const base='http://127.0.0.1:'+server.address().port;
  assert.equal((await fetch(base+'/health')).status,200);assert.equal(calls,0);
  const failed=await fetch(base+'/ready');assert.equal(failed.status,503);assert.doesNotMatch(await failed.text(),/synthetic-private-db/);
  available=true;assert.equal((await fetch(base+'/ready')).status,200);
 }finally{server.close();}
});
