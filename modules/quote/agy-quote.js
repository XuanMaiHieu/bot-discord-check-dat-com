/**
 * Gọi server-agy-api (AGY_API_URL + AGY_API_KEY trong .env) với model
 * gemini-4-hydrogen-low theo cơ chế gộp Batch 14 câu/lần (10 workday + 4 weekend:
 * 7 câu vào hàng đợi tuần + 7 câu lưu kho dự trữ AI).
 */

const DEFAULT_MODEL = "gemini-4-hydrogen-low";
const REQUEST_TIMEOUT_MS = 90 * 1000;
const RETRY_DELAY_MS = 4 * 1000;
const TRANSIENT_STATUSES = new Set([502, 503, 504]);

const MOODS = ["sunrise", "stoic", "forest", "ocean", "coffee", "terracotta"];

const DEFAULT_SYMBOL_BY_MOOD = {
    sunrise: "☀️",
    stoic: "🏛️",
    forest: "🌿",
    ocean: "🌊",
    coffee: "☕",
    terracotta: "🕯️",
};

// Hằng số tĩnh tuyệt đối để server-agy-api dùng lại 1 file agent duy nhất
const BATCH_SYSTEM_PROMPT = [
    "Curate authentic quotes and translate to natural literary Vietnamese.",
    'Reply ONLY a valid JSON array (no markdown fences, no extra text). Each element: {"type":"workday"|"weekend","vi":string,"en":string|null,"author":string,"note":string|null,"mood":"sunrise"|"stoic"|"forest"|"ocean"|"coffee"|"terracotta","symbol":string}.',
    "Rules:",
    "1. Real verified quotes only (philosophy, literature, science, art, Zen, East/West thinkers, or Vietnamese classics); never fabricate or misattribute. Use distinct authors across all items and varied moods.",
    "2. `vi`: idiomatic, literary Vietnamese preserving exact metaphors, parallelism, and nuance (never awkward word-by-word translation). `en`: original English quote, or null if Vietnamese original.",
    "3. Concise depth: 15-55 words; uplifting/grounded, never bleak.",
    "4. `note`: Vietnamese work/source title <=45 chars (no * or _), or null.",
    "5. `symbol`: 1 emoji matching the quote's imagery.",
].join("\n");

function resolveEndpoint() {
    const raw = (process.env.AGY_API_URL || "").trim();
    if (!raw) return "";
    const base = raw.replace(/\/api\/agy\/?$/, "").replace(/\/+$/, "");
    return `${base}/api/agy`;
}

function getModel() {
    return (process.env.AGY_QUOTE_MODEL || "").trim() || DEFAULT_MODEL;
}

function isAgyConfigured() {
    return Boolean(resolveEndpoint() && (process.env.AGY_API_KEY || "").trim());
}

function buildBatchPrompt({ avoidItems = [] } = {}) {
    const lines = [
        'Pick 14 quotes: 10 "workday" (covering vision/courage, deep focus/craftsmanship, stoic resilience, curiosity/learning, teamwork/kindness, finishing well, discipline, creativity, clarity, patience) + 4 "weekend" (unplugging from work, nature, slow mindfulness, peaceful rest/gratitude).',
    ];

    const recent = Array.isArray(avoidItems) ? avoidItems.slice(-40) : [];
    if (recent.length > 0) {
        const compact = recent
            .map((q) => {
                const snippet = String(q.en || q.vi || "").replace(/\s+/g, " ").trim().slice(0, 22);
                return `${q.author}:${snippet}`;
            })
            .join(" | ");
        const lastAuthors = [...new Set(recent.slice(-7).map((q) => q.author).filter(Boolean))];
        lines.push(`Avoid repeating quotes: ${compact}`);
        if (lastAuthors.length > 0) {
            lines.push(`Do not repeat recent authors: ${lastAuthors.join(", ")}.`);
        }
    }

    return lines.join("\n");
}

function stripOuterQuotes(str) {
    let s = String(str ?? "").replace(/\s+/g, " ").trim();
    if (
        (s.startsWith("“") && s.endsWith("”")) ||
        (s.startsWith('"') && s.endsWith('"')) ||
        (s.startsWith("'") && s.endsWith("'"))
    ) {
        s = s.slice(1, -1).trim();
    }
    return s;
}

function extractFirstEmoji(text) {
    const raw = String(text ?? "").trim();
    if (!raw) return null;
    if (typeof Intl?.Segmenter === "function") {
        const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
        for (const { segment } of seg.segment(raw)) {
            if (/\p{Extended_Pictographic}/u.test(segment)) return segment;
        }
        return null;
    }
    const match = raw.match(/\p{Extended_Pictographic}/u);
    return match ? match[0] : null;
}

function simpleHash(str) {
    let h = 2166136261;
    for (const ch of String(str || "")) {
        h ^= ch.codePointAt(0);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/**
 * Suy luận mood & symbol nhất quán cho câu từ kho dự phòng hoặc khi API thiếu.
 */
function inferMoodAndSymbol(quote = {}) {
    const existingMood = MOODS.includes(quote.mood) ? quote.mood : null;
    const text = `${quote.vi || ""} ${quote.en || ""} ${quote.author || ""}`.toLowerCase();

    let mood = existingMood;
    if (!mood) {
        if (/marcus|seneca|epictetus|khắc kỷ|mind|obstacle|chướng ngại|discipline|kỷ luật|lão tử|khổng tử/.test(text)) {
            mood = "stoic";
        } else if (/cà phê|coffee|trà|tea|sách|book|cuối tuần|weekend|thư giãn|relax|ngủ|rest/.test(text)) {
            mood = "coffee";
        } else if (/thiên nhiên|nature|cây|tree|cỏ|grass|rừng|mây|hơi thở|thích nhất hạnh|thiền|bình yên/.test(text)) {
            mood = "forest";
        } else if (/biển|ocean|gió|wind|sông|river|nước|water|trí tuệ|science|einstein|feynman|vũ trụ/.test(text)) {
            mood = "ocean";
        } else if (/nghệ thuật|art|sáng tạo|picasso|trịnh công sơn|ước mơ|dream|tấm lòng|yêu|love/.test(text)) {
            mood = "terracotta";
        } else if (quote.category === "weekend") {
            mood = ["forest", "coffee", "ocean"][simpleHash(quote.id || quote.vi) % 3];
        } else {
            mood = MOODS[simpleHash(quote.id || quote.vi) % MOODS.length];
        }
    }

    const symbol = extractFirstEmoji(quote.symbol) || DEFAULT_SYMBOL_BY_MOOD[mood] || "✨";
    return { mood, symbol };
}

function sanitizeQuote(raw) {
    if (!raw || typeof raw !== "object") return null;

    const vi = stripOuterQuotes(raw.vi);
    const rawEn = raw.en == null ? "" : stripOuterQuotes(raw.en);
    const author = String(raw.author ?? "")
        .replace(/^[\s—–-]+/, "")
        .replace(/\s+/g, " ")
        .trim();
    const rawNote = raw.note == null ? "" : String(raw.note).replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();

    if (vi.length < 10 || vi.length > 600) return null;
    if (author.length < 2 || author.length > 80) return null;

    const en = !rawEn || rawEn.toLowerCase() === vi.toLowerCase() || rawEn.length > 600 ? null : rawEn;
    let note = rawNote || null;
    if (note && note.length > 90) {
        note = `${note.slice(0, 87).trimEnd()}…`;
    }

    const { mood, symbol } = inferMoodAndSymbol({ ...raw, vi, en, author });
    return { vi, en, author, note, mood, symbol };
}

function extractJsonArray(data) {
    if (!data || typeof data !== "object") return null;
    if (Array.isArray(data.result)) return data.result;
    if (Array.isArray(data.structured_output)) return data.structured_output;
    if (typeof data.response !== "string") return null;

    const stripped = data.response
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    try {
        const direct = JSON.parse(stripped);
        if (Array.isArray(direct)) return direct;
    } catch (error) {
        // fallback: trích mảng JSON đầu tiên nếu model lỡ kèm chữ ngoài lề
    }

    const start = stripped.indexOf("[");
    const end = stripped.lastIndexOf("]");
    if (start !== -1 && end > start) {
        try {
            const sliced = JSON.parse(stripped.slice(start, end + 1));
            if (Array.isArray(sliced)) return sliced;
        } catch (error) {
            return null;
        }
    }
    return null;
}

async function callAgyOnce(endpoint, apiKey, body) {
    const res = await fetch(endpoint, {
        method: "POST",
        headers: {
            "x-api-key": apiKey,
            "content-type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
        const errText = await res.text().catch(() => "");
        const error = new Error(`HTTP ${res.status}${errText ? `: ${errText.slice(0, 160)}` : ""}`);
        error.status = res.status;
        throw error;
    }

    return res.json();
}

/**
 * Gọi AGY API lấy 1 mẻ 7 quote (5 workday + 2 weekend). Không throw lỗi ra ngoài:
 *   Thành công -> { quotes: [{ ...quote, category }], model, usage }
 *   Thất bại   -> { quotes: null, error }
 */
async function fetchQuoteBatchFromAgy({ avoidItems = [] } = {}) {
    const endpoint = resolveEndpoint();
    const apiKey = (process.env.AGY_API_KEY || "").trim();
    if (!endpoint || !apiKey) {
        return { quotes: null, error: "Chưa cấu hình AGY_API_URL hoặc AGY_API_KEY trong .env" };
    }

    const model = getModel();
    const body = {
        model,
        system: BATCH_SYSTEM_PROMPT,
        tools: [],
        prompt: buildBatchPrompt({ avoidItems }),
    };

    let data = null;
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            data = await callAgyOnce(endpoint, apiKey, body);
            lastError = null;
            break;
        } catch (error) {
            lastError = error;
            if (attempt === 0 && TRANSIENT_STATUSES.has(error.status)) {
                await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
                continue;
            }
            break;
        }
    }

    if (lastError) {
        return { quotes: null, error: lastError.message };
    }

    const arr = extractJsonArray(data);
    if (!arr) {
        return { quotes: null, error: "Dữ liệu AGY API trả về không phải mảng JSON hợp lệ" };
    }

    const avoidVi = new Set(
        (avoidItems || []).map((q) => String(q.vi || "").trim().toLowerCase()).filter(Boolean)
    );
    const seenVi = new Set();
    const valid = [];

    for (const raw of arr) {
        const category = raw?.type === "weekend" ? "weekend" : "workday";
        const clean = sanitizeQuote({ ...raw, category });
        if (!clean) continue;
        const key = clean.vi.trim().toLowerCase();
        if (avoidVi.has(key) || seenVi.has(key)) continue;
        seenVi.add(key);
        valid.push({ ...clean, category });
    }

    if (valid.length === 0) {
        return { quotes: null, error: "Không có quote hợp lệ nào trong mảng AGY API trả về" };
    }

    return { quotes: valid, model, usage: data?.usage || null };
}

module.exports = {
    DEFAULT_MODEL,
    MOODS,
    getModel,
    isAgyConfigured,
    buildBatchPrompt,
    sanitizeQuote,
    inferMoodAndSymbol,
    extractJsonArray,
    fetchQuoteBatchFromAgy,
};
