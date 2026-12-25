const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    MessageFlags,
    InteractionContextType,
    ApplicationIntegrationType,
} = require("discord.js");
const { denyUnlessRoot } = require("../utils/admin");
const { updateEnvFile } = require("../utils/env-store");
const { LAYOUTS, THEMES, pickLayoutId, currentTheme, fixedLayoutId } = require("../utils/meal-poster/schedule");
const { formatDayMonth, addDays } = require("../utils/workdays");
const { ADMIN_SHEET_NAME } = require("../config");

const AUTO_LAYOUT = "auto";

// /poster-theme (chỉ root): đổi theme (poster báo cơm + quote) / ép layout báo cơm, lưu vào .env
const posterThemeCommand = new SlashCommandBuilder()
    .setName("poster-theme")
    .setDescription("[Admin] Đổi theme poster báo cơm + quote (Giáng sinh, Tết) / ép layout báo cơm")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setContexts([InteractionContextType.Guild])
    .setIntegrationTypes([ApplicationIntegrationType.GuildInstall])
    .addStringOption((option) =>
        option
            .setName("theme")
            .setDescription("Theme poster (bỏ trống = giữ nguyên)")
            .setRequired(false)
            .addChoices(...THEMES.map((t) => ({ name: t.title, value: t.id })))
    )
    .addStringOption((option) =>
        option
            .setName("layout")
            .setDescription("Ép 1 layout cố định (bỏ trống = giữ nguyên)")
            .setRequired(false)
            .addChoices(
                { name: "Tự chọn (mỗi người mỗi ngày)", value: AUTO_LAYOUT },
                ...LAYOUTS.map((l) => ({ name: l.title, value: l.id }))
            )
    )
    .toJSON();

const titleOf = (list, id) => list.find((x) => x.id === id)?.title || id;

// Lịch layout 6 ngày tới của người đang dùng lệnh (để xem thử cơ chế random)
function describeState(name) {
    const today = new Date();
    const fixed = fixedLayoutId();
    const upcoming = [0, 1, 2, 3, 4, 5]
        .map((i) => addDays(today, i))
        .map((d) => `${formatDayMonth(d)}: ${titleOf(LAYOUTS, pickLayoutId(d, name))}`)
        .join(" · ");
    return (
        `**Theme:** ${titleOf(THEMES, currentTheme())}\n` +
        `**Layout:** ${fixed ? `cố định "${titleOf(LAYOUTS, fixed)}" cho mọi người` : "mỗi người 1 layout riêng mỗi ngày, trong tuần không trùng"}\n` +
        (fixed ? "" : `-# Lịch của ${name}: ${upcoming}`)
    );
}

async function handlePosterThemeCommand(interaction) {
    if (await denyUnlessRoot(interaction)) return;

    const theme = interaction.options.getString("theme");
    const layout = interaction.options.getString("layout");
    const updates = {};
    if (theme) updates.MEAL_POSTER_THEME = theme;
    if (layout) updates.MEAL_POSTER_LAYOUT = layout === AUTO_LAYOUT ? "" : layout;

    if (Object.keys(updates).length > 0) {
        try {
            updateEnvFile(updates);
        } catch (error) {
            await interaction.reply({ content: `❌ Lỗi khi lưu cấu hình: ${error.message}`, flags: MessageFlags.Ephemeral });
            return;
        }
    }

    const prefix = Object.keys(updates).length > 0 ? "✅ Đã lưu. Áp dụng từ lần gửi báo cơm / quote tiếp theo.\n\n" : "";
    await interaction.reply({ content: prefix + describeState(ADMIN_SHEET_NAME), flags: MessageFlags.Ephemeral });
}

module.exports = {
    commands: [{ data: posterThemeCommand, execute: handlePosterThemeCommand }],
};
