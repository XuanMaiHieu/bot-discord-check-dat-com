/**
 * Bao lì xì (864x1080): tấm thiệp ghi món đang được rút ra khỏi phong bao, thân bao
 * ghi tên người nhận và món ngày mai.
 * Default: phong bì thư giấy kraft, viền thư máy bay, dấu sáp. Christmas: phong bao
 * xanh thông, dấu sáp đỏ, tầm gửi. Tết: bao lì xì đỏ dập vàng, triện đầu dê, cành mai.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const CX = W / 2;
const EX = 62; // bao
const EW = W - EX * 2;
const E_TOP = 612;
const E_BOTTOM = 1034;
const CARD_X = 112; // thiệp
const CARD_W = W - CARD_X * 2;
const CARD_TOP = 56;
const POCKET_DIP = 74; // độ võng miệng bao

const PALETTES = {
    default: {
        bg: "#CFE0EA",
        env: "#D9A86C",
        envDark: "#B98448",
        envInk: "#3E2710",
        envSub: "#6B4520",
        line: "#A06E36",
        card: "#FFFDF7",
        cardLine: "#D9C9A8",
        ink: "#26221C",
        accent: "#B5452C",
        muted: "#7B7160",
        seal: "#B5452C",
        kicker: "THƯ CƠM TRƯA",
        to: "Gửi tới",
    },
    christmas: {
        bg: "#B0162A",
        env: "#17603A",
        envDark: "#0E4024",
        envInk: "#FFF6E5",
        envSub: "#CFE6D6",
        line: X.XMAS.gold,
        card: "#FFFCF4",
        cardLine: "#E3C98E",
        ink: "#1A2E22",
        accent: X.XMAS.red,
        muted: "#75695A",
        seal: X.XMAS.red,
        kicker: "THIỆP TRƯA GIÁNG SINH",
        to: "Ông già Noel gửi",
    },
    tet: {
        tet: true,
        bg: "#FFD9A0",
        env: "#CB2125",
        envDark: "#961419",
        envInk: "#FFF1CF",
        envSub: "#FFD08A",
        line: "#F0BE5A",
        card: "#FFFAEC",
        cardLine: "#EBC27A",
        ink: T.TET.ink,
        accent: T.TET.red,
        muted: "#8A6552",
        seal: T.TET.gold,
        kicker: "LỘC TRƯA ĐẦU XUÂN",
        to: "Mừng tuổi",
    },
};

function drawBackground(ctx, p, christmas) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (p.tet) {
        const glow = ctx.createRadialGradient(CX, 430, 80, CX, 430, 760);
        glow.addColorStop(0, "#FFF3D2");
        glow.addColorStop(1, "#F9B25C");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        T.drawBronzeDrum(ctx, CX, 470, 560, { color: "#D9822B", alpha: 0.16 });
        T.drawPetals(ctx, [0, 0, W, H], { count: 46, seed: "lixi", alpha: 0.95, max: 18 });
    }
    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 90, seed: "lixi", color: "rgba(255,255,255,0.5)" });
        X.drawSnowflakes(ctx, W, H, { count: 6, seed: "lixi-f", color: "rgba(255,255,255,0.2)", minSize: 40, maxSize: 80 });
    }
}

// Mặt sau + nắp bao đang mở (nằm sau tấm thiệp)
function drawEnvelopeBack(ctx, p) {
    K.withShadow(ctx, { color: "rgba(60,20,0,0.35)", blur: 44, y: 22 }, () => {
        K.fillRoundRect(ctx, EX, E_TOP - 20, EW, E_BOTTOM - E_TOP + 20, 22, p.envDark);
    });
    ctx.beginPath();
    ctx.moveTo(EX, E_TOP + 4);
    ctx.quadraticCurveTo(EX + 20, E_TOP - 110, EX + 130, E_TOP - 130);
    ctx.lineTo(W - EX - 130, E_TOP - 130);
    ctx.quadraticCurveTo(W - EX - 20, E_TOP - 110, W - EX, E_TOP + 4);
    ctx.closePath();
    ctx.fillStyle = p.envDark;
    ctx.fill();
}

function pocketPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(EX, E_TOP);
    ctx.quadraticCurveTo(CX, E_TOP + POCKET_DIP * 2, W - EX, E_TOP);
    ctx.lineTo(W - EX, E_BOTTOM - 22);
    ctx.quadraticCurveTo(W - EX, E_BOTTOM, W - EX - 22, E_BOTTOM);
    ctx.lineTo(EX + 22, E_BOTTOM);
    ctx.quadraticCurveTo(EX, E_BOTTOM, EX, E_BOTTOM - 22);
    ctx.closePath();
}

function drawSeal(ctx, view, p, christmas) {
    const y = E_TOP + POCKET_DIP + 12;
    if (p.tet) {
        K.withShadow(ctx, { color: "rgba(60,0,0,0.4)", blur: 16, y: 6 }, () => T.dot(ctx, CX, y, 66, T.TET.gold));
        T.drawYearSeal(ctx, CX, y, 60, { isGoatYear: view.tet.isGoatYear, bg: T.TET.redDark, ring: "#FFE09A" });
        return;
    }
    // Dấu sáp mép lồi lõm
    K.withShadow(ctx, { color: "rgba(0,0,0,0.3)", blur: 12, y: 5 }, () => {
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
            const a = (i * Math.PI * 2) / 60;
            const r = 54 + Math.sin(a * 5 + 1) * 3 + Math.cos(a * 3) * 3;
            ctx.lineTo(CX + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = p.seal;
        ctx.fill();
    });
    K.strokeCircle(ctx, CX, y, 40, "rgba(255,255,255,0.35)", 3);
    if (christmas) X.drawStar(ctx, CX, y, 27, X.XMAS.gold);
    else K.drawIcon(ctx, "rice_bowl", { x: CX - 25, y: y - 27, size: 50, color: "#FFF1E0" });
}

function drawEnvelopeFront(ctx, view, p, christmas) {
    K.withShadow(ctx, { color: "rgba(40,10,0,0.35)", blur: 22, y: -5 }, () => {
        pocketPath(ctx);
        ctx.fillStyle = p.env;
        ctx.fill();
    });
    ctx.save();
    pocketPath(ctx);
    ctx.clip();
    if (p.tet) {
        T.drawCloud(ctx, EX + 70, E_BOTTOM + 2, 290, { color: "rgba(255,205,110,0.22)", lineWidth: 3 });
        T.drawCloud(ctx, W - EX - 70, E_BOTTOM + 2, 290, { color: "rgba(255,205,110,0.22)", lineWidth: 3 });
    } else {
        // Sọc chéo quanh mép dưới kiểu thư máy bay
        const colors = christmas ? [X.XMAS.red, "#FFF6E5"] : ["#B5452C", "#2F6690"];
        for (let i = 0, x = EX - 20; x < W - EX + 20; x += 34, i++) {
            ctx.beginPath();
            ctx.moveTo(x, E_BOTTOM);
            ctx.lineTo(x + 18, E_BOTTOM);
            ctx.lineTo(x + 32, E_BOTTOM - 18);
            ctx.lineTo(x + 14, E_BOTTOM - 18);
            ctx.closePath();
            ctx.fillStyle = colors[i % 2];
            ctx.fill();
        }
    }
    ctx.restore();
    // Viền miệng bao
    ctx.beginPath();
    ctx.moveTo(EX + 4, E_TOP + 14);
    ctx.quadraticCurveTo(CX, E_TOP + POCKET_DIP * 2 + 14, W - EX - 4, E_TOP + 14);
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 3;
    ctx.stroke();

    drawSeal(ctx, view, p, christmas);

    K.text(ctx, p.to, CX, 786, { size: 23, family: "PF BoldItalic", color: p.envSub, align: "center" });
    const nameFit = K.fitText(ctx, view.name, { maxWidth: EW - 100, maxLines: 1, maxSize: 44, minSize: 26, family: "BVP ExtraBold" });
    K.text(ctx, nameFit.lines[0], CX, 828, { size: nameFit.size, family: "BVP ExtraBold", color: p.envInk, align: "center" });

    const f = view.footer;
    let label = p.tet ? `XUÂN ${view.tet.yearUpper}` : "LỜI NHẮN";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh an lành, ăn ngon nhé!" : "Ăn ngon, chiều làm việc tốt nhé!";
    if (f.kind === "tomorrow") {
        label = `${p.tet ? "LỘC NGÀY MAI" : "THƯ NGÀY MAI"} · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    }
    K.line(ctx, CX - 150, 868, CX + 150, 868, p.line, 2);
    K.text(ctx, label, CX, 900, { size: 17, family: "BVP ExtraBold", color: p.envSub, align: "center", letterSpacing: 3 });
    const fit = K.fitText(ctx, value, { maxWidth: EW - 130, maxLines: 2, maxSize: 30, minSize: 22, family: "BVP Bold" });
    K.drawLines(ctx, fit, CX, 920 + (72 - K.blockHeight(fit, 1.2)) / 2, { family: "BVP Bold", color: p.envInk, align: "center", lineHeight: 1.2 });
}

function drawCard(ctx, view, p, christmas) {
    K.withShadow(ctx, { color: "rgba(60,20,0,0.25)", blur: 26, y: 8 }, () => K.fillRoundRect(ctx, CARD_X, CARD_TOP, CARD_W, 660, 14, p.card));
    K.strokeRoundRect(ctx, CARD_X + 14, CARD_TOP + 14, CARD_W - 28, 632, 6, p.cardLine, 2);
    if (p.tet) {
        for (const [x, sx] of [[CARD_X + 24, 1], [W - CARD_X - 24, -1]]) T.drawFretCorner(ctx, x, CARD_TOP + 24, 34, { sx, color: p.cardLine, lineWidth: 2 });
    }
    K.text(ctx, p.kicker, CX, CARD_TOP + 66, { size: 19, family: "BVP ExtraBold", color: p.accent, align: "center", letterSpacing: 5 });
    const day = `${view.weekdayLong}, ${view.dayMonth}${view.isMakeup ? " · làm bù" : ""}`;
    K.text(ctx, day, CX, CARD_TOP + 106, { size: 32, family: "PF BoldItalic", color: p.ink, align: "center" });
    if (p.tet) K.text(ctx, view.tet.short, CX, CARD_TOP + 146, { size: 20, family: "BVP SemiBold", color: p.muted, align: "center" });

    const top = CARD_TOP + (p.tet ? 172 : 142);
    let bottom = E_TOP - 10;
    const maxWidth = CARD_W - 96;
    const colors = p.tet ? [T.TET.red, "#B86A00"] : christmas ? [X.XMAS.green, X.XMAS.red] : [p.accent, "#2F6690"];
    if (view.isCombo) {
        const icon = 78;
        const gap = 22;
        const rows = view.dishes.map((dish) => {
            const fit = K.fitText(ctx, dish, { maxWidth: maxWidth - icon - gap, maxLines: 2, maxSize: 52, minSize: 28, family: "BVP ExtraBold" });
            return { dish, fit, textH: K.blockHeight(fit, 1.12), h: Math.max(icon, K.blockHeight(fit, 1.12)) };
        });
        const between = 60;
        let y = top + (bottom - top - rows[0].h - rows[1].h - between) / 2;
        rows.forEach((r, i) => {
            const x = CARD_X + 48;
            K.drawIcon(ctx, r.dish, { x, y: y + (r.h - icon) / 2, size: icon, color: colors[i] });
            K.drawLines(ctx, r.fit, x + icon + gap, y + (r.h - r.textH) / 2, { family: "BVP ExtraBold", color: p.ink, lineHeight: 1.12 });
            y += r.h;
            if (i === 0) {
                K.line(ctx, x, y + between / 2, CX - 34, y + between / 2, p.cardLine, 2);
                K.line(ctx, CX + 34, y + between / 2, W - x, y + between / 2, p.cardLine, 2);
                if (p.tet) T.drawBlossom(ctx, CX, y + between / 2, 21, { kind: "mai" });
                else K.text(ctx, "&", CX, y + between / 2, { size: 40, family: "PF BlackItalic", color: p.accent, align: "center" });
                y += between;
            }
        });
    } else {
        const compact = view.sides.length > 0;
        if (compact) {
            const sidesH = Math.ceil(view.sides.length / 2) * 58;
            bottom -= sidesH + 26;
            K.line(ctx, CARD_X + 48, bottom + 14, W - CARD_X - 48, bottom + 14, p.cardLine, 2);
            K.drawSideGrid(ctx, view.sides, { x: CARD_X + 48, y: bottom + 22, w: maxWidth, h: sidesH, icon: 40, maxSize: 25, color: p.ink, iconColor: p.accent });
        }
        const icon = compact ? 96 : 150;
        const fit = K.fitText(ctx, view.dishes[0], { maxWidth, maxLines: 2, maxSize: compact ? 62 : 82, minSize: 36, family: "BVP ExtraBold" });
        const textH = K.blockHeight(fit, 1.12);
        const gap = compact ? 10 : 26;
        const y = top + (bottom - top - icon - gap - textH) / 2;
        K.drawIcon(ctx, view.dishes[0], { x: CX - icon / 2, y, size: icon, color: colors[0] });
        K.drawLines(ctx, fit, CX, y + icon + gap, { family: "BVP ExtraBold", color: p.ink, align: "center", lineHeight: 1.12 });
    }
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    drawBackground(ctx, p, christmas);
    drawEnvelopeBack(ctx, p);
    drawCard(ctx, view, p, christmas);
    drawEnvelopeFront(ctx, view, p, christmas);
    if (p.tet) {
        T.drawBranch(ctx, W + 12, 40, 210, { angle: 140, bend: -30, kind: "mai", seed: "lixi-1", flower: 22 });
        T.drawBranch(ctx, -12, 560, 190, { angle: -62, bend: -20, seed: "lixi-2", flower: 20 });
        T.drawSprig(ctx, EX + 14, E_BOTTOM - 6, 120, { kind: "mai", angle: 210 });
        T.drawSprig(ctx, W - EX - 14, E_BOTTOM - 6, 120, { angle: 150 });
    }
    if (christmas) {
        X.drawHolly(ctx, CARD_X + 20, CARD_TOP + 14, 110, { angle: -24 });
        X.drawHolly(ctx, W - CARD_X - 20, CARD_TOP + 14, 110, { angle: 24 });
    }
}

module.exports = { id: "lixi", title: "Bao lì xì / Phong thư", width: W, height: H, draw };
