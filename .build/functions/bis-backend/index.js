require("dotenv").config();

const Database = require("better-sqlite3");
const Groq = require("groq-sdk");
const path = require("path");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});
module.exports = async (context, basicIO) => {

    try {
        // Get question from request body or query parameter
        const question = basicIO.getArgument("question");

        // Check question
        if (!question || !String(question).trim()) {

            basicIO.write(JSON.stringify({
                error: "Please enter a question."
            }));

            context.close();
            return;
        }

        // Check API key
        if (!process.env.GROQ_API_KEY) {

            console.error("GROQ_API_KEY is missing.");

            basicIO.write(JSON.stringify({
                error: "AI service is not configured correctly."
            }));

            context.close();
            return;
        }

        // Extract keywords
        const keywords = String(question)
            .toLowerCase()
            .replace(/[^\w\s]/g, "")
            .split(/\s+/)
            .filter(word => word.length > 2)
            .filter(word => ![
                "what", "is", "the", "of", "in",
                "for", "and", "to", "a", "an",
                "mentioned", "standard", "how", "do",
                "i", "get"
            ].includes(word));

        console.log("Question:", question);
        console.log("Keywords:", keywords);

        // Open SQLite database
        const dbPath = path.join(__dirname, "bis.db");

        const db = new Database(dbPath, {
            readonly: true
        });

        // Search terms
        const searchTerms = [
            ...keywords,
            ...(String(question).toLowerCase().includes("maximum capacity")
                ? ["capacity", "nominal capacity", "litre", "liter"]
                : [])
        ];

        // Prevent empty SQL search
        if (searchTerms.length === 0) {

            db.close();

            basicIO.write(JSON.stringify({
                question: question,
                answer:
                    "I couldn't find this information in the available BIS documents.",
                sources: []
            }));

            context.close();
            return;
        }

        // Search document chunks
        const whereConditions = searchTerms
            .map(() => "LOWER(chunks.content) LIKE ?")
            .join(" OR ");

        const orderConditions = searchTerms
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
                (${orderConditions}) DESC,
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

        db.close();

        // No result found
        if (results.length === 0) {

            basicIO.write(JSON.stringify({
                question: question,
                answer:
                    "I couldn't find this information in the available BIS documents.",
                sources: []
            }));

            context.close();
            return;
        }

        // Create context for AI
        const documentContext = results
            .map(item => `
Standard: ${item.standard_number}
Title: ${item.title}
Page: ${item.page_number}

${item.content}
            `)
            .join("\n\n");

        // AI prompt
        const prompt = `
You are a BIS information assistant.

Answer the user's question using ONLY the BIS document context provided below.

IMPORTANT ANSWER RULES:

1. Give a clear, accurate, and concise answer.

2. If the answer contains multiple steps, requirements, points, conditions, or pieces of information, format them as a numbered list exactly like this:

1. First point
2. Second point
3. Third point

3. If the answer contains only one simple fact, give a normal short paragraph instead of creating unnecessary numbered points.

4. Do NOT use Markdown symbols such as:
**
*
#
###
-
•

5. Use plain, readable text only.

6. Preserve important values, units, standard numbers, clause numbers, and page information.

7. Do not invent information that is not present in the provided BIS document context.

8. Do not mention information from outside the provided context.

9. If the answer is not available in the context, say exactly:

"I couldn't find this information in the available BIS documents."

User Question:
${question}

BIS Document Context:
${documentContext}
`;

        // Call Groq
        const completion =
            await groq.chat.completions.create({
                model: "openai/gpt-oss-20b",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            });

        // Get answer
        const answer =
            completion?.choices?.[0]?.message?.content ||
            "I couldn't find this information in the available BIS documents.";

        // Return response
        basicIO.write(JSON.stringify({
            question: question,
            answer: answer,
            sources: results
        }));

        context.close();

    } catch (error) {

        console.error("Catalyst Function Error:", error);

        basicIO.write(JSON.stringify({
            error:
                "Something went wrong while processing your question."
        }));

        context.close();
    }
};