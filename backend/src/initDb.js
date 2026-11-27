const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const db = require('./db');

async function ensureDatabaseExists() {
  const config = db.getDbConfig();

  let targetDbName;
  let adminConfig;

  if (config.connectionString) {
    const url = new URL(config.connectionString);
    targetDbName = url.pathname.replace(/^\//, '');
    url.pathname = '/postgres';
    // Remove query params like pgbouncer=true when connecting directly to postgres
    url.search = '';
    adminConfig = { connectionString: url.toString() };
  } else {
    targetDbName = config.database;
    adminConfig = {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: 'postgres',
    };
  }

  if (!targetDbName) {
    throw new Error('Nome do banco de dados não especificado na configuração.');
  }

  const adminClient = new Client(adminConfig);
  try {
    await adminClient.connect();
    const res = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDbName]);
    if (res.rows.length === 0) {
      // Escape double quotes in identifier to safely create database
      const safeDbName = targetDbName.replace(/"/g, '""');
      console.log(`Database "${targetDbName}" not found. Creating...`);
      await adminClient.query(`CREATE DATABASE "${safeDbName}"`);
      console.log(`Database "${targetDbName}" created.`);
    }
  } finally {
    await adminClient.end();
  }
}

async function initDb() {
  try {
    await ensureDatabaseExists();

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Running schema migration...');
    await db.query(schemaSql);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
}

initDb();
