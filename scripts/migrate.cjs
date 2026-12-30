const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function loadEnv(p) {
  const txt = fs.readFileSync(p, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

(async () => {
  loadEnv('.env.local');
  const dir = path.join('supabase', 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  });
  await client.connect();
  for (const f of files) {
    await client.query(fs.readFileSync(path.join(dir, f), 'utf8'));
    console.log('MIGRATED:' + f);
  }
  const { rows: p } = await client.query('select count(*)::int as n from public.products');
  const { rows: b } = await client.query('select id, public from storage.buckets where id like \'produk-%\'');
  console.log('PRODUCTS:' + p[0].n);
  console.log('BUCKETS:' + JSON.stringify(b));
  await client.end();
})().catch((e) => { console.error('ERR:' + e.message); process.exit(1); });
