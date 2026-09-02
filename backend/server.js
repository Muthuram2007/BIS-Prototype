const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");
const multer = require("multer");
const pdfParse = require("pdf-parse");

require("dotenv").config();

const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const app = express();

app.use(cors());
app.use(express.json());


// =========================================================
// DOCUMENT UPLOAD SETUP
// =========================================================

const uploadFolder = path.join(
    __dirname,
    "uploads"
);


// Create uploads folder if it does not exist

if (!fs.existsSync(uploadFolder)) {

    fs.mkdirSync(
        uploadFolder,
        { recursive: true }
    );

}


const upload = multer({

    dest: uploadFolder,

    limits: {
        fileSize: 20 * 1024 * 1024
    },

    fileFilter: function (
        req,
        file,
        cb
    ) {

        const isPdf =
            file.mimetype === "application/pdf" ||
            file.originalname
                .toLowerCase()
                .endsWith(".pdf");


        if (isPdf) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only PDF files are allowed."
                )
            );

        }

    }

});


// =========================================================
// ROOT API
// =========================================================

app.get("/", (req, res) => {

    res.json({

        message:
            "BIS Backend API is running!"

    });

});


// =========================================================
// STANDARDS
// =========================================================

app.get("/api/standards", (req, res) => {

    res.json([

        {
            id: 1,
            name: "IS 302",
            title:
                "Safety of Household Electrical Appliances"
        },

        {
            id: 2,
            name: "IS 456",
            title:
                "Plain and Reinforced Concrete"
        }

    ]);

});


// =========================================================
// CERTIFICATIONS
// =========================================================

app.get("/api/certifications", (req, res) => {

    res.json([

        {
            id: 1,
            name: "ISI Mark",
            description:
                "Indicates that a product conforms to the relevant Indian Standard."
        },

        {
            id: 2,
            name: "BIS Certification",
            description:
                "Confirms that a product meets applicable BIS requirements."
        }

    ]);

});


// =========================================================
// HALLMARKING
// =========================================================

app.get("/api/hallmarking", (req, res) => {

    res.json([

        {
            id: 1,
            name: "Gold Hallmark",
            description:
                "Shows the purity of gold jewellery."
        },

        {
            id: 2,
            name: "Silver Hallmark",
            description:
                "Shows the purity of silver articles."
        }

    ]);

});


// =========================================================
// TESTING REQUIREMENTS
// =========================================================

app.get(
    "/api/testing-requirements",
    (req, res) => {

        res.json([

            {
                id: 1,
                product:
                    "Electrical Appliances",
                requirement:
                    "Safety and performance testing"
            },

            {
                id: 2,
                product:
                    "Gold Jewellery",
                requirement:
                    "Purity and hallmark testing"
            }

        ]);

    }
);


// =========================================================
// LABORATORIES
// =========================================================

app.get("/api/laboratories", (req, res) => {

    res.json([

        {
            id: 1,
            name:
                "BIS Central Laboratory",
            location:
                "New Delhi",
            services:
                "Product testing and certification"
        },

        {
            id: 2,
            name:
                "BIS Southern Regional Laboratory",
            location:
                "Chennai",
            services:
                "Material and product testing"
        }

    ]);

});


// =========================================================
// DOCUMENT UPLOAD FUNCTION
// =========================================================

async function handleDocumentUpload(
    req,
    res
) {

    let db = null;

    try {

        // =================================================
        // CHECK FILE
        // =================================================

        if (!req.file) {

            return res.status(400).json({

                error:
                    "Please select a PDF document."

            });

        }


        console.log(
            "Uploaded file:",
            req.file.originalname
        );

        console.log(
            "File path:",
            req.file.path
        );


        // =================================================
        // READ PDF
        // =================================================

        const pdfBuffer =
            fs.readFileSync(
                req.file.path
            );


        // =================================================
        // EXTRACT PDF TEXT
        // =================================================

        const pdfData =
            await pdfParse(
                pdfBuffer
            );


        const pdfText =
            pdfData.text;


        console.log(
            "Extracted text length:",
            pdfText.length
        );


        // =================================================
        // CHECK PDF TEXT
        // =================================================

        if (
            !pdfText ||
            !pdfText.trim()
        ) {

            return res.status(400).json({

                error:
                    "No readable text was found in this PDF."

            });

        }


        // =================================================
        // DATABASE CONNECTION
        // =================================================

        const dbPath = path.join(

            __dirname,
            "..",
            "database",
            "bis.db"

        );


        console.log(
            "Database path:",
            dbPath
        );


        db =
            new Database(
                dbPath
            );


        // =================================================
        // CREATE DOCUMENT ENTRY
        // =================================================

        const documentTitle =
    req.file.originalname;

const fileNameWithoutExtension =
    req.file.originalname.replace(/\.pdf$/i, "");

const standardNumber =
    "IS " +
    fileNameWithoutExtension.replace("_", ":");


       const insertDocument =
    db.prepare(`

        INSERT INTO documents
        (
           standard_number,
            title,
            file_name
        )

        VALUES (?, ?, ?)

    `);


        const documentResult =
    insertDocument.run(

        standardNumber,
        documentTitle,
        req.file.originalname

    );


        const documentId =
            documentResult.lastInsertRowid;


        console.log(
            "Document ID:",
            documentId
        );


        // =================================================
        // SPLIT DOCUMENT INTO CHUNKS
        // =================================================

        const chunkSize = 1500;

        const chunks = [];


        for (
            let i = 0;
            i < pdfText.length;
            i += chunkSize
        ) {

            const chunk =
                pdfText
                    .slice(
                        i,
                        i + chunkSize
                    )
                    .trim();


            if (chunk) {

                chunks.push(chunk);

            }

        }


        // =================================================
        // CHECK CHUNKS
        // =================================================

        if (chunks.length === 0) {

            return res.status(400).json({

                error:
                    "The PDF could not be converted into readable content."

            });

        }


        // =================================================
        // SAVE CHUNKS
        // =================================================

        const insertChunk =
            db.prepare(`

                INSERT INTO chunks
                (
                    document_id,
                    page_number,
                    content
                )

                VALUES (?, ?, ?)

            `);


        const insertChunks =
            db.transaction(
                function (
                    allChunks
                ) {

                    allChunks.forEach(

                        function (
                            chunk,
                            index
                        ) {

                            insertChunk.run(

                                documentId,

                                index + 1,

                                chunk

                            );

                        }

                    );

                }
            );


        insertChunks(chunks);


        // =================================================
        // CLOSE DATABASE
        // =================================================

        db.close();

        db = null;


        // =================================================
        // DELETE TEMPORARY UPLOAD FILE
        // =================================================

        try {

            if (
                fs.existsSync(
                    req.file.path
                )
            ) {

                fs.unlinkSync(
                    req.file.path
                );

            }

        } catch (deleteError) {

            console.error(
                "Temporary file delete error:",
                deleteError
            );

        }


        console.log(
            "Document saved successfully."
        );


        // =================================================
        // SUCCESS RESPONSE
        // =================================================

        return res.json({

            message:
                "Document uploaded and added to the knowledge base successfully.",

            fileName:
                req.file.originalname,

            chunksAdded:
                chunks.length

        });


    } catch (error) {

        console.error(
            "Document upload error:",
            error
        );


        // Close database if open

        if (db) {

            try {

                db.close();

            } catch (closeError) {

                console.error(
                    "Database close error:",
                    closeError
                );

            }

        }


        // Delete uploaded file if possible

        if (
            req.file &&
            req.file.path
        ) {

            try {

                if (
                    fs.existsSync(
                        req.file.path
                    )
                ) {

                    fs.unlinkSync(
                        req.file.path
                    );

                }

            } catch (deleteError) {

                console.error(
                    "File cleanup error:",
                    deleteError
                );

            }

        }


        return res.status(500).json({

            error:
                "Unable to upload and process the document."

        });

    }

}


// =========================================================
// DOCUMENT UPLOAD API
// =========================================================

// Main upload route

app.post(

    "/api/upload-document",

    upload.single("document"),

    handleDocumentUpload

);


// Additional route for compatibility

app.post(

    "/api/upload",

    upload.single("document"),

    handleDocumentUpload

);


// =========================================================
// QUESTIONS API
// =========================================================

app.post("/api/questions", async (req, res) => {

    let db;

    try {

        const { question } = req.body;


        // Check question

        if (!question || !question.trim()) {

            return res.status(400).json({

                error:
                    "Please enter a question."

            });

        }


        // Check Groq API key

        if (!process.env.GROQ_API_KEY) {

            console.error(
                "GROQ_API_KEY is missing."
            );

            return res.status(500).json({

                error:
                    "AI service is not configured correctly. Please try again later."

            });

        }


        // =========================================================
        // KEYWORD EXTRACTION
        // =========================================================

        const keywords = question
            .toLowerCase()
            .replace(/[^\w\s]/g, "")
            .split(/\s+/)
            .filter(word => word.length > 2)
            .filter(word => ![

                "what",
                "is",
                "the",
                "of",
                "in",
                "for",
                "and",
                "to",
                "a",
                "an",
                "mentioned",
                "standard",
                "how",
                "get"

            ].includes(word));


        console.log(
            "Question:",
            question
        );

        console.log(
            "Keywords:",
            keywords
        );


        // =========================================================
        // DATABASE CONNECTION
        // =========================================================

        const dbPath = path.join(

            __dirname,
            "..",
            "database",
            "bis.db"

        );


        console.log(
            "Database path:",
            dbPath
        );


        db =
            new Database(
                dbPath
            );


        // =========================================================
        // SEARCH TERMS
        // =========================================================

        const searchTerms = [

            ...keywords,

            ...(question
                .toLowerCase()
                .includes(
                    "maximum capacity"
                )

                ? [

                    "capacity",
                    "nominal capacity",
                    "litre",
                    "liter"

                ]

                : [])

        ];


        // No useful keywords

        if (
            searchTerms.length === 0
        ) {

            db.close();

            db = null;

            return res.json({

                question:
                    question,

                answer:
                    "I couldn't find this information in the available BIS documents.",

                sources: []

            });

        }


        // =========================================================
        // SEARCH DOCUMENT CHUNKS
        // =========================================================

        const results =
            db.prepare(`

                SELECT

                    chunks.page_number,
                    chunks.content,

                    documents.standard_number,
                    documents.title

                FROM chunks

                JOIN documents

                ON
                    chunks.document_id =
                    documents.id

                WHERE ${searchTerms
                    .map(() =>
                        "LOWER(chunks.content) LIKE ?"
                    )
                    .join(" OR ")}

                ORDER BY

                    (${searchTerms
                        .map(() =>
                            "CASE WHEN LOWER(chunks.content) LIKE ? THEN 1 ELSE 0 END"
                        )
                        .join(" + ")
                    }) DESC,

                    chunks.page_number ASC

                LIMIT 10

            `)
            .all(

                ...searchTerms.map(

                    term =>
                        `%${term.toLowerCase()}%`

                ),

                ...searchTerms.map(

                    term =>
                        `%${term.toLowerCase()}%`

                )

            );


        console.log(
            "Retrieved results:",
            results
        );


        db.close();

        db = null;


        // =========================================================
        // NO RESULTS FOUND
        // =========================================================

        if (
            results.length === 0
        ) {

            return res.json({

                question:
                    question,

                answer:
                    "I couldn't find this information in the available BIS documents.",

                sources: []

            });

        }


        // =========================================================
        // CREATE DOCUMENT CONTEXT
        // =========================================================

        const context =
            results
                .map(item => `

Standard: ${item.standard_number}
Title: ${item.title}
Page: ${item.page_number}

${item.content}

                `)
                .join(
                    "\n\n"
                );


        // =========================================================
        // AI PROMPT
        // =========================================================

        const prompt = `

You are a BIS information assistant.

Answer the user's question using ONLY the document context provided below.

IMPORTANT:
- Give a clear and concise answer.
- Do NOT use Markdown symbols such as **, *, #, or ###.
- Do NOT use LaTeX formatting.
- Use plain, readable text.
- Preserve important values, units, standard numbers, clause numbers, and page information.
- When the answer contains steps, requirements, conditions, or multiple points, use numbered points.
- Put each numbered point on a new line.
- For simple answers with only one fact, give a short direct answer.
- Do not invent information that is not present in the provided context.

If the answer is not available in the context, say exactly:
"I couldn't find this information in the available BIS documents."

User Question:
${question}

Document Context:
${context}

        `;


        // =========================================================
        // CALL GROQ AI
        // =========================================================

        let completion;


        try {

            completion =
                await groq.chat.completions.create({

                    model:
                        "openai/gpt-oss-20b",

                    messages: [

                        {
                            role:
                                "user",

                            content:
                                prompt
                        }

                    ]

                });


        } catch (groqError) {

            console.error(
                "Groq API Error:",
                groqError
            );


            if (

                groqError.status === 429 ||
                groqError.code === 429

            ) {

                return res.status(429).json({

                    error:
                        "The AI service is receiving too many requests. Please wait a moment and try again."

                });

            }


            if (

                groqError.status === 401 ||
                groqError.status === 403

            ) {

                return res.status(500).json({

                    error:
                        "The AI service is temporarily unavailable. Please try again later."

                });

            }


            return res.status(503).json({

                error:
                    "The AI service is currently unavailable. Please try again later."

            });

        }


        // =========================================================
        // CHECK AI RESPONSE
        // =========================================================

        if (

            !completion ||
            !completion.choices ||
            completion.choices.length === 0

        ) {

            return res.status(503).json({

                error:
                    "The AI service did not return a response. Please try again."

            });

        }


        const answer =
            completion
                .choices[0]
                .message
                .content;


        // =========================================================
        // RETURN SUCCESSFUL RESPONSE
        // =========================================================

        return res.json({

            question:
                question,

            answer:
                answer,

            sources:
                results

        });


    } catch (error) {

        console.error(
            "Backend Error:",
            error
        );


        if (db) {

            try {

                db.close();

            } catch (closeError) {

                console.error(
                    "Database close error:",
                    closeError
                );

            }

        }


        return res.status(500).json({

            error:
                "Unable to retrieve information from the document database."

        });

    }

});


// =========================================================
// MULTER ERROR HANDLING
// =========================================================

app.use(function (
    error,
    req,
    res,
    next
) {

    if (error instanceof multer.MulterError) {

        if (
            error.code ===
            "LIMIT_FILE_SIZE"
        ) {

            return res.status(400).json({

                error:
                    "The PDF file is too large. Maximum size is 20 MB."

            });

        }


        return res.status(400).json({

            error:
                error.message

        });

    }


    if (error) {

        console.error(
            "Server error:",
            error
        );


        return res.status(400).json({

            error:
                error.message ||
                "Unable to process the uploaded document."

        });

    }


    next();

});


// =========================================================
// START SERVER
// =========================================================

const PORT = 5000;

app.listen(PORT, () => {

    console.log(
        `BIS Backend running on http://localhost:${PORT}`
    );

});