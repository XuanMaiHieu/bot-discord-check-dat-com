/**
 * Bistro Editorial (864x1080): thực đơn nhà hàng, khung viền kép, tên món
 * Playfair căn giữa, combo nối bằng chữ "&" lớn màu nhấn.
 * Christmas: nền đỏ rượu vang, "MENU DE NOËL", tầm gửi 2 góc, sao vàng, bông tuyết mờ.
 */
const K = require("../kit");
const X = require("../christmas");

const W = 864;
const H = 1080;
const OUTER = 32; // khung ngoài cách mép
const INNER = 46; // khung trong cách mép
const CONTENT_X = 104;
const CONTENT_W = W - CONTENT_X * 2;

const PALETTES = {
    default: { bg: "#162B24", ink: "#F5EFE6", accent: "#E0A43A", muted: "#C9C1B2", rule: "#8C7340", kicker: "MENU DU JOUR · VP ABC" },
    christmas: { bg: "#6E0F1D", ink: "#FFF4E2", accent: "#E9BE5A", muted: "#E7CFC6", rule: "#B88A3A", kicker: "MENU DE NOËL · VP ABC" },
};

const WEEKDAY_WORDS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// Đường kẻ - hình thoi - đường kẻ
function ornament(ctx, cx, y, color) {
    K.line(ctx, cx - 100, y, cx - 20, y, color, 1.5);
    K.line(ctx, cx + 20, y, cx + 100, y, color, 1.5);
    K.rotated(ctx, cx, y, 45, () => {
        ctx.fillStyle = color;
        ctx.fillRect(-6, -6, 12, 12);
    });
}

function frame(ctx, p) {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(OUTER, OUTER, W - OUTER * 2, H - OUTER * 2);
    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(INNER, INNER, W - INNER * 2, H - INNER * 2);
}

// Khối tên món ở giữa: đo trước rồi căn giữa trong vùng (top, bottom)
function dishBlock(ctx, view, p, top, bottom) {
    const cx = W / 2;
    const blocks = [];
    if (view.dishes.length === 1) {
        blocks.push({ kind: "kicker", text: "Món đặc biệt hôm nay", size: 28, h: 50 });
        const fit = K.fitText(ctx, view.dishes[0], { maxWidth: CONTENT_W, maxLines: 3, maxSize: 104, minSize: 52, family: "PF Black" });
        blocks.push({ kind: "dish", fit, h: K.blockHeight(fit, 1.05) });
    } else {
        view.dishes.forEach((dish, i) => {
            const fit = K.fitText(ctx, dish, { maxWidth: CONTENT_W, maxLines: 2, maxSize: 84, minSize: 44, family: "PF Black" });
            blocks.push({ kind: "dish", fit, h: K.blockHeight(fit, 1.05) });
            if (i === 0) blocks.push({ kind: "amp", h: 150 });
        });
    }
    const total = blocks.reduce((sum, b) => sum + b.h, 0);
    let y = top + (bottom - top - total) / 2;
    for (const b of blocks) {
        if (b.kind === "kicker") {
            K.text(ctx, b.text, cx, y + b.h / 2 - 6, { size: b.size, family: "PF BoldItalic", color: p.accent, align: "center" });
        } else if (b.kind === "amp") {
            K.text(ctx, "&", cx, y + b.h / 2 + 8, { size: 140, family: "PF BlackItalic", color: p.accent, align: "center" });
        } else {
            K.drawLines(ctx, b.fit, cx, y, { family: "PF Black", color: p.ink, align: "center", lineHeight: 1.05 });
        }
        y += b.h;
    }
}

function footer(ctx, view, p, christmas) {
    const f = view.footer;
    let label;
    let value;
    if (f.kind === "tomorrow") {
        label = `BẾP GỢI Ý NGÀY MAI · ${f.label}`;
        value = f.empty ? f.text : f.dishes.join(" & ");
    } else if (f.kind === "weekend") {
        label = christmas ? "LỜI CHÚC GIÁNG SINH" : "LỜI CHÚC CUỐI TUẦN";
        value = christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    } else {
        label = "BON APPÉTIT";
        value = "Chúc ngon miệng!";
    }
    const y = H - INNER - 150;
    K.line(ctx, CONTENT_X - 30, y, W - CONTENT_X + 30, y, p.rule, 1);
    K.text(ctx, label, W / 2, y + 36, { size: 16, family: "BVP SemiBold", color: p.accent, align: "center", letterSpacing: 4, maxWidth: CONTENT_W + 40 });
    const fit = K.fitText(ctx, value, { maxWidth: CONTENT_W + 20, maxLines: 2, maxSize: 30, minSize: 20, family: "PF BoldItalic" });
    const h = K.blockHeight(fit, 1.15);
    K.drawLines(ctx, fit, W / 2, y + 60 + (60 - h) / 2, { family: "PF BoldItalic", color: p.ink, align: "center", lineHeight: 1.15 });
}

function christmasDecor(ctx, p) {
    X.drawSnowflakes(ctx, W, H, { count: 8, seed: "bistro", color: "rgba(255,244,226,0.07)", minSize: 40, maxSize: 90, area: [60, 280, W - 120, 560] });
    X.drawSnowfall(ctx, W, H, { count: 50, seed: "bistro-s", color: "rgba(255,244,226,0.22)", minR: 1.5, maxR: 3.5 });
    X.drawHolly(ctx, OUTER + 46, OUTER + 46, 80, { angle: -40, leaf: "#2E8B57" });
    X.drawHolly(ctx, W - OUTER - 46, OUTER + 46, 80, { angle: 40, leaf: "#2E8B57" });
    const rand = K.seededRandom("bistro-stars");
    for (let i = 0; i < 6; i++) {
        const x = i % 2 === 0 ? 70 + rand() * 30 : W - 100 + rand() * 30;
        X.drawStar(ctx, x, 260 + i * 110 + rand() * 30, 7 + rand() * 6, p.accent);
    }
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[christmas ? "christmas" : "default"];
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) christmasDecor(ctx, p);
    frame(ctx, p);

    const cx = W / 2;
    K.text(ctx, p.kicker, cx, 120, { size: 18, family: "BVP SemiBold", color: p.accent, align: "center", letterSpacing: 8 });
    const [dd, mm] = view.dayMonth.split("/");
    const dateText = `${WEEKDAY_WORDS[view.weekday]}, ${Number(dd)} tháng ${Number(mm)}`;
    K.text(ctx, dateText, cx, 172, { size: 38, family: "PF BoldItalic", color: p.ink, align: "center", maxWidth: CONTENT_W });
    if (view.isMakeup) {
        K.text(ctx, "— phiên bản ngày làm bù —", cx, 214, { size: 20, family: "PF BoldItalic", color: p.muted, align: "center" });
    }
    ornament(ctx, cx, view.isMakeup ? 246 : 226, p.accent);

    dishBlock(ctx, view, p, 256, 706);

    K.text(ctx, christmas ? "Món quà trưa dành cho" : "Dành riêng cho", cx, 752, { size: 20, family: "BVP Medium", color: p.muted, align: "center" });
    K.text(ctx, view.name, cx, 794, { size: 34, family: "PF BoldItalic", color: p.ink, align: "center", maxWidth: CONTENT_W });

    footer(ctx, view, p, christmas);
}

module.exports = { id: "bistro", title: "Bistro Editorial", width: W, height: H, draw };
