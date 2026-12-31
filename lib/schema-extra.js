// Tables for the CRM, SEO, content and marketing sections of the admin.
const T = (name, cols) => `CREATE TABLE IF NOT EXISTS ${name} (${cols}) CHARACTER SET utf8mb4`;
const ID = 'id INT AUTO_INCREMENT PRIMARY KEY';
const AT = 'created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP';

export const EXTRA_SCHEMA = [
  T('page_seo', "path VARCHAR(191) PRIMARY KEY, title VARCHAR(255) NOT NULL DEFAULT '', description VARCHAR(500) NOT NULL DEFAULT '', keywords VARCHAR(500) NOT NULL DEFAULT ''"),
  T('product_stats', 'product_id VARCHAR(64) NOT NULL, day DATE NOT NULL, views INT NOT NULL DEFAULT 0, carts INT NOT NULL DEFAULT 0, PRIMARY KEY (product_id, day)'),
  T('secrets', 'k VARCHAR(64) PRIMARY KEY, v TEXT NOT NULL'),
  T('snapshots', `${ID}, kind VARCHAR(16) NOT NULL, data JSON NOT NULL, ${AT}, INDEX (kind, id)`),
  T('team_members', `${ID}, name VARCHAR(120) NOT NULL, phone VARCHAR(20) NOT NULL DEFAULT '', token CHAR(43) NOT NULL UNIQUE, active TINYINT(1) NOT NULL DEFAULT 1, ${AT}`),
  T('sales_leads', `${ID}, name VARCHAR(255) NOT NULL, phone VARCHAR(20) NOT NULL DEFAULT '', city VARCHAR(120) NOT NULL DEFAULT '', requirement VARCHAR(1000) NOT NULL DEFAULT '',
    assigned_to INT NULL, status VARCHAR(16) NOT NULL DEFAULT 'new', ${AT}, INDEX (assigned_to)`),
  T('lead_notes', `${ID}, lead_id INT NOT NULL, status VARCHAR(16) NOT NULL DEFAULT '', note VARCHAR(2000) NOT NULL DEFAULT '', actor VARCHAR(120) NOT NULL, ${AT}, INDEX (lead_id)`),
  T('vault_clients', `${ID}, name VARCHAR(191) NOT NULL UNIQUE, contact VARCHAR(255) NOT NULL DEFAULT '', ${AT}`),
  T('vault_entries', `${ID}, client_id INT NOT NULL, title VARCHAR(255) NOT NULL, url VARCHAR(1024) NOT NULL DEFAULT '', username VARCHAR(255) NOT NULL DEFAULT '',
    password_enc TEXT, notes_enc TEXT, expires_on DATE NULL, ${AT}, INDEX (client_id)`),
  T('recommendations', `${ID}, category VARCHAR(40) NOT NULL DEFAULT '', priority VARCHAR(10) NOT NULL DEFAULT 'medium', title VARCHAR(255) NOT NULL, detail TEXT, status VARCHAR(12) NOT NULL DEFAULT 'pending', ${AT}`),
  T('ai_logs', `${ID}, job VARCHAR(40) NOT NULL, ok TINYINT(1) NOT NULL, tokens INT NOT NULL DEFAULT 0, message VARCHAR(1000) NOT NULL DEFAULT '', ${AT}`),
  T('content_pages', `${ID}, kind VARCHAR(10) NOT NULL, slug VARCHAR(160) NOT NULL, title VARCHAR(255) NOT NULL, excerpt VARCHAR(500) NOT NULL DEFAULT '',
    body MEDIUMTEXT, image VARCHAR(255) NOT NULL DEFAULT '', city VARCHAR(120) NOT NULL DEFAULT '', status VARCHAR(12) NOT NULL DEFAULT 'draft', ${AT},
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, UNIQUE KEY (kind, slug)`),
  T('campaigns', `${ID}, name VARCHAR(160) NOT NULL, template VARCHAR(120) NOT NULL, lang VARCHAR(10) NOT NULL DEFAULT 'en', use_name TINYINT(1) NOT NULL DEFAULT 0, route VARCHAR(10) NOT NULL DEFAULT 'meta', message VARCHAR(1000) NOT NULL DEFAULT '', sender VARCHAR(20) NOT NULL DEFAULT '', ${AT}`),
  T('campaign_recipients', `${ID}, campaign_id INT NOT NULL, phone VARCHAR(15) NOT NULL, name VARCHAR(120) NOT NULL DEFAULT '', status VARCHAR(10) NOT NULL DEFAULT 'queued', error VARCHAR(500) NOT NULL DEFAULT '', UNIQUE KEY (campaign_id, phone)`),
  T('social_accounts', `${ID}, name VARCHAR(120) NOT NULL, username VARCHAR(64) NOT NULL UNIQUE, repo_url VARCHAR(512) NOT NULL DEFAULT '', automation TINYINT(1) NOT NULL DEFAULT 0, daily_limit INT NOT NULL DEFAULT 1, ${AT}`),
  T('outreach_leads', `${ID}, business VARCHAR(255) NOT NULL, city VARCHAR(120) NOT NULL DEFAULT '', category VARCHAR(120) NOT NULL DEFAULT '', phone VARCHAR(40) NOT NULL DEFAULT '',
    website VARCHAR(512) NOT NULL DEFAULT '', email VARCHAR(254) NOT NULL DEFAULT '', subject VARCHAR(255) NOT NULL DEFAULT '', body TEXT, status VARCHAR(16) NOT NULL DEFAULT 'new',
    error VARCHAR(500) NOT NULL DEFAULT '', token CHAR(32) NOT NULL UNIQUE, dedupe VARCHAR(191) NOT NULL UNIQUE, sent_at TIMESTAMP NULL, ${AT}`),
  T('suppressions', `email VARCHAR(191) PRIMARY KEY, ${AT}`),
];
