const Database = require("../backend/node_modules/better-sqlite3");

const db = new Database("database/bis.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        standard_number TEXT NOT NULL,
        title TEXT NOT NULL,
        file_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS chunks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER NOT NULL,
        page_number INTEGER,
        content TEXT NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents(id)
    );
`);

console.log("BIS SQLite database initialized successfully.");

db.close();