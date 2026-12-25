/**
 * Meal Pass (1200x675): vé máy bay "SÁNG → TRƯA", thân vé ghi món, cuống vé in ngày.
 * Combo = 2 dòng "SUẤT 1 / SUẤT 2"; món lẻ = 1 dòng lớn.
 * Tết: "chuyến xe xuân" về quê (sau Tết: chuyến xe khai xuân), nền hồng đào, cuống đỏ in trống đồng.
 * Christmas: "chuyến bay Bắc Cực", nền đỏ đô có tuyết, cuống vé xanh thông.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1200;
const H = 675;
const TX = 48;
const TY = 48;
const TW = W - 96;
const TH = H - 96;
const STUB_W = 270;
const STUB_X = TX + TW - STUB_W;
const BODY_X = TX + 44;
const BODY_R = STUB_X - 44;

const PALETTES = {
    default: {
        bg: "#DCE6F5",
        body: "#FFFFFF",
        ink: "#0F172A",
        muted: "#64748B",
        accent: "#1D4ED8",
        iconBg: "#EFF6FF",
        stub: "#1D4ED8",
        stubInk: "#FFFFFF",
        rule: "#E2E8F0",
        perforation: "#CBD5E1",
        airline: "VP ABC AIRLINES · MEAL PASS",
        from: "SÁNG",
        to: "TRƯA",
        badge: "BOARDED",
    },
    christmas: {
        bg: "#7F0E1C",
        body: "#FFF8EC",
        ink: "#1A2E22",
        muted: "#6B5B4B",
        accent: "#C8102E",
        iconBg: "#FBE3E3",
        stub: "#14532D",
        stubInk: "#FFFFFF",
        rule: "#EADBC2",
        perforation: "#D8C3A0",
        airline: "BẮC CỰC AIRLINES · NOEL PASS",
        from: "VP ABC",
        to: "BẮC CỰC",
        badge: "HO HO HO",
    },
    tet: {
        tet: true,
        bg: "#F7AEBE",
        body: "#FFF9EE",
        ink: T.TET.ink,
        muted: "#80604F",
        accent: T.TET.red,
        iconBg: "#FFE9C2",
        stub: "#B81D24",
        stubInk: "#FFF1D0",
        rule: "#F0D9BE",
        perforation: "#E3B79A",
    },
};

// Máy bay giấy (hình trong khung 24x24), (x, y) = tâm
function drawPlane(ctx, x, y, size, color, bg) {
    const s = size / 24;
    K.fillCircle(ctx, x, y, size * 0.7, bg);
    ctx.save();
    ctx.translate(x - 12 * s, y - 10 * s);
    ctx.beginPath();
    ctx.moveTo(2 * s, 16 * s);
    ctx.lineTo(22 * s, 10 * s);
    ctx.lineTo(2 * s, 4 * s);
    ctx.lineTo(6 * s, 10 * s);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * s;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
}

// Trước Tết là chuyến về quê, sau Tết là chuyến khai xuân
function tetTrip({ before }) {
    return before
        ? { airline: "CHUYẾN XE XUÂN · VÉ VỀ TẾT", from: "VP ABC", to: "QUÊ NHÀ", badge: "VỀ ĂN TẾT" }
        : { airline: "CHUYẾN XE KHAI XUÂN", from: "QUÊ NHÀ", to: "VP ABC", badge: "KHAI XUÂN" };
}

function flightCode(view) {
    const [d, m] = view.dayMonth.split("/");
    return `VN-${d}${m}`;
}

function drawBody(ctx, view, p, christmas) {
    K.text(ctx, p.airline, BODY_X, TY + 50, { size: 22, family: "BVP ExtraBold", color: p.accent, letterSpacing: 3, maxWidth: BODY_R - BODY_X - 200 });
    K.text(ctx, `CHUYẾN ${flightCode(view)}`, BODY_R, TY + 50, { size: 18, family: "JBM Medium", color: p.muted, align: "right" });

    // Lộ trình
    const routeY = TY + 130;
    K.text(ctx, "KHỞI HÀNH", BODY_X, routeY - 26, { size: 15, family: "BVP SemiBold", color: p.muted, letterSpacing: 2 });
    K.text(ctx, p.from, BODY_X, routeY + 8, { size: 40, family: "BVP ExtraBold", color: p.ink });
    K.text(ctx, "ĐẾN · 12:00", BODY_R, routeY - 26, { size: 15, family: "BVP SemiBold", color: p.muted, align: "right", letterSpacing: 2 });
    K.text(ctx, p.to, BODY_R, routeY + 8, { size: 40, family: "BVP ExtraBold", color: p.ink, align: "right" });
    const fromW = K.measure(ctx, p.from, 40, "BVP ExtraBold");
    const toW = K.measure(ctx, p.to, 40, "BVP ExtraBold");
    const lx1 = BODY_X + fromW + 24;
    const lx2 = BODY_R - toW - 24;
    K.line(ctx, lx1, routeY + 8, lx2, routeY + 8, "#94A3B8", 3, [10, 9]);
    drawPlane(ctx, (lx1 + lx2) / 2, routeY + 8, 34, p.accent, p.body);

    // Món
    const rowsTop = TY + 200;
    if (view.isCombo) {
        view.dishes.forEach((dish, i) => {
            const y = rowsTop + i * 80;
            K.fillRoundRect(ctx, BODY_X, y, 64, 64, 16, p.iconBg);
            K.drawIcon(ctx, dish, { x: BODY_X + 10, y: y + 10, size: 44, color: p.accent });
            K.text(ctx, `SUẤT ${i + 1}`, BODY_X + 84, y + 33, { size: 16, family: "BVP SemiBold", color: p.muted, letterSpacing: 2 });
            const nx = BODY_X + 180;
            const fit = K.fitText(ctx, dish, { maxWidth: BODY_R - nx, maxLines: 1, maxSize: 40, minSize: 24, family: "BVP ExtraBold" });
            K.text(ctx, fit.lines[0], nx, y + 34, { size: fit.size, family: "BVP ExtraBold", color: p.ink });
        });
    } else {
        const compact = view.sides.length > 0;
        const y = rowsTop + (compact ? -4 : 4);
        const box = compact ? 128 : 132;
        K.fillRoundRect(ctx, BODY_X, y, box, box, 24, p.iconBg);
        K.drawIcon(ctx, view.dishes[0], { x: BODY_X + 20, y: y + 20, size: box - 40, color: p.accent });
        const nx = BODY_X + 160;
        K.text(ctx, "SUẤT HÔM NAY", nx, y + (compact ? 14 : 20), { size: 16, family: "BVP SemiBold", color: p.muted, letterSpacing: 2 });
        const fit = K.fitText(ctx, view.dishes[0], { maxWidth: BODY_R - nx, maxLines: 2, maxSize: compact ? 46 : 56, minSize: 28, family: "BVP ExtraBold" });
        K.drawLines(ctx, fit, nx, y + (compact ? 34 : 40), { family: "BVP ExtraBold", color: p.ink, lineHeight: 1.05 });
        if (compact) K.drawSideGrid(ctx, view.sides, { x: BODY_X, y: y + box + 10, w: BODY_R - BODY_X, h: 96, cols: view.sides.length > 4 ? 3 : 2, icon: 38, maxSize: 26, color: p.ink, iconColor: p.accent });
    }

    // Chân vé: hành khách + ngày mai
    const footY = TY + TH - 136;
    K.line(ctx, BODY_X, footY, BODY_R, footY, p.rule, 2);
    const colX = BODY_X + 260;
    K.text(ctx, "HÀNH KHÁCH", BODY_X, footY + 30, { size: 14, family: "BVP SemiBold", color: p.muted, letterSpacing: 2 });
    const nameFit = K.fitText(ctx, view.name, { maxWidth: colX - BODY_X - 24, maxLines: 2, maxSize: 24, minSize: 16, family: "BVP Bold" });
    K.drawLines(ctx, nameFit, BODY_X, footY + 46, { family: "BVP Bold", color: p.ink, lineHeight: 1.15 });

    const f = view.footer;
    let label = p.tet || christmas ? "LỜI CHÚC" : "LỜI NHẮN";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh an lành, ăn ngon nhé!" : "Chúc bạn bữa trưa ngon miệng!";
    if (f.kind === "tomorrow") {
        label = `CHUYẾN MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;
    }
    K.text(ctx, label, colX, footY + 30, { size: 14, family: "BVP SemiBold", color: p.muted, letterSpacing: 2 });
    const valueFit = K.fitText(ctx, value, { maxWidth: BODY_R - colX, maxLines: 2, maxSize: 24, minSize: 16, family: "BVP Bold" });
    K.drawLines(ctx, valueFit, colX, footY + 46, { family: "BVP Bold", color: p.ink, lineHeight: 1.15 });
}

function drawStub(ctx, view, p, christmas) {
    ctx.fillStyle = p.stub;
    ctx.fillRect(STUB_X, TY, STUB_W, TH);
    if (christmas) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(STUB_X, TY, STUB_W, TH);
        ctx.clip();
        X.drawSnowfall(ctx, W, H, { count: 30, seed: "pass-stub", color: "rgba(255,255,255,0.35)", area: [STUB_X, TY, STUB_W, TH], minR: 2, maxR: 5 });
        X.drawSnowflake(ctx, STUB_X + 40, TY + 160, 34, "rgba(255,255,255,0.4)");
        X.drawSnowflake(ctx, STUB_X + STUB_W - 34, TY + 300, 26, "rgba(255,255,255,0.4)");
        ctx.restore();
    }
    const cx = STUB_X + STUB_W / 2;
    if (p.tet) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(STUB_X, TY, STUB_W, TH);
        ctx.clip();
        T.drawBronzeDrum(ctx, cx, TY + 190, 205, { color: "#FFC766", alpha: 0.24 });
        ctx.restore();
        T.drawSprig(ctx, STUB_X + STUB_W - 20, TY + 24, 130, { kind: "mai", angle: 30 });
        T.drawSprig(ctx, STUB_X + 26, TY + TH - 130, 90, { kind: "mai", angle: -40 });
    }
    K.text(ctx, view.weekdayLong.toLocaleUpperCase("vi-VN"), cx, TY + 60, { size: 22, family: "BVP Bold", color: p.stubInk, align: "center", letterSpacing: 4 });
    const [day, month] = view.dayMonth.split("/");
    K.text(ctx, day, cx, TY + 190, { size: 110, family: "BVP ExtraBold", color: p.stubInk, align: "center" });
    K.text(ctx, `THÁNG ${Number(month)}`, cx, TY + 275, { size: 28, family: "BVP Bold", color: p.stubInk, align: "center", letterSpacing: 6 });

    const badge = view.isMakeup ? "LÀM BÙ" : p.badge;
    const bw = K.measure(ctx, badge, 20, "BVP ExtraBold") + 36;
    K.fillRoundRect(ctx, cx - bw / 2, TY + 345, bw, 46, 12, "#FFFFFF");
    K.text(ctx, badge, cx, TY + 369, { size: 20, family: "BVP ExtraBold", color: christmas ? X.XMAS.red : p.stub, align: "center" });

    K.drawBarcode(ctx, cx - 100, TY + TH - 100, 200, 48, p.stubInk, `pass-${view.dayMonth}`);
    if (christmas) X.drawHolly(ctx, STUB_X + STUB_W - 40, TY + 40, 70, { angle: 25 });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = theme === "tet" ? { ...PALETTES.tet, ...tetTrip(view.tet) } : PALETTES[theme] || PALETTES.default;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (christmas) {
        X.drawSnowfall(ctx, W, H, { count: 70, seed: "pass-bg", color: "rgba(255,255,255,0.4)", minR: 2, maxR: 5 });
    }

    if (p.tet) T.drawPetals(ctx, [0, 0, W, H], { count: 70, seed: "pass", alpha: 1, max: 18 });

    // Thân vé có bóng
    K.withShadow(ctx, { color: "rgba(15,23,42,0.22)", blur: 40, y: 18 }, () => {
        K.fillRoundRect(ctx, TX, TY, TW, TH, 28, p.body);
    });
    ctx.save();
    K.roundRectPath(ctx, TX, TY, TW, TH, 28);
    ctx.clip();
    drawStub(ctx, view, p, christmas);
    ctx.restore();
    K.line(ctx, STUB_X - 2, TY + 30, STUB_X - 2, TY + TH - 30, p.perforation, 4, [12, 10]);
    // Vết khuyết đường xé
    K.fillCircle(ctx, STUB_X, TY, 18, p.bg);
    K.fillCircle(ctx, STUB_X, TY + TH, 18, p.bg);

    drawBody(ctx, view, p, christmas);
    if (p.tet) {
        T.drawSprig(ctx, TX + 10, TY + TH - 4, 84, { angle: 200 });
        T.drawSprig(ctx, TX + 14, TY + 12, 110, { angle: -30 });
    }
}

module.exports = { id: "pass", title: "Meal Pass", width: W, height: H, draw };
