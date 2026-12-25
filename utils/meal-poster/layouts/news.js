/**
 * Nhật báo 12h (864x1080): trang nhất báo, tít lớn là tên món, "ảnh" minh họa
 * là icon món kèm chú thích, hộp dự báo ngày mai ở chân trang.
 * Combo = tít 2 món nối "sánh đôi cùng" + 2 ảnh; món lẻ = tít lớn + 1 ảnh rộng.
 * Tết: "Nhật Báo Xuân" - giai phẩm báo Tết, viền đỏ góc triện, triện đầu dê, ảnh nền đào / mai.
 * Christmas: "Nhật Báo Giáng Sinh", ấn bản đặc biệt, viền đỏ - xanh, tầm gửi.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const PAD = 48;

const PALETTES = {
    default: {
        bg: "#F3EBD8",
        ink: "#1A1A1A",
        muted: "#4A4A4A",
        accent: "#B91C1C",
        photo: "#E9DFC6",
        ruleTop: "#1A1A1A",
        title: "Nhật Báo Cơm Trưa",
        kicker: "TIN NÓNG",
        joiner: "— sánh đôi cùng —",
        noteBg: "#1A1A1A",
        noteInk: "#F3EBD8",
    },
    christmas: {
        bg: "#FFF6E5",
        ink: "#1A2E22",
        muted: "#4F4A3F",
        accent: "#C8102E",
        photo: "#F3E2C4",
        ruleTop: "#C8102E",
        title: "Nhật Báo Giáng Sinh",
        kicker: "ẤN BẢN ĐẶC BIỆT",
        joiner: "— cùng đón Noel với —",
        noteBg: "#14532D",
        noteInk: "#FFF6E5",
    },
    tet: {
        tet: true,
        bg: "#FFF4DC",
        ink: T.TET.ink,
        muted: "#6B4A3C",
        accent: T.TET.red,
        photos: ["#FBD3DB", "#FFE08A"],
        ruleTop: T.TET.red,
        title: "Nhật Báo Xuân",
        joiner: "— cùng đón xuân với —",
        noteBg: T.TET.red,
        noteInk: "#FFF1D0",
    },
};

const NOTES = {
    default: ["Nghỉ ngơi nhé!", "Đầu tuần nạp năng lượng!", "Ăn no làm khỏe!", "Giữa tuần rồi, cố lên!", "Sắp cuối tuần rồi!", "Thứ 6 vui vẻ!", "Làm bù vất vả rồi!"],
    christmas: ["Giáng sinh an lành!", "Tuần lễ Noel bắt đầu!", "Ấm bụng ngày đông!", "Ho ho ho, ăn thôi!", "Sắp tới Noel rồi!", "Thứ 6 an lành!", "Làm bù mùa lễ hội!"],
};

// Playfair vẽ dấu tiếng Việt chồng trên chữ IN HOA bị lỗi ("SỐT" -> "SÔT"),
// nên tên món viết hoa toàn bộ thì đổi sang viết hoa chữ đầu
function pf(value) {
    const s = String(value ?? "");
    if (s !== s.toLocaleUpperCase("vi-VN")) return s;
    const lower = s.toLocaleLowerCase("vi-VN");
    return lower ? lower[0].toLocaleUpperCase("vi-VN") + lower.slice(1) : lower;
}

function drawMasthead(ctx, view, p, christmas) {
    ctx.fillStyle = p.ruleTop;
    ctx.fillRect(PAD, PAD, W - PAD * 2, 6);
    if (christmas) {
        ctx.fillStyle = X.XMAS.green;
        ctx.fillRect(PAD, PAD + 8, W - PAD * 2, 3);
    }
    const fit = K.fitText(ctx, p.title, { maxWidth: W - PAD * 2 - (christmas ? 140 : p.tet ? 220 : 0), maxLines: 1, maxSize: 74, minSize: 48, family: "PF Black" });
    K.text(ctx, fit.lines[0], W / 2, PAD + 58, { size: fit.size, family: "PF Black", color: p.ink, align: "center" });
    if (christmas) {
        X.drawHolly(ctx, PAD + 34, PAD + 58, 70, { angle: -20 });
        X.drawHolly(ctx, W - PAD - 34, PAD + 58, 70, { angle: 20 });
    }
    if (p.tet) {
        T.drawSprig(ctx, PAD + 58, PAD + 56, 112, { angle: -14 });
        T.drawSprig(ctx, W - PAD - 58, PAD + 56, 112, { kind: "mai", angle: 14 });
    }
    K.line(ctx, PAD, PAD + 106, W - PAD, PAD + 106, p.ink, 2);
    const sub = PAD + 128;
    K.text(ctx, `SỐ RA ${view.weekdayLong.toLocaleUpperCase("vi-VN")} · ${view.dayMonth}/${view.date.getFullYear()}`, PAD, sub, { size: 15, family: "BVP SemiBold", color: p.ink, letterSpacing: 1 });
    K.text(ctx, "VP ABC · HÀ NỘI", W / 2 + 40, sub, { size: 15, family: "BVP SemiBold", color: p.ink, align: "center", letterSpacing: 1 });
    K.text(ctx, view.isMakeup ? "ẤN BẢN LÀM BÙ" : "ẤN BẢN 12:00", W - PAD, sub, { size: 15, family: "BVP SemiBold", color: view.isMakeup ? p.accent : p.ink, align: "right", letterSpacing: 1 });
    K.line(ctx, PAD, PAD + 148, W - PAD, PAD + 148, p.ink, 2);
}

function drawKicker(ctx, view, p) {
    const y = PAD + 186;
    const kicker = p.tet ? `SỐ XUÂN ${view.tet.yearUpper}` : p.kicker;
    const kw = K.measure(ctx, kicker, 17, "BVP ExtraBold", 2) + 24;
    ctx.fillStyle = p.accent;
    ctx.fillRect(PAD, y - 17, kw, 34);
    K.text(ctx, kicker, PAD + 12, y + 1, { size: 17, family: "BVP ExtraBold", color: "#FFFFFF", letterSpacing: 2 });
    K.text(ctx, `Độc quyền cho ${view.name}`, PAD + kw + 14, y + 1, { size: 18, family: "BVP SemiBold", color: p.muted, maxWidth: W - PAD * 2 - kw - 14 });
}

// Tít món, trả về mép dưới
function drawHeadline(ctx, view, p, top) {
    const maxWidth = W - PAD * 2;
    let y = top;
    if (view.isCombo) {
        view.dishes.forEach((dish, i) => {
            const fit = K.fitText(ctx, pf(dish), { maxWidth, maxLines: 2, maxSize: 84, minSize: 44, family: "PF Black" });
            const fitH = K.blockHeight(fit, 1.18);
            const lines = fit.lines;
            ctx.font = K.font(fit.size, "PF Black");
            lines.forEach((l, j) => K.text(ctx, l, W / 2, y + fit.size * 0.55 + j * fit.size * 1.18, { size: fit.size, family: "PF Black", color: p.ink, align: "center" }));
            y += fitH + 8;
            if (i === 0) {
                K.text(ctx, p.joiner, W / 2, y + 20, { size: 28, family: "PF BoldItalic", color: p.accent, align: "center" });
                y += 52;
            }
        });
    } else {
        const fit = K.fitText(ctx, pf(view.dishes[0]), { maxWidth, maxLines: view.sides.length ? 2 : 3, maxSize: 110, minSize: view.sides.length ? 44 : 56, family: "PF Black" });
        fit.lines.forEach((l, j) => K.text(ctx, l, W / 2, y + fit.size * 0.55 + j * fit.size * 1.18, { size: fit.size, family: "PF Black", color: p.ink, align: "center" }));
        y += K.blockHeight(fit, 1.18) + 8;
    }
    return y;
}

// "Ảnh" minh họa: khung + icon + chú thích nghiêng
function drawPhoto(ctx, dish, x, y, w, h, p, iconColor, index = 0) {
    ctx.fillStyle = p.photos ? p.photos[index] : p.photo;
    ctx.fillRect(x, y, w, h - 40);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 42);
    const size = Math.min(w * 0.5, h - 80);
    K.drawIcon(ctx, dish, { x: x + (w - size) / 2, y: y + (h - 40 - size) / 2, size, color: iconColor });
    if (p.tet) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, w - 4, h - 44);
        ctx.clip();
        T.drawBranch(ctx, x + w + 6, y - 4, w * 0.36, { angle: 158, bend: -24, kind: index ? "mai" : "dao", seed: `news-${index}`, flower: 15 });
        ctx.restore();
    }
    K.text(ctx, pf(dish), x, y + h - 16, { size: 18, family: "PF BoldItalic", color: p.muted, maxWidth: w });
}

function drawNote(ctx, view, x, y, w, h, p, christmas) {
    ctx.fillStyle = p.noteBg;
    ctx.fillRect(x, y, w, h - 40);
    if (view.sides.length) {
        const lineH = Math.min(74, (h - 40 - 72) / view.sides.length);
        const listTop = y + 58 + (h - 40 - 72 - lineH * view.sides.length) / 2;
        for (let i = 1; i < view.sides.length; i++) K.line(ctx, x + 24, listTop + i * lineH, x + w - 24, listTop + i * lineH, "rgba(255,255,255,0.28)", 1.5);
        K.drawSideGrid(ctx, view.sides.map((s) => ({ ...s, name: pf(s.name) })), { x: x + 24, y: listTop, w: w - 48, h: lineH * view.sides.length, cols: 1, icon: Math.min(46, lineH - 12), maxSize: 28, family: "PF Black", color: p.noteInk });
    }
    K.text(ctx, view.sides.length ? "CÙNG LÊN MÂM" : p.tet ? "LỜI CHÚC XUÂN" : christmas ? "LỜI CHÚC NOEL" : "LỜI NHẮN HÔM NAY", x + 24, y + 36, { size: 15, family: "BVP ExtraBold", color: p.noteInk, letterSpacing: 2 });
    if (view.sides.length) return;
    const fit = K.fitText(ctx, p.tet ? view.tet.short : (christmas ? NOTES.christmas : NOTES.default)[view.weekday], { maxWidth: w - 48, maxLines: 3, maxSize: 40, minSize: 24, family: "PF Black" });
    K.drawLines(ctx, fit, x + 24, y + 62, { family: "PF Black", color: p.noteInk, lineHeight: 1.1 });
    if (christmas) X.drawSnowflake(ctx, x + w - 46, y + h - 86, 44, "rgba(255,246,229,0.5)");
    if (p.tet) T.drawYearSeal(ctx, x + w - 82, y + h - 122, 62, { isGoatYear: view.tet.isGoatYear, bg: T.TET.redDark });
}

function drawBottom(ctx, view, p, christmas, y) {
    const h = 104;
    const half = (W - PAD * 2) / 2;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(PAD + 1, y, W - PAD * 2 - 2, h);
    ctx.fillStyle = p.tet ? T.TET.red : christmas ? X.XMAS.red : p.ink;
    ctx.fillRect(PAD + half, y, half, h);

    const f = view.footer;
    let label = "BẢN TIN KẾT";
    let value = p.tet ? view.tet.wish : "Chúc bạn ăn ngon miệng!";
    if (f.kind === "tomorrow") {
        label = `DỰ BÁO NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "TIN CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    }
    K.text(ctx, label, PAD + 20, y + 28, { size: 15, family: "BVP ExtraBold", color: p.ink, letterSpacing: 2, maxWidth: half - 40 });
    const fit = K.fitText(ctx, pf(value), { maxWidth: half - 40, maxLines: 2, maxSize: 24, minSize: 16, family: "PF Black" });
    K.drawLines(ctx, fit, PAD + 20, y + 44, { family: "PF Black", color: p.ink, lineHeight: 1.12 });

    const rx = PAD + half + 20;
    K.text(ctx, "PHÓNG VIÊN", rx, y + 28, { size: 15, family: "BVP ExtraBold", color: "#FFFFFF", letterSpacing: 2 });
    const nameFit = K.fitText(ctx, `Bot ABC · cho ${view.firstName}`, { maxWidth: half - 40, maxLines: 2, maxSize: 24, minSize: 16, family: "PF Black" });
    K.drawLines(ctx, nameFit, rx, y + 44, { family: "PF Black", color: "#FFFFFF", lineHeight: 1.12 });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) {
        // Viền kép đỏ - xanh quanh trang
        ctx.strokeStyle = X.XMAS.red;
        ctx.lineWidth = 8;
        ctx.strokeRect(14, 14, W - 28, H - 28);
        ctx.strokeStyle = X.XMAS.green;
        ctx.lineWidth = 3;
        ctx.strokeRect(26, 26, W - 52, H - 52);
    }

    if (p.tet) {
        ctx.strokeStyle = T.TET.red;
        ctx.lineWidth = 6;
        ctx.strokeRect(14, 14, W - 28, H - 28);
        ctx.strokeStyle = T.TET.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, W - 48, H - 48);
    }

    drawMasthead(ctx, view, p, christmas);
    drawKicker(ctx, view, p);
    const headBottom = drawHeadline(ctx, view, p, PAD + 222);

    const bottomY = H - PAD - 104;
    const rowTop = headBottom + 18;
    K.line(ctx, PAD, rowTop, W - PAD, rowTop, p.ink, 2);
    const rowY = rowTop + 22;
    const rowH = bottomY - 24 - rowY;
    const colW = (W - PAD * 2 - 28) / 2;
    const iconColors = p.tet ? ["#8E1F45", "#7A3B00"] : christmas ? [X.XMAS.green, X.XMAS.red] : [p.ink, p.ink];
    if (view.isCombo) {
        view.dishes.forEach((dish, i) => drawPhoto(ctx, dish, PAD + i * (colW + 28), rowY, colW, rowH, p, iconColors[i], i));
    } else {
        drawPhoto(ctx, view.dishes[0], PAD, rowY, colW, rowH, p, iconColors[0]);
        drawNote(ctx, view, PAD + colW + 28, rowY, colW, rowH, p, christmas);
    }
    drawBottom(ctx, view, p, christmas, bottomY);
}

module.exports = { id: "news", title: "Nhật báo 12h", width: W, height: H, draw };
