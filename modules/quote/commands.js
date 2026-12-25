/**
 * Lệnh của module Quote buổi sáng:
 *   /quote             (mọi người) mở thẻ cài đặt: bật / tắt, xem 1 câu ngẫu nhiên
 *   /quote-moi         (root) gửi thẻ mời cho 1/nhiều người hoặc "tat-ca"
 *   /quote-danh-sach   (root) ai đang bật, tiến độ kho quote, ai đã mời / từ chối
 *   /quote-test        (root) gửi thử quote ngày làm / ngày nghỉ / thẻ mời vào DM root
 */
const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    MessageFlags,
    InteractionContextType,
    ApplicationIntegrationType,
} = require("discord.js");
const store = require("./store");
const { WORKDAY_QUOTES, WEEKEND_QUOTES } = require("./quotes");
const { isAgyConfigured, getModel } = require("./agy-quote");
const { ALL_LAYOUTS, layoutTitle } = require("./poster/palettes");
const { THEMES } = require("../../utils/meal-poster/schedule");
const { buildInviteCard } = require("./cards");
const { settingsPayload } = require("./interactions");
const { sendTestPreview } = require("./schedule");

const MAX_REPLY_LENGTH = 1900;

function rootCommand(name, description) {
    return new SlashCommandBuilder()
        .setName(name)
        .setDescription(description)
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setContexts([InteractionContextType.Guild])
        .setIntegrationTypes([ApplicationIntegrationType.GuildInstall]);
}

const userCommand = new SlashCommandBuilder()
    .setName("quote")
    .setDescription("Nhận quote truyền cảm hứng 9h sáng (song ngữ, có câu riêng cuối tuần): bật / tắt")
    .toJSON();

const inviteCommand = rootCommand("quote-moi", "[Root] Gửi thẻ mời nhận quote 9h sáng (bấm Đăng ký mới bắt đầu gửi)")
    .addStringOption((option) =>
        option
            .setName("nguoi")
            .setDescription('Tên (có dấu / không dấu), Discord ID (cách nhau dấu phẩy), hoặc "tat-ca"')
            .setRequired(true)
    )
    .toJSON();

const listCommand = rootCommand("quote-danh-sach", "[Root] Xem ai đang bật quote 9h sáng và tiến độ kho quote").toJSON();

const testCommand = rootCommand("quote-test", "[Root] Gửi thử quote vào DM của bạn")
    .addStringOption((option) =>
        option
            .setName("loai")
            .setDescription("Gửi thử loại nào")
            .addChoices(
                { name: "Quote ngày làm việc", value: "ngay-lam" },
                { name: "Quote ngày nghỉ cuối tuần", value: "ngay-nghi" },
                { name: "Thẻ mời đăng ký", value: "moi" }
            )
            .setRequired(true)
    )
    .addStringOption((option) =>
        option
            .setName("layout")
            .setDescription("Xem thử 1 layout poster cụ thể (bỏ trống = tự xoay vòng theo ngày)")
            .setRequired(false)
            .addChoices(...ALL_LAYOUTS.map((l) => ({ name: l.title, value: l.id })))
    )
    .addStringOption((option) =>
        option
            .setName("theme")
            .setDescription("Xem thử 1 theme (bỏ trống = theme đang bật)")
            .setRequired(false)
            .addChoices(...THEMES.map((t) => ({ name: t.title, value: t.id })))
    )
    .addStringOption((option) =>
        option
            .setName("nguon")
            .setDescription("Nguồn quote (mặc định gọi AI sinh mới)")
            .setRequired(false)
            .addChoices(
                { name: "AI (từ hàng đợi batch / tự nạp nếu hết)", value: "ai" },
                { name: "AI (ép gọi nạp mẻ 14 câu mới ngay)", value: "ai-refill" },
                { name: "Kho dự phòng có sẵn (135 câu)", value: "fallback" }
            )
    )
    .toJSON();

function clip(text) {
    return text.length > MAX_REPLY_LENGTH ? `${text.slice(0, MAX_REPLY_LENGTH - 20)}\n… (còn nữa)` : text;
}

function normalize(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
}

async function nameOf(ctx, discordId) {
    const name = ctx.findUserByDiscordId(discordId)?.name;
    if (name) return name;
    try {
        const user = await ctx.client.users.fetch(discordId);
        return user.globalName || user.username;
    } catch (error) {
        return discordId;
    }
}

async function namesOf(ctx, entries) {
    return (await Promise.all(entries.map(({ discordId }) => nameOf(ctx, discordId)))).join(", ");
}

async function handleUser(interaction, ctx) {
    const member = store.getMember(interaction.user.id);
    await interaction.reply(settingsPayload(ctx, member, { ephemeral: true }));
}

async function inviteOne(ctx, user) {
    if (store.getMember(user.discordId)?.subscribed) {
        return `⏭️ ${user.name}: đã bật rồi`;
    }
    const result = await ctx.sendCardToUser(user.discordId, buildInviteCard());
    if (result.success) {
        store.updateMember(user.discordId, (m) => {
            m.invitedAt = new Date().toISOString();
        });
        return `✅ ${user.name}`;
    }
    return `❌ ${user.name}: ${result.error}`;
}

async function handleInvite(interaction, ctx) {
    if (await ctx.denyUnlessRoot(interaction)) return;
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const users = ctx.loadEnabledUsers();
    const raw = interaction.options.getString("nguoi").trim();
    const lines = [];

    if (normalize(raw) === "tat-ca") {
        const targets = users.filter((u) => {
            const m = store.getMember(u.discordId);
            return !m?.subscribed && !m?.declinedAt && !m?.invitedAt;
        });
        if (targets.length === 0) {
            await interaction.editReply("✨ Không còn ai chưa được mời trong danh sách nhận báo cơm.");
            return;
        }
        for (const user of targets) {
            lines.push(await inviteOne(ctx, user));
            await new Promise((resolve) => setTimeout(resolve, 400));
        }
        await interaction.editReply(clip(["✨ **Gửi thẻ mời quote 9h sáng (tất cả chưa mời)**", ...lines].join("\n")));
        return;
    }

    const queries = raw.split(",").map((q) => q.trim()).filter(Boolean);
    for (const query of queries) {
        const matches = users.filter((u) => u.discordId === query || normalize(u.name || "").includes(normalize(query)));
        if (matches.length !== 1) {
            lines.push(
                matches.length
                    ? `❓ "${query}" khớp ${matches.length} người: ${matches.map((u) => u.name).join(", ")}`
                    : `❓ "${query}" không khớp ai đang nhận báo cơm`
            );
            continue;
        }
        lines.push(await inviteOne(ctx, matches[0]));
    }
    await interaction.editReply(clip(["✨ **Gửi thẻ mời quote 9h sáng**", ...lines].join("\n")));
}

async function handleList(interaction, ctx) {
    if (await ctx.denyUnlessRoot(interaction)) return;
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const members = store.allMembers();
    const on = members.filter(({ member }) => member.subscribed);
    const waiting = members.filter(({ member }) => !member.subscribed && member.invitedAt && !member.declinedAt);
    const declined = members.filter(({ member }) => member.declinedAt);
    const stats = store.historyStats();

    const ts = stats.tokenStats || {};
    const avgTok = ts.quotesGenerated ? Math.round(ts.totalTokens / ts.quotesGenerated) : 0;
    const aiStatus = isAgyConfigured()
        ? `AGY API (\`${getModel()}\`) · hàng đợi: **${stats.queueWorkday}** ngày làm, **${stats.queueWeekend}** ngày nghỉ · kho AI dự trữ: **${stats.vaultWorkday}** ngày làm, **${stats.vaultWeekend}** ngày nghỉ · đã sinh **${stats.aiGeneratedCount}** câu`
        : "AGY API chưa cấu hình (dùng kho dự phòng)";
    const tokenLine = ts.calls
        ? `-# Token đã dùng: ${ts.calls} lần gọi · in ${ts.inputTokens.toLocaleString("vi-VN")} / out ${ts.outputTokens.toLocaleString("vi-VN")} (~${avgTok} tok/câu)`
        : null;

    const lines = [
        `✨ **Quote 9h sáng** · đang bật **${on.length}** người`,
        `-# ${aiStatus} · kho dự phòng: ngày làm ${stats.workdayUsed}/${WORKDAY_QUOTES.length}, ngày nghỉ ${stats.weekendUsed}/${WEEKEND_QUOTES.length}`,
        ...(tokenLine ? [tokenLine] : []),
        ...(await Promise.all(
            on.map(async ({ discordId, member }) => {
                const sent = member.sentCount || 0;
                const liked = Array.isArray(member.likedIds) ? member.likedIds.length : 0;
                return `• ${await nameOf(ctx, discordId)} · đã nhận ${sent} câu · ❤️ ${liked}`;
            })
        )),
    ];
    if (waiting.length) lines.push("", `⏳ Đã mời, chưa bấm: ${await namesOf(ctx, waiting)}`);
    if (declined.length) lines.push(`🙅 Từ chối: ${await namesOf(ctx, declined)}`);
    await interaction.editReply(clip(lines.join("\n")));
}

async function handleTest(interaction, ctx) {
    if (await ctx.denyUnlessRoot(interaction)) return;
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const kind = interaction.options.getString("loai");
    const layout = interaction.options.getString("layout");
    const theme = interaction.options.getString("theme");
    const sourceMode = interaction.options.getString("nguon") || "ai";

    const result = await sendTestPreview(ctx, interaction.user.id, kind, { layout, theme, sourceMode });
    if (!result.success) {
        await interaction.editReply(`❌ Không gửi được: ${result.error}`);
        return;
    }

    if (result.source === "invite") {
        await interaction.editReply("🧪 Đã gửi thử thẻ mời vào DM của bạn.");
        return;
    }

    const sourceLine =
        result.source === "agy"
            ? `• **Nguồn:** 🤖 AI (\`${result.model}\`)`
            : result.source === "ai-vault"
              ? `• **Nguồn:** 🗄️ Kho dự trữ AI (${result.fallbackReason})`
              : `• **Nguồn:** 📚 Kho dự phòng tĩnh (${result.fallbackReason})`;
    const queueLine =
        typeof result.queueWorkday === "number"
            ? `• **Hàng đợi:** ${result.queueWorkday} ngày làm, ${result.queueWeekend} ngày nghỉ · **Kho AI:** ${result.vaultWorkday} ngày làm, ${result.vaultWeekend} ngày nghỉ`
            : null;
    const batchLine = result.batchUsage
        ? `• **Token mẻ vừa nạp (${result.batchUsage.count} câu):** in ${result.batchUsage.inputTokens} · out ${result.batchUsage.outputTokens} (~${result.batchUsage.perQuoteTokens} tok/câu)`
        : null;

    await interaction.editReply(
        [
            "🧪 **Đã gửi thẻ quote thử vào DM của bạn!** (các nút bấm hoạt động thật)",
            sourceLine,
            `• **Poster:** ${result.hasPoster ? `🖼️ ${layoutTitle(result.layoutId)}` : "📝 Thẻ chữ (fallback)"} · **Mood:** \`${result.quote.mood}\` ${result.quote.symbol || ""}`,
            `• **Tác giả:** ${result.quote.author}`,
            ...(queueLine ? [queueLine] : []),
            ...(batchLine ? [batchLine] : []),
        ].join("\n")
    );
}

module.exports = [
    { data: userCommand, execute: handleUser },
    { data: inviteCommand, execute: handleInvite },
    { data: listCommand, execute: handleList },
    { data: testCommand, execute: handleTest },
];
