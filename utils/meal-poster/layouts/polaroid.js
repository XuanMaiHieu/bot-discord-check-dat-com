/**
 * Polaroid Pinboard (1080x1080): nền chấm bi, mỗi món 1 tấm ảnh Polaroid xoay nhẹ
 * dán băng keo (món lẻ = 1 tấm lớn ở giữa), giấy nhớ vàng ghi món ngày mai.
 * Tết: nền hồng đào phai, ảnh nền đỏ / mai, giấy nhớ thành bao lì xì, bánh chưng ở góc.
 * Christmas: nền đỏ có tuyết, băng keo sọc kẹo gậy, ảnh nền xanh thông / vàng,
 * thiệp kem viền đỏ thay giấy nhớ, hộp quà ở góc.
 */
const K = require("../kit");
const X = require("../christmas");
const T = require("../../tet/decor");

const W = 1080;
const H = 1080;

const PALETTES = {
    default: {
        bg: "#EFECE6",
        dot: "#CFC8BC",
        ink: "#2A2622",
        muted: "#6B6258",
        photos: [
            { bg: "#F9D77E", ink: "#5A3E07" },
            { bg: "#E8A87C", ink: "#5A220C" },
        ],
        tapes: ["rgba(253,186,116,0.8)", "rgba(147,197,253,0.8)"],
        note: { bg: "#FEF08A", label: "#6B5A0B", ink: "#2A2622" },
    },
    christmas: {
        bg: "#9E1B2C",
        dot: "rgba(255,255,255,0.10)",
        ink: "#FFF6E5",
        muted: "#F6D7DB",
        photos: [
            { bg: "#1E7A46", ink: "#FFF6E5" },
            { bg: "#E3B341", ink: "#5A3E07" },
        ],
        tapes: null, // băng keo sọc đỏ trắng
        note: { bg: "#FFF6E5", label: X.XMAS.red, ink: "#2A2622" },
    },
    tet: {
        tet: true,
        bg: "#FBD5DC",
        dot: "rgba(255,255,255,0.75)",
        ink: "#7A1230",
        muted: "#A8264F",
        photos: [
            { bg: "#C62022", ink: "#FFF1D0", flower: "mai" },
            { bg: "#FCCB3A", ink: "#5A2C03", flower: "dao" },
        ],
        tapes: ["rgba(233,180,76,0.88)", "rgba(198,32,34,0.82)"],
        note: { bg: T.TET.red, label: "#FFD98A", ink: "#FFF6E3" },
    },
};

// Băng keo: (0, 0) là tâm, xoay theo angle
function drawTape(ctx, cx, cy, angle, color) {
    K.rotated(ctx, cx, cy, angle, () => {
        const w = 140;
        const h = 42;
        if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(-w / 2, -h / 2, w, h);
            return;
        }
        // Sọc kẹo gậy
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w / 2, -h / 2, w, h);
        ctx.clip();
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = "rgba(200,16,46,0.9)";
        for (let x = -w; x < w; x += 28) {
            ctx.beginPath();
            ctx.moveTo(x, h / 2);
            ctx.lineTo(x + 14, h / 2);
            ctx.lineTo(x + 14 + h, -h / 2);
            ctx.lineTo(x + h, -h / 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    });
}

/**
 * 1 tấm Polaroid, (cx, cy) = tâm tấm ảnh.
 * @returns {number} chiều cao tấm ảnh (để căn bố cục)
 */
function measurePolaroid(ctx, dish, w, photoH, captionMax) {
    const fit = K.fitText(ctx, dish, { maxWidth: w - 44, maxLines: 2, maxSize: captionMax, minSize: 28, family: "PF BoldItalic" });
    const captionH = K.blockHeight(fit, 1.1);
    return { fit, captionH, height: 22 + photoH + 22 + captionH + 30 };
}

function drawPolaroid(ctx, dish, m, { cx, cy, w, photoH, angle, photo, tape, christmas, index, isMakeup }) {
    K.rotated(ctx, cx, cy, angle, () => {
        const h = m.height;
        const x = -w / 2;
        const y = -h / 2;
        K.withShadow(ctx, { color: "rgba(42,38,34,0.22)", blur: 30, y: 18 }, () => {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(x, y, w, h);
        });
        ctx.fillStyle = photo.bg;
        ctx.fillRect(x + 22, y + 22, w - 44, photoH);
        if (christmas) {
            X.drawSnowfall(ctx, w, photoH, {
                count: 26,
                seed: `polaroid-${index}`,
                color: "rgba(255,255,255,0.35)",
                area: [x + 30, y + 30, w - 60, photoH - 16],
            });
        }
        if (photo.flower) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(x + 22, y + 22, w - 44, photoH);
            ctx.clip();
            T.drawBranch(ctx, x + w - 14, y + 20, w * 0.36, { angle: 150, bend: -30, kind: photo.flower, seed: `polaroid-${index}`, flower: 18 });
            T.drawPetals(ctx, [x + 30, y + photoH * 0.5, w - 60, photoH * 0.5], { kind: photo.flower, count: 10, seed: `polaroid-${index}` });
            ctx.restore();
        }
        const iconSize = Math.min(photoH * 0.58, w * 0.5);
        K.drawIcon(ctx, dish, { x: -iconSize / 2, y: y + 22 + (photoH - iconSize) / 2, size: iconSize, color: photo.ink });
        K.drawLines(ctx, m.fit, 0, y + 22 + photoH + 22, { family: "PF BoldItalic", color: "#2A2622", align: "center", lineHeight: 1.1 });
        drawTape(ctx, 0, y, index === 0 ? 3 : -4, tape);
        if (christmas && index === 0) X.drawHolly(ctx, x + w - 26, y + 30, 80, { angle: 25 });
        if (isMakeup && index === 0) {
            K.fillCircle(ctx, x + 40, y + 50, 46, "#C8102E");
            K.strokeCircle(ctx, x + 40, y + 50, 38, "rgba(255,255,255,0.8)", 2);
            K.text(ctx, "LÀM BÙ", x + 40, y + 51, { size: 18, family: "BVP ExtraBold", color: "#FFFFFF", align: "center" });
        }
    });
}

function drawNote(ctx, view, p, christmas) {
    const f = view.footer;
    let label = "CHÚC BẠN";
    let value = p.tet ? view.tet.wish : christmas ? "Giáng sinh an lành, ăn ngon nhé!" : "Ăn ngon, chiều làm tốt nhé!";
    if (f.kind === "tomorrow") {
        label = `NGÀY MAI · ${f.label}`;
        value = f.text;
    } else if (f.kind === "weekend") {
        label = p.tet ? "LỜI CHÚC XUÂN" : "CUỐI TUẦN";
        value = p.tet ? view.tet.weekend : christmas ? "Giáng sinh an lành, cuối tuần vui vẻ nha!" : f.text;
    }
    const w = 380;
    const fit = K.fitText(ctx, value, { maxWidth: w - 56, maxLines: 3, maxSize: 30, minSize: 22, family: "PF BoldItalic" });
    const h = 26 + 20 + 12 + K.blockHeight(fit, 1.2) + 30;
    const cx = W - 70 - w / 2;
    const cy = H - 60 - h / 2;
    K.rotated(ctx, cx, cy, 2, () => {
        const x = -w / 2;
        const y = -h / 2;
        K.withShadow(ctx, { color: "rgba(42,38,34,0.2)", blur: 20, y: 12 }, () => {
            ctx.fillStyle = p.note.bg;
            ctx.fillRect(x, y, w, h);
        });
        if (christmas) {
            // Thiệp: viền đỏ đôi
            ctx.strokeStyle = X.XMAS.red;
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 16, y + 16, w - 32, h - 32);
        }
        if (p.tet) {
            K.strokeRoundRect(ctx, x + 10, y + 10, w - 20, h - 20, 4, T.TET.gold, 2);
            T.drawSprig(ctx, x + w - 14, y + 10, 100, { kind: "mai", angle: 20 });
        }
        K.text(ctx, label, x + 28, y + 26 + 10, { size: 16, family: "BVP Bold", color: p.note.label, letterSpacing: 3, maxWidth: w - 56 });
        K.drawLines(ctx, fit, x + 28, y + 26 + 20 + 12, { family: "PF BoldItalic", color: p.note.ink, lineHeight: 1.2 });
        if (christmas) X.drawHolly(ctx, x + w - 20, y + 14, 70, { angle: 15 });
    });
}

// Tờ giấy kẻ ngang ghi món ăn kèm, dán cạnh tấm ảnh
function drawSideList(ctx, sides, p, tape) {
    const w = 400;
    const rowH = Math.min(92, 400 / sides.length);
    const h = 104 + rowH * sides.length + 24;
    K.rotated(ctx, W - 50 - w / 2, 250 + h / 2, 3, () => {
        const x = -w / 2;
        const y = -h / 2;
        K.withShadow(ctx, { color: "rgba(42,38,34,0.2)", blur: 24, y: 14 }, () => {
            ctx.fillStyle = "#FFFDF5";
            ctx.fillRect(x, y, w, h);
        });
        K.text(ctx, "Ăn kèm", x + 32, y + 62, { size: 38, family: "PF BlackItalic", color: "#2A2622" });
        for (let i = 0; i <= sides.length; i++) K.line(ctx, x + 24, y + 98 + i * rowH, x + w - 24, y + 98 + i * rowH, "rgba(42,38,34,0.14)", 2);
        K.drawSideGrid(ctx, sides, { x: x + 32, y: y + 98, w: w - 60, h: rowH * sides.length, cols: 1, icon: 50, maxSize: 30, minSize: 20, family: "PF BoldItalic", color: "#2A2622", iconColor: p.note.label });
        drawTape(ctx, 0, y, -3, tape);
    });
}

async function draw(ctx, view, { theme }) {
    const christmas = theme === "christmas";
    const p = PALETTES[theme] || PALETTES.default;

    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    for (let y = 14; y < H; y += 28) {
        for (let x = 14; x < W; x += 28) K.fillCircle(ctx, x, y, 2, p.dot);
    }
    if (christmas) X.drawSnowfall(ctx, W, H, { count: 70, seed: "polaroid-bg", color: "rgba(255,255,255,0.45)", minR: 2, maxR: 6 });

    // Đầu trang
    const to = p.tet ? `GỬI ${view.name} · XUÂN ${view.tet.yearName}` : christmas ? `GỬI ${view.name} · MERRY CHRISTMAS` : `GỬI ${view.name}`;
    K.text(ctx, to.toLocaleUpperCase("vi-VN"), 64, 72, { size: 20, family: "BVP Bold", color: p.muted, letterSpacing: 3, maxWidth: 940 });
    const title = p.tet
        ? `Trưa ngày xuân · ${view.weekdayLong}, ${view.dayMonth}`
        : christmas
        ? `Trưa Giáng sinh · ${view.weekdayLong}, ${view.dayMonth}`
        : `Trưa ${view.weekdayLong.toLocaleLowerCase("vi-VN")}, ${view.dayMonth}`;
    const titleFit = K.fitText(ctx, title, { maxWidth: 940, maxLines: 1, maxSize: 56, minSize: 36, family: "PF BlackItalic" });
    K.drawLines(ctx, titleFit, 64, 92, { family: "PF BlackItalic", color: p.ink });

    if (p.tet) {
        T.drawPetals(ctx, [0, 0, W, H], { count: 46, seed: "polaroid-bg", alpha: 0.9 });
        T.drawBranch(ctx, W + 14, 4, 190, { angle: 150, bend: -30, seed: "polaroid-top", flower: 18 });
    }

    const tapes = p.tapes || [null, null];
    if (view.dishes.length === 1) {
        const withSides = view.sides.length > 0;
        const w = withSides ? 500 : 560;
        const photoH = withSides ? 380 : 440;
        const m = measurePolaroid(ctx, view.dishes[0], w, photoH, withSides ? 46 : 52);
        drawPolaroid(ctx, view.dishes[0], m, {
            cx: withSides ? 64 + w / 2 : W / 2,
            cy: (withSides ? 210 : 196) + m.height / 2,
            w,
            photoH,
            angle: -2,
            photo: p.photos[0],
            tape: tapes[0],
            christmas,
            index: 0,
            isMakeup: view.isMakeup,
        });
        if (withSides) drawSideList(ctx, view.sides, p, tapes[1]);
    } else {
        const w = 440;
        const photoH = 380;
        view.dishes.forEach((dish, i) => {
            const m = measurePolaroid(ctx, dish, w, photoH, 44);
            drawPolaroid(ctx, dish, m, {
                cx: i === 0 ? 70 + w / 2 : 560 + w / 2,
                cy: (i === 0 ? 230 : 270) + m.height / 2,
                w,
                photoH,
                angle: i === 0 ? -4 : 3,
                photo: p.photos[i],
                tape: tapes[i],
                christmas,
                index: i,
                isMakeup: view.isMakeup,
            });
        });
    }

    drawNote(ctx, view, p, christmas);

    if (christmas) {
        X.drawGift(ctx, 70, H - 150, 110, 90, { box: X.XMAS.green, ribbon: X.XMAS.gold });
        X.drawGift(ctx, 196, H - 120, 80, 60, { box: "#FFF6E5", ribbon: X.XMAS.red });
    } else if (p.tet) {
        T.drawLiXi(ctx, 226, H - 112, 130, { angle: 12 });
        T.drawBanhChung(ctx, 128, H - 100, 124, { angle: -7 });
    } else {
        K.text(ctx, "Ăn ngon nhé!", 70, H - 80, { size: 22, family: "PF BoldItalic", color: p.muted });
    }
}

module.exports = { id: "polaroid", title: "Polaroid Pinboard", width: W, height: H, draw };
