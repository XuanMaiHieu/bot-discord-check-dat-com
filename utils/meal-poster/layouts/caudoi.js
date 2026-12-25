/**
 * Câu đối (1080x1080): hoành phi ngang ghi ngày + tên, mỗi món là 1 bức liễn treo dọc
 * (món lẻ = 1 bức lớn giữa hai liễn hoa), thẻ ngày mai ở đáy.
 * Default: liễn vải chàm trên vách gỗ sáng. Christmas: liễn đỏ / xanh, tuyết, quả châu.
 * Tết: liễn đỏ dập vàng trên vách nhà xưa, chậu quất, cành đào, đèn Hội An.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1080;
const H = 1080;
const CX = W / 2;
const BOARD = { x: 150, y: 44, w: 780, h: 132 };
const S_TOP = 226; // đỉnh thân liễn
const S_BOTTOM = 866;

const PALETTES = {
    default: {
        wall: "#EADFCB",
        plank: "rgba(120,90,50,0.13)",
        board: "#5B3A21",
        boardLine: "#C99A54",
        boardInk: "#FBF0D9",
        boardSub: "#E3C48F",
        scrolls: [
            { bg: "#24446B", line: "#9DB8D6", ink: "#FFFFFF", sub: "#C4D6EA" },
            { bg: "#8F3B2B", line: "#E5B39A", ink: "#FFFFFF", sub: "#F4D3C4" },
        ],
        rod: "#5B3A21",
        foot: "#FFFDF6",
        footInk: "#2B231A",
        footLabel: "#8F3B2B",
        title: "THỰC ĐƠN TRƯA NAY",
    },
    christmas: {
        wall: "#F4E9D4",
        plank: "rgba(120,90,50,0.12)",
        board: "#14532D",
        boardLine: X.XMAS.gold,
        boardInk: "#FFF6E5",
        boardSub: "#F1D58E",
        scrolls: [
            { bg: "#B3132B", line: "#F1CF83", ink: "#FFFFFF", sub: "#FFD9C9" },
            { bg: "#17603A", line: "#F1CF83", ink: "#FFFFFF", sub: "#D3EBDC" },
        ],
        rod: "#6B3F1D",
        foot: "#FFFFFF",
        footInk: "#1A2E22",
        footLabel: X.XMAS.red,
        title: "THỰC ĐƠN GIÁNG SINH",
    },
    tet: {
        tet: true,
        wall: "#F6D9A6",
        plank: "rgba(140,70,20,0.16)",
        board: "#7E1015",
        boardLine: "#EFC05E",
        boardInk: "#FFE7A8",
        boardSub: "#F7C987",
        scrolls: [
            { bg: "#C92024", line: "#F3C564", ink: "#FFF4D6", sub: "#FFD894" },
            { bg: "#C92024", line: "#F3C564", ink: "#FFF4D6", sub: "#FFD894" },
        ],
        rod: "#5A2A12",
        foot: "#FFFAEC",
        footInk: T.TET.ink,
        footLabel: T.TET.red,
        title: "CƠM TRƯA NGÀY XUÂN",
    },
};

function drawWall(ctx, p) {
    ctx.fillStyle = p.wall;
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x <= W; x += 120) {
        ctx.fillStyle = p.plank;
        ctx.fillRect(x, 0, 4, H);
    }
    const shade = ctx.createRadialGradient(CX, 480, 200, CX, 540, 820);
    shade.addColorStop(0, "rgba(255,255,255,0.35)");
    shade.addColorStop(1, p.tet ? "rgba(150,40,10,0.28)" : "rgba(80,50,20,0.16)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
}

function drawBoard(ctx, view, p) {
    const { x, y, w, h } = BOARD;
    K.withShadow(ctx, { color: "rgba(40,10,0,0.4)", blur: 26, y: 12 }, () => K.fillRoundRect(ctx, x, y, w, h, 14, p.board));
    K.strokeRoundRect(ctx, x + 9, y + 9, w - 18, h - 18, 8, p.boardLine, 3);
    if (p.tet) {
        for (const sx of [1, -1]) {
            for (const sy of [1, -1]) {
                T.drawFretCorner(ctx, CX - sx * (w / 2 - 20), y + h / 2 - sy * (h / 2 - 20), 30, { sx, sy, color: p.boardLine, lineWidth: 2 });
            }
        }
    }
    K.text(ctx, p.title, CX, y + 52, { size: 42, family: "BVP ExtraBold", color: p.boardInk, align: "center", letterSpacing: 5 });
    const day = `${view.weekdayLong} · ${view.dayMonth}${view.isMakeup ? " · LÀM BÙ" : ""}`;
    const sub = `${day}  —  mời ${view.name}`;
    const fit = K.fitText(ctx, sub, { maxWidth: w - 120, maxLines: 1, maxSize: 25, minSize: 18, family: "BVP SemiBold" });
    K.text(ctx, fit.lines[0], CX, y + 96, { size: fit.size, family: "BVP SemiBold", color: p.boardSub, align: "center" });
}

// Trục gỗ 2 đầu + thân liễn + viền dập
function drawScrollBody(ctx, cx, w, c, p, { top = S_TOP, bottom = S_BOTTOM } = {}) {
    K.line(ctx, cx - w * 0.3, top - 6, cx, top - 44, p.rod, 3);
    K.line(ctx, cx + w * 0.3, top - 6, cx, top - 44, p.rod, 3);
    K.withShadow(ctx, { color: "rgba(60,15,0,0.35)", blur: 28, x: 6, y: 14 }, () => {
        ctx.fillStyle = c.bg;
        ctx.fillRect(cx - w / 2, top, w, bottom - top);
    });
    const edge = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    edge.addColorStop(0, "rgba(0,0,0,0.16)");
    edge.addColorStop(0.12, "rgba(0,0,0,0)");
    edge.addColorStop(0.88, "rgba(0,0,0,0)");
    edge.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = edge;
    ctx.fillRect(cx - w / 2, top, w, bottom - top);
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - w / 2 + 14, top + 24, w - 28, bottom - top - 48);
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - w / 2 + 21, top + 31, w - 42, bottom - top - 62);
    for (const y of [top - 8, bottom - 8]) {
        K.fillRoundRect(ctx, cx - w / 2 - 20, y, w + 40, 18, 9, p.rod);
        for (const d of [-1, 1]) K.fillCircle(ctx, cx + d * (w / 2 + 22), y + 9, 12, c.line);
    }
}

function drawDishScroll(ctx, dish, label, cx, w, c, p, christmas, single) {
    drawScrollBody(ctx, cx, w, c, p);
    const mid = (S_TOP + S_BOTTOM) / 2;
    if (p.tet) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - w / 2 + 22, S_TOP + 32, w - 44, S_BOTTOM - S_TOP - 64);
        ctx.clip();
        T.drawBronzeDrum(ctx, cx, mid + 90, w * 0.62, { color: "#FFD27A", alpha: 0.14 });
        ctx.restore();
    }
    const r = single ? 96 : 82;
    const iconY = S_TOP + 66 + r;
    K.fillCircle(ctx, cx, iconY, r, p.tet ? "#FFE9B4" : "rgba(255,255,255,0.94)");
    K.strokeCircle(ctx, cx, iconY, r + 8, c.line, 3);
    const size = r * 1.22;
    K.drawIcon(ctx, dish, { x: cx - size / 2, y: iconY - size / 2, size, color: c.bg });
    K.text(ctx, label, cx, iconY + r + 44, { size: 19, family: "BVP ExtraBold", color: c.sub, align: "center", letterSpacing: 4 });

    const top = iconY + r + 68;
    const bottom = S_BOTTOM - 52;
    // Hạ cỡ chữ tới khi khối chữ nằm gọn trong liễn (tên dài 3 dòng)
    let fit;
    let h;
    for (let maxSize = single ? 88 : 66; maxSize >= 34; maxSize -= 4) {
        fit = K.fitText(ctx, dish, { maxWidth: w - 84, maxLines: single ? 3 : 4, maxSize, minSize: 34, family: "BVP ExtraBold" });
        h = K.blockHeight(fit, 1.16);
        if (h <= bottom - top) break;
    }
    K.drawLines(ctx, fit, cx, top + Math.max(0, (bottom - top - h) / 2), { family: "BVP ExtraBold", color: c.ink, align: "center", lineHeight: 1.16 });
    if (christmas) X.drawSnowCap(ctx, cx - w / 2 - 14, S_TOP - 6, w + 28, { depth: 20, seed: `caudoi-${label}` });
}

// Liễn hẹp trang trí 2 bên khi chỉ có 1 món
function drawSideScroll(ctx, cx, w, c, p, christmas, index) {
    drawScrollBody(ctx, cx, w, c, p, { top: S_TOP + 30, bottom: S_BOTTOM - 40 });
    for (let i = 0; i < 4; i++) {
        const y = S_TOP + 130 + i * 112;
        if (p.tet) T.drawBlossom(ctx, cx, y, 34, { kind: (i + index) % 2 ? "dao" : "mai", angle: i * 0.5 });
        else if (christmas) X.drawSnowflake(ctx, cx, y, 60, c.line);
        else K.drawIcon(ctx, ["rice_bowl", "greens", "soup", "egg"][(i + index * 2) % 4], { x: cx - 32, y: y - 32, size: 64, color: c.line });
    }
}

// Liễn 2 bên ghi món ăn kèm (nửa đầu bên trái, nửa sau bên phải)
function drawSideDishScrolls(ctx, sides, c, p) {
    const half = Math.ceil(sides.length / 2);
    const w = 196;
    const top = S_TOP + 30;
    const bottom = S_BOTTOM - (p.tet ? 90 : 40);
    const boxes = [];
    [[152, half], [W - 152, sides.length - half]].forEach(([cx, n]) => {
        drawScrollBody(ctx, cx, w, c, p, { top, bottom });
        const h = (bottom - top - 60) / Math.max(1, n);
        for (let i = 0; i < n; i++) {
            boxes.push({ x: cx - w / 2 + 20, y: top + 30 + i * h, w: w - 40, h });
            if (i > 0) K.line(ctx, cx - 34, top + 30 + i * h, cx + 34, top + 30 + i * h, c.line, 2);
        }
    });
    K.drawSideCells(ctx, sides, boxes, { icon: 70, pad: 4, gap: 12, maxLines: 3, maxSize: 30, minSize: 18, family: "BVP ExtraBold", color: c.ink, iconColor: c.sub });
}

function drawFooter(ctx, view, p, christmas) {
    const f = view.footer;
    let label = p.tet ? `XUÂN ${view.tet.yearUpper}` : "LỜI NHẮN";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh an lành, ăn ngon nhé!" : "Ăn ngon, chiều làm việc tốt nhé!";
    if (f.kind === "tomorrow") {
        label = `NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    }
    const x = 170;
    const w = W - x * 2;
    const y = 918;
    const h = 116;
    K.withShadow(ctx, { color: "rgba(60,20,0,0.25)", blur: 22, y: 8 }, () => K.fillRoundRect(ctx, x, y, w, h, 16, p.foot));
    K.strokeRoundRect(ctx, x + 8, y + 8, w - 16, h - 16, 10, p.tet ? T.TET.gold : p.boardLine, 2);
    K.text(ctx, label, CX, y + 36, { size: 17, family: "BVP ExtraBold", color: p.footLabel, align: "center", letterSpacing: 3 });
    const fit = K.fitText(ctx, value, { maxWidth: w - 100, maxLines: 1, maxSize: 31, minSize: 21, family: "BVP ExtraBold" });
    K.text(ctx, fit.lines[0], CX, y + 76, { size: fit.size, family: "BVP ExtraBold", color: p.footInk, align: "center" });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    drawWall(ctx, p);
    if (christmas) {
        X.drawStringLights(ctx, -20, 10, W + 20, 10, { sag: 30, count: 18 });
        X.drawSnowfall(ctx, W, H, { count: 60, seed: "caudoi", color: "rgba(255,255,255,0.8)" });
    }
    if (p.tet) {
        T.drawLantern(ctx, 74, -4, 44, { string: 44 });
        T.drawLantern(ctx, W - 74, -4, 44, { string: 44, color: "#E89B12", dark: "#9A5200" });
    }

    if (view.isCombo) {
        drawDishScroll(ctx, view.dishes[0], "MÓN MỘT", 300, 372, p.scrolls[0], p, christmas, false);
        drawDishScroll(ctx, view.dishes[1], "MÓN HAI", W - 300, 372, p.scrolls[1], p, christmas, false);
    } else if (view.sides.length) {
        drawSideDishScrolls(ctx, view.sides, p.scrolls[1], p);
        drawDishScroll(ctx, view.dishes[0], "MÓN HÔM NAY", CX, 450, p.scrolls[0], p, christmas, true);
    } else {
        drawSideScroll(ctx, 128, 122, p.scrolls[1], p, christmas, 0);
        drawSideScroll(ctx, W - 128, 122, p.scrolls[1], p, christmas, 1);
        drawDishScroll(ctx, view.dishes[0], "MÓN HÔM NAY", CX, 540, p.scrolls[0], p, christmas, true);
    }
    drawBoard(ctx, view, p);
    if (p.tet) {
        T.drawPetals(ctx, [0, 180, W, 740], { count: 30, seed: "caudoi", alpha: 0.95, max: 18 });
        T.drawKumquat(ctx, 78, H - 14, 250);
        T.drawKumquat(ctx, W - 78, H - 14, 250);
        T.drawSprig(ctx, BOARD.x + 6, BOARD.y + BOARD.h - 4, 120, { angle: -160 });
        T.drawSprig(ctx, BOARD.x + BOARD.w - 6, BOARD.y + BOARD.h - 4, 120, { kind: "mai", angle: 160 });
    }
    drawFooter(ctx, view, p, christmas);
    if (christmas) {
        X.drawHolly(ctx, CX, BOARD.y + 2, 120);
        X.drawGift(ctx, 40, H - 128, 96, 88, { box: X.XMAS.red, ribbon: X.XMAS.gold });
        X.drawGift(ctx, W - 136, H - 128, 96, 88, { box: X.XMAS.green, ribbon: X.XMAS.gold });
    }
}

module.exports = { id: "caudoi", title: "Câu đối / Liễn treo", width: W, height: H, draw };
