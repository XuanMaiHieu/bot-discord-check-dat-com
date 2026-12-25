/**
 * Split Screen (1080x1080): chia đôi khung, mỗi món 1 nửa màu riêng (số thứ tự,
 * icon lớn, tên món), dấu "+" tròn ở giữa, pill ngày/tên trên đầu, thẻ "ngày mai" nổi ở đáy.
 * Món lẻ: 1 mảng màu toàn khung. Cặp màu đổi theo thứ.
 * Tết: "Bắc đào - Nam mai", nửa hồng đào có cành đào, nửa vàng mai có cành mai.
 * Christmas: nửa xanh thông / nửa đỏ, dây đèn, quả châu treo, tuyết rơi, dấu "+" vàng.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1080;
const H = 1080;
const PAD = 56;
const HALF = W / 2;

// Cặp màu theo thứ: [nửa trái, nửa phải], mỗi nửa { bg, ink, number }
const PAIRS = [
    [{ bg: "#F4B942", ink: "#263238", number: "#E3A42A" }, { bg: "#B6403C", ink: "#FFE7D1", number: "#A33632" }],
    [{ bg: "#8ECAE6", ink: "#023047", number: "#79B8D6" }, { bg: "#FB8500", ink: "#1D1D1D", number: "#EE7A00" }],
    [{ bg: "#A7C957", ink: "#1B3A1B", number: "#96B84A" }, { bg: "#6A4C93", ink: "#F3E8FF", number: "#5E4185" }],
];
const CHRISTMAS_PAIR = [
    { bg: "#1E7A46", ink: "#FFFFFF", number: "#26894F" },
    { bg: "#C8102E", ink: "#FFFFFF", number: "#B50D28" },
];

const TET_PAIR = [
    { bg: "#F9B9C6", ink: "#6B1228", number: "#F4A3B4" },
    { bg: "#FCCB3A", ink: "#5A2C03", number: "#F3BB1B" },
];

// Thẻ "ngày mai" ở đáy, trả về mép trên của thẻ
function toast(ctx, view, christmas, tet) {
    const f = view.footer;
    const x = PAD;
    const w = W - PAD * 2;
    const h = 116;
    const y = H - PAD - h;
    let label;
    let value;
    if (f.kind === "tomorrow") {
        label = `NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = tet ? "LỜI CHÚC XUÂN" : christmas ? "CHÚC MỪNG GIÁNG SINH" : "CUỐI TUẦN";
        value = tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    } else {
        label = tet ? "LỜI CHÚC XUÂN" : christmas ? "MERRY CHRISTMAS" : "CHÚC BẠN";
        value = tet ? view.tet.wish : "Ngon miệng nhé!";
    }
    const pill = tet ? (view.tet.before ? `Tết: còn ${view.tet.daysLeft} ngày` : "Chúc mừng năm mới") : christmas ? "Ho ho ho!" : "Ngon miệng!";
    const themeRed = tet ? T.TET.red : christmas ? X.XMAS.red : null;
    const pillW = K.measure(ctx, pill, 20, "BVP Bold") + 36;

    K.withShadow(ctx, { color: "rgba(0,0,0,0.2)", blur: 40, y: 16 }, () => K.fillRoundRect(ctx, x, y, w, h, 28, "#FFFFFF"));
    K.text(ctx, label, x + 32, y + 38, { size: 18, family: "BVP Bold", color: themeRed || "#6B6B6B", letterSpacing: 2 });
    const valueW = w - 64 - pillW - 20;
    const fit = K.fitText(ctx, value, { maxWidth: valueW, maxLines: 1, maxSize: 32, minSize: 24, family: "BVP ExtraBold" });
    K.text(ctx, fit.lines[0], x + 32, y + 78, { size: fit.size, family: "BVP ExtraBold", color: "#111111", maxWidth: valueW });
    const pillX = x + w - 32 - pillW;
    K.fillRoundRect(ctx, pillX, y + h / 2 - 22, pillW, 44, 22, themeRed ? "#FDECEF" : "#F2F2F2");
    K.text(ctx, pill, pillX + pillW / 2, y + h / 2 + 1, { size: 20, family: "BVP Bold", color: themeRed || "#111111", align: "center" });
    return y;
}

// 1 nửa (hoặc cả khung nếu món lẻ). align: "left" | "right"
function panel(ctx, dish, index, x, w, c, align, bottomLimit, single, sides = []) {
    ctx.fillStyle = c.bg;
    ctx.fillRect(x, 0, w, H);
    const padIn = single ? PAD : 56;
    const left = x + (align === "left" ? padIn : 80);
    const right = x + w - (align === "left" ? 80 : padIn);
    const innerW = right - left;
    const edge = align === "left" ? left : right;

    K.text(ctx, single ? "MÓN HÔM NAY" : `0${index + 1}`, single ? x + w / 2 : edge, single ? 210 : 214, {
        size: single ? 28 : 120,
        family: single ? "BVP Bold" : "BVP ExtraBold",
        color: single ? c.ink : c.number,
        align: single ? "center" : align,
        letterSpacing: single ? 3 : 0,
    });

    const compact = sides.length > 0;
    const iconSize = compact ? 240 : single ? 350 : 230;
    const iconX = single ? x + (w - iconSize) / 2 : align === "left" ? left : right - iconSize;
    const iconY = single ? 262 : 300;
    K.drawIcon(ctx, dish, { x: iconX, y: iconY, size: iconSize, color: c.ink, lineWidth: 2.6 });

    const fit = K.fitText(ctx, dish, { maxWidth: innerW, maxLines: single ? 2 : 3, maxSize: compact ? 92 : single ? 104 : 72, minSize: 40, family: "BVP ExtraBold" });
    const textH = K.blockHeight(fit, 1.05);
    if (compact) {
        // Dải món ăn kèm dưới tên món
        const h = 150;
        const boxes = K.splitRow(sides.length, PAD, bottomLimit - h + 14, W - PAD * 2, h, 16);
        for (const b of boxes) K.fillRoundRect(ctx, b.x, b.y, b.w, b.h, 26, "rgba(255,255,255,0.24)");
        K.drawSideCells(ctx, sides, boxes, { icon: 58, maxSize: 24, color: c.ink });
        bottomLimit -= h + 16;
    }
    const textX = single ? x + w / 2 : edge;
    K.drawLines(ctx, fit, textX, bottomLimit - textH, { family: "BVP ExtraBold", color: c.ink, align: single ? "center" : align, lineHeight: 1.05 });
}

function topPill(ctx, view, christmas, tet) {
    const parts = [tet ? "CƠM XUÂN" : christmas ? "CƠM TRƯA NOEL" : "CƠM TRƯA", `${view.weekdayLong} · ${view.dayMonth}${view.isMakeup ? " · LÀM BÙ" : ""}`, view.name];
    const fonts = ["BVP ExtraBold", "BVP SemiBold", "BVP SemiBold"];
    const dot = 26;
    const nameMax = 380;
    const widths = parts.map((t, i) => Math.min(K.measure(ctx, t, 24, fonts[i], i === 0 ? 2 : 0), i === 2 ? nameMax : 9999));
    const total = widths.reduce((a, b) => a + b, 0) + dot * 2 * 2 + 64;
    const x0 = (W - total) / 2;
    const y = christmas ? 74 : 48;
    K.fillRoundRect(ctx, x0, y, total, 60, 30, tet ? T.TET.redDark : "#111111");
    let x = x0 + 32;
    parts.forEach((t, i) => {
        K.text(ctx, t, x, y + 31, { size: 24, family: fonts[i], color: "#FFFFFF", letterSpacing: i === 0 ? 2 : 0, maxWidth: i === 2 ? nameMax : undefined });
        x += widths[i];
        if (i < parts.length - 1) {
            K.fillCircle(ctx, x + dot, y + 30, 4, christmas ? X.XMAS.gold : "#F4B942");
            x += dot * 2;
        }
    });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const tet = theme === "tet";
    const pair = tet ? TET_PAIR : christmas ? CHRISTMAS_PAIR : PAIRS[view.weekday % PAIRS.length];
    const single = view.dishes.length === 1;
    const bottomLimit = H - PAD - 116 - 44;

    if (single) {
        panel(ctx, view.dishes[0], 0, 0, W, pair[view.weekday % 2], "left", bottomLimit, true, view.sides);
    } else {
        panel(ctx, view.dishes[0], 0, 0, HALF, pair[0], "left", bottomLimit, false);
        panel(ctx, view.dishes[1], 1, HALF, HALF, pair[1], "right", bottomLimit, false);
    }

    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 80, seed: "split", color: "rgba(255,255,255,0.45)" });
        X.drawStringLights(ctx, -20, 20, W + 20, 20, { sag: 36, count: 20, wire: "rgba(0,0,0,0.4)", bulb: 9 });
        X.drawOrnament(ctx, single ? 170 : HALF - 110, 290, 26, X.XMAS.gold, { string: 200, stringColor: "rgba(255,255,255,0.5)" });
        X.drawOrnament(ctx, single ? W - 170 : HALF + 110, 250, 22, "#FFFFFF", { string: 160, stringColor: "rgba(255,255,255,0.5)" });
    }

    if (tet) {
        // Món lẻ chỉ có 1 màu nền nên 2 cành cùng loại hoa với nền
        const kinds = single ? Array(2).fill(["dao", "mai"][view.weekday % 2]) : ["dao", "mai"];
        const len = single ? 330 : 440;
        T.drawBranch(ctx, -12, 118, len, { angle: 14, bend: 16, kind: kinds[0], seed: "split-l", flower: 28 });
        T.drawBranch(ctx, W + 12, 118, len, { angle: 166, bend: -16, kind: kinds[1], seed: "split-r", flower: 28 });
        T.drawPetals(ctx, [0, 120, HALF, 760], { kind: kinds[0], count: 22, seed: "split-pl" });
        T.drawPetals(ctx, [HALF, 120, HALF, 760], { kind: kinds[1], count: 22, seed: "split-pr" });
    }

    if (!single) {
        const cy = 470;
        K.fillCircle(ctx, HALF, cy, 60, "#FFFFFF");
        K.strokeCircle(ctx, HALF, cy, 56, tet ? T.TET.red : christmas ? X.XMAS.gold : "#111111", 8);
        K.text(ctx, "+", HALF, cy + 2, { size: 72, family: "BVP ExtraBold", color: tet ? T.TET.red : christmas ? X.XMAS.red : "#111111", align: "center" });
    }

    topPill(ctx, view, christmas, tet);
    if (christmas) X.drawSnowGround(ctx, W, H, 70, { seed: "split-g", color: "rgba(248,250,252,0.95)" });
    toast(ctx, view, christmas, tet);
}

module.exports = { id: "split", title: "Split Screen", width: W, height: H, draw };
