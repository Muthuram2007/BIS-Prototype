const Database = require("better-sqlite3");

const db = new Database("../database/bis.db");

const chunks = db
    .prepare("SELECT COUNT(*) AS count FROM chunks")
    .get();

console.log(chunks);