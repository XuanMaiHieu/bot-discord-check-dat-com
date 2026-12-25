/**
 * Bảng phấn quán quen (864x1080): khung gỗ kraft, bảng đen xanh, món viết phấn
 * có ô tick, nam châm là icon món hôm nay, ô nét đứt "Ngày mai" ở đáy.
 * Tết: khung đỏ son, cành đào vắt mép khung, trống đồng phấn mờ, bánh chưng vẽ phấn.
 * Christmas: khung đỏ, dây đèn trên khung, bông tuyết phấn, nam châm quả châu,
 * cây thông phấn trong ô dưới, tiêu đề "THỰC ĐƠN GIÁNG SINH".
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const FRAME = 30;
const BORDER = 6;
const LEFT = FRAME + BORDER + 56; // 92
const RIGHT = W - LEFT; // 772

const PALETTES = {
    default: {
        frame: "#C99258",
        frameBorder: "#8E6034",
        board: "#21352D",
        chalk: "#F7F3E9",
        accent: "#E2B84C",
        accent2: "#E07A5F",
        sub: "#C9D6CF",
        dash: "#7E968A",
        title: "CƠM NHÀ VP ABC",
    },
    christmas: {
        frame: "#8E0B20",
        frameBorder: "#E3B341",
        board: "#17291F",
        chalk: "#F7F3E9",
        accent: "#E3B341",
        accent2: "#EC7B6E",
        sub: "#C9D6CF",
        dash: "#7E968A",
        title: "THỰC ĐƠN GIÁNG SINH",
    },
    tet: {
        tet: true,
        frame: "#B81D24",
        frameBorder: T.TET.gold,
        board: "#1C3329",
        chalk: "#FBF4E4",
        accent: "#FFCB45",
        accent2: "#FF9DB6",
        sub: "#CFDCD0",
        dash: "#8AA394",
        title: "THỰC ĐƠN NGÀY XUÂN",
    },
};

const ORDINALS = ["món một", "món hai"];

// Gạch chân phấn lượn sóng
function chalkUnderline(ctx, x, y, w, color) {
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.bezierCurveTo(x + w * 0.2, y - 4, x + w * 0.4, y + 8, x + w * 0.6, y + 2);
    ctx.bezierCurveTo(x + w * 0.75, y - 2, x + w * 0.9, y - 2, x + w, y + 3);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.globalAlpha = 1;
}

// Cây thông vẽ phấn (chỉ nét viền), (x, y) = đỉnh, h = chiều cao
function chalkTree(ctx, x, y, h, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + h * 0.22, y + h * 0.3);
    ctx.lineTo(x + h * 0.12, y + h * 0.3);
    ctx.lineTo(x + h * 0.32, y + h * 0.58);
    ctx.lineTo(x + h * 0.18, y + h * 0.58);
    ctx.lineTo(x + h * 0.4, y + h * 0.86);
    ctx.lineTo(x - h * 0.4, y + h * 0.86);
    ctx.lineTo(x - h * 0.18, y + h * 0.58);
    ctx.lineTo(x - h * 0.32, y + h * 0.58);
    ctx.lineTo(x - h * 0.12, y + h * 0.3);
    ctx.lineTo(x - h * 0.22, y + h * 0.3);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(x - h * 0.06, y + h * 0.86, h * 0.12, h * 0.14);
    ctx.restore();
}

// Bánh chưng vẽ phấn (nét viền + lạt), (x, y) = góc trên trái, s = cạnh
function chalkBanhChung(ctx, x, y, s, color, tie) {
    K.strokeRoundRect(ctx, x, y, s, s, 8, color, 3);
    for (const t of [0.34, 0.66]) {
        K.line(ctx, x + s * t, y, x + s * t, y + s, tie, 4);
        K.line(ctx, x, y + s * t, x + s, y + s * t, tie, 4);
    }
    for (const [a, b] of [[0.06, 0.22], [0.4, 0.56], [0.74, 0.9]]) K.line(ctx, x + s * a, y + s * 0.26, x + s * b, y + s * 0.08, color, 2);
}

// Nam châm: hình tròn màu + icon món. Christmas: quả châu có nắp
function drawMagnet(ctx, dish, cx, cy, r, color, ink, christmas) {
    if (christmas) {
        ctx.fillStyle = X.XMAS.gold;
        ctx.fillRect(cx - r * 0.28, cy - r - r * 0.24, r * 0.56, r * 0.32);
    }
    K.withShadow(ctx, { color: "rgba(0,0,0,0.3)", blur: 0, y: 6 }, () => K.fillCircle(ctx, cx, cy, r, color));
    const size = r * 1.25;
    K.drawIcon(ctx, dish, { x: cx - size / 2, y: cy - size / 2, size, color: ink });
    if (christmas) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.78, Math.PI * 1.1, Math.PI * 1.4);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = Math.max(2, r / 9);
        ctx.lineCap = "round";
        ctx.stroke();
    }
}

function drawCheckbox(ctx, x, y, p) {
    K.strokeRoundRect(ctx, x + 2, y + 2, 50, 50, 8, p.chalk, 4);
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 28);
    ctx.lineTo(x + 23, y + 38);
    ctx.lineTo(x + 41, y + 16);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
}

function drawHeader(ctx, view, p, christmas, magnetsLeft) {
    const maxW = magnetsLeft - 24 - LEFT;
    let size = 38;
    while (size > 24 && K.measure(ctx, p.title, size, "BVP ExtraBold", 4) > maxW) size -= 1;
    K.text(ctx, p.title, LEFT, 118, { size, family: "BVP ExtraBold", color: p.chalk, letterSpacing: 4 });

    const sub = `${view.weekdayLong} · ${view.dayMonth} — phần của ${view.firstName}`;
    const subW = K.text(ctx, sub, LEFT, 166, { size: 28, family: "PF BoldItalic", color: p.accent, maxWidth: maxW });
    chalkUnderline(ctx, LEFT, 190, Math.min(420, Math.max(subW, 260)), p.chalk);

    if (view.isMakeup) {
        const bx = LEFT + Math.min(420, Math.max(subW, 260)) + 20;
        if (bx + 110 < magnetsLeft) {
            K.strokeRoundRect(ctx, bx, 176, 104, 34, 6, p.accent2, 3);
            K.text(ctx, "LÀM BÙ", bx + 52, 194, { size: 18, family: "BVP ExtraBold", color: p.accent2, align: "center", letterSpacing: 2 });
        }
    }
}

// Trả về chiều cao 1 dòng món (đã fit) để căn giữa trước khi vẽ
function measureRow(ctx, dish, single, compact = false) {
    const fit = K.fitText(ctx, dish, {
        maxWidth: RIGHT - (LEFT + 80),
        maxLines: single && !compact ? 3 : 2,
        maxSize: single && !compact ? 92 : 80,
        minSize: 40,
        family: "BVP ExtraBold",
    });
    const textH = K.blockHeight(fit, 1.05);
    return { fit, textH, height: Math.max(64, textH + 18 + 26) };
}

function drawRow(ctx, row, label, y, p) {
    drawCheckbox(ctx, LEFT, y + 6, p);
    K.drawLines(ctx, row.fit, LEFT + 80, y, { family: "BVP ExtraBold", color: p.chalk, lineHeight: 1.05 });
    K.text(ctx, label, LEFT + 80, y + row.textH + 28, { size: 22, family: "BVP SemiBold", color: p.sub });
}

function drawBottomBox(ctx, view, p, christmas) {
    const boxH = 128;
    const boxY = H - FRAME - BORDER - 44 - boxH;
    const boxX = LEFT - 8;
    const boxW = RIGHT - LEFT + 16;
    K.strokeRoundRect(ctx, boxX, boxY, boxW, boxH, 12, p.dash, 3, [12, 9]);

    const f = view.footer;
    let label = "CHÚC NGON MIỆNG";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh ấm áp, chiều làm tốt nhé!" : "Ăn ngon, chiều làm việc tốt nhé!";
    if (f.kind === "tomorrow") {
        label = `NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ nha!" : f.text;
    }

    const treeSpace = christmas ? 90 : p.tet ? 104 : 0;
    const innerW = boxW - 44 - treeSpace;
    K.text(ctx, label, boxX + 22, boxY + 34, { size: 16, family: "BVP Bold", color: p.sub, letterSpacing: 3 });
    const fit = K.fitText(ctx, value, { maxWidth: innerW, maxLines: 2, maxSize: 28, minSize: 20, family: "BVP ExtraBold" });
    const textH = K.blockHeight(fit, 1.1);
    const area = boxH - 52;
    K.drawLines(ctx, fit, boxX + 22, boxY + 50 + (area - textH) / 2, {
        family: "BVP ExtraBold",
        color: f.kind === "tomorrow" && f.empty ? p.accent2 : p.chalk,
        lineHeight: 1.1,
    });

    if (p.tet) chalkBanhChung(ctx, boxX + boxW - 108, boxY + 22, 84, "rgba(190,226,170,0.9)", "rgba(251,244,228,0.85)");
    if (christmas) {
        chalkTree(ctx, boxX + boxW - 56, boxY + 16, 86, "rgba(247,243,233,0.75)");
        X.drawStar(ctx, boxX + boxW - 56, boxY + 16, 10, X.XMAS.gold);
    }
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;

    // Khung + bảng
    ctx.fillStyle = p.frame;
    ctx.fillRect(0, 0, W, H);
    K.fillRoundRect(ctx, FRAME, FRAME, W - FRAME * 2, H - FRAME * 2, 10, p.frameBorder);
    K.fillRoundRect(ctx, FRAME + BORDER, FRAME + BORDER, W - (FRAME + BORDER) * 2, H - (FRAME + BORDER) * 2, 6, p.board);

    // Vệt phấn mờ cho có chất bảng
    const rand = K.seededRandom("chalk-dust");
    for (let i = 0; i < 160; i++) {
        K.fillCircle(ctx, 40 + rand() * (W - 80), 40 + rand() * (H - 80), 1 + rand() * 2.5, "rgba(247,243,233,0.05)");
    }
    if (christmas) {
        // Bông tuyết phấn ở mép phải và dải dưới, tránh đè chữ món
        X.drawSnowflakes(ctx, W, H, { count: 5, seed: "chalk-flakes", color: "rgba(247,243,233,0.14)", minSize: 26, maxSize: 50, area: [690, 250, 90, 560] });
        X.drawSnowflakes(ctx, W, H, { count: 3, seed: "chalk-flakes-2", color: "rgba(247,243,233,0.14)", minSize: 22, maxSize: 40, area: [110, 230, 520, 10] });
        X.drawStringLights(ctx, 0, 8, W, 8, { sag: 34, count: 14, wire: "rgba(0,0,0,0.5)", bulb: 8 });
    }

    if (p.tet) {
        T.drawBronzeDrum(ctx, W / 2, 560, 330, { color: p.chalk, alpha: 0.08 });
        T.drawBranch(ctx, W + 24, 215, 220, { angle: 98, bend: -6, seed: "chalk-2", flower: 18 });
        T.drawSprig(ctx, FRAME + 12, H - FRAME - 10, 130, { angle: 40 });
        T.drawSprig(ctx, FRAME + 12, FRAME + 10, 130, { kind: "mai", angle: -40 });
    }

    // Nam châm góc phải trên: mỗi món 1 nam châm
    const magnetColors = p.tet ? [T.TET.red, T.TET.mai] : christmas ? [X.XMAS.red, X.XMAS.gold] : [p.accent, p.accent2];
    const magnetInk = p.tet ? ["#FFF1D0", "#5A2C03"] : christmas ? ["#FFFFFF", "#17291F"] : ["#21352D", "#21352D"];
    let magnetsLeft = RIGHT;
    if (view.dishes.length === 1) {
        drawMagnet(ctx, view.dishes[0], RIGHT - 30, 118, 50, magnetColors[0], magnetInk[0], christmas);
        magnetsLeft = RIGHT - 80;
    } else {
        drawMagnet(ctx, view.dishes[0], RIGHT - 24, 114, 44, magnetColors[0], magnetInk[0], christmas);
        drawMagnet(ctx, view.dishes[1], RIGHT - 124, 128, 35, magnetColors[1], magnetInk[1], christmas);
        magnetsLeft = RIGHT - 159;
    }

    drawHeader(ctx, view, p, christmas, magnetsLeft);

    // Các món, căn giữa theo chiều dọc vùng 230 .. đỉnh ô dưới
    const single = view.dishes.length === 1;
    const rows = view.dishes.map((dish) => measureRow(ctx, dish, single, view.sides.length > 0));
    const AMP_H = 84;
    const total = rows.reduce((sum, r) => sum + r.height, 0) + (rows.length - 1) * AMP_H;
    const areaTop = 236;
    const sidesH = view.sides.length ? 44 + view.sides.length * 50 : 0;
    const areaBottom = H - FRAME - BORDER - 44 - 128 - 30 - sidesH;
    let y = areaTop + Math.max(0, (areaBottom - areaTop - total) / 2);

    rows.forEach((row, i) => {
        if (i > 0) {
            K.text(ctx, "&", LEFT + 80, y + AMP_H / 2, { size: 64, family: "PF BoldItalic", color: p.accent });
            y += AMP_H;
        }
        drawRow(ctx, row, single ? "món hôm nay" : ORDINALS[i], y, p);
        y += row.height;
    });

    if (sidesH) {
        // Món ăn kèm: gạch đầu dòng bằng phấn
        K.text(ctx, "ăn kèm", LEFT + 80, areaBottom + 14, { size: 30, family: "PF BoldItalic", color: p.accent });
        chalkUnderline(ctx, LEFT + 80, areaBottom + 36, 110, p.accent);
        K.drawSideGrid(ctx, view.sides, { x: LEFT + 80, y: areaBottom + 48, w: RIGHT - LEFT - 80, h: sidesH - 48, cols: 1, icon: 38, maxSize: 32, color: p.chalk, iconColor: p.accent2 });
    }

    drawBottomBox(ctx, view, p, christmas);
}

module.exports = { id: "chalk", title: "Bảng phấn quán quen", width: W, height: H, draw };
