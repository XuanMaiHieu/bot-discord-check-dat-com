/**
 * Xử lý nút bấm của module Quote (customId bắt đầu bằng "quote:", xem cards.js).
 */
const { AttachmentBuilder, MessageFlags, ContainerBuilder } = require("discord.js");
const store = require("./store");
const { renderQuotePoster, resolveLayoutId } = require("./poster");
const { ALL_LAYOUT_IDS } = require("./poster/palettes");
const { SETTINGS } = require("./texts");
const {
    POSTER_FILE_NAME,
    ACTIONS,
    buildMorningActionRow,
    buildMorningQuoteCard,
    buildRandomQuoteCard,
    buildSettingsCard,
} = require("./cards");

function pickFromPool({ category = null, excludeId = null } = {}) {
    const pool = store.allPoolQuotes(category);
    const filtered = excludeId && pool.length > 1 ? pool.filter((q) => q.id !== excludeId) : pool;
    return filtered[Math.floor(Math.random() * filtered.length)];
}

function pickRandomLayout(excludeLayout = null) {
    const candidates =
        excludeLayout && ALL_LAYOUT_IDS.length > 1
            ? ALL_LAYOUT_IDS.filter((id) => id !== excludeLayout)
            : ALL_LAYOUT_IDS;
    return candidates[Math.floor(Math.random() * candidates.length)];
}

async function buildRandomPosterPayload(ctx, quote, { excludeLayout = null } = {}) {
    const now = new Date();
    const working = ctx.isWorkingDay(now);
    const isRestDay = !working;
    const isMakeup = working && (now.getDay() === 0 || now.getDay() === 6);
    const layout = pickRandomLayout(excludeLayout);
    const { png, layoutId } = await renderQuotePoster({ quote, date: now, isRestDay, isMakeup, layout });
    const card = buildRandomQuoteCard({ quote, posterFileName: png ? POSTER_FILE_NAME : null, layoutId });
    const files = png ? [new AttachmentBuilder(png, { name: POSTER_FILE_NAME })] : [];
    return { card, files };
}

function settingsPayload(ctx, member, { ephemeral = false } = {}) {
    return ctx.cardPayload(buildSettingsCard(member), { ephemeral });
}

function subscribe(discordId) {
    return store.updateMember(discordId, (m) => {
        m.subscribed = true;
        m.subscribedAt = new Date().toISOString();
        m.declinedAt = null;
        m.failCount = 0;
    });
}

// Nút Đăng ký trên dòng giới thiệu ở thẻ cơm: trả lời riêng, không đụng thẻ cơm
async function handleSubscribe(interaction, ctx) {
    const member = subscribe(interaction.user.id);
    await interaction.reply(settingsPayload(ctx, member, { ephemeral: true }));
    await interaction.followUp({ content: SETTINGS.subscribed, flags: MessageFlags.Ephemeral });
}

// Nút Đăng ký trên thẻ mời / thẻ cài đặt: đổi luôn thẻ đó thành thẻ cài đặt
async function handleSubscribeHere(interaction, ctx) {
    const member = subscribe(interaction.user.id);
    await interaction.update(settingsPayload(ctx, member));
    await interaction.followUp({ content: SETTINGS.subscribed, flags: MessageFlags.Ephemeral });
}

async function handleUnsubscribe(interaction, ctx) {
    const member = store.updateMember(interaction.user.id, (m) => {
        m.subscribed = false;
    });
    await interaction.update(settingsPayload(ctx, member));
    await interaction.followUp({ content: SETTINGS.unsubscribed, flags: MessageFlags.Ephemeral });
}

async function handleDecline(interaction, ctx) {
    store.updateMember(interaction.user.id, (m) => {
        m.declinedAt = new Date().toISOString();
    });
    const card = new ContainerBuilder().addTextDisplayComponents((t) => t.setContent(`✨ ${SETTINGS.declined}`));
    await interaction.update(ctx.cardPayload(card));
}

async function handleSettings(interaction, ctx) {
    const member = store.getMember(interaction.user.id);
    await interaction.reply(settingsPayload(ctx, member, { ephemeral: true }));
}

async function handleRandom(interaction, ctx) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const now = new Date();
    const working = ctx.isWorkingDay(now);
    const category = working ? "workday" : "weekend";
    const quote = pickFromPool({ category, excludeId: store.getDailyQuoteId(now) });
    const todayLayout = resolveLayoutId({ date: now, isRestDay: !working });
    const { card, files } = await buildRandomPosterPayload(ctx, quote, { excludeLayout: todayLayout });
    await interaction.editReply(ctx.cardPayload(card, { files }));
}

async function handleAnother(interaction, ctx, currentId) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const now = new Date();
    const current = store.findQuote(currentId);
    const quote = pickFromPool({ category: current?.category || null, excludeId: currentId });
    const todayLayout = resolveLayoutId({ date: now, isRestDay: !ctx.isWorkingDay(now) });
    const { card, files } = await buildRandomPosterPayload(ctx, quote, { excludeLayout: todayLayout });
    await interaction.editReply(ctx.cardPayload(card, { files }));
}

async function handleSwap(interaction, ctx, swapPayload) {
    await interaction.deferUpdate();
    const [currentId, currentLayout = null] = String(swapPayload).split(":");
    const quote = pickFromPool({ excludeId: currentId });
    const { card, files } = await buildRandomPosterPayload(ctx, quote, { excludeLayout: currentLayout });
    await interaction.editReply({ ...ctx.cardPayload(card, { files }), attachments: [] });
}

async function handleLike(interaction, ctx, quoteId) {
    const quote = store.findQuote(quoteId);
    if (!quote) {
        await interaction.reply({ content: "❌ Không tìm thấy trích dẫn này nữa.", flags: MessageFlags.Ephemeral });
        return;
    }

    const liked = store.toggleLike(interaction.user.id, quoteId);

    // Giữ nguyên tấm ảnh poster đang hiển thị trên tin nhắn, chỉ đổi trạng thái nút Tâm đắc
    const rawContainer = interaction.message?.components?.[0]?.toJSON?.();
    if (rawContainer && Array.isArray(rawContainer.components) && rawContainer.components.length > 0) {
        const lastIndex = rawContainer.components.length - 1;
        rawContainer.components[lastIndex] = buildMorningActionRow({ quoteId, liked }).toJSON();
        await interaction.update({
            components: [rawContainer],
            flags: MessageFlags.IsComponentsV2,
        });
        return;
    }

    const msgDate = interaction.message?.createdAt ? new Date(interaction.message.createdAt) : new Date();
    const isRestDay = quote.category === "weekend";
    const isMakeup = !isRestDay && (msgDate.getDay() === 0 || msgDate.getDay() === 6);
    await interaction.update(
        ctx.cardPayload(buildMorningQuoteCard({ quote, date: msgDate, isRestDay, isMakeup, liked }))
    );
}

const EXACT_HANDLERS = {
    [ACTIONS.subscribe]: handleSubscribe,
    [ACTIONS.subscribeHere]: handleSubscribeHere,
    [ACTIONS.unsubscribe]: handleUnsubscribe,
    [ACTIONS.decline]: handleDecline,
    [ACTIONS.settings]: handleSettings,
    [ACTIONS.random]: handleRandom,
};

async function handleInteraction(interaction, ctx) {
    const { customId } = interaction;
    const exact = EXACT_HANDLERS[customId];
    if (exact) return exact(interaction, ctx);

    if (customId.startsWith(ACTIONS.likePrefix)) {
        return handleLike(interaction, ctx, customId.slice(ACTIONS.likePrefix.length));
    }
    if (customId.startsWith(ACTIONS.anotherPrefix)) {
        return handleAnother(interaction, ctx, customId.slice(ACTIONS.anotherPrefix.length));
    }
    if (customId.startsWith(ACTIONS.swapPrefix)) {
        return handleSwap(interaction, ctx, customId.slice(ACTIONS.swapPrefix.length));
    }
}

module.exports = { handleInteraction, settingsPayload };
