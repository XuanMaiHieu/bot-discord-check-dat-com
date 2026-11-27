/**
 * Giao diện module Quote buổi sáng (Discord Components V2).
 * Khi có `posterFileName`: hiển thị ảnh Quote Poster + hàng nút bên dưới.
 * Khi vẽ ảnh lỗi (`posterFileName = null`): tự động fallback về thẻ chữ.
 */
const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ContainerBuilder,
    SeparatorSpacingSize,
    SectionBuilder,
    TextDisplayBuilder,
    escapeMarkdown,
} = require("discord.js");
const { formatLongDay, morningIntro, BUTTONS, SETTINGS, INVITE, PROMO } = require("./texts");
const { getPalette } = require("./poster/palettes");

const PREFIX = "quote:";
const POSTER_FILE_NAME = "quote-buoi-sang.png";
const WORKDAY_COLOR = 0xf59e0b; // vàng nắng mai
const WEEKEND_COLOR = 0x10b981; // xanh ngọc thư giãn cuối tuần

const ACTIONS = {
    subscribe: `${PREFIX}sub`, // trên thẻ báo cơm 12h (reply ephemeral, không sửa thẻ cơm)
    subscribeHere: `${PREFIX}sub-here`, // trên thẻ mời / thẻ cài đặt (sửa tại chỗ)
    unsubscribe: `${PREFIX}unsub`,
    decline: `${PREFIX}decline`,
    settings: `${PREFIX}settings`,
    random: `${PREFIX}random`,
    likePrefix: `${PREFIX}like:`,
    anotherPrefix: `${PREFIX}another:`,
    swapPrefix: `${PREFIX}swap:`,
};

function text(container, content) {
    container.addTextDisplayComponents((t) => t.setContent(content));
}

function divider(container) {
    container.addSeparatorComponents((s) => s.setDivider(true).setSpacing(SeparatorSpacingSize.Small));
}

function button(customId, label, emoji, style = ButtonStyle.Secondary) {
    return new ButtonBuilder().setCustomId(customId).setLabel(label).setEmoji(emoji).setStyle(style);
}

function upper(str) {
    return String(str ?? "").toLocaleUpperCase("vi-VN");
}

function accentForQuote(quote, isRestDay) {
    if (quote?.mood) return getPalette(quote.mood).discordColor;
    return isRestDay ? WEEKEND_COLOR : WORKDAY_COLOR;
}

function appendQuoteBody(container, quote) {
    text(container, `## “${escapeMarkdown(quote.vi)}”`);
    if (quote.en) {
        text(container, `> *“${escapeMarkdown(quote.en)}”*`);
    }
    const notePart = quote.note ? ` · _${escapeMarkdown(quote.note)}_` : "";
    text(container, `— **${escapeMarkdown(quote.author)}**${notePart}`);
}

function buildMorningActionRow({ quoteId, liked = false }) {
    return new ActionRowBuilder().addComponents(
        button(
            `${ACTIONS.likePrefix}${quoteId}`,
            liked ? BUTTONS.liked : BUTTONS.like,
            liked ? "❤️" : "🤍",
            liked ? ButtonStyle.Primary : ButtonStyle.Secondary
        ),
        button(`${ACTIONS.anotherPrefix}${quoteId}`, BUTTONS.another, "🎲"),
        button(ACTIONS.settings, BUTTONS.settings, "⚙️")
    );
}

/**
 * Thẻ quote gửi lúc 9h sáng (hoặc xem thử).
 */
function buildMorningQuoteCard({
    quote,
    date = new Date(),
    isRestDay = false,
    isMakeup = false,
    liked = false,
    posterFileName = null,
}) {
    const container = new ContainerBuilder().setAccentColor(accentForQuote(quote, isRestDay));

    if (posterFileName) {
        const desc = `“${String(quote.vi).trim()}” — ${String(quote.author).trim()}`.slice(0, 1000);
        container.addMediaGalleryComponents((g) =>
            g.addItems((item) => item.setURL(`attachment://${posterFileName}`).setDescription(desc))
        );
        container.addActionRowComponents(buildMorningActionRow({ quoteId: quote.id, liked }));
        return container;
    }

    const dayText = upper(formatLongDay(date));
    const eyebrow = isRestDay
        ? `-# 🌿 CUỐI TUẦN THƯ THẢ · ${dayText} · NGÀY NGHỈ`
        : `-# ☀️ QUOTE BUỔI SÁNG · ${dayText}${isMakeup ? " · 🛠️ LÀM BÙ" : ""}`;

    text(container, eyebrow);
    text(container, morningIntro(date, { isRestDay, isMakeup }));
    divider(container);
    appendQuoteBody(container, quote);
    divider(container);

    container.addActionRowComponents(buildMorningActionRow({ quoteId: quote.id, liked }));
    return container;
}

/**
 * Thẻ xem 1 câu ngẫu nhiên (ephemeral), nút Đổi câu khác sửa ngay tại chỗ.
 */
function buildRandomQuoteCard({ quote, posterFileName = null, layoutId = null }) {
    const isRest = quote.category === "weekend";
    const container = new ContainerBuilder().setAccentColor(accentForQuote(quote, isRest));
    const swapId = layoutId ? `${ACTIONS.swapPrefix}${quote.id}:${layoutId}` : `${ACTIONS.swapPrefix}${quote.id}`;

    if (posterFileName) {
        const desc = `“${String(quote.vi).trim()}” — ${String(quote.author).trim()}`.slice(0, 1000);
        container.addMediaGalleryComponents((g) =>
            g.addItems((item) => item.setURL(`attachment://${posterFileName}`).setDescription(desc))
        );
        container.addActionRowComponents((row) =>
            row.setComponents(button(swapId, BUTTONS.swap, "🎲"))
        );
        return container;
    }

    text(container, `-# ✨ ${isRest ? "QUOTE NGÀY NGHỈ" : "QUOTE TRUYỀN CẢM HỨNG"}`);
    appendQuoteBody(container, quote);
    divider(container);
    container.addActionRowComponents((row) =>
        row.setComponents(button(swapId, BUTTONS.swap, "🎲"))
    );
    return container;
}

/**
 * Thẻ cài đặt (/quote và sau khi bấm Đăng ký).
 */
function buildSettingsCard(member) {
    const container = new ContainerBuilder().setAccentColor(WORKDAY_COLOR);
    text(container, SETTINGS.title);

    if (member?.subscribed) {
        text(container, SETTINGS.on);
        const sent = member.sentCount || 0;
        const liked = Array.isArray(member.likedIds) ? member.likedIds.length : 0;
        if (sent > 0 || liked > 0) {
            text(container, SETTINGS.stats.replace("{sent}", sent).replace("{liked}", liked));
        }
    } else {
        text(container, SETTINGS.off);
    }

    text(container, SETTINGS.schedule);
    divider(container);

    if (member?.subscribed) {
        container.addActionRowComponents((row) =>
            row.setComponents(
                button(ACTIONS.random, BUTTONS.random, "🎲"),
                button(ACTIONS.unsubscribe, BUTTONS.unsubscribe, "⏸️", ButtonStyle.Danger)
            )
        );
    } else {
        container.addActionRowComponents((row) =>
            row.setComponents(
                button(ACTIONS.subscribeHere, BUTTONS.subscribe, "✨", ButtonStyle.Success),
                button(ACTIONS.random, BUTTONS.random, "🎲")
            )
        );
    }
    return container;
}

function buildInviteCard() {
    const container = new ContainerBuilder().setAccentColor(WORKDAY_COLOR);
    text(container, INVITE.title);
    text(container, INVITE.body);
    container.addActionRowComponents((row) =>
        row.setComponents(
            button(ACTIONS.subscribeHere, BUTTONS.subscribe, "✨", ButtonStyle.Success),
            button(ACTIONS.decline, BUTTONS.decline, "🙅")
        )
    );
    return container;
}

// Dòng giới thiệu chèn vào thẻ báo cơm 12h (chữ + nút Đăng ký bên phải)
function buildPromoSection() {
    return new SectionBuilder()
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(PROMO))
        .setButtonAccessory(button(ACTIONS.subscribe, BUTTONS.subscribe, "✨", ButtonStyle.Success));
}

module.exports = {
    PREFIX,
    POSTER_FILE_NAME,
    ACTIONS,
    buildMorningActionRow,
    buildMorningQuoteCard,
    buildRandomQuoteCard,
    buildSettingsCard,
    buildInviteCard,
    buildPromoSection,
};
