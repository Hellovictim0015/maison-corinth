// MySQL access layer. Tables are created automatically on first use,
// and the store is seeded with the starter catalogue once.
import mysql from 'mysql2/promise';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seed';
import { EXTRA_SCHEMA } from './schema-extra';

const g = globalThis;

const SEED_ROOMS = [
  { scene: 'salon', name: 'The salon', price: 6999, bg: '#F3D5C8', points: ['Three wall panels with ornamental corners', 'A pair of brass-tone sconces', 'An oval mirror frame'] },
  { scene: 'boudoir', name: 'The boudoir', price: 5999, bg: '#E9D0E2', points: ['A curved moulding arch behind the bed', 'Two bedside lamps', 'Corner panels either side'] },
  { scene: 'library', name: 'The library', price: 5499, bg: '#CFE5D6', points: ['Appliques for shelves and cabinets', 'A classic desk lamp', 'A bust and book props'] },
  { scene: 'banquet', name: 'The banquet hall', price: 7999, bg: '#F6E6BE', points: ['A ceiling medallion', 'Candle-style lights', 'A set of wall frames'] },
];

// MySQL 8 refuses a password login without TLS until it has cached the user (it forgets on restart),
// so a database on this machine is reached over TLS. The certificate is self-signed, hence no verification.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1'];

function baseConfig() {
  const host = process.env.DB_HOST || 'localhost';
  return {
    ...(LOCAL_HOSTS.includes(host) && !g.__mcNoTls ? { ssl: { rejectUnauthorized: false } } : {}),
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'maison_corinth',
  };
}

const opts = {
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  decimalNumbers: true,
  timezone: 'Z',
};

export function pool() {
  if (!g.__mcPool) {
    g.__mcPool = process.env.DATABASE_URL
      ? mysql.createPool({ uri: process.env.DATABASE_URL, ...opts })
      : mysql.createPool({ ...baseConfig(), ...opts });
    // keep every timestamp in UTC regardless of the MySQL server's own timezone
    g.__mcPool.on('connection', (c) => c.query("SET time_zone='+00:00'"));
  }
  return g.__mcPool;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL UNIQUE,
    image VARCHAR(255) NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(120) NOT NULL DEFAULT '',
    slug VARCHAR(220) NOT NULL UNIQUE,
    category_id VARCHAR(36) NULL,
    price INT NOT NULL DEFAULT 0,
    mrp INT NULL,
    tag VARCHAR(40) NOT NULL DEFAULT '',
    description TEXT,
    specs JSON,
    images JSON,
    colors JSON,
    bg VARCHAR(20) NOT NULL DEFAULT '',
    bg2 VARCHAR(20) NOT NULL DEFAULT '',
    style VARCHAR(20) NOT NULL DEFAULT '',
    featured TINYINT(1) NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX (category_id), INDEX (active)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS room_sets (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INT NOT NULL DEFAULT 0,
    points JSON,
    image VARCHAR(255) NOT NULL DEFAULT '',
    bg VARCHAR(20) NOT NULL DEFAULT '',
    scene VARCHAR(20) NOT NULL DEFAULT '',
    active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    phone VARCHAR(15) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL DEFAULT '',
    address VARCHAR(400) NOT NULL DEFAULT '',
    pincode VARCHAR(10) NOT NULL DEFAULT '',
    city VARCHAR(80) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) PRIMARY KEY,
    seq INT NOT NULL AUTO_INCREMENT UNIQUE,
    user_id VARCHAR(36) NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    address VARCHAR(400) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    city VARCHAR(80) NOT NULL DEFAULT '',
    items JSON NOT NULL,
    subtotal INT NOT NULL,
    shipping INT NOT NULL DEFAULT 0,
    total INT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending_payment',
    rzp_order_id VARCHAR(64) NOT NULL DEFAULT '',
    rzp_payment_id VARCHAR(64) NOT NULL DEFAULT '',
    tracking VARCHAR(200) NOT NULL DEFAULT '',
    note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP NULL,
    INDEX (status), INDEX (user_id), INDEX (rzp_order_id), INDEX (created_at)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS otps (
    phone VARCHAR(15) PRIMARY KEY,
    code_hash CHAR(64) NOT NULL,
    expires_at BIGINT NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    last_sent BIGINT NOT NULL
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS settings (
    k VARCHAR(64) PRIMARY KEY,
    v TEXT
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS admin_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(60) NOT NULL,
    target VARCHAR(220) NOT NULL DEFAULT '',
    ip VARCHAR(64) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (created_at)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS enquiries (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    service VARCHAR(80) NOT NULL DEFAULT '',
    message VARCHAR(1000) NOT NULL DEFAULT '',
    status VARCHAR(16) NOT NULL DEFAULT 'new',
    note VARCHAR(1000) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (status), INDEX (created_at)
  ) CHARACTER SET utf8mb4`,
];

async function migrate() {
  if (!process.env.DATABASE_URL) {
    const c = baseConfig();
    const { database, ...server } = c; // connect to the server first: the database may not exist yet
    let root;
    try {
      root = await mysql.createConnection(server);
    } catch (e) {
      if (e.code !== 'HANDSHAKE_NO_SSL_SUPPORT') throw e;
      g.__mcNoTls = true; // this server has TLS switched off
      delete server.ssl;
      root = await mysql.createConnection(server);
    }
    const dbName = database.replace(/[^a-zA-Z0-9_]/g, '');
    await root.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await root.end();
  }
  const p = pool();
  for (const sql of [...SCHEMA, ...EXTRA_SCHEMA]) await p.query(sql);

  // columns added after the first release (CREATE TABLE IF NOT EXISTS does not add them)
  const [col] = await p.query("SHOW COLUMNS FROM products LIKE 'short_desc'");
  if (!col.length) await p.query("ALTER TABLE products ADD COLUMN short_desc VARCHAR(200) NOT NULL DEFAULT '' AFTER tag");
  const [sz] = await p.query("SHOW COLUMNS FROM products LIKE 'sizes'");
  if (!sz.length) await p.query('ALTER TABLE products ADD COLUMN sizes JSON NULL AFTER price');
  const [rt] = await p.query("SHOW COLUMNS FROM campaigns LIKE 'route'");
  if (!rt.length) await p.query("ALTER TABLE campaigns ADD COLUMN route VARCHAR(10) NOT NULL DEFAULT 'meta', ADD COLUMN message VARCHAR(1000) NOT NULL DEFAULT '', ADD COLUMN sender VARCHAR(20) NOT NULL DEFAULT ''");

  const [flag] = await p.query("SELECT v FROM settings WHERE k='seeded'");
  if (!flag.length) {
    const [[{ n }]] = await p.query('SELECT COUNT(*) n FROM products');
    if (n === 0) {
      const catIds = {};
      for (const [i, c] of SEED_CATEGORIES.entries()) {
        const id = 'cat-' + c.slug;
        catIds[c.name] = id;
        await p.query('INSERT IGNORE INTO categories (id,name,slug,sort_order) VALUES (?,?,?,?)', [id, c.name, c.slug, i]);
      }
      for (const [i, s] of SEED_PRODUCTS.entries()) {
        await p.query(
          `INSERT IGNORE INTO products (id,name,short_name,slug,category_id,price,tag,description,specs,images,colors,bg,bg2,style,featured,active,sort_order)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`,
          [s.id, s.name, s.short || '', s.id, catIds[s.cat], s.price, s.tag || '', s.desc, JSON.stringify(s.specs || []), '[]', '[]', '', '', s.style || '', s.featured ? 1 : 0, i],
        );
      }
    }
    await p.query("INSERT INTO settings (k,v) VALUES ('seeded','1') ON DUPLICATE KEY UPDATE v='1'");
  }

  // room sets: start with the four classic rooms once; after that the admin owns the list
  const [rflag] = await p.query("SELECT v FROM settings WHERE k='rooms_seeded'");
  if (!rflag.length) {
    const [[{ n }]] = await p.query('SELECT COUNT(*) n FROM room_sets');
    if (n === 0) {
      let old = {};
      try {
        const [[row]] = await p.query("SELECT v FROM settings WHERE k='roomSets'");
        old = row ? JSON.parse(row.v) : {};
      } catch {}
      for (const [i, r] of SEED_ROOMS.entries()) {
        await p.query('INSERT IGNORE INTO room_sets (id,name,price,points,image,bg,scene,active,sort_order) VALUES (?,?,?,?,?,?,?,1,?)', [
          'room-' + r.scene, r.name, Number(old[r.name + ' set']) || r.price, JSON.stringify(r.points), '', r.bg, r.scene, i,
        ]);
      }
    }
    await p.query("INSERT INTO settings (k,v) VALUES ('rooms_seeded','1') ON DUPLICATE KEY UPDATE v='1'");
  }
}

// changes whenever a table is added or altered, so a running dev server migrates again without a restart
const SCHEMA_VERSION = [...SCHEMA, ...EXTRA_SCHEMA].join();

export function ready() {
  if (!g.__mcReady || g.__mcSchema !== SCHEMA_VERSION) {
    g.__mcSchema = SCHEMA_VERSION;
    g.__mcReady = migrate().catch((e) => {
      g.__mcReady = null;
      throw e;
    });
  }
  return g.__mcReady;
}

export async function q(sql, params = []) {
  await ready();
  const [rows] = await pool().query(sql, params);
  return rows;
}
