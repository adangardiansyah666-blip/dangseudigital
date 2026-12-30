const fs = require('fs');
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
  const sql = fs.readFileSync('supabase/migrations/001_init.sql', 'utf8');
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  await client.query(sql);
  const { rows: p } = await client.query('select slug, name, price from public.products order by created_at');
  const { rows: o } = await client.query("select count(*)::int as n from public.orders");
  console.log('PRODUCTS:' + JSON.stringify(p));
  console.log('ORDERS:' + o[0].n);
  await client.end();
})().catch((e) => { console.error('ERR:' + e.message); process.exit(1); });
