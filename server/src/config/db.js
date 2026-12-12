import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../../database.sqlite');
const sqlite = sqlite3.verbose();

const db = new sqlite.Database(dbPath);

// Promise-based wrapper for sqlite queries
export const dbAsync = {
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  },

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

export async function initDatabase() {
  console.log('Initializing SQLite Database at:', dbPath);

  // Enable foreign keys
  await dbAsync.run('PRAGMA foreign_keys = ON;');

  // Users Table
  await dbAsync.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'citizen',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Issues Table
  await dbAsync.run(`
    CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address_text TEXT,
      status TEXT NOT NULL DEFAULT 'reported',
      severity TEXT NOT NULL DEFAULT 'medium',
      priority_score INTEGER NOT NULL DEFAULT 50,
      priority_breakdown TEXT,
      is_duplicate_flagged INTEGER DEFAULT 0,
      parent_issue_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Issue Images Table
  await dbAsync.run(`
    CREATE TABLE IF NOT EXISTS issue_images (
      id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL,
      image_url TEXT NOT NULL,
      is_primary INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE
    );
  `);

  // Issue AI Analysis Table
  await dbAsync.run(`
    CREATE TABLE IF NOT EXISTS issue_analysis (
      id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL,
      analysis_status TEXT NOT NULL DEFAULT 'pending',
      ai_category TEXT,
      ai_severity TEXT,
      confidence REAL,
      ai_explanation TEXT,
      detected_indicators TEXT,
      analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE
    );
  `);

  // Issue Status History Table
  await dbAsync.run(`
    CREATE TABLE IF NOT EXISTS issue_status_history (
      id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL,
      old_status TEXT,
      new_status TEXT NOT NULL,
      changed_by TEXT NOT NULL,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE
    );
  `);

  // Seed Default Users if empty
  const userCount = await dbAsync.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('Seeding initial demo users and issues...');
    const hashedPass = await bcrypt.hash('password123', 10);

    // Citizen
    await dbAsync.run(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      ['usr_citizen_1', 'Rahul Sharma (Citizen)', 'citizen@civiclens.org', hashedPass, 'citizen']
    );

    // Admin
    await dbAsync.run(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      ['usr_admin_1', 'Officer Priya Verma (Admin)', 'admin@civiclens.org', hashedPass, 'admin']
    );

    // Seed Demo Issues for instant duplicate detection & map demo
    // Base coordinate: Delhi/NCR demo lat: 28.6139, lon: 77.2090
    await dbAsync.run(
      `INSERT INTO issues (id, user_id, title, description, category, latitude, longitude, address_text, status, severity, priority_score, priority_breakdown, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 hours'))`,
      [
        'iss_demo_1',
        'usr_citizen_1',
        'Dangerous Deep Pothole on Main Ring Road',
        'Large deep pothole causing severe traffic slowdown near metro pillar 42. Multiple vehicles hit it.',
        'pothole',
        28.6139,
        77.2090,
        'Connaught Place Ring Road, Delhi',
        'ai_analyzed',
        'high',
        85,
        JSON.stringify({ severityScore: 40, duplicateScore: 15, locationScore: 20, ageScore: 10 })
      ]
    );

    await dbAsync.run(
      `INSERT INTO issue_images (id, issue_id, image_url) VALUES (?, ?, ?)`,
      ['img_demo_1', 'iss_demo_1', 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80']
    );

    await dbAsync.run(
      `INSERT INTO issue_analysis (id, issue_id, analysis_status, ai_category, ai_severity, confidence, ai_explanation, detected_indicators)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'anl_demo_1',
        'iss_demo_1',
        'success',
        'pothole',
        'high',
        0.94,
        'Visible large cavity in asphalt with active vehicle traffic risk.',
        JSON.stringify(['asphalt cracking', 'deep hole', 'road edge hazard'])
      ]
    );

    await dbAsync.run(
      `INSERT INTO issue_status_history (id, issue_id, old_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['his_demo_1', 'iss_demo_1', 'reported', 'ai_analyzed', 'usr_admin_1', 'Automated AI Vision classification complete.']
    );

    // Seed second nearby issue (Garbage dump)
    await dbAsync.run(
      `INSERT INTO issues (id, user_id, title, description, category, latitude, longitude, address_text, status, severity, priority_score, priority_breakdown, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-5 hours'))`,
      [
        'iss_demo_2',
        'usr_citizen_1',
        'Overflowing Garbage Container',
        'Trash piling up on sidewalk near public school entrance, generating foul smell.',
        'garbage',
        28.6145,
        77.2098,
        'Market Road Block B, Delhi',
        'in_progress',
        'medium',
        65,
        JSON.stringify({ severityScore: 20, duplicateScore: 10, locationScore: 20, ageScore: 15 })
      ]
    );

    await dbAsync.run(
      `INSERT INTO issue_images (id, issue_id, image_url) VALUES (?, ?, ?)`,
      ['img_demo_2', 'iss_demo_2', 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80']
    );

    await dbAsync.run(
      `INSERT INTO issue_analysis (id, issue_id, analysis_status, ai_category, ai_severity, confidence, ai_explanation, detected_indicators)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'anl_demo_2',
        'iss_demo_2',
        'success',
        'garbage',
        'medium',
        0.88,
        'Accumulated plastic and organic waste on pedestrian walkway.',
        JSON.stringify(['overflowing bin', 'littering', 'pedestrian blockage'])
      ]
    );

    await dbAsync.run(
      `INSERT INTO issue_status_history (id, issue_id, old_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['his_demo_2', 'iss_demo_2', 'verified', 'in_progress', 'usr_admin_1', 'Sanitation team dispatched to location.']
    );

    console.log('Demo database seeding complete!');
  }
}

export default dbAsync;
