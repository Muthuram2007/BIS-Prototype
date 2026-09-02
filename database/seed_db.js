const Database = require("../backend/node_modules/better-sqlite3");
const fs = require("fs");
const path = require("path");

// Database
const dbPath = path.join(__dirname, "bis.db");
const db = new Database(dbPath);

// Folders
const processedFolder = path.join(__dirname, "../data/processed");
const documentsFolder = path.join(__dirname, "../data/documents");

// Find existing document
const findDocument = db.prepare(`
    SELECT id
    FROM documents
    WHERE file_name = ?
`);

// Insert document
const insertDocument = db.prepare(`
    INSERT INTO documents (standard_number, title, file_name)
    VALUES (?, ?, ?)
`);

// Insert chunk
const insertChunk = db.prepare(`
    INSERT INTO chunks (document_id, page_number, content)
    VALUES (?, ?, ?)
`);

// Get all chunk files automatically
const files = fs.readdirSync(processedFolder);

for (const filename of files) {

    // Process only _chunks.txt files
    if (!filename.endsWith("_chunks.txt")) {
        continue;
    }

    // Example:
    // 1867_2023_chunks.txt → 1867_2023.pdf
    const baseName = filename.replace("_chunks.txt", "");
    const pdfFileName = `${baseName}.pdf`;

    console.log(`\nProcessing: ${pdfFileName}`);

    // Check if PDF actually exists
    const pdfPath = path.join(documentsFolder, pdfFileName);

    if (!fs.existsSync(pdfPath)) {
        console.log(`PDF not found. Skipping: ${pdfFileName}`);
        continue;
    }

    // Skip documents already in database
    const existingDocument = findDocument.get(pdfFileName);

    if (existingDocument) {
        console.log("Document already exists. Skipping duplicate.");
        continue;
    }

    // Convert filename into standard number
    // Example: 1867_2023 → IS 1867 : 2023
    const standardParts = baseName.split("_");

    let standardNumber = `IS ${standardParts.join(" : ")}`;

    // Read original extracted text to find title
    const textFile = path.join(
        processedFolder,
        `${baseName}.txt`
    );

    let title = "BIS Standard";

    if (fs.existsSync(textFile)) {

        const extractedText = fs.readFileSync(
            textFile,
            "utf-8"
        );

        const lines = extractedText
            .split("\n")
            .map(line => line.trim())
            .filter(line => line.length > 3);

        // Try to find the standard number in the text
        const standardIndex = lines.findIndex(line =>
            line.includes("IS") &&
            line.includes(standardParts[0])
        );

        if (standardIndex !== -1) {

            // Look at lines after the standard number
            for (
                let i = standardIndex + 1;
                i < Math.min(standardIndex + 10, lines.length);
                i++
            ) {

                const line = lines[i];

                // Ignore common unwanted lines
                if (
                    !line.includes("PAGE") &&
                    !line.includes("BUREAU OF INDIAN STANDARDS") &&
                    !line.includes("Indian Standard") &&
                    line.length > 5
                ) {
                    title = line;
                    break;
                }
            }
        }
    }

    console.log(`Standard: ${standardNumber}`);
    console.log(`Title: ${title}`);

    // Read chunks
    const chunksFile = path.join(
        processedFolder,
        filename
    );

    const text = fs.readFileSync(
        chunksFile,
        "utf-8"
    );

    // Insert document
    const documentResult = insertDocument.run(
        standardNumber,
        title,
        pdfFileName
    );

    const documentId = documentResult.lastInsertRowid;

    // Split chunks
    const chunks = text.split("--- END CHUNK ---");

    let count = 0;

    for (const chunk of chunks) {

        const match = chunk.match(/PAGE:\s*(\d+)/);

        if (!match) {
            continue;
        }

        const pageNumber = parseInt(match[1]);

        const content = chunk
            .replace(/PAGE:\s*\d+/, "")
            .trim();

        if (content) {

            insertChunk.run(
                documentId,
                pageNumber,
                content
            );

            count++;
        }
    }

    console.log(`Inserted document ID: ${documentId}`);
    console.log(`Inserted ${count} chunks.`);
}

console.log("\nDatabase seeding completed!");

db.close();