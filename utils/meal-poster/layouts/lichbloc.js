/**
 * Lịch bloc (864x1080): quyển lịch xé treo tường - số ngày thật to, ngày âm lịch,
 * món hôm nay in trên tờ lịch, dòng cuối tờ là món ngày mai.
 * Christmas: bìa lịch xanh thông, tuyết đọng, tầm gửi.
 * Tết: bìa đỏ son in trống đồng, cành đào / mai, ruy băng đếm ngược tới mùng 1.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const PX = 82; // mép trái tờ lịch
const PW = W - PX * 2;
const PAGE_TOP = 178;
const PAGE_BOTTOM = 1006;
const IN = 48; // lề trong tờ lịch
const CX = W / 2;
const SPLIT_Y = 566; // đường xé giữa phần ngày và phần món

const PALETTES = {
    default: {
        bg: "#DDE7E4",
        cover: "#1F5C57",
        coverInk: "#F4F1E6",
        spine: "#17443F",
        paper: "#FFFDF6",
        ink: "#22302E",
        muted: "#6A7774",
        rule: "#C9D2CC",
        accent: "#D2542B",
        day: "#1F5C57",
        kicker: "HÔM NAY ĂN",
        title: "LỊCH CƠM TRƯA",
        footBg: "#EAF0EC",
    },
    christmas: {
        bg: "#A9182B",
        cover: "#14532D",
        coverInk: "#FFF6E5",
        spine: "#0D3A1F",
        paper: "#FFFCF4",
        ink: "#1A2E22",
        muted: "#6B6558",
        rule: "#E0D2B8",
        accent: X.XMAS.red,
        day: X.XMAS.red,
        kicker: "QUÀ TRƯA HÔM NAY",
        title: "LỊCH CƠM GIÁNG SINH",
        footBg: "#F3EBDA",
    },
    tet: {
        tet: true,
        bg: "#FBE3B4",
        cover: "#C62022",
        coverInk: "#FFE9B0",
        spine: "#8C1218",
        paper: "#FFFBF0",
        ink: T.TET.ink,
        muted: "#80604F",
        rule: "#EBCDB0",
        accent: T.TET.red,
        day: T.TET.red,
        kicker: "LỘC TRƯA HÔM NAY",
        title: "LỊCH CƠM NGÀY XUÂN",
        footBg: "#FFEFD0",
    },
};

function drawCover(ctx, p, christmas) {
    K.withShadow(ctx, { color: "rgba(40,20,10,0.3)", blur: 40, y: 20 }, () => {
        K.fillRoundRect(ctx, PX - 26, 74, PW + 52, H - 110, 20, p.cover);
    });
    if (p.tet) {
        ctx.save();
        K.roundRectPath(ctx, PX - 26, 74, PW + 52, H - 110, 20);
        ctx.clip();
        T.drawBronzeDrum(ctx, CX, 122, 330, { color: "#FFD27A", alpha: 0.28 });
        ctx.restore();
    }
    // Đinh treo + dây
    K.line(ctx, CX - 90, 76, CX, 26, p.spine, 5);
    K.line(ctx, CX + 90, 76, CX, 26, p.spine, 5);
    K.fillCircle(ctx, CX, 26, 11, p.accent);
    K.fillCircle(ctx, CX - 3, 23, 3.5, "rgba(255,255,255,0.7)");
    K.text(ctx, p.title, CX, 124, { size: 36, family: "BVP ExtraBold", color: p.coverInk, align: "center", letterSpacing: 6 });
    if (christmas) {
        X.drawSnowCap(ctx, PX - 18, 76, PW + 36, { depth: 24, seed: "lichbloc" });
        X.drawHolly(ctx, PX + 6, 120, 92, { angle: -18 });
        X.drawHolly(ctx, W - PX - 6, 120, 92, { angle: 18 });
    }
}

function drawPages(ctx, p) {
    // Các tờ phía sau lệch dần cho có độ dày
    for (let i = 4; i >= 1; i--) {
        K.fillRoundRect(ctx, PX + i, PAGE_TOP, PW - i * 2, PAGE_BOTTOM - PAGE_TOP + i * 5, 4, i % 2 ? "#E9DFCB" : "#F7F0E0");
    }
    K.withShadow(ctx, { color: "rgba(0,0,0,0.18)", blur: 10, y: 3 }, () => {
        ctx.fillStyle = p.paper;
        ctx.fillRect(PX, PAGE_TOP, PW, PAGE_BOTTOM - PAGE_TOP);
    });
    // Gáy kẹp + đinh ghim + mép xé
    ctx.fillStyle = p.spine;
    ctx.fillRect(PX - 8, PAGE_TOP - 16, PW + 16, 34);
    for (const x of [PX + 90, W - PX - 90]) {
        K.fillCircle(ctx, x, PAGE_TOP + 1, 9, "#D9D3C4");
        K.fillCircle(ctx, x - 2, PAGE_TOP - 1, 3, "#FFFFFF");
    }
    K.line(ctx, PX + 8, PAGE_TOP + 27, W - PX - 8, PAGE_TOP + 27, p.rule, 2, [2, 8]);
}

function drawDate(ctx, view, p, christmas) {
    const [day, month] = view.dayMonth.split("/");
    K.text(ctx, `THÁNG ${Number(month)}`, PX + IN, 240, { size: 28, family: "BVP ExtraBold", color: p.accent, letterSpacing: 3 });
    K.text(ctx, String(view.date.getFullYear()), W - PX - IN, 240, { size: 28, family: "BVP ExtraBold", color: p.accent, align: "right", letterSpacing: 3 });
    K.text(ctx, String(Number(day)), CX, 350, { size: 256, family: "BVP ExtraBold", color: p.day, align: "center", letterSpacing: -10 });
    if (christmas) {
        X.drawSnowflake(ctx, PX + 108, 366, 96, "#CFE3D6", 6);
        X.drawSnowflake(ctx, W - PX - 108, 366, 96, "#CFE3D6", 6);
    }

    const weekday = view.weekdayLong.toLocaleUpperCase("vi-VN") + (view.isMakeup ? " · LÀM BÙ" : "");
    K.text(ctx, weekday, CX, 476, { size: 32, family: "BVP ExtraBold", color: p.ink, align: "center", letterSpacing: 5 });
    K.text(ctx, `Âm lịch: ${view.tet.lunarText}`, CX, 515, { size: 22, family: "BVP SemiBold", color: p.muted, align: "center" });
}

// Ruy băng đếm ngược tới Tết, vắt chéo góc phải tờ lịch
function drawCountdown(ctx, view, p) {
    const { before, daysLeft, lunar } = view.tet;
    const isTetDay = !before && lunar.month === 1 && lunar.day <= 10;
    const big = before ? String(daysLeft) : isTetDay ? `Mùng ${lunar.day}` : "Xuân";
    const small = before ? ["NGÀY NỮA", "LÀ TẾT"] : isTetDay ? ["THÁNG", "GIÊNG"] : ["AN", "KHANG"];
    const x = W - PX - 88;
    const y = 366;
    T.drawBlossom(ctx, x, y, 104, { kind: "mai", angle: 0.2 });
    K.fillCircle(ctx, x, y, 62, p.accent);
    K.strokeCircle(ctx, x, y, 56, "#FFD98A", 2);
    const fit = K.fitText(ctx, big, { maxWidth: 88, maxLines: 1, maxSize: 50, minSize: 18, family: "BVP ExtraBold" });
    K.text(ctx, big, x, y - 14, { size: fit.size, family: "BVP ExtraBold", color: "#FFF1D0", align: "center" });
    small.forEach((l, i) => K.text(ctx, l, x, y + 18 + i * 16, { size: 13, family: "BVP ExtraBold", color: "#FFD98A", align: "center" }));
}

function drawDishes(ctx, view, p, christmas) {
    K.line(ctx, PX + IN, SPLIT_Y, W - PX - IN, SPLIT_Y, p.rule, 2);
    const kw = K.measure(ctx, p.kicker, 17, "BVP ExtraBold", 3) + 36;
    K.fillRoundRect(ctx, CX - kw / 2, SPLIT_Y - 17, kw, 34, 17, p.accent);
    K.text(ctx, p.kicker, CX, SPLIT_Y + 1, { size: 17, family: "BVP ExtraBold", color: "#FFFFFF", align: "center", letterSpacing: 3 });

    const top = SPLIT_Y + 30;
    const compact = view.sides.length > 0;
    const sidesRows = Math.ceil(view.sides.length / 2);
    const sidesH = Math.min(130, sidesRows * 58);
    const bottom = compact ? 876 - sidesH - 14 : 876;
    if (compact) {
        K.line(ctx, PX + IN, bottom + 4, W - PX - IN, bottom + 4, p.rule, 2, [3, 9]);
        K.drawSideGrid(ctx, view.sides, { x: PX + IN, y: bottom + 12, w: PW - IN * 2, h: sidesH, icon: 42, maxSize: 25, color: p.ink, iconColor: p.accent });
    }
    const single = view.dishes.length === 1;
    const icon = compact ? 92 : single ? 104 : 72;
    const gap = 26;
    const maxWidth = PW - IN * 2 - icon - gap;
    const rows = view.dishes.map((dish) => {
        const fit = K.fitText(ctx, dish, { maxWidth, maxLines: 2, maxSize: compact ? 60 : single ? 78 : 54, minSize: 28, family: "BVP ExtraBold" });
        const textH = K.blockHeight(fit, 1.12);
        return { dish, fit, textH, h: Math.max(textH, icon) };
    });
    const between = 30;
    const total = rows.reduce((sum, r) => sum + r.h, 0) + (rows.length - 1) * between;
    let y = top + (bottom - top - total) / 2;
    const iconColors = p.tet ? [T.TET.red, "#B86A00"] : christmas ? [X.XMAS.green, X.XMAS.red] : [p.day, p.accent];
    rows.forEach((r, i) => {
        const x = PX + IN;
        K.drawIcon(ctx, r.dish, { x, y: y + (r.h - icon) / 2, size: icon, color: iconColors[i] });
        K.drawLines(ctx, r.fit, x + icon + gap, y + (r.h - r.textH) / 2, { family: "BVP ExtraBold", color: p.ink, lineHeight: 1.12 });
        y += r.h + between;
        if (i < rows.length - 1) K.line(ctx, x + icon + gap, y - between / 2, W - PX - IN, y - between / 2, p.rule, 2, [3, 9]);
    });
}

function drawFooter(ctx, view, p, christmas) {
    const f = view.footer;
    let label = "NHẮN NHỦ";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh an lành, ăn ngon nhé!" : "Ăn ngon, chiều làm việc tốt nhé!";
    if (f.kind === "tomorrow") {
        label = `TỜ NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    }
    ctx.fillStyle = p.footBg;
    ctx.fillRect(PX, 888, PW, PAGE_BOTTOM - 888);
    const nameW = 200;
    const x = PX + IN;
    const nx = W - PX - IN;
    const maxWidth = PW - IN * 2 - nameW - 30;
    K.text(ctx, label, x, 916, { size: 15, family: "BVP ExtraBold", color: p.accent, letterSpacing: 2, maxWidth });
    const fit = K.fitText(ctx, value, { maxWidth, maxLines: 2, maxSize: 25, minSize: 18, family: "BVP Bold" });
    K.drawLines(ctx, fit, x, 934 + (54 - K.blockHeight(fit, 1.15)) / 2, { family: "BVP Bold", color: p.ink, lineHeight: 1.15 });
    K.line(ctx, nx - nameW - 14, 908, nx - nameW - 14, 986, p.rule, 2);
    K.text(ctx, "LỊCH CỦA", nx, 916, { size: 15, family: "BVP ExtraBold", color: p.accent, align: "right", letterSpacing: 2 });
    const nameFit = K.fitText(ctx, view.name, { maxWidth: nameW, maxLines: 2, maxSize: 23, minSize: 17, family: "BVP Bold" });
    K.drawLines(ctx, nameFit, nx, 934 + (54 - K.blockHeight(nameFit, 1.15)) / 2, { family: "BVP Bold", color: p.ink, align: "right", lineHeight: 1.15 });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) X.drawSnowfall(ctx, W, H, { count: 80, seed: "lichbloc", color: "rgba(255,255,255,0.5)" });
    if (p.tet) T.drawPetals(ctx, [0, 0, W, H], { count: 50, seed: "lichbloc", alpha: 1, max: 18 });

    drawCover(ctx, p, christmas);
    drawPages(ctx, p);
    drawDate(ctx, view, p, christmas);
    if (p.tet) drawCountdown(ctx, view, p);
    drawDishes(ctx, view, p, christmas);
    drawFooter(ctx, view, p, christmas);

    if (p.tet) {
        T.drawBranch(ctx, -14, 250, 235, { angle: 30, bend: 46, seed: "lichbloc-1", flower: 23 });
        T.drawSprig(ctx, W - 58, H - 52, 130, { kind: "mai", angle: 150 });
    }
}

module.exports = { id: "lichbloc", title: "Lịch bloc", width: W, height: H, draw };
