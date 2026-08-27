const Database = require("../backend/node_modules/better-sqlite3");
const fs = require("fs");

const db = new Database("database/bis.db");

const chunksFile = "data/processed/1867_2023_chunks.txt";

const text = fs.readFileSync(chunksFile, "utf-8");

const document = db.prepare(`
    INSERT INTO documents (standard_number, title, file_name)
    VALUES (?, ?, ?)
`).run(
    "IS 1867 : 2023",
    "Rubber Hot Water Bottles — Specification",
    "1867_2023.pdf"
);

const documentId = document.lastInsertRowid;

const insertChunk = db.prepare(`
    INSERT INTO chunks (document_id, page_number, content)
    VALUES (?, ?, ?)
`);

const chunks = text.split("--- END CHUNK ---");

let count = 0;

for (const chunk of chunks) {
    const match = chunk.match(/PAGE:\s*(\d+)/);

    if (!match) {
        continue;
    }

    const pageNumber = parseInt(match[1]);
    const content = chunk.replace(/PAGE:\s*\d+/, "").trim();

    if (content) {
        insertChunk.run(documentId, pageNumber, content);
        count++;
    }
}

console.log(`Inserted document ID: ${documentId}`);
console.log(`Inserted ${count} BIS chunks into SQLite.`);

db.close();