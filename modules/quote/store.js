/**
 * Dữ liệu module Quote buổi sáng, lưu trong data/quote/state.json:
 *
 * {
 *   users: {
 *     "<discordId>": {
 *       subscribed, subscribedAt, invitedAt, declinedAt,
 *       sentCount, lastSentDate, likedIds, failCount, promoDates
 *     }
 *   },
 *   history: { workday: ["w001", ...], weekend: ["r001", ...] },      // lịch sử kho dự phòng tĩnh
 *   generatedQuotes: { "<id>": { id, vi, en, author, note, mood, symbol, category, createdAt } },
 *   aiQueue: { workday: ["ai-..."], weekend: ["ai-..."] },             // hàng đợi gửi hằng ngày
 *   aiVault: { workday: ["ai-..."], weekend: ["ai-..."] },             // kho AI dự trữ (7 câu/mẻ)
 *   recentQuotes: [{ id, author, vi, en, category, date }],            // tối đa 50 câu gần nhất
 *   tokenStats: { calls, quotesGenerated, inputTokens, outputTokens, thinkingTokens, totalTokens, lastCallAt, lastBatchUsage },
 *   daily: { date: "YYYY-MM-DD", category: "workday" | "weekend", quoteId, source }
 * }
 */
const fs = require("fs");
const path = require("path");
const { WORKDAY_QUOTES, WEEKEND_QUOTES, QUOTES_BY_ID, pickNextQuote, pickRandomQuote } = require("./quotes");
const { fetchQuoteBatchFromAgy, inferMoodAndSymbol, getModel } = require("./agy-quote");
const { renderQuotePoster, resolveLayoutId, resolveTheme } = require("./poster");

const MAX_RECENT_QUOTES = 50;
const MAX_GENERATED_QUOTES = 1000;
const VAULT_TARGET_WORKDAY = 50;
const VAULT_TARGET_WEEKEND = 20;
const QUEUE_WEEK_WORKDAY = 5;
const QUEUE_WEEK_WEEKEND = 2;

let filePath = null;
let state = null;
let dailyInFlight = null;
let refillInFlight = null;
let dailyPosterCache = null; // { quoteId, dateKey, layoutId, theme, png }

function init(dataDir) {
    filePath = path.join(dataDir, "state.json");
    state = null;
}

function emptyTokenStats() {
    return {
        calls: 0,
        quotesGenerated: 0,
        inputTokens: 0,
        outputTokens: 0,
        thinkingTokens: 0,
        totalTokens: 0,
        lastCallAt: null,
        lastBatchUsage: null,
    };
}

function emptyState() {
    return {
        users: {},
        history: { workday: [], weekend: [] },
        generatedQuotes: {},
        aiQueue: { workday: [], weekend: [] },
        aiVault: { workday: [], weekend: [] },
        recentQuotes: [],
        tokenStats: emptyTokenStats(),
        daily: { date: null, category: null, quoteId: null, source: null },
    };
}

function readFromDisk() {
    try {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
        return {
            ...emptyState(),
            ...parsed,
            history: { workday: [], weekend: [], ...parsed.history },
            generatedQuotes: { ...parsed.generatedQuotes },
            aiQueue: {
                workday: Array.isArray(parsed.aiQueue?.workday) ? parsed.aiQueue.workday : [],
                weekend: Array.isArray(parsed.aiQueue?.weekend) ? parsed.aiQueue.weekend : [],
            },
            aiVault: {
                workday: Array.isArray(parsed.aiVault?.workday) ? parsed.aiVault.workday : [],
                weekend: Array.isArray(parsed.aiVault?.weekend) ? parsed.aiVault.weekend : [],
            },
            recentQuotes: Array.isArray(parsed.recentQuotes) ? parsed.recentQuotes : [],
            tokenStats: { ...emptyTokenStats(), ...parsed.tokenStats },
            daily: { date: null, category: null, quoteId: null, source: null, ...parsed.daily },
        };
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error(`❌ Không đọc được ${filePath}, bắt đầu dữ liệu trống: ${error.message}`);
        }
        return emptyState();
    }
}

function load() {
    if (!state) state = readFromDisk();
    return state;
}

function reloadFromDisk() {
    if (!filePath) return load();
    state = readFromDisk();
    return state;
}

function save() {
    const tmpFile = `${filePath}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpFile, filePath);
}

// YYYY-MM-DD theo giờ máy (TZ=Asia/Ho_Chi_Minh)
function dateKey(date = new Date()) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function newMember() {
    return {
        subscribed: false,
        subscribedAt: null,
        invitedAt: null,
        declinedAt: null,
        sentCount: 0,
        lastSentDate: null,
        likedIds: [],
        failCount: 0,
        promoDates: [],
    };
}

function getMember(discordId) {
    return load().users[discordId] || null;
}

function allMembers() {
    return Object.entries(load().users).map(([discordId, member]) => ({ discordId, member }));
}

function updateMember(discordId, change) {
    const s = load();
    const member = s.users[discordId] || newMember();
    if (!Array.isArray(member.likedIds)) member.likedIds = [];
    if (!Array.isArray(member.promoDates)) member.promoDates = [];
    s.users[discordId] = member;
    change(member);
    save();
    return member;
}

function enrichQuote(quote) {
    if (!quote) return null;
    if (quote.mood && quote.symbol) return quote;
    return { ...quote, ...inferMoodAndSymbol(quote) };
}

/**
 * Tìm quote theo ID (trong kho tĩnh hoặc kho AI đã sinh).
 * Nếu chưa thấy trong RAM thì đọc lại từ đĩa 1 lần phòng trường hợp tiến trình ngoài vừa ghi thêm.
 */
function findQuote(id) {
    if (!id) return null;
    if (QUOTES_BY_ID.has(id)) return enrichQuote(QUOTES_BY_ID.get(id));
    const s = load();
    if (s.generatedQuotes[id]) return enrichQuote(s.generatedQuotes[id]);
    const refreshed = reloadFromDisk();
    return enrichQuote(refreshed.generatedQuotes[id] || null);
}

function pruneGeneratedQuotes(s) {
    const entries = Object.entries(s.generatedQuotes);
    if (entries.length <= MAX_GENERATED_QUOTES) return;

    const protectedIds = new Set();
    if (s.daily?.quoteId) protectedIds.add(s.daily.quoteId);
    for (const id of s.aiQueue?.workday || []) protectedIds.add(id);
    for (const id of s.aiQueue?.weekend || []) protectedIds.add(id);
    for (const id of s.aiVault?.workday || []) protectedIds.add(id);
    for (const id of s.aiVault?.weekend || []) protectedIds.add(id);
    for (const member of Object.values(s.users)) {
        for (const id of member.likedIds || []) protectedIds.add(id);
    }

    entries.sort((a, b) => String(a[1].createdAt || "").localeCompare(String(b[1].createdAt || "")));
    let remaining = entries.length;
    for (const [id] of entries) {
        if (remaining <= MAX_GENERATED_QUOTES) break;
        if (protectedIds.has(id)) continue;
        delete s.generatedQuotes[id];
        remaining -= 1;
    }
}

function createGeneratedQuoteEntry(s, quoteData, category, date = new Date()) {
    const id = `ai-${dateKey(date).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 7)}`;
    const { mood, symbol } = inferMoodAndSymbol({ ...quoteData, id, category });
    const quote = {
        id,
        vi: quoteData.vi,
        en: quoteData.en ?? null,
        author: quoteData.author,
        note: quoteData.note ?? null,
        mood,
        symbol,
        category,
        createdAt: new Date().toISOString(),
    };
    s.generatedQuotes[id] = quote;
    return quote;
}

function recordRecent(quote, date) {
    const s = load();
    s.recentQuotes.push({
        id: quote.id,
        author: quote.author,
        vi: quote.vi,
        en: quote.en ?? null,
        category: quote.category,
        date: dateKey(date),
    });
    if (s.recentQuotes.length > MAX_RECENT_QUOTES) {
        s.recentQuotes = s.recentQuotes.slice(-MAX_RECENT_QUOTES);
    }
}

function buildAvoidItems(s) {
    const queuedAndVault = [
        ...(s.aiQueue.workday || []),
        ...(s.aiQueue.weekend || []),
        ...(s.aiVault.workday || []),
        ...(s.aiVault.weekend || []),
    ]
        .map((id) => s.generatedQuotes[id])
        .filter(Boolean);
    return [...s.recentQuotes, ...queuedAndVault].slice(-40);
}

/**
 * Gọi AGY API lấy 1 mẻ ~14 quote (10 workday + 4 weekend):
 *   - 7 câu (5 workday + 2 weekend) vào hàng đợi tuần `aiQueue`
 *   - 7 câu còn lại lưu vào kho dự trữ AI `aiVault` (tới khi đủ ngưỡng thì đẩy thêm vào queue)
 */
async function refillAiQueue(date = new Date()) {
    if (refillInFlight) return refillInFlight;

    refillInFlight = (async () => {
        const s = load();
        const res = await fetchQuoteBatchFromAgy({ avoidItems: buildAvoidItems(s) });
        if (!res.quotes) {
            return { ok: false, error: res.error };
        }

        const workdayBatch = [];
        const weekendBatch = [];
        for (const item of res.quotes) {
            const saved = createGeneratedQuoteEntry(s, item, item.category, date);
            if (item.category === "weekend") weekendBatch.push(saved.id);
            else workdayBatch.push(saved.id);
        }

        const queueWorkdayLimit = s.aiVault.workday.length < VAULT_TARGET_WORKDAY ? QUEUE_WEEK_WORKDAY : workdayBatch.length;
        const queueWeekendLimit = s.aiVault.weekend.length < VAULT_TARGET_WEEKEND ? QUEUE_WEEK_WEEKEND : weekendBatch.length;

        const toQueueWorkday = workdayBatch.slice(0, queueWorkdayLimit);
        const toVaultWorkday = workdayBatch.slice(queueWorkdayLimit);
        const toQueueWeekend = weekendBatch.slice(0, queueWeekendLimit);
        const toVaultWeekend = weekendBatch.slice(queueWeekendLimit);

        s.aiQueue.workday.push(...toQueueWorkday);
        s.aiVault.workday.push(...toVaultWorkday);
        s.aiQueue.weekend.push(...toQueueWeekend);
        s.aiVault.weekend.push(...toVaultWeekend);
        pruneGeneratedQuotes(s);

        const u = res.usage || {};
        const inTok = Number(u.input_tokens) || 0;
        const outTok = Number(u.output_tokens) || 0;
        const thinkTok = Number(u.thinking_tokens) || 0;
        const totalTok = Number(u.total_tokens) || inTok + outTok;

        s.tokenStats.calls += 1;
        s.tokenStats.quotesGenerated += res.quotes.length;
        s.tokenStats.inputTokens += inTok;
        s.tokenStats.outputTokens += outTok;
        s.tokenStats.thinkingTokens += thinkTok;
        s.tokenStats.totalTokens += totalTok;
        s.tokenStats.lastCallAt = new Date().toISOString();
        s.tokenStats.lastBatchUsage = {
            inputTokens: inTok,
            outputTokens: outTok,
            thinkingTokens: thinkTok,
            totalTokens: totalTok,
            count: res.quotes.length,
            queuedCount: toQueueWorkday.length + toQueueWeekend.length,
            vaultedCount: toVaultWorkday.length + toVaultWeekend.length,
            perQuoteTokens: Math.round(totalTok / res.quotes.length),
            model: res.model,
        };

        save();
        console.log(
            `🤖 Đã nạp batch ${res.quotes.length} quote từ ${res.model} (${toQueueWorkday.length + toQueueWeekend.length} vào hàng đợi, ${toVaultWorkday.length + toVaultWeekend.length} vào kho AI · in: ${inTok}, out: ${outTok}, TB: ${s.tokenStats.lastBatchUsage.perQuoteTokens} tok/câu)`
        );
        return { ok: true, added: res.quotes.length, model: res.model, usage: s.tokenStats.lastBatchUsage };
    })().finally(() => {
        refillInFlight = null;
    });

    return refillInFlight;
}

function popFromBucket(s, holder, category) {
    const bucket = category === "weekend" ? "weekend" : "workday";
    while (holder[bucket].length > 0) {
        const id = holder[bucket].shift();
        const found = findQuote(id);
        if (found) return found;
    }
    return null;
}

/**
 * Toàn bộ quote có sẵn để xem ngẫu nhiên (gồm cả quote AI đã sinh + kho tĩnh).
 */
function allPoolQuotes(category = null) {
    const s = load();
    const queuedIds = new Set([
        ...(s.aiQueue?.workday || []),
        ...(s.aiQueue?.weekend || []),
    ]);
    const aiQuotes = Object.values(s.generatedQuotes)
        .filter((q) => !queuedIds.has(q.id) && (!category || q.category === category))
        .map(enrichQuote);
    const staticRaw =
        category === "weekend"
            ? WEEKEND_QUOTES
            : category === "workday"
              ? WORKDAY_QUOTES
              : [...WORKDAY_QUOTES, ...WEEKEND_QUOTES];
    const staticQuotes = staticRaw.map((q) => enrichQuote(QUOTES_BY_ID.get(q.id)));
    return [...aiQuotes, ...staticQuotes];
}

function getDailyQuoteId(date = new Date()) {
    const s = load();
    return s.daily?.date === dateKey(date) ? s.daily.quoteId || null : null;
}

/**
 * Lấy ảnh PNG poster cho câu daily hôm nay (vẽ đúng 1 lần, giữ trong RAM).
 */
async function getDailyPoster({ quote, date, isRestDay, isMakeup }) {
    const key = dateKey(date);
    const layoutId = resolveLayoutId({ date, isRestDay });
    const theme = resolveTheme();
    if (
        dailyPosterCache &&
        dailyPosterCache.quoteId === quote.id &&
        dailyPosterCache.dateKey === key &&
        dailyPosterCache.layoutId === layoutId &&
        dailyPosterCache.theme === theme &&
        dailyPosterCache.png
    ) {
        return { png: dailyPosterCache.png, layoutId };
    }
    const { png } = await renderQuotePoster({ quote: enrichQuote(quote), date, isRestDay, isMakeup, layout: layoutId, theme });
    if (png) {
        dailyPosterCache = { quoteId: quote.id, dateKey: key, layoutId, theme, png };
    }
    return { png, layoutId };
}

/**
 * Chọn quote cho sáng hôm nay:
 *   1. Nếu hôm nay đã chọn sẵn đúng loại ngày -> trả về luôn.
 *   2. Lấy từ hàng đợi `aiQueue[category]`. Nếu hết thì gọi `refillAiQueue()` nạp mẻ 14 câu.
 *   3. Nếu AGY API lỗi -> ưu tiên lấy từ kho dự trữ AI `aiVault[category]`.
 *   4. Nếu cả `aiVault` trống -> fallback về kho biên tập sẵn quotes.js.
 */
async function resolveDailyQuote(date = new Date(), { category = "workday" } = {}) {
    const s = load();
    const key = dateKey(date);
    if (s.daily?.date === key && s.daily?.category === category) {
        const existing = findQuote(s.daily.quoteId);
        if (existing) {
            return { quote: existing, source: s.daily.source || "agy", cached: true };
        }
    }

    if (dailyInFlight) return dailyInFlight;

    dailyInFlight = (async () => {
        const current = load();
        let quote = popFromBucket(current, current.aiQueue, category);
        let refillError = null;
        let model = getModel();

        if (!quote) {
            const refill = await refillAiQueue(date);
            if (refill.ok) {
                model = refill.model;
                quote = popFromBucket(current, current.aiQueue, category);
            } else {
                refillError = refill.error;
            }
        }

        if (quote) {
            recordRecent(quote, date);
            current.daily = { date: key, category, quoteId: quote.id, source: "agy" };
            save();
            return { quote, source: "agy", model };
        }

        const fromVault = popFromBucket(current, current.aiVault, category);
        if (fromVault) {
            console.warn(`⚠️ Không gọi được AGY API (${refillError}), dùng câu từ kho dự trữ AI (${fromVault.id})`);
            recordRecent(fromVault, date);
            current.daily = { date: key, category, quoteId: fromVault.id, source: "ai-vault" };
            save();
            return { quote: fromVault, source: "ai-vault", fallbackReason: refillError };
        }

        console.warn(`⚠️ Không lấy được quote từ AGY API (${refillError}), chuyển sang kho dự phòng tĩnh`);
        const used = Array.isArray(current.history[category]) ? current.history[category] : [];
        const { quote: rawFallback, resetUsed } = pickNextQuote(category, used);
        const enriched = enrichQuote(rawFallback);
        current.history[category] = resetUsed ? [enriched.id] : [...used, enriched.id];
        recordRecent(enriched, date);
        current.daily = { date: key, category, quoteId: enriched.id, source: "fallback" };
        save();
        return { quote: enriched, source: "fallback", fallbackReason: refillError };
    })().finally(() => {
        dailyInFlight = null;
    });

    return dailyInFlight;
}

/**
 * Lấy quote thử cho /quote-test: lấy từ `aiQueue`, tự nạp mẻ 14 câu nếu hết hoặc khi `forceRefill = true`.
 */
async function generatePreviewQuote(date = new Date(), { category = "workday" } = {}, { forceRefill = false } = {}) {
    const s = load();
    let refill = null;
    if (forceRefill || (s.aiQueue[category] || []).length === 0) {
        refill = await refillAiQueue(date);
    }

    const fromQueue = popFromBucket(s, s.aiQueue, category);
    if (fromQueue) {
        save();
        return {
            quote: fromQueue,
            source: "agy",
            model: refill?.model || getModel(),
            batchUsage: refill?.ok ? refill.usage : null,
            queueWorkday: s.aiQueue.workday.length,
            queueWeekend: s.aiQueue.weekend.length,
            vaultWorkday: s.aiVault.workday.length,
            vaultWeekend: s.aiVault.weekend.length,
        };
    }

    const fromVault = popFromBucket(s, s.aiVault, category);
    if (fromVault) {
        save();
        return {
            quote: fromVault,
            source: "ai-vault",
            fallbackReason: refill?.error || "Hàng đợi trống",
            queueWorkday: s.aiQueue.workday.length,
            queueWeekend: s.aiQueue.weekend.length,
            vaultWorkday: s.aiVault.workday.length,
            vaultWeekend: s.aiVault.weekend.length,
        };
    }

    const fallback = enrichQuote(pickRandomQuote({ category }));
    return {
        quote: fallback,
        source: "fallback",
        fallbackReason: refill?.error || "Hàng đợi & kho AI trống",
        queueWorkday: s.aiQueue.workday.length,
        queueWeekend: s.aiQueue.weekend.length,
        vaultWorkday: s.aiVault.workday.length,
        vaultWeekend: s.aiVault.weekend.length,
    };
}

/**
 * Bấm / bỏ bấm "Tâm đắc" cho 1 quoteId. Trả về trạng thái liked mới (boolean).
 */
function toggleLike(discordId, quoteId) {
    let liked = false;
    updateMember(discordId, (m) => {
        if (m.likedIds.includes(quoteId)) {
            m.likedIds = m.likedIds.filter((id) => id !== quoteId);
            liked = false;
        } else {
            m.likedIds = [...m.likedIds, quoteId];
            liked = true;
        }
    });
    return liked;
}

function historyStats() {
    const s = load();
    return {
        workdayUsed: Array.isArray(s.history.workday) ? s.history.workday.length : 0,
        weekendUsed: Array.isArray(s.history.weekend) ? s.history.weekend.length : 0,
        aiGeneratedCount: Object.keys(s.generatedQuotes || {}).length,
        queueWorkday: Array.isArray(s.aiQueue?.workday) ? s.aiQueue.workday.length : 0,
        queueWeekend: Array.isArray(s.aiQueue?.weekend) ? s.aiQueue.weekend.length : 0,
        vaultWorkday: Array.isArray(s.aiVault?.workday) ? s.aiVault.workday.length : 0,
        vaultWeekend: Array.isArray(s.aiVault?.weekend) ? s.aiVault.weekend.length : 0,
        tokenStats: s.tokenStats || emptyTokenStats(),
    };
}

module.exports = {
    init,
    dateKey,
    getMember,
    allMembers,
    updateMember,
    enrichQuote,
    findQuote,
    allPoolQuotes,
    getDailyQuoteId,
    getDailyPoster,
    refillAiQueue,
    resolveDailyQuote,
    generatePreviewQuote,
    toggleLike,
    historyStats,
};
