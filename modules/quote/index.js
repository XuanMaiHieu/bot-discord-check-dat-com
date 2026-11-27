/**
 * Module Quote truyền cảm hứng 9h sáng: gửi song ngữ Anh - Việt cho người đăng ký
 * cả tuần, tự động tách quote công việc (T2-T6 / ngày làm bù) và quote thư giãn
 * (T7-CN ngày nghỉ). Xem README.md cùng thư mục.
 *
 * Env:
 *   QUOTE_ENABLED=false   tắt cả module
 */
const store = require("./store");
const commands = require("./commands");
const { handleInteraction } = require("./interactions");
const { startSchedules } = require("./schedule");
const { PREFIX, buildPromoSection } = require("./cards");
const { PROMO_DAYS } = require("./texts");

let initialized = false;
function ensureStore(ctx) {
    if (initialized) return;
    store.init(ctx.dataDir("quote"));
    initialized = true;
}

function withStore(handler) {
    return (interaction, ctx) => {
        ensureStore(ctx);
        return handler(interaction, ctx);
    };
}

/**
 * Dòng giới thiệu trong thẻ báo cơm 12h: cho người chưa bật, chưa từ chối, mỗi người
 * tối đa PROMO_DAYS ngày. /test-meal (test = true) luôn hiện, không tính ngày.
 */
function lunchCardExtras({ user, date, test }) {
    if (test) return buildPromoSection();
    const member = store.getMember(user.discordId);
    if (member?.subscribed || member?.declinedAt) return null;

    const today = store.dateKey(date);
    const seen = member?.promoDates || [];
    if (!seen.includes(today)) {
        if (seen.length >= PROMO_DAYS) return null;
        store.updateMember(user.discordId, (m) => {
            m.promoDates = [...seen, today];
        });
    }
    return buildPromoSection();
}

module.exports = {
    name: "quote",
    enabled: () => process.env.QUOTE_ENABLED !== "false",

    commands: commands.map((command) => ({ ...command, execute: withStore(command.execute) })),
    interactionPrefix: PREFIX,
    handleInteraction: withStore(handleInteraction),

    start(ctx) {
        ensureStore(ctx);
        startSchedules(ctx);
    },

    hooks: {
        lunchCardExtras(args, ctx) {
            ensureStore(ctx);
            return lunchCardExtras(args);
        },
    },
};
