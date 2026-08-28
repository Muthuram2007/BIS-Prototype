const express = require("express");
const cors = require("cors");
require("dotenv").config();
const Groq = require("groq-sdk");
const Database = require("better-sqlite3");

const app = express();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(cors());
app.use(express.json());


// ================================
// BASIC API
// ================================

app.get("/", (req, res) => {
    res.json({
        message: "BIS Backend API is running!"
    });
});


// ================================
// STANDARDS API
// ================================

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


// ================================
// CERTIFICATIONS API
// ================================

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


// ================================
// HALLMARKING API
// ================================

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


// ================================
// TESTING REQUIREMENTS API
// ================================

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


// ================================
// LABORATORIES API
// ================================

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


// ================================
// AI QUESTION API
// ================================

app.post("/api/questions", async (req, res) => {

    try {

        const { question } = req.body;


        // ================================
        // CHECK QUESTION
        // ================================

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Please enter a question."
            });
        }


        // ================================
        // CHECK GROQ API KEY
        // ================================

        if (!process.env.GROQ_API_KEY) {

            console.error("GROQ_API_KEY is missing.");

            return res.status(500).json({
                error: "AI service is not configured correctly. Please try again later."
            });
        }


        // ================================
        // CREATE KEYWORDS
        // ================================

        const keywords = question
            .toLowerCase()
            .replace(/[^\w\s]/g, "")
            .split(/\s+/)
            .filter(word => word.length > 2)
            .filter(word =>
                ![
                    "what",
                    "which",
                    "when",
                    "where",
                    "how",
                    "why",
                    "is",
                    "are",
                    "was",
                    "were",
                    "the",
                    "of",
                    "in",
                    "for",
                    "and",
                    "with",
                    "from",
                    "this",
                    "that",
                    "these",
                    "those",
                    "mentioned",
                    "standard",
                    "about"
                ].includes(word)
            );


        console.log("Question:", question);
        console.log("Keywords:", keywords);


        // ================================
        // OPEN DATABASE
        // ================================

        let db;

        try {

            db = new Database("../database/bis.db");


            // ================================
            // CREATE SEARCH TERMS
            // ================================

            let searchTerms = [...keywords];


            // Add full question words if no keywords
            if (searchTerms.length === 0) {

                searchTerms = question
                    .toLowerCase()
                    .replace(/[^\w\s]/g, "")
                    .split(/\s+/)
                    .filter(word => word.length > 0);
            }


            // Extra search terms for capacity questions
            if (
                question.toLowerCase().includes("maximum capacity") ||
                question.toLowerCase().includes("capacity")
            ) {

                searchTerms.push(
                    "capacity",
                    "nominal capacity",
                    "litre",
                    "liter"
                );
            }


            // Remove duplicate search terms
            searchTerms = [...new Set(searchTerms)];


            // ================================
            // SEARCH DATABASE
            // ================================

            const whereConditions = searchTerms
                .map(() => "LOWER(chunks.content) LIKE ?")
                .join(" OR ");


            const rankingConditions = searchTerms
                .map(() =>
                    "CASE WHEN LOWER(chunks.content) LIKE ? THEN 1 ELSE 0 END"
                )
                .join(" + ");


            const sql = `
                SELECT
                    chunks.page_number,
                    chunks.content,
                    documents.standard_number,
                    documents.title

                FROM chunks

                JOIN documents
                    ON chunks.document_id = documents.id

                WHERE ${whereConditions}

                ORDER BY
                    (${rankingConditions}) DESC,
                    chunks.page_number ASC

                LIMIT 10
            `;


            const results = db.prepare(sql).all(

                ...searchTerms.map(
                    term => `%${term.toLowerCase()}%`
                ),

                ...searchTerms.map(
                    term => `%${term.toLowerCase()}%`
                )
            );


            console.log("Retrieved results:", results);


            // Close database
            db.close();
            db = null;


            // ================================
            // NO RESULTS FOUND
            // ================================

            if (results.length === 0) {

                return res.json({
                    question: question,
                    answer:
                        "I couldn't find this information in the available BIS documents.",
                    sources: []
                });
            }


            // ================================
            // CREATE DOCUMENT CONTEXT
            // ================================

            const context = results
                .map(item => `
Standard: ${item.standard_number}
Title: ${item.title}
Page: ${item.page_number}

${item.content}
                `)
                .join("\n\n");


            // ================================
            // CREATE AI PROMPT
            // ================================

    const prompt = `
You are a BIS information assistant.

Answer the user's question using ONLY the BIS document context provided below.

IMPORTANT ANSWER RULES:

1. Give a clear, accurate, and concise answer.

2. When the answer contains multiple steps, requirements, conditions, or separate pieces of information, use a numbered list.

3. EVERY numbered point MUST begin on its own separate line.

Use this exact format:

1. First point
2. Second point
3. Third point

DO NOT write this format in one paragraph:
1. First point 2. Second point 3. Third point

Each number must start on a new line.

4. If the answer contains only one simple fact, give a normal short paragraph.

5. Do NOT use Markdown symbols such as **, *, #, ###, -, or •.

6. Do NOT use LaTeX formatting such as $, \\text{}, or \\circ.

7. Use plain, readable text only.

8. Preserve important values, units, standard numbers, clause numbers, and page information.

9. Do not invent information that is not present in the provided BIS document context.

10. Do not mention information from outside the provided context.

11. If the answer is not available in the context, say exactly:
"I couldn't find this information in the available BIS documents."

User Question:
${question}

BIS Document Context:
${context}
`;

            // ================================
            // CALL GROQ API
            // ================================

            let completion;

            try {

                completion =
                    await groq.chat.completions.create({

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
                        error:
                            "The AI service is receiving too many requests. Please wait a moment and try again."
                    });
                }


                // Authentication / API key error
                if (
                    groqError.status === 401 ||
                    groqError.status === 403
                ) {

                    return res.status(500).json({
                        error:
                            "The AI service is temporarily unavailable. Please try again later."
                    });
                }


                // Other Groq errors
                return res.status(503).json({
                    error:
                        "The AI service is currently unavailable. Please try again later."
                });
            }


            // ================================
            // CHECK AI RESPONSE
            // ================================

            if (
                !completion ||
                !completion.choices ||
                completion.choices.length === 0 ||
                !completion.choices[0].message
            ) {

                return res.status(503).json({
                    error:
                        "The AI service did not return a response. Please try again."
                });
            }


            // ================================
            // GET ANSWER
            // ================================

            let answer = completion.choices[0].message.content.trim();

// Force numbered points onto separate lines
answer = answer.replace(
    /(?<!^)\s+(\d+)\.\s+/g,
    "\n\n$1. "
);


            // ================================
            // SEND RESPONSE
            // ================================

            return res.json({

                question: question,

                answer: answer,

                sources: results

            });


        } catch (databaseError) {

            console.error(
                "Database Error:",
                databaseError
            );


            // Close database if still open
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
                    "Unable to retrieve information from the BIS document database."
            });
        }


    } catch (error) {

        // Final protection
        console.error(
            "Unexpected Backend Error:",
            error
        );


        return res.status(500).json({
            error:
                "Something went wrong on the server. Please try again later."
        });
    }

});


// ================================
// START SERVER
// ================================

const PORT = 5000;

app.listen(PORT, () => {

    console.log(
        `BIS Backend running on http://localhost:${PORT}`
    );

});