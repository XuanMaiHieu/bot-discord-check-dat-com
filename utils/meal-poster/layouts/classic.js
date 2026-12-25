/**
 * Layout gốc (1200x520): nền gradient theo thứ, tên món cỡ lớn, emoji món,
 * dải "Ngày mai" ở đáy.
 * Christmas: nền đỏ/xanh thông, dây đèn trên đầu, tuyết rơi, mũ Noel trên emoji.
 * Tết: nền đỏ son / hồng đào / lá dong, cành hoa vươn từ góc phải, cánh hoa rơi.
 */
const { WEEKDAY_SHORT, formatDayMonth } = require("../../workdays");
const { getDishEmoji } = require("../../dish-emoji");
const { WEEKEND_GREETING } = require("../../meal-card");
const { fitText, truncateToWidth, loadEmojiImage, drawSideGrid } = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const WIDTH = 1200;
const HEIGHT = 520;
const PADDING_LEFT = 64;
const DISH_MAX_WIDTH = 800; // chừa chỗ cho emoji bên phải
const FOOTER_HEIGHT = 86;

// Nền gradient theo thứ: [màu sáng, màu tối] - cùng tông với màu viền thẻ
const WEEKDAY_GRADIENTS = [
    ["#94a3b8", "#475569"], // CN
    ["#3b82f6", "#1e40af"], // T2
    ["#22c55e", "#15803d"], // T3
    ["#eab308", "#a16207"], // T4
    ["#f97316", "#c2410c"], // T5
    ["#ec4899", "#be185d"], // T6
    ["#8b5cf6", "#6d28d9"], // T7 (làm bù)
];
// Giáng sinh: xen kẽ đỏ / xanh thông theo ngày
const CHRISTMAS_GRADIENTS = [
    ["#D32F2F", "#7F0E1C"],
    ["#1E7A46", "#0B3D22"],
];

// Tết: [màu sáng, màu tối, loại hoa]
const TET_GRADIENTS = [
    ["#DE4433", "#8C1218", "mai"],
    ["#EC7A95", "#A8264F", "mai"],
    ["#3B9152", "#14502B", "dao"],
];
const tetGradient = (view) => TET_GRADIENTS[view.date.getDate() % TET_GRADIENTS.length];

function drawBackground(ctx, view, christmas, tet) {
    const [light, dark] = tet
        ? tetGradient(view)
        : christmas
        ? CHRISTMAS_GRADIENTS[view.date.getDate() % 2]
        : WEEKDAY_GRADIENTS[view.weekday];
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Vòng tròn trang trí
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc(WIDTH - 170, 170, 300, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(WIDTH - 60, HEIGHT + 40, 180, 0, Math.PI * 2);
    ctx.fill();

    if (christmas) {
        X.drawSnowfall(ctx, WIDTH, HEIGHT, { count: 70, seed: "classic", color: "rgba(255,255,255,0.35)" });
        X.drawSnowflakes(ctx, WIDTH, HEIGHT, { count: 5, seed: "classic-f", color: "rgba(255,255,255,0.18)", area: [700, 40, 480, 360] });
    }
    if (tet) {
        T.drawCloud(ctx, WIDTH - 190, HEIGHT - FOOTER_HEIGHT, 380, { color: "rgba(255,226,150,0.45)", lineWidth: 3 });
        T.drawPetals(ctx, [500, 20, 700, 400], { kind: tetGradient(view)[2], count: 26, seed: "classic" });
    }
}

function drawHeader(ctx, view, christmas, tet) {
    const label = tet ? "CƠM TRƯA NGÀY XUÂN" : christmas ? "CƠM TRƯA GIÁNG SINH" : "CƠM TRƯA HÔM NAY";
    const top = christmas ? 62 : 50;
    ctx.font = '26px "BVP Bold"';
    ctx.textBaseline = "middle";
    const labelWidth = ctx.measureText(label).width;

    ctx.fillStyle = tet ? T.TET.goldLight : christmas ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.roundRect(PADDING_LEFT, top, labelWidth + 40, 50, 25);
    ctx.fill();
    ctx.fillStyle = tet ? T.TET.redDark : christmas ? X.XMAS.red : "#fff";
    ctx.fillText(label, PADDING_LEFT + 20, top + 26);

    const dayText =
        `${view.weekdayLong.toLocaleUpperCase("vi-VN")} · ${view.dayMonth}` + (view.isMakeup ? " · LÀM BÙ" : "");
    ctx.font = '26px "BVP SemiBold"';
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(dayText, PADDING_LEFT + labelWidth + 64, top + 26);
}

function drawDish(ctx, dish, christmas, compact = false) {
    // 1 dòng tối đa 104px; cần 2 dòng thì tối đa 80px để không đè tên người.
    // Khối chữ căn giữa theo chiều dọc trong vùng 118..350
    const family = "BVP ExtraBold";
    let fit = fitText(ctx, dish, { maxWidth: DISH_MAX_WIDTH, maxLines: 1, maxSize: compact ? 92 : 104, minSize: compact ? 64 : 72, family, step: 4 });
    if (ctx.measureText(fit.lines[0]).width > DISH_MAX_WIDTH || fit.lines[0].endsWith("…")) {
        fit = fitText(ctx, dish, { maxWidth: DISH_MAX_WIDTH, maxLines: 2, maxSize: compact ? 66 : 80, minSize: 44, family, step: 4 });
    }

    ctx.font = `${fit.size}px "${family}"`;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,0.18)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;

    const top = christmas ? 128 : 118;
    const lineHeight = fit.size * 1.15;
    const blockHeight = fit.size + (fit.lines.length - 1) * lineHeight;
    const firstBaseline = top + ((compact ? 160 : 232) - blockHeight) / 2 + fit.size * 0.92;
    fit.lines.forEach((line, i) => {
        ctx.fillText(line, PADDING_LEFT - 2, firstBaseline + i * lineHeight);
    });

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
}

// Món ăn kèm: 1-2 dòng dưới tên món
function drawSides(ctx, sides, christmas) {
    const top = christmas ? 296 : 288;
    const cols = sides.length > 4 ? 3 : 2;
    drawSideGrid(ctx, sides, { x: PADDING_LEFT, y: top, w: 700, h: 88, cols, icon: 34, maxSize: 26, color: "#fff" });
}

function drawName(ctx, name, compact = false) {
    ctx.font = '32px "BVP Medium"';
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.textBaseline = "middle";
    ctx.fillText(truncateToWidth(ctx, name, DISH_MAX_WIDTH), PADDING_LEFT, compact ? 405 : 392);
}

async function drawDishEmoji(ctx, dish, christmas) {
    const image = await loadEmojiImage(getDishEmoji(dish), 520);
    if (!image) return;

    ctx.save();
    ctx.translate(WIDTH - 190, 200);
    ctx.rotate(-0.12);
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(image, -130, -130, 260, 260);
    ctx.restore();

    if (christmas) {
        X.drawHolly(ctx, WIDTH - 300, 318, 120, { angle: -15 });
        X.drawOrnament(ctx, WIDTH - 60, 120, 26, X.XMAS.gold, { string: 80, stringColor: "rgba(255,255,255,0.6)" });
        X.drawOrnament(ctx, WIDTH - 380, 76, 18, "#FFFFFF", { string: 40, stringColor: "rgba(255,255,255,0.6)" });
    }
}

function drawFooterBar(ctx) {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, HEIGHT - FOOTER_HEIGHT, WIDTH, FOOTER_HEIGHT);
}

async function drawTomorrow(ctx, footer) {
    const centerY = HEIGHT - FOOTER_HEIGHT / 2;
    drawFooterBar(ctx);

    const label = `NGÀY MAI · ${WEEKDAY_SHORT[footer.date.getDay()]} ${formatDayMonth(footer.date)}`;
    ctx.font = '26px "BVP Bold"';
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.textBaseline = "middle";
    ctx.fillText(label, PADDING_LEFT, centerY);

    let x = PADDING_LEFT + ctx.measureText(label).width + 30;
    const icon = await loadEmojiImage(footer.empty ? "⚪" : getDishEmoji(footer.text), 80);
    if (icon) {
        ctx.drawImage(icon, x, centerY - 20, 40, 40);
        x += 56;
    }

    ctx.font = '30px "BVP Bold"';
    ctx.fillStyle = "#fff";
    ctx.fillText(truncateToWidth(ctx, footer.text, WIDTH - x - 40), x, centerY + 1);
}

// Thứ 6 không có cơm thứ 7: dải cuối là lời chúc cuối tuần, tự giảm cỡ chữ cho vừa
async function drawWeekendGreeting(ctx, christmas, tetGreeting) {
    const centerY = HEIGHT - FOOTER_HEIGHT / 2;
    drawFooterBar(ctx);

    let x = PADDING_LEFT;
    const icon = await loadEmojiImage(tetGreeting ? "🧧" : christmas ? "🎄" : "🎉", 80);
    if (icon) {
        ctx.drawImage(icon, x, centerY - 20, 40, 40);
        x += 56;
    }

    const greeting = tetGreeting ? tetGreeting : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ nha!" : WEEKEND_GREETING;
    const maxWidth = WIDTH - x - 40;
    let size = 30;
    ctx.font = `${size}px "BVP Bold"`;
    while (size > 22 && ctx.measureText(greeting).width > maxWidth) {
        size -= 2;
        ctx.font = `${size}px "BVP Bold"`;
    }
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "middle";
    ctx.fillText(truncateToWidth(ctx, greeting, maxWidth), x, centerY + 1);
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const tet = theme === "tet";
    drawBackground(ctx, view, christmas, tet);
    if (tet) {
        T.drawBranch(ctx, WIDTH + 12, 4, 330, { angle: 165, bend: -10, kind: tetGradient(view)[2], seed: "classic-1", flower: 25 });
        T.drawBranch(ctx, WIDTH + 12, 330, 200, { angle: 215, bend: 20, kind: tetGradient(view)[2], seed: "classic-2", flower: 20 });
    }
    await drawDishEmoji(ctx, view.dishText, christmas);
    if (christmas) {
        X.drawStringLights(ctx, -20, 14, WIDTH + 20, 14, { sag: 26, count: 18, wire: "rgba(0,0,0,0.35)", bulb: 8 });
    }
    drawHeader(ctx, view, christmas, tet);
    drawDish(ctx, view.dishText, christmas, view.sides.length > 0);
    if (view.sides.length) drawSides(ctx, view.sides, christmas);
    drawName(ctx, view.name, view.sides.length > 0);
    if (view.footer.kind === "tomorrow") await drawTomorrow(ctx, view.footer);
    else if (view.footer.kind === "weekend") await drawWeekendGreeting(ctx, christmas, tet ? view.tet.weekend : null);
}

module.exports = { id: "classic", title: "Gốc (gradient)", width: WIDTH, height: HEIGHT, draw };
