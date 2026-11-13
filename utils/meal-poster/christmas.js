/**
 * Đồ trang trí Giáng sinh dùng chung cho theme "christmas" của các layout:
 * tuyết rơi, bông tuyết, quả châu, dây đèn, nhánh tầm gửi, mũ Noel, cây thông,
 * hộp quà, kẹo gậy, ngôi sao. Tất cả vẽ bằng hình học, không cần ảnh ngoài.
 */
const { seededRandom, fillCircle, strokeCircle, rotated } = require("./kit");

const XMAS = {
    red: "#C8102E",
    redDark: "#8E0B20",
    green: "#14532D",
    greenMid: "#1E7A46",
    greenLight: "#3FA36B",
    gold: "#E3B341",
    goldDark: "#A87C12",
    snow: "#F8FAFC",
    cream: "#FFF6E5",
    ink: "#1A1A1A",
};

// Chấm tuyết rơi rải đều, cố định theo seed
function drawSnowfall(ctx, w, h, { color = "rgba(255,255,255,0.8)", count = 60, seed = "snow", minR = 2, maxR = 6, area } = {}) {
    const rand = seededRandom(seed);
    const [ax, ay, aw, ah] = area || [0, 0, w, h];
    for (let i = 0; i < count; i++) {
        fillCircle(ctx, ax + rand() * aw, ay + rand() * ah, minR + rand() * (maxR - minR), color);
    }
}

// Bông tuyết 6 cánh, mỗi cánh có 2 nhánh nhỏ
function drawSnowflake(ctx, x, y, size, color, lineWidth = Math.max(2, size / 14)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    const r = size / 2;
    for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.22, -r * 0.75);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.22, -r * 0.75);
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

// Nhiều bông tuyết rải rác
function drawSnowflakes(ctx, w, h, { color = "rgba(255,255,255,0.5)", count = 10, seed = "flakes", minSize = 24, maxSize = 60, area } = {}) {
    const rand = seededRandom(seed);
    const [ax, ay, aw, ah] = area || [0, 0, w, h];
    for (let i = 0; i < count; i++) {
        drawSnowflake(ctx, ax + rand() * aw, ay + rand() * ah, minSize + rand() * (maxSize - minSize), color);
    }
}

// Quả châu treo: dây + nắp + quả tròn có vệt sáng
function drawOrnament(ctx, x, y, r, color, { string = 0, capColor = XMAS.gold, stringColor = "rgba(0,0,0,0.35)" } = {}) {
    if (string > 0) {
        ctx.beginPath();
        ctx.moveTo(x, y - r - string);
        ctx.lineTo(x, y - r);
        ctx.strokeStyle = stringColor;
        ctx.lineWidth = Math.max(1.5, r / 14);
        ctx.stroke();
    }
    ctx.fillStyle = capColor;
    ctx.fillRect(x - r * 0.28, y - r - r * 0.22, r * 0.56, r * 0.3);
    fillCircle(ctx, x, y, r, color);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.7, Math.PI * 1.1, Math.PI * 1.45);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = Math.max(2, r / 6);
    ctx.lineCap = "round";
    ctx.stroke();
}

// Dây đèn võng giữa 2 điểm, bóng đèn đổi màu lần lượt
function drawStringLights(ctx, x1, y1, x2, y2, { sag = 40, count = 12, colors = [XMAS.red, XMAS.gold, XMAS.greenLight, "#4FA3E0"], wire = "rgba(0,0,0,0.45)", bulb = 9 } = {}) {
    const cx = (x1 + x2) / 2;
    const cy = Math.max(y1, y2) + sag;
    const at = (t) => ({
        x: (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
        y: (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
    });
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.strokeStyle = wire;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    for (let i = 0; i < count; i++) {
        const p = at((i + 0.5) / count);
        const color = colors[i % colors.length];
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = bulb * 1.6;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + bulb * 1.1, bulb * 0.75, bulb, 0, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#3A3A3A";
        ctx.fillRect(p.x - bulb * 0.4, p.y - 2, bulb * 0.8, bulb * 0.45);
    }
}

// Nhánh tầm gửi: 2 lá + 3 quả đỏ, (x, y) = tâm chùm quả
function drawHolly(ctx, x, y, size, { leaf = XMAS.greenMid, berry = XMAS.red, angle = 0 } = {}) {
    rotated(ctx, x, y, angle, () => {
        const s = size / 100;
        const leafPath = (dir) => {
            ctx.save();
            ctx.scale(dir, 1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(14 * s, -26 * s, 44 * s, -30 * s, 62 * s, -18 * s);
            ctx.lineTo(54 * s, -8 * s);
            ctx.lineTo(60 * s, 4 * s);
            ctx.bezierCurveTo(40 * s, 12 * s, 16 * s, 10 * s, 0, 0);
            ctx.closePath();
            ctx.fillStyle = leaf;
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(4 * s, -2 * s);
            ctx.lineTo(52 * s, -10 * s);
            ctx.strokeStyle = "rgba(0,0,0,0.22)";
            ctx.lineWidth = 2 * s;
            ctx.stroke();
            ctx.restore();
        };
        leafPath(1);
        leafPath(-1);
        fillCircle(ctx, -8 * s, 4 * s, 11 * s, berry);
        fillCircle(ctx, 8 * s, 4 * s, 11 * s, berry);
        fillCircle(ctx, 0, -9 * s, 11 * s, berry);
        fillCircle(ctx, -11 * s, 1 * s, 3 * s, "rgba(255,255,255,0.5)");
    });
}

// Mũ Noel, (x, y) = giữa vành mũ, width = bề ngang vành
function drawSantaHat(ctx, x, y, width, { angle = -12, red = XMAS.red, fur = XMAS.snow } = {}) {
    rotated(ctx, x, y, angle, () => {
        const w = width;
        ctx.beginPath();
        ctx.moveTo(-w * 0.42, 0);
        ctx.bezierCurveTo(-w * 0.38, -w * 0.55, w * 0.05, -w * 0.85, w * 0.48, -w * 0.62);
        ctx.bezierCurveTo(w * 0.3, -w * 0.5, w * 0.36, -w * 0.25, w * 0.42, 0);
        ctx.closePath();
        ctx.fillStyle = red;
        ctx.fill();
        // Vành lông
        ctx.beginPath();
        ctx.roundRect(-w / 2, -w * 0.08, w, w * 0.2, w * 0.1);
        ctx.fillStyle = fur;
        ctx.fill();
        fillCircle(ctx, w * 0.5, -w * 0.6, w * 0.11, fur);
    });
}

// Cây thông 3 tầng + thân + sao, (x, y) = đỉnh cây, size = chiều cao
function drawPineTree(ctx, x, y, size, { color = XMAS.greenMid, trunk = "#6B3F1D", star = XMAS.gold, ornaments = [XMAS.red, XMAS.gold, XMAS.snow] } = {}) {
    const h = size;
    const tiers = [
        [0.12, 0.42, 0.22],
        [0.3, 0.64, 0.32],
        [0.5, 0.86, 0.42],
    ];
    ctx.fillStyle = trunk;
    ctx.fillRect(x - h * 0.06, y + h * 0.84, h * 0.12, h * 0.16);
    for (const [top, bottom, half] of tiers) {
        ctx.beginPath();
        ctx.moveTo(x, y + h * top);
        ctx.lineTo(x + h * half, y + h * bottom);
        ctx.lineTo(x - h * half, y + h * bottom);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }
    const dots = [
        [-0.1, 0.36],
        [0.12, 0.55],
        [-0.16, 0.7],
        [0.2, 0.8],
        [0.0, 0.62],
    ];
    dots.forEach(([dx, dy], i) => fillCircle(ctx, x + dx * h, y + dy * h, h * 0.035, ornaments[i % ornaments.length]));
    drawStar(ctx, x, y + h * 0.08, h * 0.09, star);
}

// Ngôi sao 5 cánh tô đặc
function drawStar(ctx, x, y, r, color, inner = 0.45) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? r : r * inner;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = x + Math.cos(a) * radius;
        const py = y + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

// Hộp quà có ruy băng + nơ, (x, y) = góc trên trái thân hộp
function drawGift(ctx, x, y, w, h, { box = XMAS.red, ribbon = XMAS.gold } = {}) {
    ctx.fillStyle = box;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(x, y, w, h * 0.22);
    ctx.fillStyle = ribbon;
    ctx.fillRect(x + w / 2 - w * 0.07, y, w * 0.14, h);
    ctx.fillRect(x, y + h * 0.22 - h * 0.06, w, h * 0.12);
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - w * 0.16, y - h * 0.08, w * 0.16, h * 0.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + w / 2 + w * 0.16, y - h * 0.08, w * 0.16, h * 0.1, 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = ribbon;
    ctx.lineWidth = Math.max(3, w * 0.07);
    ctx.stroke();
}

// Kẹo gậy sọc đỏ trắng, (x, y) = chân gậy, h = chiều cao
function drawCandyCane(ctx, x, y, h, { angle = 0, red = XMAS.red, white = XMAS.snow } = {}) {
    rotated(ctx, x, y, angle, () => {
        const w = h * 0.14;
        const hook = h * 0.2;
        const pathCane = () => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -h + hook);
            ctx.arc(hook, -h + hook, hook, Math.PI, 0);
            ctx.lineTo(hook * 2, -h + hook * 1.6);
        };
        ctx.lineCap = "round";
        pathCane();
        ctx.strokeStyle = white;
        ctx.lineWidth = w;
        ctx.stroke();
        pathCane();
        ctx.strokeStyle = red;
        ctx.setLineDash([w * 0.7, w * 0.7]);
        ctx.stroke();
        ctx.setLineDash([]);
    });
}

// Thảm tuyết lượn sóng ở đáy khung
function drawSnowGround(ctx, w, h, height, { color = XMAS.snow, seed = "ground" } = {}) {
    const rand = seededRandom(seed);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - height);
    const bumps = 5;
    for (let i = 0; i < bumps; i++) {
        const x0 = (w / bumps) * i;
        const x1 = (w / bumps) * (i + 1);
        const peak = h - height - 10 - rand() * height * 0.5;
        ctx.quadraticCurveTo((x0 + x1) / 2, peak, x1, h - height + rand() * 8);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

// Lớp tuyết đọng trên mép trên của 1 khối chữ nhật (x, y, w)
function drawSnowCap(ctx, x, y, w, { depth = 18, color = XMAS.snow, seed = "cap" } = {}) {
    const rand = seededRandom(seed);
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 4);
    let cx = x - 4;
    const step = Math.max(24, w / 8);
    while (cx < x + w + 4) {
        const nx = Math.min(cx + step, x + w + 4);
        ctx.quadraticCurveTo((cx + nx) / 2, y + depth * (0.5 + rand() * 0.8), nx, y + 4);
        cx = nx;
    }
    ctx.lineTo(x + w + 4, y - depth * 0.35);
    ctx.quadraticCurveTo(x + w / 2, y - depth * 0.7, x - 4, y - depth * 0.35);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

module.exports = {
    XMAS,
    drawSnowfall,
    drawSnowflake,
    drawSnowflakes,
    drawOrnament,
    drawStringLights,
    drawHolly,
    drawSantaHat,
    drawPineTree,
    drawStar,
    drawGift,
    drawCandyCane,
    drawSnowGround,
    drawSnowCap,
    strokeCircle,
};
