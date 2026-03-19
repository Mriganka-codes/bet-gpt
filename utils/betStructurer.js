// ============================================================
// utils/betStructurer.js — Convert raw bet text → structured JSON
// ============================================================

function parseNumber(str) {
    if (!str) return null;
    return parseFloat(str.replace(/[$,%]/g, "").replace(/,/g, ""));
}

// Strip markdown, URLs, wallet addresses and footer noise before parsing
function stripMarkdown(text) {
    return text
        .replace(/\*+/g, "")                                 // **bold** → plain
        .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, "$1") // [text](url) → text
        .replace(/https?:\/\/\S+/g, "")                      // bare URLs
        .replace(/0x[a-fA-F0-9]{10,}/g, "")                  // wallet addresses
        .replace(/Polymarket Profile/gi, "")                  // footer label
        .replace(/View on Polymarket/gi, "");                 // footer link text
}

function extractField(text, label) {
    const regex = new RegExp(label + "[:\\s]*\\n?\\s*([^\\n]+)", "i");
    const match = text.match(regex);
    return match ? match[1].trim() : null;
}

function structureBet(rawText) {
    const text = stripMarkdown(rawText);

    const market = extractField(text, "Market");
    const outcome = extractField(text, "Outcome");
    const action = extractField(text, "Action");

    const priceMatch = text.match(/@\s*\$?(0?\.\d+)/);
    const oddsMatch = text.match(/Odds[:\s]*\n?\s*([\d.]+)%/i);
    const valueMatch = text.match(/Value[:\s]*\n?\s*\$?([\d,\.]+)/i);
    const sharesMatch = text.match(/([\d,\.]+)\s*shares/i);

    const traderRaw = extractField(text, "Trader");
    const trader = traderRaw
        ? traderRaw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim()
        : null;

    const scoreMatch = text.match(/Score:\s*(\d+)/i);
    const tierMatch = text.match(/(Apex Whale|Grand Whale|Bleeding Whale|Persistent Loser|Pro|Seasoned|Novice)/i);
    const winRateMatch = text.match(/Win Rate[:\s]*([\d.]+)%/i);
    const last20Match = text.match(/Last 20[:\s]*([\d.]+)%/i);
    const marketsMatch = text.match(/Markets[:\s]*(\d+)/i);
    const portfolioMatch = text.match(/Portfolio[:\s]*\$?([\d,\.]+)/i);

    const pnlMatch = text.match(/Realized[:\s]*([+-]?\$?[\d,\.]+)/i);
    const pnlRaw = pnlMatch ? pnlMatch[1] : null;
    const pnlValue = pnlRaw && !pnlRaw.includes("N/A")
        ? parseFloat(pnlRaw.replace(/[$,]/g, ""))
        : null;

    return {
        market,
        outcome,
        action,
        price: priceMatch ? parseFloat(priceMatch[1]) : null,
        odds_percent: oddsMatch ? parseNumber(oddsMatch[1]) : null,
        shares: sharesMatch ? parseNumber(sharesMatch[1]) : null,
        value_usd: valueMatch ? parseNumber(valueMatch[1]) : null,
        trader: {
            name: trader,
            tier: tierMatch ? tierMatch[1] : null,
            score: scoreMatch ? parseInt(scoreMatch[1]) : null,
            win_rate: winRateMatch ? parseFloat(winRateMatch[1]) : null,
            last_20: last20Match ? parseFloat(last20Match[1]) : null,
            markets: marketsMatch ? parseInt(marketsMatch[1]) : null,
            realized_pnl: pnlValue,
            portfolio: portfolioMatch ? parseNumber(portfolioMatch[1]) : null,
        }
    };
}

function buildStructuredData(mainBetText, relatedBetTexts) {
    const main = structureBet(mainBetText);
    const related = relatedBetTexts.slice(0, 3).map(structureBet);

    return {
        main_bet: main,
        related_bets: related,
    };
}

module.exports = { buildStructuredData };