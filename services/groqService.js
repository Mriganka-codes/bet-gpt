// ============================================================
// services/groqService.js — Groq API integration (FINAL UPDATED)
// Uses structured JSON + robust response parsing
// ============================================================

const { GROQ_API_KEY } = require("../config");
const { buildPrompt } = require("../utils/promptBuilder");
const { buildStructuredData } = require("../utils/betStructurer");

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

/**
 * Sends structured bet data to Groq and returns the analysis text
 */
async function analyzeBets(mainBetText, relatedBetTexts) {
    try {
        // 🔹 Convert raw text → structured JSON
        const structuredData = buildStructuredData(mainBetText, relatedBetTexts);

        // 🔹 Build prompt
        const prompt = buildPrompt(structuredData);

        const response = await fetch(GROQ_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                max_tokens: 700,     // 🔥 Increased for JSON prompts
                temperature: 0.3,    // 🔥 Lower = more consistent analysis
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Groq API error ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        // 🔹 Handle API-level errors
        if (data.error) {
            throw new Error(`Groq API error: ${JSON.stringify(data.error)}`);
        }

        // 🔹 Robust response extraction (fixes your crash)
        let output =
            data?.choices?.[0]?.message?.content ||
            data?.choices?.[0]?.text ||
            null;

        // 🔹 Debug if response is empty
        if (!output) {
            console.error(
                "❌ Full Groq response (unexpected format):",
                JSON.stringify(data, null, 2)
            );
            throw new Error("No valid content returned from Groq");
        }

        return output.trim();

    } catch (err) {
        console.error("Error in analyzeBets:", err);
        throw err;
    }
}

module.exports = { analyzeBets };