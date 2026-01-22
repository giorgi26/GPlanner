import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        createTables();
    }
});

function createTables() {
    db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        date TEXT,
        endDate TEXT,
        startTime TEXT,
        endTime TEXT,
        color TEXT,
        completed INTEGER DEFAULT 0,
        completedAt TEXT,
        createdAt TEXT,
        tags TEXT,
        comments TEXT,
        createdByUserId TEXT,
        assignedUserIds TEXT,
        recurrence TEXT
    )`, (err) => {
        if (err) {
            console.error('Error creating table:', err.message);
        } else {
            console.log('Tasks table ready with full schema.');
        }
    });
}

export default db;
