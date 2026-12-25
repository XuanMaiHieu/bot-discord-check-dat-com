/**
 * Hóa đơn bếp (864x1080): tờ bill giấy nhiệt răng cưa trên nền tối, mỗi món
 * là 1 dòng hàng đánh số, dấu mộc "ĐÃ LÊN MÂM", mã vạch, ô "dự kiến ngày mai".
 * Tết: nền vàng mai, cành đào hai góc, dấu mộc đỏ, dây pháo treo cạnh bill.
 * Christmas: nền xanh thông có tuyết, bill "BẾP NOEL", dấu mộc đỏ MERRY CHRISTMAS, tầm gửi.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 864;
const H = 1080;
const PAPER_W = 640;
const PAD_X = 48;
const INNER = PAPER_W - PAD_X * 2;
const TEETH = 18;

const PALETTES = {
    default: {
        bg: "#2B2B33",
        paper: "#FFF9E8",
        ink: "#18181B",
        muted: "#52525B",
        rule: "#A1A1AA",
        number: "#D93A22",
        boxBg: "#18181B",
        boxLabel: "#D4D4D8",
        boxInk: "#FFF9E8",
        stamp: "#15803D",
        barcode: "#18181B",
    },
    christmas: {
        bg: "#0F3D24",
        paper: "#FFF6E5",
        ink: "#1A1A1A",
        muted: "#5A4A3A",
        rule: "#C9A27A",
        number: X.XMAS.red,
        boxBg: X.XMAS.red,
        boxLabel: "#FFD9DF",
        boxInk: "#FFFFFF",
        stamp: X.XMAS.red,
        barcode: "#14532D",
    },
    tet: {
        tet: true,
        bg: "#F5B326",
        paper: "#FFF8EA",
        ink: T.TET.ink,
        muted: "#7A5240",
        rule: "#DDA98A",
        number: T.TET.red,
        boxBg: T.TET.red,
        boxLabel: "#FFDDB0",
        boxInk: "#FFF6E3",
        stamp: T.TET.red,
        barcode: T.TET.redDark,
    },
};

// Dòng "lời nhắn" trên bill, theo thứ
const NOTES = {
    default: ["NGHỈ NGƠI NHÉ", "ĐẦU TUẦN NO BỤNG", "ĂN NO LÀM KHỎE", "GIỮA TUẦN CỐ LÊN", "SẮP CUỐI TUẦN", "THỨ 6 VUI VẺ", "LÀM BÙ VẤT VẢ"],
    christmas: ["GIÁNG SINH AN LÀNH", "TUẦN LỄ NOEL", "ẤM BỤNG NGÀY ĐÔNG", "HO HO HO", "SẮP TỚI NOEL", "THỨ 6 AN LÀNH", "LÀM BÙ MÙA LỄ"],
};

// Mép răng cưa: dir = 1 răng nhọn hướng lên (mép trên), -1 hướng xuống (mép dưới)
function zigzag(ctx, y, color, dir) {
    ctx.beginPath();
    const base = dir === 1 ? y + TEETH : y;
    ctx.moveTo(0, base);
    for (let x = 0; x <= PAPER_W; x += 20) {
        const tip = (x / 20) % 2 === 1;
        ctx.lineTo(x, tip ? (dir === 1 ? y : y + TEETH) : base);
    }
    ctx.lineTo(PAPER_W, base);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

function dashed(ctx, y, p) {
    K.line(ctx, PAD_X, y, PAD_X + INNER, y, p.rule, 3, [10, 8]);
}

// 1 dòng 2 cột kiểu bill (trái - phải), y = giữa dòng
function row(ctx, left, right, y, p, { size = 20, family = "JBM Medium" } = {}) {
    K.text(ctx, left, PAD_X, y, { size, family, color: p.ink });
    const leftW = K.measure(ctx, left, size, family);
    K.text(ctx, right, PAD_X + INNER, y, { size, family, color: p.ink, align: "right", maxWidth: INNER - leftW - 24 });
}

/**
 * Vẽ (hoặc chỉ đo khi paint = false) phần thân bill, gốc tọa độ = góc trên trái tờ giấy.
 * @returns {number} chiều cao thân bill (không tính răng cưa)
 */
function body(ctx, view, p, christmas, paint) {
    let y = 30;
    const draw = (fn) => paint && fn();

    // Đầu bill
    const title = p.tet ? "*** BẾP XUÂN VP ABC ***" : christmas ? "*** BẾP NOEL VP ABC ***" : "*** BẾP VP ABC ***";
    draw(() => K.text(ctx, title, PAPER_W / 2, y + 16, { size: 28, family: "JBM ExtraBold", color: p.ink, align: "center", letterSpacing: 2 }));
    y += 48;
    const [dd, mm] = view.dayMonth.split("/");
    const sub = `ĐƠN #${dd}${mm}-${view.weekdayShort} · 12:00` + (view.isMakeup ? " · LÀM BÙ" : "");
    draw(() => K.text(ctx, sub, PAPER_W / 2, y, { size: 18, family: "JBM Medium", color: p.muted, align: "center" }));
    y += 40;
    draw(() => {
        const dateText = `${view.weekdayShort} ${view.dayMonth}`;
        const dateW = K.measure(ctx, dateText, 20, "JBM Medium");
        K.text(ctx, "KHÁCH:", PAD_X, y, { size: 20, family: "JBM Medium", color: p.ink });
        const labelW = K.measure(ctx, "KHÁCH: ", 20, "JBM Medium");
        K.text(ctx, view.name.toLocaleUpperCase("vi-VN"), PAD_X + labelW, y, { size: 20, family: "JBM ExtraBold", color: p.ink, maxWidth: INNER - labelW - dateW - 20 });
        K.text(ctx, dateText, PAD_X + INNER, y, { size: 20, family: "JBM Medium", color: p.ink, align: "right" });
    });
    y += 30;
    draw(() => dashed(ctx, y, p));
    y += 28;

    // Các món: số thứ tự - tên món - icon
    const single = view.dishes.length === 1;
    const iconSize = single ? 80 : 64;
    const numW = single ? 0 : 50;
    const nameW = INNER - numW - iconSize - 16;
    view.dishes.forEach((dish, i) => {
        const fit = K.fitText(ctx, dish, { maxWidth: nameW, maxLines: 2, maxSize: single ? 56 : 44, minSize: 28, family: "BVP ExtraBold" });
        const textH = K.blockHeight(fit, 1.08);
        const rowH = Math.max(textH, iconSize);
        draw(() => {
            if (!single) K.text(ctx, `0${i + 1}`, PAD_X, y + rowH / 2, { size: 26, family: "JBM ExtraBold", color: p.number });
            K.drawLines(ctx, fit, PAD_X + numW, y + (rowH - textH) / 2, { family: "BVP ExtraBold", color: p.ink, lineHeight: 1.08 });
            K.drawIcon(ctx, dish, { x: PAD_X + INNER - iconSize, y: y + (rowH - iconSize) / 2, size: iconSize, color: p.tet ? [T.TET.red, "#B86A00"][i] : christmas ? (i === 0 ? X.XMAS.green : X.XMAS.redDark) : p.ink });
        });
        y += rowH + 20;
    });
    // Món ăn kèm: mỗi món 1 dòng như bill
    if (view.sides.length) {
        y += 14;
        for (const side of view.sides) {
            draw(() => {
                row(ctx, `+ ${side.name}`, "x1", y, p, { size: 22, family: "JBM Medium" });
            });
            y += 34;
        }
        y -= 8;
    }
    y += 4;
    draw(() => dashed(ctx, y, p));
    y += 34;

    // Tổng kết
    draw(() => row(ctx, "SỐ LƯỢNG", single ? (view.sides.length ? `1 MÓN CHÍNH · ${view.sides.length} MÓN KÈM` : "1 MÓN · 1 SUẤT") : "2 MÓN · 1 SUẤT", y, p));
    y += 34;
    draw(() => row(ctx, "LỜI NHẮN", p.tet ? view.tet.short.toLocaleUpperCase("vi-VN") : NOTES[christmas ? "christmas" : "default"][view.weekday], y, p));
    y += 40;
    draw(() => row(ctx, "THÀNH TIỀN", p.tet ? "CẢ NĂM NO ĐỦ" : christmas ? "MỘT MÙA ẤM NO" : "MỘT BỤNG NO", y, p, { size: 24, family: "JBM ExtraBold" }));
    y += 30;
    draw(() => dashed(ctx, y, p));
    y += 22;

    // Ô dự kiến ngày mai / lời chúc cuối tuần
    const f = view.footer;
    if (f.kind !== "none") {
        const label = f.kind === "tomorrow" ? `DỰ KIẾN NGÀY MAI · ${f.label}` : p.tet ? "LỜI CHÚC XUÂN" : christmas ? "CHÚC CUỐI TUẦN AN LÀNH" : "HẸN GẶP LẠI THỨ 2";
        const value = p.tet && f.kind === "weekend" ? view.tet.weekend : f.text;
        const fit = K.fitText(ctx, value, { maxWidth: INNER - 40, maxLines: 2, maxSize: 26, minSize: 20, family: "BVP Bold" });
        const boxH = 16 + 22 + 8 + K.blockHeight(fit, 1.15) + 18;
        draw(() => {
            ctx.fillStyle = p.boxBg;
            ctx.fillRect(PAD_X, y, INNER, boxH);
            K.text(ctx, label, PAD_X + 20, y + 16 + 11, { size: 16, family: "JBM Medium", color: p.boxLabel, letterSpacing: 1, maxWidth: INNER - 40 });
            K.drawLines(ctx, fit, PAD_X + 20, y + 16 + 22 + 8, { family: "BVP Bold", color: p.boxInk, lineHeight: 1.15 });
        });
        y += boxH + 22;
    }

    draw(() => K.drawBarcode(ctx, PAD_X, y, INNER, 56, p.barcode, `receipt-${view.dayMonth}`));
    y += 56 + 30;
    const thanks = p.tet ? `Xuân ${view.tet.yearName} — ngon miệng nhé!` : christmas ? "Merry Christmas — ngon miệng nhé!" : "Cảm ơn quý khách — ngon miệng nhé!";
    draw(() => K.text(ctx, thanks, PAPER_W / 2, y, { size: 18, family: "JBM Medium", color: p.muted, align: "center" }));
    y += 34;
    return y;
}

// Dấu mộc 2 viền, (x, y) = tâm
function stamp(ctx, label, x, y, angle, color, paper) {
    K.rotated(ctx, x, y, angle, () => {
        const w = K.measure(ctx, label, 26, "JBM ExtraBold", 3) + 44;
        const h = 62;
        ctx.fillStyle = paper;
        ctx.globalAlpha = 0.92;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.lineWidth = 2;
        ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
        K.text(ctx, label, 0, 1, { size: 26, family: "JBM ExtraBold", color, align: "center", letterSpacing: 3 });
    });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 90, seed: "receipt", color: "rgba(255,255,255,0.55)" });
        X.drawSnowflakes(ctx, W, H, { count: 6, seed: "receipt-f", color: "rgba(255,255,255,0.22)", minSize: 30, maxSize: 70 });
    }

    if (p.tet) {
        T.drawBranch(ctx, -10, 40, 330, { angle: 25, bend: 40, seed: "receipt-1", flower: 26 });
        T.drawBranch(ctx, W + 10, H - 30, 330, { angle: 205, bend: 40, seed: "receipt-2", flower: 26 });
        T.drawPetals(ctx, [0, 0, W, H], { count: 40, seed: "receipt", alpha: 0.9 });
    }

    const bodyH = body(ctx, view, p, christmas, false);
    const totalH = bodyH + TEETH * 2;
    const left = (W - PAPER_W) / 2;
    const top = Math.max(60, (H - totalH) / 2 + 16);

    K.rotated(ctx, W / 2, H / 2, -1.2, () => {
        ctx.translate(left - W / 2, top - H / 2);
        K.withShadow(ctx, { color: "rgba(0,0,0,0.35)", blur: 30, y: 14 }, () => {
            ctx.fillStyle = p.paper;
            ctx.fillRect(0, TEETH - 1, PAPER_W, bodyH + 2);
        });
        zigzag(ctx, 0, p.paper, 1);
        zigzag(ctx, TEETH + bodyH, p.paper, -1);
        ctx.translate(0, TEETH);
        body(ctx, view, p, christmas, true);
        ctx.translate(0, -TEETH);
        if (christmas) {
            X.drawHolly(ctx, 40, TEETH + 10, 70, { angle: -25 });
            stamp(ctx, "MERRY XMAS", PAPER_W - 60, -8, -10, p.stamp, p.paper);
        } else if (p.tet) {
            stamp(ctx, view.tet.before ? "SẮM TẾT" : "KHAI XUÂN", PAPER_W - 60, -8, -10, p.stamp, p.paper);
            T.drawFirecrackers(ctx, PAPER_W + 48, 220, { n: 9, size: 40 });
        } else {
            stamp(ctx, "ĐÃ LÊN MÂM", PAPER_W - 60, -8, -10, p.stamp, p.paper);
        }
    });
}

module.exports = { id: "receipt", title: "Hóa đơn bếp", width: W, height: H, draw };
