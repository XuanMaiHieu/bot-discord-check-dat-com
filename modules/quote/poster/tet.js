/**
 * Trang trí Tết cho 6 layout Quote Poster (theme "tet").
 * Nguyên tắc: hoa lá chỉ nằm ở góc, viền, đầu và chân trang. Hình minh họa
 * (bánh chưng, quất, đầu dê...) chỉ vẽ khi câu ngắn còn chừa chỗ, xem `drawVignette`.
 */
const T = require("../../../utils/tet/decor");
const { WIDTH: W, HEIGHT: H } = require("./palettes");

// Vùng trống dưới câu quote tối thiểu (px) để vẽ hình minh họa
const MIN_VIGNETTE = 120;
const MAX_VIGNETTE = 230;

// Đủ chỗ thì vẽ. align "center": dưới dòng tác giả; "right": bên phải dòng tác giả
function drawVignette(ctx, { textBottom, bottom, align, right = 0 }, draw) {
    const top = align === "center" ? textBottom + 34 : textBottom - 56;
    const size = Math.min(MAX_VIGNETTE, bottom - top);
    if (size < MIN_VIGNETTE) return;
    draw(align === "center" ? W / 2 : right - size / 2, bottom - size / 2, size);
}

function drawBanhChungAndLiXi(ctx, cx, cy, size) {
    T.drawLiXi(ctx, cx + size * 0.3, cy - size * 0.06, size * 0.82, { angle: 13 });
    T.drawBanhChung(ctx, cx - size * 0.16, cy + size * 0.12, size * 0.68, { angle: -7 });
}

const DECOR = {
    editorial: {
        back(ctx) {
            T.drawBranch(ctx, 26, 60, 180, { angle: 32, bend: 14, seed: "q-ed-1", flower: 21 });
            T.drawBranch(ctx, W - 26, 60, 180, { angle: 148, bend: -14, kind: "mai", seed: "q-ed-2", flower: 21 });
            T.drawFretCorner(ctx, 64, H - 64, 46, { sy: -1, color: T.TET.gold, lineWidth: 2.5 });
            T.drawFretCorner(ctx, W - 64, H - 64, 46, { sx: -1, sy: -1, color: T.TET.gold, lineWidth: 2.5 });
        },
        front(ctx, tet, area) {
            drawVignette(ctx, { ...area, align: "center" }, (cx, cy, size) =>
                T.drawYearSeal(ctx, cx, cy, Math.min(72, size * 0.4), { isGoatYear: tet.isGoatYear })
            );
        },
    },
    monolith: {
        back(ctx) {
            T.drawBronzeDrum(ctx, W / 2, H * 0.52, 520, { color: "#F3C45E", alpha: 0.05 });
            T.drawFirework(ctx, 890, 118, 118, { color: "#FFD04A", seed: "q-mo-1", rays: 22 });
            T.drawFirework(ctx, 772, 84, 42, { color: "#FF8FB0", color2: "#FFE58A", seed: "q-mo-2", rays: 14 });
            T.drawFirework(ctx, 1006, 196, 40, { color: "#FF6A5A", color2: "#FFE58A", seed: "q-mo-3", rays: 14 });
            T.drawSprig(ctx, W / 2 + 40, H - 88, 74, { kind: "gold" });
        },
        front(ctx, tet, area) {
            drawVignette(ctx, { ...area, align: "right", right: W - 110 }, (cx, cy, size) => {
                T.drawLantern(ctx, cx - size * 0.24, cy - size * 0.5, size * 0.21, { string: size * 0.1 });
                T.drawLantern(ctx, cx + size * 0.24, cy - size * 0.5, size * 0.25, { string: size * 0.2, color: "#E08A00", dark: "#8A4A00" });
            });
        },
    },
    gazette: {
        back(ctx) {
            T.drawSprig(ctx, W - 226, 112, 92, { kind: "mai", angle: -8 });
            T.drawSprig(ctx, W - 318, 116, 72, { angle: 10 });
            T.drawSprig(ctx, 268, H - 88, 66, { kind: "mai" });
        },
        front(ctx, tet, area) {
            drawVignette(ctx, { ...area, align: "right", right: W - 72 }, (cx, cy, size) => T.drawKumquat(ctx, cx + size * 0.2, cy + size / 2 + 6, size * 1.12));
        },
    },
    swiss: {
        back(ctx) {
            T.drawPetals(ctx, [0, 0, W, H], { count: 60, seed: "q-sw", alpha: 0.9, max: 20 });
        },
        // Hoa văn gọn trong dải màu đầu thẻ [x, y, w, h]
        band(ctx, [x, y, w, h]) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, [26, 26, 0, 0]);
            ctx.clip();
            T.drawBronzeDrum(ctx, x + w - 60, y + h / 2, 190, { color: "#FFE2A0", alpha: 0.28 });
            T.drawBranch(ctx, x + w * 0.62, y - 8, 190, { angle: 34, bend: -30, kind: "mai", seed: "q-sw-1", flower: 18 });
            ctx.restore();
        },
        front(ctx, tet, area) {
            drawVignette(ctx, { ...area, align: "right", right: W - 120 }, (cx, cy, size) => drawBanhChungAndLiXi(ctx, cx, cy - 6, size * 0.92));
        },
    },
    postcard: {
        back(ctx) {
            T.drawSprig(ctx, 44, 46, 96, { angle: -40 });
            T.drawSprig(ctx, W - 46, H - 46, 96, { kind: "mai", angle: 140 });
        },
        front(ctx, tet, area) {
            drawVignette(ctx, { ...area, align: "right", right: W - 40 }, (cx, cy, size) =>
                T.drawBranch(ctx, W - 40, cy + size * 0.42, size * 1.35, { angle: 206, bend: 24, seed: "q-pc", flower: 24 })
            );
        },
    },
    botanical: {
        back(ctx) {
            T.drawPetals(ctx, [0, 0, W, H], { count: 40, seed: "q-bo", alpha: 0.8, max: 20 });
        },
        front(ctx, tet, area) {
            T.drawBranch(ctx, -14, 40, 225, { angle: 34, bend: 16, seed: "q-bo-1", flower: 24 });
            T.drawBranch(ctx, W + 14, H - 30, 225, { angle: 206, bend: 8, kind: "mai", seed: "q-bo-2", flower: 24 });
            drawVignette(ctx, { ...area, align: "center" }, (cx, cy, size) => drawBanhChungAndLiXi(ctx, cx, cy, Math.min(170, size)));
        },
    },
};

/** Tem Tết trong khung (x, y, w, h): nền đỏ, đầu dê (năm Mùi) hoặc bánh chưng, dòng "XUÂN 2027" */
function drawTetStampArt(ctx, x, y, w, h, tet) {
    ctx.fillStyle = T.TET.red;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    T.drawBronzeDrum(ctx, x + w / 2, y + h * 0.44, w * 0.62, { color: "#FFD27A", alpha: 0.3 });
    ctx.restore();
    if (tet.isGoatYear) T.drawGoat(ctx, x + w / 2, y + h * 0.44, w * 0.78);
    else T.drawBanhChung(ctx, x + w / 2, y + h * 0.44, w * 0.52, { shadow: false });
    ctx.fillStyle = T.TET.goldLight;
    ctx.font = '12px "BVP ExtraBold"';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`XUÂN ${tet.year}`, x + w / 2, y + h - 11);
    ctx.textAlign = "left";
}

module.exports = { DECOR, drawTetStampArt, drawBlossom: T.drawBlossom };
