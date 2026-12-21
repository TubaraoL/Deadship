/// <reference types="node" />
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

// Mudança de estrutura vai pela conexão direta; o pooler fica para a API.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error('Defina DATABASE_URL (ou DATABASE_URL_UNPOOLED) no .env.local ou no ambiente.');
  process.exit(1);
}

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
const statements = schema
  .replace(/--.*$/gm, '')
  .split(';')
  .map((statement) => statement.trim())
  .filter(Boolean);

const sql = neon(url);
await sql.transaction(statements.map((statement) => sql.query(statement)));

const host = new URL(url).hostname;
console.log(`Schema aplicado (${statements.length} comandos) em ${host}.`);
