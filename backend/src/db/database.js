import Database from 'better-sqlite3';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = join(__dirname, '../../');
const dbPath = join(dbDir, 'civicfix.db');
const schemaPath = join(__dirname, 'schema.sql');

mkdirSync(dbDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

if (!existsSync(schemaPath)) {
  console.error('FATAL: schema.sql not found at', schemaPath);
  process.exit(1);
}

const schema = readFileSync(schemaPath, 'utf8');
db.exec(schema);

export default db;
