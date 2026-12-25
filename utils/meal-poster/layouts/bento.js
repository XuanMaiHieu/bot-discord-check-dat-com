/**
 * Bento Pair (1080x1080): hộp cơm chia ngăn. Combo = 2 ngăn món ngang nhau,
 * món lẻ = 1 ngăn rộng. Hàng dưới: ngày mai (hoặc lời chúc thứ 6) + lời nhắn theo thứ.
 * Christmas: ngăn đỏ / xanh thông có tuyết đọng, nhánh tầm gửi, quả châu.
 * Tết: ngăn mai vàng / đỏ son, cành hoa mọc trong ngăn, ngăn lá dong có bánh chưng.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1080;
const H = 1080;
const PAD = 56;
const GAP = 20;

const PALETTES = {
    default: {
        bg: "#FFF8EC",
        ink: "#1F2937",
        chipBg: "#1F2937",
        chipInk: "#FFF8EC",
        accent: "#8A5A3C",
        muted: "#6B5B4B",
        tiles: [
            { bg: "#E3EDCF", border: "#B9D08F", number: "#CFE0B0", label: "#4A6B1F", ink: "#2F4A12", circle: "#FFF8EC" },
            { bg: "#F9DCCB", border: "#EDB194", number: "#F2C3A9", label: "#9A4421", ink: "#6B2A12", circle: "#FFF8EC" },
        ],
        info: { bg: "#FFFFFF", border: "#E8DCC4", label: "#8A5A3C", ink: "#1F2937", sub: "#5B6472" },
        mood: { bg: "#F6E3A1", border: "#E9CC6B", label: "#6E5410", ink: "#3F300A" },
    },
    christmas: {
        bg: "#FBF3E4",
        ink: "#1A2E22",
        chipBg: X.XMAS.red,
        chipInk: "#FFFFFF",
        accent: X.XMAS.red,
        muted: "#5E4B3A",
        tiles: [
            { bg: "#1E7A46", border: "#14532D", number: "#2A8C55", label: "#CDEBD7", ink: "#FFFFFF", circle: "#FBF3E4" },
            { bg: "#C8102E", border: "#8E0B20", number: "#D42A45", label: "#FFD9DF", ink: "#FFFFFF", circle: "#FBF3E4" },
        ],
        info: { bg: "#FFFFFF", border: "#E7D3B0", label: X.XMAS.red, ink: "#1A2E22", sub: "#5B6472" },
        mood: { bg: "#E3B341", border: "#A87C12", label: "#5A4005", ink: "#2E2003" },
    },
    tet: {
        tet: true,
        bg: "#FFF1DC",
        ink: T.TET.ink,
        chipBg: T.TET.red,
        chipInk: "#FFF1DC",
        accent: T.TET.red,
        muted: "#7A5240",
        tiles: [
            { bg: "#FCCB3A", border: "#E5A50F", number: "#F6BC1B", label: "#7A4A00", ink: "#4A2503", circle: "#FFF8E6", icon: "#8C3B00", flower: "mai" },
            { bg: "#C62022", border: "#8C1218", number: "#B3181C", label: "#FFD9B8", ink: "#FFF6E3", circle: "#FFF1DC", icon: "#A3151A", flower: "dao" },
        ],
        info: { bg: "#FFFFFF", border: "#F2CBB0", label: T.TET.red, ink: T.TET.ink, sub: "#6E5348" },
        mood: { bg: "#2F7D3B", border: "#1D5429", label: "#DDF0C8", ink: "#FFFFFF" },
    },
};

// Lời nhắn ở ngăn góc dưới phải, theo thứ trong tuần
const MOODS = {
    default: ["Nghỉ ngơi nhé!", "Đầu tuần nạp năng lượng!", "Ăn no làm khỏe!", "Giữa tuần rồi, cố lên!", "Sắp cuối tuần rồi!", "Thứ 6 vui vẻ!", "Làm bù vất vả rồi!"],
    christmas: ["Giáng sinh an lành!", "Tuần lễ Noel bắt đầu!", "Ấm bụng ngày đông!", "Ho ho ho, ăn thôi!", "Sắp tới Noel rồi!", "Thứ 6 an lành!", "Làm bù mùa lễ hội!"],
};

function drawHeader(ctx, view, p, christmas) {
    const chip = p.tet ? "CƠM TRƯA NGÀY XUÂN" : christmas ? "CƠM TRƯA NOEL" : "CƠM TRƯA";
    const chipW = K.measure(ctx, chip, 22, "BVP ExtraBold", 2) + 44;
    K.fillRoundRect(ctx, PAD, PAD + 4, chipW, 50, 25, p.chipBg);
    K.text(ctx, chip, PAD + 22, PAD + 30, { size: 22, family: "BVP ExtraBold", color: p.chipInk, letterSpacing: 2 });
    const day = `${view.weekdayLong} · ${view.dayMonth}` + (view.isMakeup ? " · LÀM BÙ" : "");
    K.text(ctx, day, PAD + chipW + 18, PAD + 30, { size: 26, family: "BVP Bold", color: p.ink });

    const nameRight = W - PAD - (christmas ? 0 : 0);
    K.text(ctx, p.tet ? "Mâm xuân của" : christmas ? "Hộp quà trưa của" : "Lunch box của", nameRight, PAD + 14, { size: 22, family: "PF BoldItalic", color: p.accent, align: "right" });
    const nameFit = K.fitText(ctx, view.name, { maxWidth: p.tet ? 330 : 420, maxLines: 1, maxSize: 30, minSize: 20, family: "BVP ExtraBold" });
    K.text(ctx, nameFit.lines[0], nameRight, PAD + 50, { size: nameFit.size, family: "BVP ExtraBold", color: p.ink, align: "right" });
}

function drawDishTile(ctx, dish, index, x, y, w, h, t, christmas, total, compact = false) {
    K.fillRoundRect(ctx, x, y, w, h, 32, t.bg);
    K.strokeRoundRect(ctx, x + 1, y + 1, w - 2, h - 2, 31, t.border, 2);

    ctx.save();
    K.roundRectPath(ctx, x, y, w, h, 32);
    ctx.clip();
    if (total > 1) K.text(ctx, `0${index + 1}`, x + w - 24, y + 84, { size: 160, family: "BVP ExtraBold", color: t.number, align: "right" });
    if (t.flower) {
        T.drawBranch(ctx, x + w + 10, y + (compact ? 24 : total === 1 ? 40 : 150), compact ? 250 : total === 1 ? 430 : 260, {
            angle: 160,
            bend: total === 1 ? -25 : 20,
            kind: t.flower,
            seed: `bento-${index}`,
            flower: 24,
        });
    }
    ctx.restore();

    // Có hàng món ăn kèm thì ô này thấp lại: icon chuyển sang phải, chữ bên trái
    const circle = compact ? 200 : total === 1 ? 190 : 150;
    const ix = compact ? x + w - 48 - circle : x + 36;
    const iy = compact ? y + (h - circle) / 2 + 20 : y + 36;
    K.fillCircle(ctx, ix + circle / 2, iy + circle / 2, circle / 2, t.circle);
    const iconSize = circle * 0.62;
    K.drawIcon(ctx, dish, { x: ix + (circle - iconSize) / 2, y: iy + (circle - iconSize) / 2, size: iconSize, color: t.icon || (christmas ? (index === 0 ? X.XMAS.green : X.XMAS.redDark) : t.ink) });

    const maxWidth = compact ? w - 72 - circle - 50 : w - 72;
    const fit = K.fitText(ctx, dish, { maxWidth, maxLines: 3, maxSize: total === 1 ? 84 : 56, minSize: 34, family: "BVP ExtraBold" });
    const textH = K.blockHeight(fit, 1.08);
    const bottom = compact ? y + (h + textH + 42) / 2 : y + h - 36;
    K.drawLines(ctx, fit, x + 36, bottom - textH, { family: "BVP ExtraBold", color: t.ink, lineHeight: 1.08 });
    const labelText = total === 1 ? "MÓN HÔM NAY" : `MÓN 0${index + 1}`;
    K.text(ctx, labelText, x + 36, bottom - textH - 22, { size: 20, family: "BVP Bold", color: t.label, letterSpacing: 2 });

    if (christmas) X.drawSnowCap(ctx, x + 18, y, w - 36, { depth: 20, seed: `bento-${index}` });
}

function drawInfoTile(ctx, view, x, y, w, h, p) {
    const t = p.info;
    K.fillRoundRect(ctx, x, y, w, h, 32, t.bg);
    K.strokeRoundRect(ctx, x + 1, y + 1, w - 2, h - 2, 31, t.border, 2);
    const f = view.footer;
    const inner = w - 72;
    if (f.kind === "tomorrow") {
        K.text(ctx, `NGÀY MAI · ${f.label}`, x + 36, y + 52, { size: 20, family: "BVP Bold", color: t.label, letterSpacing: 2 });
        if (f.empty) {
            const fit = K.fitText(ctx, f.text, { maxWidth: inner, maxLines: 2, maxSize: 30, minSize: 22, family: "BVP ExtraBold" });
            K.drawLines(ctx, fit, x + 36, y + 80, { family: "BVP ExtraBold", color: t.ink });
            return;
        }
        const [first, second] = f.dishes;
        const fit = K.fitText(ctx, first, { maxWidth: inner, maxLines: 2, maxSize: 34, minSize: 24, family: "BVP ExtraBold" });
        const used = K.drawLines(ctx, fit, x + 36, y + 80, { family: "BVP ExtraBold", color: t.ink, lineHeight: 1.15 });
        if (second) {
            K.text(ctx, `+ ${second}`, x + 36, y + 80 + used + 30, { size: 26, family: "BVP SemiBold", color: t.sub, maxWidth: inner });
        }
    } else {
        const label = f.kind === "weekend" ? "CUỐI TUẦN" : "CHÚC BẠN";
        const message = f.kind === "weekend" ? (p.tet ? view.tet.weekend : f.text) : p.tet ? view.tet.wish : "Ngon miệng nhé!";
        K.text(ctx, label, x + 36, y + 52, { size: 20, family: "BVP Bold", color: t.label, letterSpacing: 2 });
        const fit = K.fitText(ctx, message, { maxWidth: inner, maxLines: 3, maxSize: 34, minSize: 24, family: "BVP ExtraBold" });
        K.drawLines(ctx, fit, x + 36, y + 80, { family: "BVP ExtraBold", color: t.ink });
    }
}

function drawMoodTile(ctx, view, x, y, w, h, p, christmas) {
    const t = p.mood;
    K.fillRoundRect(ctx, x, y, w, h, 32, t.bg);
    K.strokeRoundRect(ctx, x + 1, y + 1, w - 2, h - 2, 31, t.border, 2);
    K.text(ctx, p.tet ? "LỜI CHÚC XUÂN" : christmas ? "LỜI CHÚC NOEL" : "LỜI NHẮN", x + 36, y + 52, { size: 20, family: "BVP Bold", color: t.label, letterSpacing: 2 });
    const message = p.tet ? view.tet.short : (christmas ? MOODS.christmas : MOODS.default)[view.weekday];
    const fit = K.fitText(ctx, message, { maxWidth: w - 72 - (p.tet ? 150 : christmas ? 90 : 0), maxLines: p.tet ? 3 : 2, maxSize: 40, minSize: 26, family: "BVP ExtraBold" });
    K.drawLines(ctx, fit, x + 36, y + 80, { family: "BVP ExtraBold", color: t.ink });
    if (christmas) {
        X.drawOrnament(ctx, x + w - 70, y + h - 70, 30, X.XMAS.red, { string: 26 });
        X.drawStar(ctx, x + w - 60, y + 50, 18, "#FFFFFF");
    }
    if (p.tet) T.drawBanhChung(ctx, x + w - 96, y + h - 96, 124, { angle: -8 });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) X.drawSnowfall(ctx, W, H, { count: 40, seed: "bento", color: "rgba(200,16,46,0.08)", minR: 3, maxR: 8 });

    if (p.tet) T.drawPetals(ctx, [0, 0, W, H], { count: 40, seed: "bento", alpha: 0.5 });

    drawHeader(ctx, view, p, christmas);

    const top = PAD + 92;
    const footerH = 30;
    const bottomRowH = 250;
    const gridBottom = H - PAD - footerH - 16;
    const sidesH = view.sides.length ? 158 : 0; // hàng ô nhỏ món ăn kèm
    const dishH = gridBottom - top - GAP - bottomRowH - (sidesH && sidesH + GAP);
    const colW = (W - PAD * 2 - GAP) / 2;

    if (view.dishes.length === 1) {
        drawDishTile(ctx, view.dishes[0], 0, PAD, top, W - PAD * 2, dishH, p.tiles[0], christmas, 1, view.sides.length > 0);
    } else {
        view.dishes.forEach((dish, i) => drawDishTile(ctx, dish, i, PAD + i * (colW + GAP), top, colW, dishH, p.tiles[i], christmas, 2));
    }
    if (sidesH) {
        const t = p.info;
        const boxes = K.splitRow(view.sides.length, PAD, top + dishH + GAP, W - PAD * 2, sidesH, GAP);
        for (const b of boxes) {
            K.fillRoundRect(ctx, b.x, b.y, b.w, b.h, 26, t.bg);
            K.strokeRoundRect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 25, t.border, 2);
        }
        K.drawSideCells(ctx, view.sides, boxes, { icon: 62, maxSize: 24, color: t.ink, iconColor: t.label });
    }
    const rowY = gridBottom - bottomRowH;
    drawInfoTile(ctx, view, PAD, rowY, colW, bottomRowH, p);
    drawMoodTile(ctx, view, PAD + colW + GAP, rowY, colW, bottomRowH, p, christmas);

    K.text(ctx, "Bếp VP ABC · 12:00", PAD, H - PAD - 10, { size: 20, family: "BVP SemiBold", color: p.muted });
    K.text(ctx, p.tet ? `Xuân ${view.tet.yearName} an khang` : christmas ? "Merry Christmas!" : "Ngon miệng nhé!", W - PAD, H - PAD - 10, { size: 20, family: "BVP SemiBold", color: p.muted, align: "right" });

    if (christmas) X.drawHolly(ctx, W - PAD - 40, top + 30, 90, { angle: 20 });
}

module.exports = { id: "bento", title: "Bento Pair", width: W, height: H, draw };
