/**
 * Tuyến tàu cơm trưa (1200x675): 1 tuyến metro ngang 12:00 -> 12:30, mỗi món là
 * 1 ga (món lẻ = 1 ga lớn giữa tuyến), nhánh phụ dẫn sang "Ngày mai" / "Cuối tuần".
 * Tết: "Tàu Thống Nhất" về quê, bình minh trên đồi, ga vành vàng gắn hoa, đào và quất ven đường.
 * Christmas: "Tàu Bắc Cực", trời đêm có tuyết, tuyến sọc kẹo gậy, ga quả châu,
 * cây thông trên thảm tuyết.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1200;
const H = 675;
const PAD = 56;
const LINE_Y = 330;
const LINE_X1 = 90;
const LINE_X2 = 1110;

const PALETTES = {
    default: {
        bg: "#F7F7F2",
        ink: "#202124",
        muted: "#5F6368",
        line: "#0077B6",
        lineInk: "#FFFFFF",
        station: "#FF9F1C",
        stationFill: "#FFFFFF",
        kicker: "#B45309",
        branch: "#8338EC",
        branchLabel: "#6D28D9",
        cardBg: "#FFFFFF",
        title: "Tuyến Cơm Trưa",
        direction: "Hướng: Bụng no",
        endName: "Nghỉ trưa",
        arrived: "Tàu đã cập ga · Chúc ngon miệng!",
    },
    christmas: {
        bg: "#0F2A44",
        ink: "#FFFFFF",
        muted: "#C9D6E3",
        line: X.XMAS.red,
        lineInk: "#FFFFFF",
        station: X.XMAS.gold,
        stationFill: "#FFFFFF",
        kicker: X.XMAS.gold,
        branch: X.XMAS.gold,
        branchLabel: X.XMAS.redDark,
        cardBg: "#FFFFFF",
        title: "Tàu Tốc Hành Bắc Cực",
        direction: "Hướng: Làng Ông Già Noel",
        endName: "Làng Noel",
        arrived: "Tàu đã cập ga · Giáng sinh an lành!",
    },
    tet: {
        tet: true,
        bg: "#FFE9C9",
        ink: "#3A1612",
        muted: "#7A5142",
        line: T.TET.red,
        lineInk: "#FFF1D0",
        station: T.TET.mai,
        stationFill: "#FFF9EC",
        kicker: "#A8264F",
        branch: "#C23B62",
        branchLabel: "#A8264F",
        cardBg: "#FFFFFF",
        endName: "Quê nhà",
        arrived: "Tàu đã cập ga · Xuân sum vầy!",
    },
};

// Đồi xuân: mặt trời mọc, 2 lớp đồi, cây đào và chậu quất
function drawSpringHills(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#FFF3DC");
    sky.addColorStop(1, "#FFC9BE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    K.fillCircle(ctx, 640, 640, 230, "rgba(255,150,90,0.25)");
    K.fillCircle(ctx, 640, 640, 165, "rgba(255,120,70,0.35)");
    const hill = (color, base, amp, phase) => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 10) ctx.lineTo(x, H - base - Math.sin(x / 150 + phase) * amp);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    };
    hill("#A9CC7C", 104, 26, 1.2);
    T.drawBranch(ctx, 120, H - 84, 140, { angle: -84, bend: 24, seed: "transit-1", flower: 13 });
    T.drawBranch(ctx, 395, H - 78, 150, { angle: -98, bend: -24, seed: "transit-2", flower: 13 });
    T.drawKumquat(ctx, 262, H - 66, 130);
    hill("#6FA653", 74, 12, 0);
    T.drawPetals(ctx, [0, 110, W, 420], { count: 30, seed: "transit", alpha: 0.8 });
}

function drawBackground(ctx, p, christmas) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    if (p.tet) {
        drawSpringHills(ctx);
        return;
    }
    if (!christmas) return;
    X.drawSnowfall(ctx, W, H, { count: 90, seed: "transit", color: "rgba(255,255,255,0.45)", minR: 1.5, maxR: 4.5 });
    X.drawSnowflakes(ctx, W, H, { count: 4, seed: "transit-f", color: "rgba(255,255,255,0.14)", area: [560, 30, 230, 70], minSize: 34, maxSize: 56 });
    X.drawSnowGround(ctx, W, H, 64, { seed: "transit-g" });
    for (const [x, size] of [
        [210, 96],
        [290, 70],
        [760, 84],
    ]) {
        X.drawPineTree(ctx, x, H - 50 - size, size);
    }
}

function drawHeader(ctx, view, p, christmas) {
    K.fillCircle(ctx, PAD + 28, 72, 28, p.line);
    if (christmas) K.strokeCircle(ctx, PAD + 28, 72, 28, "#FFFFFF", 3);
    K.text(ctx, view.weekdayShort, PAD + 28, 73, { size: 24, family: "BVP ExtraBold", color: p.lineInk, align: "center" });
    const title = p.tet ? (view.tet.before ? "Tàu Thống Nhất Về Tết" : "Tàu Khai Xuân") : p.title;
    const direction = p.tet ? (view.tet.before ? `Còn ${view.tet.daysLeft} ngày nữa tới ga Tết` : "Hướng: Cả năm no đủ") : p.direction;
    K.text(ctx, title, PAD + 72, 58, { size: 28, family: "BVP ExtraBold", color: p.ink });
    const sub = `${direction} · ${view.weekdayLong}, ${view.dayMonth}`;
    const subW = K.text(ctx, sub, PAD + 72, 92, { size: 18, family: "BVP SemiBold", color: p.muted, maxWidth: 560 });
    if (view.isMakeup) {
        const bx = PAD + 72 + subW + 12;
        const bw = K.measure(ctx, "LÀM BÙ", 14, "BVP ExtraBold", 2) + 20;
        K.fillRoundRect(ctx, bx, 80, bw, 24, 6, p.branch);
        K.text(ctx, "LÀM BÙ", bx + 10, 92, { size: 14, family: "BVP ExtraBold", color: christmas ? "#2E2003" : "#FFFFFF", letterSpacing: 2 });
    }

    // Thẻ hành khách
    const nameFit = K.fitText(ctx, view.name, { maxWidth: 320, maxLines: 1, maxSize: 24, minSize: 16, family: "BVP ExtraBold" });
    const nameW = ctx.measureText(nameFit.lines[0]).width;
    const labelW = K.measure(ctx, "THẺ HÀNH KHÁCH", 14, "BVP SemiBold", 2);
    const cardW = Math.max(nameW, labelW) + 36;
    const cx = W - PAD - cardW;
    if (christmas) K.fillRoundRect(ctx, cx, 44, cardW, 66, 14, "rgba(255,255,255,0.08)");
    K.strokeRoundRect(ctx, cx, 44, cardW, 66, 14, p.ink, 2);
    K.text(ctx, "THẺ HÀNH KHÁCH", W - PAD - 18, 62, { size: 14, family: "BVP SemiBold", color: p.muted, align: "right", letterSpacing: 2 });
    ctx.font = K.font(nameFit.size, "BVP ExtraBold");
    ctx.fillStyle = p.ink;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(nameFit.lines[0], W - PAD - 18, 90);
    ctx.textAlign = "left";
}

function drawTrack(ctx, p, christmas) {
    if (christmas) {
        // Tuyến sọc kẹo gậy
        K.line(ctx, LINE_X1, LINE_Y, LINE_X2, LINE_Y, "#FFFFFF", 18);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(LINE_X1, LINE_Y);
        ctx.lineTo(LINE_X2, LINE_Y);
        ctx.strokeStyle = p.line;
        ctx.lineWidth = 18;
        ctx.lineCap = "butt";
        ctx.setLineDash([22, 18]);
        ctx.stroke();
        ctx.restore();
    } else {
        K.line(ctx, LINE_X1, LINE_Y, LINE_X2, LINE_Y, p.line, 18);
    }
    for (const x of [LINE_X1, LINE_X2]) {
        K.fillCircle(ctx, x, LINE_Y, 16, "#FFFFFF");
        K.strokeCircle(ctx, x, LINE_Y, 16, p.tet ? T.TET.mai : christmas ? X.XMAS.green : p.ink, 6);
    }
    K.text(ctx, "12:00", LINE_X1 - 34, LINE_Y + 50, { size: 18, family: "BVP ExtraBold", color: p.ink });
    K.text(ctx, "Văn phòng", LINE_X1 - 34, LINE_Y + 74, { size: 18, family: "BVP SemiBold", color: p.muted });
    K.text(ctx, "12:30", LINE_X2 + 34, LINE_Y + 50, { size: 18, family: "BVP ExtraBold", color: p.ink, align: "right" });
    K.text(ctx, p.endName, LINE_X2 + 34, LINE_Y + 74, { size: 18, family: "BVP SemiBold", color: p.muted, align: "right" });
}

function drawStation(ctx, x, r, dish, p, christmas) {
    if (christmas) {
        // Ga = quả châu: nắp vàng + vòng vàng
        ctx.fillStyle = X.XMAS.gold;
        ctx.fillRect(x - r * 0.3, LINE_Y - r - 14, r * 0.6, 18);
    }
    K.fillCircle(ctx, x, LINE_Y, r, p.stationFill);
    K.strokeCircle(ctx, x, LINE_Y, r, p.station, 12);
    if (p.tet) T.drawSprig(ctx, x + r * 0.78, LINE_Y - r * 0.78, r * 1.15, { angle: 25 });
    const size = r * 1.14;
    K.drawIcon(ctx, dish, { x: x - size / 2, y: LINE_Y - size / 2, size, color: p.tet ? T.TET.red : christmas ? X.XMAS.redDark : p.ink });
}

// Nhãn ga: kicker + tên món. anchor "above" = khối chữ nằm trên ga, "below" = dưới ga
function drawStationLabel(ctx, x, anchorY, anchor, kicker, dish, maxWidth, maxSize, p, maxTextH = Infinity) {
    let fit = K.fitText(ctx, dish, { maxWidth, maxLines: 2, maxSize, minSize: 24, family: "BVP ExtraBold" });
    // Khối 2 dòng cao quá sẽ chạm đầu trang
    while (K.blockHeight(fit, 1.14) > maxTextH && fit.size > 24) {
        fit = K.fitText(ctx, dish, { maxWidth, maxLines: 2, maxSize: fit.size - 2, minSize: 24, family: "BVP ExtraBold" });
    }
    const textH = K.blockHeight(fit, 1.14);
    const kickerGap = 26 + Math.round(fit.size * 0.15);
    const total = kickerGap + textH;
    const top = anchor === "above" ? anchorY - total : anchorY;
    K.text(ctx, kicker, x, top + 8, { size: 16, family: "BVP Bold", color: p.kicker, align: "center", letterSpacing: 3 });
    K.drawLines(ctx, fit, x, top + kickerGap, { family: "BVP ExtraBold", color: p.ink, align: "center", lineHeight: 1.14 });
}

// Ga phụ: món ăn kèm, tên nằm trên tuyến
function drawSideStops(ctx, sides, p) {
    const x1 = 490;
    const x2 = 1060;
    const boxes = K.splitRow(sides.length, x1, LINE_Y - 104, x2 - x1, 72, 12);
    const fits = K.fitSides(ctx, sides, { maxWidth: boxes[0].w, maxLines: 2, maxSize: 24, minSize: 15, family: "BVP ExtraBold" });
    boxes.forEach((b, i) => {
        const cx = b.x + b.w / 2;
        K.fillCircle(ctx, cx, LINE_Y, 30, p.stationFill);
        K.strokeCircle(ctx, cx, LINE_Y, 30, p.line, 7);
        K.drawIcon(ctx, sides[i].name, { x: cx - 18, y: LINE_Y - 18, size: 36, color: p.line });
        K.drawLines(ctx, fits[i], cx, LINE_Y - 46 - K.blockHeight(fits[i], 1.12), { family: "BVP ExtraBold", color: p.ink, align: "center" });
    });
}

// Nhánh phụ cuối tuyến: ngày mai / cuối tuần. Không có gì thì không vẽ nhánh
function drawBranch(ctx, view, p, christmas) {
    const f = view.footer;
    if (f.kind === "none") return;
    const label = f.kind === "tomorrow" ? `NHÁNH NGÀY MAI · ${f.label}` : p.tet ? "NHÁNH CUỐI TUẦN · XUÂN" : christmas ? "NHÁNH CUỐI TUẦN · NOEL" : "NHÁNH CUỐI TUẦN";
    const message = f.kind === "tomorrow" ? (f.empty ? f.text : f.dishes.join(" + ")) : p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ!" : f.text;

    const boxX = 850;
    const boxW = W - PAD - boxX;
    const fit = K.fitText(ctx, message, { maxWidth: boxW - 36, maxLines: 2, maxSize: 22, minSize: 17, family: "BVP ExtraBold" });
    const textH = K.blockHeight(fit, 1.15);
    const boxH = 46 + textH + 16;
    const boxY = H - 34 - boxH;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(870, LINE_Y);
    ctx.bezierCurveTo(905, LINE_Y, 920, LINE_Y + 60, 935, LINE_Y + 110);
    ctx.lineTo(950, boxY);
    ctx.strokeStyle = p.branch;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.setLineDash([2, 18]);
    ctx.stroke();
    ctx.restore();

    K.fillRoundRect(ctx, boxX, boxY, boxW, boxH, 16, p.cardBg);
    K.strokeRoundRect(ctx, boxX, boxY, boxW, boxH, 16, p.branch, 3);
    K.text(ctx, label, boxX + 18, boxY + 26, { size: 14, family: "BVP Bold", color: p.branchLabel, letterSpacing: 2, maxWidth: boxW - 36 });
    K.drawLines(ctx, fit, boxX + 18, boxY + 44, { family: "BVP ExtraBold", color: "#202124", lineHeight: 1.15 });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;
    drawBackground(ctx, p, christmas);
    drawHeader(ctx, view, p, christmas);
    drawBranch(ctx, view, p, christmas);
    drawTrack(ctx, p, christmas);

    if (view.sides.length) {
        const x = 270;
        drawStation(ctx, x, 70, view.dishes[0], p, christmas);
        drawStationLabel(ctx, x, LINE_Y - 70 - (christmas ? 26 : 16), "above", p.tet ? "GA MÙA XUÂN" : christmas ? "GA TRUNG TÂM NOEL" : "GA TRUNG TÂM", view.dishes[0], 420, 44, p, 92);
        drawSideStops(ctx, view.sides, p);
    } else if (view.dishes.length === 1) {
        const x = 520;
        drawStation(ctx, x, 70, view.dishes[0], p, christmas);
        drawStationLabel(ctx, x, LINE_Y - 70 - (christmas ? 26 : 16), "above", p.tet ? "GA MÙA XUÂN" : christmas ? "GA TRUNG TÂM NOEL" : "GA TRUNG TÂM", view.dishes[0], 620, 48, p, 96);
    } else {
        drawStation(ctx, 360, 58, view.dishes[0], p, christmas);
        drawStation(ctx, 650, 58, view.dishes[1], p, christmas);
        drawStationLabel(ctx, 360, LINE_Y - 58 - (christmas ? 24 : 16), "above", "GA 01", view.dishes[0], 400, 40, p);
        drawStationLabel(ctx, 650, LINE_Y + 58 + 18, "below", "GA 02", view.dishes[1], 340, 40, p);
    }

    const bottomColor = p.tet ? "#FFFFFF" : christmas ? X.XMAS.green : p.muted;
    K.text(ctx, p.arrived, PAD, H - 40, { size: 18, family: "BVP SemiBold", color: bottomColor });
}

module.exports = { id: "transit", title: "Tuyến tàu cơm trưa", width: W, height: H, draw };
