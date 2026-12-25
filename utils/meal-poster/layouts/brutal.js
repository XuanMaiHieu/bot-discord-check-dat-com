/**
 * Neo-Brutal Lunch Fight (1080x1080): nền màu rực, viền đen dày, bóng đổ cứng.
 * Combo = 2 card lệch nhau + huy hiệu "VS"; món lẻ = 1 card lớn.
 * Tết: nền vàng mai, thẻ hồng / đỏ, dây pháo, "SẮP TẾT RỒI!".
 * Christmas: nền đỏ, card trắng/xanh thông, sticker sao + kẹo gậy, "HO HO HO".
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1080;
const H = 1080;
const PAD = 60;
const BORDER = 6;
const SHADOW = 14;

const PALETTES = {
    default: {
        bg: "#D7FF39",
        ink: "#111111",
        dots: "rgba(17,17,17,0.12)",
        heads: ["#FF5BBE", "#63C7FF"],
        nameBg: "#111111",
        nameInk: "#D7FF39",
        vsBg: "#111111",
        vsInk: "#D7FF39",
        headline: "TRƯA NAY\nLÊN SÀN!",
        headlineSingle: "TRƯA NAY\nĂN GÌ?",
        star: "#111111",
    },
    christmas: {
        bg: "#C8102E",
        ink: "#111111",
        dots: "rgba(255,255,255,0.18)",
        heads: ["#3FA36B", "#E3B341"],
        nameBg: "#FFFFFF",
        nameInk: "#C8102E",
        vsBg: "#14532D",
        vsInk: "#FFFFFF",
        headline: "HO HO HO!\nLÊN MÂM!",
        headlineSingle: "HO HO HO!\nĂN GÌ?",
        star: "#E3B341",
        headlineInk: "#FFFFFF",
    },
    tet: {
        tet: true,
        bg: "#FFC629",
        ink: "#111111",
        dots: "rgba(198,32,34,0.28)",
        heads: ["#FF9DB6", "#FF6A4D"],
        nameBg: T.TET.red,
        nameInk: "#FFE9A8",
        vsBg: T.TET.red,
        vsInk: "#FFE9A8",
        star: T.TET.red,
        headlineInk: T.TET.red,
    },
};

// Khung trắng viền đen + bóng cứng
function brutalBox(ctx, x, y, w, h, fill, { shadow = SHADOW, border = BORDER } = {}) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(x + shadow, y + shadow, w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = border;
    ctx.strokeRect(x + border / 2, y + border / 2, w - border, h - border);
}

function drawDecor(ctx, p, christmas, compact) {
    const rand = K.seededRandom("brutal-dots");
    for (const [cx, cy] of [[40, 40], [W - 160, H - 160]]) {
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4 - i; j++) K.fillCircle(ctx, cx + j * 40, cy + i * 40, 5, p.dots);
        }
    }
    rand();
    if (p.tet) {
        T.drawFirecrackers(ctx, 945, 150, { n: 7, size: 46, angle: 4 });
        T.drawFirecrackers(ctx, 850, 150, { n: 4, size: 38, angle: -5 });
        return;
    }
    X.drawStar(ctx, 960, 200, 44, p.star, 0.32);
    if (!compact) X.drawStar(ctx, 110, 900, 30, p.star, 0.32);
    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 40, seed: "brutal-x", color: "rgba(255,255,255,0.3)", minR: 2, maxR: 5, area: [0, 360, W, H - 360] });
        X.drawCandyCane(ctx, 930, 380, 140, { angle: 12 });
    }
}

function drawHeader(ctx, view, p, christmas) {
    const day = `${view.weekdayLong.toLocaleUpperCase("vi-VN")} · ${view.dayMonth}`;
    const dayW = K.measure(ctx, day, 30, "BVP ExtraBold") + 44;
    brutalBox(ctx, PAD, PAD, dayW, 62, "#FFFFFF", { shadow: 6, border: 5 });
    K.text(ctx, day, PAD + 22, PAD + 32, { size: 30, family: "BVP ExtraBold", color: p.ink });

    const name = view.name.toLocaleUpperCase("vi-VN");
    const maxNameW = W - PAD * 2 - dayW - 60;
    const nameSize = Math.max(20, Math.min(30, (30 * maxNameW) / Math.max(1, K.measure(ctx, name, 30, "BVP ExtraBold"))));
    const nameW = Math.min(maxNameW, K.measure(ctx, name, nameSize, "BVP ExtraBold")) + 44;
    K.rotated(ctx, PAD + dayW + 20 + nameW / 2, PAD + 32, -3, () => {
        ctx.fillStyle = p.nameBg;
        ctx.fillRect(-nameW / 2, -32, nameW, 64);
        K.text(ctx, name, 0, 1, { size: nameSize, family: "BVP ExtraBold", color: p.nameInk, align: "center", maxWidth: nameW - 30 });
    });

    if (view.isMakeup) {
        K.rotated(ctx, W - PAD - 90, PAD + 130, 6, () => {
            brutalBox(ctx, -90, -30, 180, 60, "#FFD400", { shadow: 6, border: 5 });
            K.text(ctx, "LÀM BÙ", 0, 1, { size: 28, family: "BVP ExtraBold", color: "#111111", align: "center" });
        });
    }
}

function drawHeadline(ctx, view, p) {
    const lines = p.tet
        ? [view.tet.headline, view.isCombo ? "LÊN MÂM!" : "ĂN GÌ?"]
        : (view.isCombo ? p.headline : p.headlineSingle).split("\n");
    ctx.font = K.font(92, "BVP ExtraBold");
    ctx.fillStyle = p.headlineInk || p.ink;
    ctx.textBaseline = "alphabetic";
    ctx.letterSpacing = "-2px";
    lines.forEach((l, i) => ctx.fillText(l, PAD, 160 + 84 + i * 88));
    ctx.letterSpacing = "0px";
}

// Card món: header màu "MÓN 0x", icon, tên món
function drawCard(ctx, dish, label, x, y, w, h, angle, head, iconColor) {
    K.rotated(ctx, x + w / 2, y + h / 2, angle, () => {
        const ox = -w / 2;
        const oy = -h / 2;
        brutalBox(ctx, ox, oy, w, h, "#FFFFFF");
        const headH = 58;
        ctx.fillStyle = head;
        ctx.fillRect(ox + BORDER, oy + BORDER, w - BORDER * 2, headH - BORDER);
        ctx.fillStyle = "#111111";
        ctx.fillRect(ox, oy + headH, w, BORDER);
        K.text(ctx, "MÓN", ox + 24, oy + headH / 2 + 3, { size: 26, family: "BVP ExtraBold", color: "#111111" });
        K.text(ctx, label, ox + w - 24, oy + headH / 2 + 3, { size: 26, family: "BVP ExtraBold", color: "#111111", align: "right" });

        const bodyY = oy + headH + BORDER + 22;
        // 1 món (card rộng): icon lớn bên phải, chữ bên trái. Combo: icon nhỏ trên chữ
        const wide = w > 600;
        const iconSize = wide ? Math.min(230, h * 0.62) : Math.min(130, h * 0.32);
        K.drawIcon(ctx, dish, { x: wide ? ox + w - iconSize - 44 : ox + 22, y: wide ? bodyY - 22 + (h - headH - BORDER - iconSize) / 2 : bodyY, size: iconSize, color: iconColor });
        const maxW = wide ? w - 48 - iconSize - 60 : w - 48;
        const fit = K.fitText(ctx, dish, { maxWidth: maxW, maxLines: h < 300 ? 2 : 3, maxSize: wide ? (h < 300 ? 78 : 88) : 52, minSize: 30, family: "BVP ExtraBold" });
        const th = K.blockHeight(fit, 1.04);
        K.drawLines(ctx, fit, ox + 24, wide ? bodyY - 22 + (h - headH - BORDER - th) / 2 : oy + h - 30 - th, { family: "BVP ExtraBold", color: "#111111", lineHeight: 1.04 });
    });
}

function drawFooter(ctx, view, christmas, tet) {
    const f = view.footer;
    const y = H - 56 - 86;
    brutalBox(ctx, PAD, y, W - PAD * 2, 86, "#FFFFFF", { shadow: 8, border: 5 });
    let label;
    let message;
    if (f.kind === "tomorrow") {
        label = "NGÀY MAI";
        message = f.empty ? f.text : `${f.label} · ${f.text}`;
    } else if (f.kind === "weekend") {
        label = tet ? "CHÚC XUÂN" : christmas ? "NOEL" : "CUỐI TUẦN";
        message = tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    } else {
        label = tet ? "CHÚC XUÂN" : "CHÚC";
        message = tet ? view.tet.wish : christmas ? "Ăn ngon, Giáng sinh vui vẻ!" : "Ăn ngon miệng nhé!";
    }
    const labelW = K.measure(ctx, label, 22, "BVP ExtraBold") + 28;
    ctx.fillStyle = tet ? T.TET.red : christmas ? X.XMAS.green : "#111111";
    ctx.fillRect(PAD + 24, y + 24, labelW, 40);
    K.text(ctx, label, PAD + 38, y + 45, { size: 22, family: "BVP ExtraBold", color: "#FFFFFF" });
    const x = PAD + 24 + labelW + 20;
    const fit = K.fitText(ctx, message, { maxWidth: W - PAD - 24 - x, maxLines: 1, maxSize: 30, minSize: 20, family: "BVP ExtraBold" });
    K.text(ctx, fit.lines[0], x, y + 44, { size: fit.size, family: "BVP ExtraBold", color: "#111111" });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    drawDecor(ctx, p, christmas, view.sides.length > 0);
    drawHeader(ctx, view, p, christmas);
    drawHeadline(ctx, view, p);

    const iconColors = p.tet ? ["#C23B62", T.TET.red] : christmas ? [X.XMAS.green, X.XMAS.redDark] : ["#111111", "#111111"];
    if (view.isCombo) {
        drawCard(ctx, view.dishes[0], "01", PAD, 410, 430, 400, -2, p.heads[0], iconColors[0]);
        drawCard(ctx, view.dishes[1], "02", 590, 450, 430, 400, 2, p.heads[1], iconColors[1]);
        K.rotated(ctx, 540, 622, 8, () => {
            K.fillCircle(ctx, 0, 0, 62, p.vsBg);
            K.strokeCircle(ctx, 0, 0, 62, "#111111", 5);
            K.text(ctx, "VS", 0, 4, { size: 60, family: "BVP ExtraBold", color: p.vsInk, align: "center" });
        });
    } else {
        drawCard(ctx, view.dishes[0], "HÔM NAY", PAD + 20, 420, W - PAD * 2 - 40, view.sides.length ? 268 : 400, -1.5, p.heads[0], iconColors[0]);
        if (view.sides.length) {
            const boxes = K.splitRow(view.sides.length, PAD, 728, W - PAD * 2 - 8, 172, 20);
            boxes.forEach((b, i) => brutalBox(ctx, b.x, b.y, b.w, b.h, i % 2 ? p.heads[1] : "#FFFFFF", { shadow: 8, border: 5 }));
            K.drawSideCells(ctx, view.sides, boxes, { icon: 66, maxSize: 26, pad: 14, family: "BVP ExtraBold", color: "#111111" });
        }
    }
    if (christmas) X.drawHolly(ctx, view.isCombo ? 470 : 1000, view.isCombo ? 410 : 420, 110, { angle: 18 });

    if (p.tet) {
        T.drawSprig(ctx, view.isCombo ? 270 : 540, 412, 130, { angle: -6 });
        T.drawSprig(ctx, view.isCombo ? 1010 : 976, view.isCombo ? 850 : view.sides.length ? 676 : 806, 120, { angle: 150 });
    }

    drawFooter(ctx, view, christmas, p.tet);
}

module.exports = { id: "brutal", title: "Neo-Brutal Lunch Fight", width: W, height: H, draw };
