/**
 * Hẹn giờ gửi quote 9h sáng mỗi ngày (cả tuần, giờ máy TZ=Asia/Ho_Chi_Minh):
 *   - Ngày làm việc (T2-T6, hoặc T7/CN có bật /lam-bu): quote công việc / động lực.
 *   - Ngày nghỉ cuối tuần (T7/CN không làm bù): quote thư giãn / tái tạo năng lượng.
 * Ưu tiên gọi AGY API (gemini-4-hydrogen-low), lỗi thì tự động fallback về kho quotes.js.
 * Vẽ 1 ảnh PNG poster duy nhất mỗi sáng trong child process (lỗi vẽ thì fallback về thẻ chữ).
 */
const cron = require("node-cron");
const { AttachmentBuilder } = require("discord.js");
const store = require("./store");
const { pickRandomQuote } = require("./quotes");
const { renderQuotePoster } = require("./poster");
const { POSTER_FILE_NAME, buildMorningQuoteCard, buildInviteCard } = require("./cards");

const SEND_DELAY_MS = 400; // giãn cách giữa các DM, tránh rate limit
const MAX_FAILS = 3; // gửi lỗi liên tiếp chừng này lần (vd tắt DM) thì tự tắt, báo admin

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function dayFlags(ctx, date) {
    const working = ctx.isWorkingDay(date);
    const weekendCal = date.getDay() === 0 || date.getDay() === 6;
    return {
        isRestDay: !working,
        isMakeup: working && weekendCal,
        category: working ? "workday" : "weekend",
    };
}

async function sendMorningQuoteToUser(ctx, discordId, quote, date, flags, pngBuffer) {
    const liked = store.getMember(discordId)?.likedIds?.includes(quote.id) || false;
    const card = buildMorningQuoteCard({
        quote,
        date,
        isRestDay: flags.isRestDay,
        isMakeup: flags.isMakeup,
        liked,
        posterFileName: pngBuffer ? POSTER_FILE_NAME : null,
    });
    const files = pngBuffer ? [new AttachmentBuilder(pngBuffer, { name: POSTER_FILE_NAME })] : [];

    const result = await ctx.sendCardToUser(discordId, card, { files });
    const member = store.updateMember(discordId, (m) => {
        if (result.success) {
            m.sentCount = (m.sentCount || 0) + 1;
            m.lastSentDate = store.dateKey(date);
            m.failCount = 0;
        } else {
            m.failCount = (m.failCount || 0) + 1;
            if (m.failCount >= MAX_FAILS) m.subscribed = false;
        }
    });

    if (!result.success) {
        console.error(`❌ Không gửi được quote sáng cho ${discordId} (lần ${member.failCount}): ${result.error}`);
        if (!member.subscribed) {
            await ctx.notifyAdmin(
                "Quote mỗi sáng",
                `⚠️ Gửi cho <@${discordId}> lỗi ${MAX_FAILS} lần liên tiếp nên đã tự tắt. Lỗi cuối: ${result.error}`
            );
        }
    }
    return result;
}

async function runMorningQuotes(ctx, now = new Date()) {
    const todayKey = store.dateKey(now);
    const due = store
        .allMembers()
        .filter(({ member }) => member.subscribed && member.lastSentDate !== todayKey);

    if (due.length === 0) return;

    const flags = dayFlags(ctx, now);
    const { quote, source, model } = await store.resolveDailyQuote(now, flags);
    const { png, layoutId } = await store.getDailyPoster({
        quote,
        date: now,
        isRestDay: flags.isRestDay,
        isMakeup: flags.isMakeup,
    });

    let sent = 0;
    for (const { discordId } of due) {
        const result = await sendMorningQuoteToUser(ctx, discordId, quote, now, flags, png);
        if (result.success) sent += 1;
        await sleep(SEND_DELAY_MS);
    }
    const sourceTag = source === "agy" ? `agy/${model || "ai"}` : source === "ai-vault" ? "ai-vault" : "fallback";
    console.log(
        `✨ Đã gửi quote buổi sáng (${flags.category}, ${quote.id}, ${sourceTag}, ${png ? `poster ${layoutId}` : "thẻ chữ"}) cho ${sent}/${due.length} người`
    );
}

/**
 * Gửi thử vào DM (cho /quote-test): hỗ trợ chọn layout & nguồn (AI thật hoặc kho có sẵn).
 */
async function sendTestPreview(ctx, discordId, kind, { layout = null, theme = null, sourceMode = "ai", now = new Date() } = {}) {
    if (kind === "moi") {
        const res = await ctx.sendCardToUser(discordId, buildInviteCard());
        return { ...res, source: "invite" };
    }

    const previewDate = new Date(now);
    const dow = previewDate.getDay();
    let flags;

    if (kind === "ngay-nghi") {
        if (dow !== 0 && dow !== 6) {
            previewDate.setDate(previewDate.getDate() + ((6 - dow + 7) % 7));
        }
        flags = { category: "weekend", isRestDay: true, isMakeup: false };
    } else {
        if (dow === 0 || dow === 6) {
            previewDate.setDate(previewDate.getDate() - (dow === 6 ? 1 : 2));
        }
        flags = { category: "workday", isRestDay: false, isMakeup: false };
    }

    const generated =
        sourceMode === "fallback"
            ? { quote: store.enrichQuote(pickRandomQuote({ category: flags.category })), source: "fallback", fallbackReason: "chế độ test kho có sẵn" }
            : await store.generatePreviewQuote(previewDate, flags, { forceRefill: sourceMode === "ai-refill" });

    const { png, layoutId } = await renderQuotePoster({
        quote: generated.quote,
        date: previewDate,
        isRestDay: flags.isRestDay,
        isMakeup: flags.isMakeup,
        layout,
        theme,
    });

    const card = buildMorningQuoteCard({
        quote: generated.quote,
        date: previewDate,
        isRestDay: flags.isRestDay,
        isMakeup: flags.isMakeup,
        liked: false,
        posterFileName: png ? POSTER_FILE_NAME : null,
    });
    const files = png ? [new AttachmentBuilder(png, { name: POSTER_FILE_NAME })] : [];
    const sendResult = await ctx.sendCardToUser(discordId, card, { files });
    return { ...sendResult, ...generated, layoutId, hasPoster: Boolean(png) };
}

function startSchedules(ctx) {
    // 09:00 mỗi ngày (cả T7/CN; tự đổi loại quote theo ngày làm việc / ngày nghỉ)
    cron.schedule("0 9 * * *", () =>
        runMorningQuotes(ctx).catch((error) => console.error("❌ Lỗi khi gửi quote 9h sáng:", error))
    );
}

module.exports = { startSchedules, runMorningQuotes, sendTestPreview };
