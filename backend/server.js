const express = require("express");
const cors = require("cors");
<<<<<<< HEAD
const path = require("path");
=======
>>>>>>> 9f4c253 (Complete BIS prototype final polish)
require("dotenv").config();
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "BIS Backend API is running!"
    });
});
app.get("/api/standards", (req, res) => {
    res.json([
        {
            id: 1,
            name: "IS 302",
            title: "Safety of Household Electrical Appliances"
        },
        {
            id: 2,
            name: "IS 456",
            title: "Plain and Reinforced Concrete"
        }
    ]);
});
app.get("/api/certifications", (req, res) => {
    res.json([
        {
            id: 1,
            name: "ISI Mark",
            description: "Indicates that a product conforms to the relevant Indian Standard."
        },
        {
            id: 2,
            name: "BIS Certification",
            description: "Confirms that a product meets applicable BIS requirements."
        }
    ]);
});
app.get("/api/hallmarking", (req, res) => {
    res.json([
        {
            id: 1,
            name: "Gold Hallmark",
            description: "Shows the purity of gold jewellery."
        },
        {
            id: 2,
            name: "Silver Hallmark",
            description: "Shows the purity of silver articles."
        }
    ]);
});
app.get("/api/testing-requirements", (req, res) => {
    res.json([
        {
            id: 1,
            product: "Electrical Appliances",
            requirement: "Safety and performance testing"
        },
        {
            id: 2,
            product: "Gold Jewellery",
            requirement: "Purity and hallmark testing"
        }
    ]);
});
app.get("/api/laboratories", (req, res) => {
    res.json([
        {
            id: 1,
            name: "BIS Central Laboratory",
            location: "New Delhi",
            services: "Product testing and certification"
        },
        {
            id: 2,
            name: "BIS Southern Regional Laboratory",
            location: "Chennai",
            services: "Material and product testing"
        }
    ]);
});
app.post("/api/questions", async (req, res) => {
    try {
        const { question } = req.body;

        // Check if question is provided
        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Please enter a question."
            });
        }

        // Check Groq API key
        if (!process.env.GROQ_API_KEY) {
            console.error("GROQ_API_KEY is missing.");

            return res.status(500).json({
                error: "AI service is not configured correctly. Please try again later."
            });
        }

        const keywords = question
            .toLowerCase()
            .replace(/[^\w\s]/g, "")
            .split(/\s+/)
            .filter(word => word.length > 2)
            .filter(word => ![
                "what", "is", "the", "of", "in", "for", "and",
                "to", "a", "an", "mentioned", "standard"
            ].includes(word));

        console.log("Question:", question);
        console.log("Keywords:", keywords);

        // Open SQLite database
        const Database = require("better-sqlite3");
        let db;

        try {
<<<<<<< HEAD
            const dbPath = path.resolve(
    __dirname,
    "..",
    "database",
    "bis.db"
);

console.log("Database path:", dbPath);

db = new Database(dbPath);
=======
            db = new Database("../database/bis.db");
>>>>>>> 9f4c253 (Complete BIS prototype final polish)

            const searchTerms = [
                ...keywords,
                ...(question.toLowerCase().includes("maximum capacity")
                    ? ["capacity", "nominal capacity", "litre", "liter"]
                    : [])
            ];

            // Search BIS document chunks
            const results = db.prepare(`
                SELECT
                    chunks.page_number,
                    chunks.content,
                    documents.standard_number,
                    documents.title
                FROM chunks
                JOIN documents
                ON chunks.document_id = documents.id
                WHERE ${searchTerms.map(() =>
                    "LOWER(chunks.content) LIKE ?"
                ).join(" OR ")}
                ORDER BY
                (${searchTerms.map(() =>
                    "CASE WHEN LOWER(chunks.content) LIKE ? THEN 1 ELSE 0 END"
                ).join(" + ")}) DESC,
                chunks.page_number ASC
                LIMIT 10
            `).all(
                ...searchTerms.map(term => `%${term.toLowerCase()}%`),
                ...searchTerms.map(term => `%${term.toLowerCase()}%`)
            );

            console.log("Retrieved results:", results);

            // Close database after successful query
            db.close();

            // If nothing was found
            if (results.length === 0) {
                return res.json({
                    question: question,
                    answer: "I couldn't find this information in the available BIS documents.",
                    sources: []
                });
            }

            // Create document context
            const context = results
                .map((item) => `
Standard: ${item.standard_number}
Title: ${item.title}
Page: ${item.page_number}

${item.content}
`)
                .join("\n\n");

            const prompt = `
You are a BIS information assistant.

Answer the user's question using ONLY the BIS document context provided below.

IMPORTANT:
- Give a clear and concise answer.
- Do NOT use Markdown symbols such as **, *, #, or ###.
- Do NOT use LaTeX formatting such as $, \\text{}, \\circ, or similar commands.
- Use plain, readable text.
- Preserve important values, units, standard numbers, clause numbers, and page information.
<<<<<<< HEAD
- Format the answer clearly.
- When the answer contains steps, requirements, conditions, or multiple points, ALWAYS use numbered points in this exact format:
1. First point
2. Second point
3. Third point
- Put each numbered point on a new line.
- Do not combine multiple steps into one paragraph.
- For simple answers with only one fact, give a short direct answer instead.- Do not invent information that is not present in the provided context.
=======
- If listing requirements, use simple numbered points.
- Do not invent information that is not present in the provided context.
>>>>>>> 9f4c253 (Complete BIS prototype final polish)

If the answer is not available in the context, say exactly:
"I couldn't find this information in the available BIS documents."

User Question:
${question}

BIS Document Context:
${context}
`;

            let completion;

            // Call Groq API
            try {
                completion = await groq.chat.completions.create({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "user",
                            content: prompt
                        }
                    ]
                });
            } catch (groqError) {
                console.error("Groq API Error:", groqError);

                // Rate limit error
                if (
                    groqError.status === 429 ||
                    groqError.code === 429
                ) {
                    return res.status(429).json({
                        error: "The AI service is receiving too many requests. Please wait a moment and try again."
                    });
                }

                // Authentication / API key error
                if (
                    groqError.status === 401 ||
                    groqError.status === 403
                ) {
                    return res.status(500).json({
                        error: "The AI service is temporarily unavailable. Please try again later."
                    });
                }

                // Other Groq errors
                return res.status(503).json({
                    error: "The AI service is currently unavailable. Please try again later."
                });
            }

            // Check AI response
            if (
                !completion ||
                !completion.choices ||
                completion.choices.length === 0
            ) {
                return res.status(503).json({
                    error: "The AI service did not return a response. Please try again."
                });
            }

            const answer = completion.choices[0].message.content;

            // Send successful response
            return res.json({
                question: question,
                answer: answer,
                sources: results
            });

        } catch (databaseError) {
            console.error("Database Error:", databaseError);

            // Close database if still open
            if (db) {
                try {
                    db.close();
                } catch (closeError) {
                    console.error("Database close error:", closeError);
                }
            }

            return res.status(500).json({
                error: "Unable to retrieve information from the BIS document database."
            });
        }

    } catch (error) {
        // Final protection against unexpected errors
        console.error("Unexpected Backend Error:", error);

        return res.status(500).json({
            error: "Something went wrong on the server. Please try again later."
        });
    }
});
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`BIS Backend running on http://localhost:${PORT}`);
});