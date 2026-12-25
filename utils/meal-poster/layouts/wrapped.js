/**
 * Lunch Wrapped (864x1080): nền tối kiểu "Wrapped", các khối tròn màu ở góc,
 * mỗi món là 1 viên capsule nghiêng có icon. Món lẻ = 1 capsule lớn.
 * Tết: đêm giao thừa - pháo hoa, mây vàng, capsule đỏ / vàng mai.
 * Christmas: "CHRISTMAS WRAPPED", nền xanh thông, capsule đỏ / vàng, bông tuyết, sao.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const PAD = 56;

const PALETTES = {
    default: {
        bg: "#101010",
        ink: "#F7F7F7",
        muted: "#BDBDBD",
        soft: "#D4D4D4",
        blobBig: "#FF594E",
        blobSmall: "#46B5FF",
        ring: "#B4FF39",
        tagBg: "#B4FF39",
        tagInk: "#101010",
        capsules: [
            { bg: "#B4FF39", ink: "#101010", iconBg: "#101010", icon: "#B4FF39" },
            { bg: "#46B5FF", ink: "#101010", iconBg: "#101010", icon: "#46B5FF" },
        ],
        title: "LUNCH WRAPPED",
        intro: (name) => `${name} ơi, trưa nay của bạn là…`,
        tag: (combo) => (combo ? "TODAY'S DUO" : "TODAY'S PICK"),
        next: "UP NEXT",
    },
    christmas: {
        bg: "#0E3B26",
        ink: "#FFFFFF",
        muted: "#BFD8C8",
        soft: "#E4F0E8",
        blobBig: X.XMAS.red,
        blobSmall: X.XMAS.gold,
        ring: "#FFFFFF",
        tagBg: X.XMAS.gold,
        tagInk: "#2E2003",
        capsules: [
            { bg: X.XMAS.red, ink: "#FFFFFF", iconBg: "#FFFFFF", icon: X.XMAS.red },
            { bg: X.XMAS.gold, ink: "#2E2003", iconBg: "#2E2003", icon: X.XMAS.gold },
        ],
        title: "CHRISTMAS WRAPPED",
        intro: (name) => `${name} ơi, quà trưa Noel của bạn là…`,
        tag: (combo) => (combo ? "NOEL DUO" : "QUÀ NOEL"),
        next: "MAI BẠN NHẬN",
    },
    tet: {
        tet: true,
        bg: "#1B1140",
        ink: "#FFF6E3",
        muted: "#D9C4E8",
        soft: "#F3E6F7",
        tagBg: T.TET.mai,
        tagInk: "#3A1A00",
        capsules: [
            { bg: "#D9262B", ink: "#FFF6E3", iconBg: "#FFE9B0", icon: "#A3151A" },
            { bg: T.TET.mai, ink: "#3A1A00", iconBg: "#7A1218", icon: "#FFE58A" },
        ],
        title: "TẾT WRAPPED",
        intro: (name) => `${name} ơi, lộc trưa nay của bạn là…`,
        tag: (combo) => (combo ? "LỘC CÓ ĐÔI" : "LỘC TRƯA"),
        next: "LỘC NGÀY MAI",
    },
};

// Đêm giao thừa: trời tím chàm, pháo hoa góc phải, mây vàng góc trái dưới
function drawNewYearNight(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#150D38");
    sky.addColorStop(0.6, "#3A1450");
    sky.addColorStop(1, "#7A1F45");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    const rand = K.seededRandom("tet-wrapped-stars");
    for (let i = 0; i < 70; i++) K.fillCircle(ctx, rand() * W, rand() * H * 0.75, 0.8 + rand() * 1.8, "rgba(255,255,255,0.5)");
    T.drawFirework(ctx, 690, 170, 180, { color: "#FFD04A", seed: "w1", rays: 24 });
    T.drawFirework(ctx, 480, 215, 85, { color: "#FF8FB0", color2: "#FFE58A", seed: "w2", rays: 16 });
    T.drawFirework(ctx, 800, 400, 95, { color: "#FF6A5A", color2: "#FFE58A", seed: "w3", rays: 16 });
    T.drawCloud(ctx, 150, H + 4, 400, { color: "#F3C45E", fill: "#5A1740", lineWidth: 5 });
}

function drawBackground(ctx, p, christmas, compact) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (p.tet) {
        drawNewYearNight(ctx);
        return;
    }
    K.fillCircle(ctx, W + 90, 110, 230, p.blobBig);
    K.fillCircle(ctx, W - 210, 250, 90, p.blobSmall);
    K.strokeCircle(ctx, 100, H + (compact ? 170 : 60), 230, p.ring, 60); // có món ăn kèm thì hạ vòng xuống, tránh đè chữ

    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 70, seed: "wrapped", color: "rgba(255,255,255,0.35)" });
        X.drawSnowflake(ctx, W - 40, 130, 190, "rgba(255,255,255,0.85)", 8);
        X.drawSnowflake(ctx, 120, H - 20, 150, "rgba(14,59,38,0.9)", 7);
        X.drawStar(ctx, W - 210, 250, 44, "#FFFFFF");
        X.drawStar(ctx, 560, 120, 16, X.XMAS.gold);
        X.drawStar(ctx, 760, 380, 12, "#FFFFFF");
    }
}

function drawHeader(ctx, view, p) {
    K.text(ctx, p.title, PAD, PAD + 14, { size: 26, family: "BVP ExtraBold", color: p.ink, letterSpacing: 3 });
    const day = `${view.weekdayLong} · ${view.dayMonth}`;
    const dayW = K.text(ctx, day, PAD, PAD + 56, { size: 22, family: "BVP SemiBold", color: p.muted });
    if (view.isMakeup) {
        const bw = K.measure(ctx, "LÀM BÙ", 16, "BVP ExtraBold", 2) + 24;
        K.fillRoundRect(ctx, PAD + dayW + 14, PAD + 42, bw, 28, 8, p.tagBg);
        K.text(ctx, "LÀM BÙ", PAD + dayW + 26, PAD + 57, { size: 16, family: "BVP ExtraBold", color: p.tagInk, letterSpacing: 2 });
    }
}

function drawIntro(ctx, view, p, top) {
    const fit = K.fitText(ctx, p.intro(view.firstName), { maxWidth: W - PAD * 2 - 120, maxLines: 2, maxSize: 30, minSize: 24, family: "BVP SemiBold" });
    const used = K.drawLines(ctx, fit, PAD, top, { family: "BVP SemiBold", color: p.soft, lineHeight: 1.25 });
    const tag = p.tag(view.isCombo);
    const tw = K.measure(ctx, tag, 18, "BVP ExtraBold", 3) + 28;
    const ty = top + used + 18;
    K.fillRoundRect(ctx, PAD, ty, tw, 38, 8, p.tagBg);
    K.text(ctx, tag, PAD + 14, ty + 20, { size: 18, family: "BVP ExtraBold", color: p.tagInk, letterSpacing: 3 });
    return ty + 38;
}

// Capsule nghiêng: icon tròn bên trái, số thứ tự + tên món bên phải.
// Tên dài thì capsule tự cao lên (tối đa 2-3 dòng)
function capsuleLayout(ctx, dish, w, single, compact = false) {
    const iconD = single ? 120 : 96;
    const textW = w - 40 - iconD - 26 - 50;
    const fit = K.fitText(ctx, dish, {
        maxWidth: textW,
        maxLines: single && !compact ? 3 : 2,
        maxSize: compact ? 64 : single ? 76 : 60,
        minSize: single ? 40 : 34,
        family: "BVP ExtraBold",
    });
    // Chữ hoa có dấu (BÚN, SỐT) cao hơn: chừa khoảng giữa nhãn và tên món theo cỡ chữ
    const labelGap = 22 + Math.round(fit.size * 0.22);
    const textH = labelGap + K.blockHeight(fit, 1.14);
    const h = Math.max(iconD + 44, textH + 56);
    return { fit, h, iconD, labelGap };
}

function drawCapsule(ctx, { cx, cy, w, angle, c, dish, label, layout }) {
    const { fit, h, iconD, labelGap } = layout;
    K.rotated(ctx, cx, cy, angle, () => {
        K.withShadow(ctx, { color: "rgba(0,0,0,0.35)", blur: 30, y: 14 }, () => {
            K.fillRoundRect(ctx, -w / 2, -h / 2, w, h, h / 2 > 90 ? 90 : h / 2, c.bg);
        });
        const ix = -w / 2 + 34;
        K.fillCircle(ctx, ix + iconD / 2, 0, iconD / 2, c.iconBg);
        const is = iconD * 0.62;
        K.drawIcon(ctx, dish, { x: ix + (iconD - is) / 2, y: -is / 2, size: is, color: c.icon });

        const tx = ix + iconD + 26;
        const blockH = labelGap + K.blockHeight(fit, 1.14);
        const top = -blockH / 2;
        K.text(ctx, label, tx, top + 8, { size: 20, family: "BVP ExtraBold", color: c.ink, letterSpacing: 2 });
        K.drawLines(ctx, fit, tx, top + labelGap, { family: "BVP ExtraBold", color: c.ink, lineHeight: 1.14 });
    });
}

// Món ăn kèm: các viên nhỏ 2 cột, viền sáng trên nền tối
function drawSidePills(ctx, sides, p, top) {
    const gap = 16;
    const w = (W - PAD * 2 - gap) / 2;
    sides.forEach((_, i) => {
        const x = PAD + (i % 2) * (w + gap);
        const y = top + Math.floor(i / 2) * 78;
        K.fillRoundRect(ctx, x, y, w, 64, 32, "rgba(255,255,255,0.14)");
        K.strokeRoundRect(ctx, x, y, w, 64, 32, "rgba(255,255,255,0.35)", 2);
    });
    const rows = Math.ceil(sides.length / 2);
    K.drawSideGrid(ctx, sides, { x: PAD + 22, y: top - 7, w: W - PAD * 2 - 40, h: rows * 78, gap: gap + 40, icon: 42, maxSize: 25, color: p.ink });
}

function drawFooter(ctx, view, p, christmas) {
    const f = view.footer;
    const right = W - PAD;
    const maxWidth = 440;
    let label;
    let message;
    if (f.kind === "tomorrow") {
        label = `${p.next} · ${f.label}`;
        message = f.empty ? f.text : f.dishes.join(" + ");
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : christmas ? "CUỐI TUẦN AN LÀNH" : "WEEKEND MODE";
        message = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ nha!" : f.text;
    } else {
        label = p.tet ? "LỜI CHÚC XUÂN" : "ENJOY";
        message = p.tet ? view.tet.wish : christmas ? "Merry Christmas & ngon miệng nhé!" : "Ăn ngon, chiều làm việc hăng say!";
    }
    const fit = K.fitText(ctx, message, { maxWidth, maxLines: 2, maxSize: 30, minSize: 22, family: "BVP ExtraBold" });
    const bh = K.blockHeight(fit, 1.15);
    const bottom = H - PAD;
    K.drawLines(ctx, fit, right, bottom - bh, { family: "BVP ExtraBold", color: p.ink, align: "right", lineHeight: 1.15 });
    K.text(ctx, label, right, bottom - bh - 22, { size: 18, family: "BVP ExtraBold", color: p.muted, align: "right", letterSpacing: 3 });
    return bottom - bh - 40;
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    drawBackground(ctx, p, christmas, view.sides.length > 0);
    drawHeader(ctx, view, p);

    const introBottom = drawIntro(ctx, view, p, view.sides.length ? 262 : 300);
    const footerTop = drawFooter(ctx, view, p, christmas);

    // Vùng capsule: giữa phần giới thiệu và footer
    const zoneTop = introBottom + 30;
    const sidesH = Math.ceil(view.sides.length / 2) * 78;
    const zoneBottom = footerTop - 20 - (sidesH && sidesH + 24);
    const capW = 720;
    if (view.dishes.length === 1) {
        const layout = capsuleLayout(ctx, view.dishes[0], capW + 20, true, sidesH > 0);
        if (sidesH) drawSidePills(ctx, view.sides, p, zoneBottom + 24);
        const cy = Math.min((zoneTop + zoneBottom) / 2, zoneBottom - layout.h / 2 - 20);
        drawCapsule(ctx, { cx: W / 2, cy, w: capW + 20, angle: -3, c: p.capsules[0], dish: view.dishes[0], label: p.tet ? "LỘC HÔM NAY" : christmas ? "MÓN QUÀ" : "MÓN", layout });
    } else {
        const l1 = capsuleLayout(ctx, view.dishes[0], capW, false);
        const l2 = capsuleLayout(ctx, view.dishes[1], capW, false);
        const gap = 26;
        const total = l1.h + l2.h + gap;
        const start = Math.max(zoneTop, (zoneTop + zoneBottom) / 2 - total / 2);
        drawCapsule(ctx, { cx: 40 + capW / 2, cy: start + l1.h / 2, w: capW, angle: -4, c: p.capsules[0], dish: view.dishes[0], label: "01", layout: l1 });
        drawCapsule(ctx, { cx: W - 34 - capW / 2, cy: start + l1.h + gap + l2.h / 2, w: capW, angle: 3, c: p.capsules[1], dish: view.dishes[1], label: "02", layout: l2 });
    }
}

module.exports = { id: "wrapped", title: "Lunch Wrapped", width: W, height: H, draw };
