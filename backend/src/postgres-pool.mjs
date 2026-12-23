import {readFile} from 'node:fs/promises';
import pg from 'pg';

export async function postgresConfig(env=process.env) {
  const {PGHOST,PGDATABASE,PGUSER,PGPASSWORD,PGSSLROOTCERT}=env;
  const port=Number(env.PGPORT||5432),max=Number(env.PGPOOL_MAX||5);
  if(![PGHOST,PGDATABASE,PGUSER,PGPASSWORD,PGSSLROOTCERT].every(v=>typeof v==='string'&&v.trim()) ||
    /[\s/@?#]/.test(PGHOST)||!Number.isInteger(port)||port<1||port>65535||
    !Number.isInteger(max)||max<1||max>10 || env.PGSSLMODE&&env.PGSSLMODE!=='verify-full')throw Error('CONFIGURATION_REQUIRED');
  let ca;
  try {ca=await readFile(PGSSLROOTCERT,'utf8');}catch{throw Error('CONFIGURATION_REQUIRED');}
  return {host:PGHOST,port,database:PGDATABASE,user:PGUSER,password:PGPASSWORD,
    ssl:{ca,rejectUnauthorized:true,servername:PGHOST},max,
    connectionTimeoutMillis:5000,idleTimeoutMillis:30000,
    statement_timeout:8000,query_timeout:10000,application_name:'bvdu-otp-api'};
}

export async function createPostgresPool(env=process.env,logger=console.error) {
  const pool=new pg.Pool(await postgresConfig(env));
  pool.on('error',()=>logger(JSON.stringify({event:'postgres_pool_unavailable'})));
  return pool;
}
