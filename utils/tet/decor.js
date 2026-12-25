/**
 * Đồ trang trí Tết Việt dùng chung cho theme "tet" (poster báo cơm + quote):
 * cành đào, cành mai, cánh hoa rơi, bánh chưng, bao lì xì, đèn Hội An, trống đồng,
 * dây pháo, chậu quất, pháo hoa, mây, đầu dê (năm Mùi), con dấu. Vẽ bằng hình học, không cần ảnh.
 */
const { seededRandom } = require("../meal-poster/schedule");

const TET = {
    red: "#C62022",
    redDark: "#8C1218",
    redDeep: "#5A0C12",
    peach: "#F48BA5",
    peachSoft: "#FBD3DB",
    peachDark: "#C23B62",
    mai: "#FBC21D",
    maiSoft: "#FFE58A",
    maiDark: "#E08A00",
    gold: "#E9B44C",
    goldLight: "#FBE3A1",
    goldDark: "#9A6A12",
    leaf: "#2F7D3B",
    leafDark: "#1D5429",
    leafLight: "#7DB356",
    bark: "#4A2C22",
    paper: "#FFF6E3",
    ink: "#2B1410",
};

const FLOWERS = {
    dao: { edge: "#F48BA5", mid: "#FBC2CF", heart: "#C7315C", stamen: "#A3224A", anther: "#FFD54A", bud: "#E4577F", leaf: "#7DA84B" },
    mai: { edge: "#FBB90F", mid: "#FFDF5E", heart: "#E07B00", stamen: "#B85C00", anther: "#8C3B00", bud: "#8DB23E", leaf: "#8A9A3A" },
    gold: { edge: "#D9A441", mid: "#F6DB95", heart: "#8E6114", stamen: "#8E6114", anther: "#6E480A", bud: "#D9A441", leaf: "#B98A32" },
};

const TAU = Math.PI * 2;

function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
}

// ---------- Hoa ----------

/** Bông 5 cánh nhìn thẳng, (x, y) = tâm, r = bán kính bông */
function drawBlossom(ctx, x, y, r, { kind = "dao", angle = 0 } = {}) {
    const c = FLOWERS[kind];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
    grad.addColorStop(0, c.heart);
    grad.addColorStop(0.28, c.mid);
    grad.addColorStop(1, c.edge);
    for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * TAU) / 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.62, -r * 0.32, -r * 0.55, -r * 1.0, -r * 0.1, -r * 0.99);
        ctx.quadraticCurveTo(0, -r * 0.88, r * 0.1, -r * 0.99); // khía nhỏ ở đầu cánh
        ctx.bezierCurveTo(r * 0.55, -r * 1.0, r * 0.62, -r * 0.32, 0, 0);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = Math.max(0.6, r * 0.035);
        ctx.stroke();
        ctx.restore();
    }
    ctx.lineCap = "round";
    for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + 0.3;
        const len = r * (i % 2 ? 0.42 : 0.32);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.strokeStyle = c.stamen;
        ctx.lineWidth = Math.max(0.7, r * 0.04);
        ctx.stroke();
        dot(ctx, Math.cos(a) * len, Math.sin(a) * len, Math.max(0.9, r * 0.06), c.anther);
    }
    dot(ctx, 0, 0, r * 0.11, c.heart);
    ctx.restore();
}

function drawBud(ctx, x, y, r, { kind = "dao", angle = 0 } = {}) {
    const c = FLOWERS[kind];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.7);
    ctx.bezierCurveTo(-r, r * 0.2, -r * 0.6, -r, 0, -r * 1.1);
    ctx.bezierCurveTo(r * 0.6, -r, r, r * 0.2, 0, r * 0.7);
    ctx.fillStyle = c.bud;
    ctx.fill();
    dot(ctx, 0, r * 0.6, r * 0.42, "rgba(70,40,25,0.75)");
    ctx.restore();
}

function drawLeaf(ctx, x, y, len, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0);
    ctx.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(len * 0.08, 0);
    ctx.lineTo(len * 0.85, 0);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = Math.max(0.6, len * 0.035);
    ctx.stroke();
    ctx.restore();
}

/**
 * Cành hoa: thân thon dần + nhánh con + hoa, nụ, lá. (x, y) = gốc cành.
 * angle: hướng cành (độ, 0 = sang phải, 90 = xuống). bend: độ cong (độ).
 */
function drawBranch(ctx, x, y, length, { angle = 0, bend = 30, kind = "dao", seed = "branch", flower = length * 0.062, bark = TET.bark, density = 1 } = {}) {
    const rand = seededRandom(`tet-${seed}`);
    const blooms = [];
    const leafColor = FLOWERS[kind].leaf;

    const grow = (sx, sy, dir, len, width, curve, depth) => {
        const steps = 14;
        let px = sx;
        let py = sy;
        let a = dir;
        ctx.strokeStyle = bark;
        ctx.lineCap = "round";
        for (let i = 0; i < steps; i++) {
            a += curve / steps + (rand() - 0.5) * 0.2;
            const nx = px + (Math.cos(a) * len) / steps;
            const ny = py + (Math.sin(a) * len) / steps;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(nx, ny);
            ctx.lineWidth = Math.max(1.2, width * (1 - (i / steps) * 0.75));
            ctx.stroke();
            px = nx;
            py = ny;
            if (depth > 0 && i > 1 && i < steps - 1 && i % (depth === 2 ? 3 : 4) === 2) {
                const side = (i / 3) % 2 < 1 ? 1 : -1;
                grow(px, py, a + side * (0.55 + rand() * 0.4), len * (0.3 + rand() * 0.16), width * 0.5, side * -0.4, depth - 1);
            }
            if (i > 2 && rand() < 0.3 * density) blooms.push([px, py, a, rand()]);
        }
        blooms.push([px, py, a, rand() * 0.6]);
    };
    grow(x, y, (angle * Math.PI) / 180, length, length * 0.034, (bend * Math.PI) / 180, 2);

    // Hoa quá sát nhau thì đổi thành lá / nụ cho cành thoáng
    const open = [];
    for (const b of blooms) {
        if (b[3] > 0.72) continue;
        if (open.some((o) => Math.hypot(o[0] - b[0], o[1] - b[1]) < flower * 1.3)) b[3] = 0.6 + b[3] * 0.5;
        else open.push(b);
    }
    // Lá và nụ trước, hoa nở sau cùng để nằm trên
    for (const [bx, by, a, t] of blooms) {
        if (t > 0.45) drawLeaf(ctx, bx, by, flower * 1.25, a + (t > 0.7 ? 0.8 : -0.8), leafColor);
        if (t > 0.72) drawBud(ctx, bx + Math.cos(a + 1.4) * flower * 0.5, by + Math.sin(a + 1.4) * flower * 0.5, flower * 0.42, { kind, angle: a + Math.PI });
    }
    for (const [bx, by, a, t] of open) {
        drawBlossom(ctx, bx, by, flower * (0.72 + t * 0.6), { kind, angle: a + t * 5 });
    }
}

/** Chùm 3 bông + lá + nụ để gắn vào góc khung, (x, y) = tâm chùm, size = bề ngang */
function drawSprig(ctx, x, y, size, { kind = "dao", angle = 0 } = {}) {
    const s = size / 100;
    const leaf = FLOWERS[kind].leaf;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    for (const [a, l] of [[-2.7, 56], [-0.45, 56], [2.5, 46], [0.7, 44], [-1.5, 44]]) drawLeaf(ctx, 0, 0, l * s, a, leaf);
    drawBud(ctx, -44 * s, 14 * s, 9 * s, { kind, angle: -1.9 });
    drawBud(ctx, 40 * s, 22 * s, 8 * s, { kind, angle: 2 });
    drawBlossom(ctx, -20 * s, 6 * s, 21 * s, { kind, angle: 0.4 });
    drawBlossom(ctx, 21 * s, 8 * s, 19 * s, { kind, angle: 1.1 });
    drawBlossom(ctx, 1 * s, -13 * s, 23 * s, { kind });
    ctx.restore();
}

/** Cánh hoa rơi rải rác trong vùng area = [x, y, w, h] */
function drawPetals(ctx, area, { kind = "dao", count = 24, seed = "petals", min = 7, max = 15, alpha = 0.75 } = {}) {
    const rand = seededRandom(`tet-${seed}`);
    const c = FLOWERS[kind];
    const [ax, ay, aw, ah] = area;
    for (let i = 0; i < count; i++) {
        const s = min + rand() * (max - min);
        ctx.save();
        ctx.translate(ax + rand() * aw, ay + rand() * ah);
        ctx.rotate(rand() * TAU);
        ctx.scale(1, 0.55 + rand() * 0.45);
        ctx.globalAlpha = alpha * (0.55 + rand() * 0.45);
        ctx.beginPath();
        ctx.moveTo(0, s * 0.5);
        ctx.bezierCurveTo(-s * 0.7, 0, -s * 0.4, -s * 0.6, 0, -s * 0.42);
        ctx.bezierCurveTo(s * 0.4, -s * 0.6, s * 0.7, 0, 0, s * 0.5);
        ctx.fillStyle = rand() > 0.5 ? c.edge : c.mid;
        ctx.fill();
        ctx.restore();
    }
}

// ---------- Đồ Tết ----------

/** Bánh chưng gói lá dong buộc lạt, (cx, cy) = tâm, s = cạnh */
function drawBanhChung(ctx, cx, cy, s, { angle = 0, shadow = true } = {}) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle * Math.PI) / 180);
    const h = s / 2;
    ctx.save();
    if (shadow) {
        ctx.shadowColor = "rgba(0,0,0,0.3)";
        ctx.shadowBlur = s * 0.12;
        ctx.shadowOffsetY = s * 0.05;
    }
    const g = ctx.createLinearGradient(-h, -h, h, h);
    g.addColorStop(0, "#4F9A48");
    g.addColorStop(0.5, "#2F7D3B");
    g.addColorStop(1, "#1D5429");
    ctx.beginPath();
    ctx.roundRect(-h, -h, s, s, s * 0.07);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-h, -h, s, s, s * 0.07);
    ctx.clip();
    // Nếp lá: 2 mảng lá gấp chéo, gân lá song song
    ctx.beginPath();
    ctx.moveTo(-h, -h);
    ctx.lineTo(h, -h);
    ctx.lineTo(-h, h);
    ctx.closePath();
    ctx.fillStyle = "rgba(160,210,110,0.16)";
    ctx.fill();
    ctx.lineWidth = Math.max(0.7, s * 0.008);
    for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(-h + i * s * 0.1, -h);
        ctx.lineTo(-h + i * s * 0.1 + s * 0.5, h);
        ctx.strokeStyle = i % 3 === 0 ? "rgba(210,235,160,0.28)" : "rgba(10,50,20,0.2)";
        ctx.stroke();
    }
    // Lạt giang: 2 dọc 2 ngang
    for (const t of [-0.17, 0.17]) {
        for (const vertical of [true, false]) {
            const w = s * 0.045;
            ctx.fillStyle = "rgba(0,0,0,0.22)";
            if (vertical) ctx.fillRect(t * s - w / 2 + s * 0.012, -h, w, s);
            else ctx.fillRect(-h, t * s - w / 2 + s * 0.012, s, w);
            ctx.fillStyle = "#EBDD9C";
            if (vertical) ctx.fillRect(t * s - w / 2, -h, w, s);
            else ctx.fillRect(-h, t * s - w / 2, s, w);
        }
    }
    ctx.restore();
    ctx.restore();
}

/** Bao lì xì đứng, (cx, cy) = tâm, h = chiều cao */
function drawLiXi(ctx, cx, cy, h, { angle = 0, red = TET.red, gold = TET.gold, kind = "mai" } = {}) {
    const w = h * 0.62;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = h * 0.1;
    ctx.shadowOffsetY = h * 0.04;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.05);
    ctx.fillStyle = red;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(-w / 2 + h * 0.04, -h / 2 + h * 0.04, w - h * 0.08, h * 0.92, h * 0.03);
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1, h * 0.012);
    ctx.stroke();
    // Nắp bao
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2 + h * 0.03);
    ctx.quadraticCurveTo(0, h * 0.02, w / 2, -h / 2 + h * 0.03);
    ctx.quadraticCurveTo(w / 2, -h / 2, w / 2 - h * 0.04, -h / 2);
    ctx.lineTo(-w / 2 + h * 0.04, -h / 2);
    ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h / 2 + h * 0.03);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.stroke();
    dot(ctx, 0, h * 0.02, h * 0.15, gold);
    drawBlossom(ctx, 0, h * 0.02, h * 0.12, { kind });
    ctx.restore();
}

/** Đèn lồng Hội An dáng củ tỏi, (x, y) = đỉnh dây, r = nửa bề ngang */
function drawLantern(ctx, x, y, r, { string = 0, color = TET.red, dark = TET.redDark, gold = TET.gold } = {}) {
    ctx.save();
    ctx.translate(x, y + string);
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, -string);
    ctx.lineTo(0, 0);
    ctx.stroke();
    const top = r * 0.2;
    const bottom = r * 2.05;
    const body = (k) => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.34 * k, top);
        ctx.bezierCurveTo(-r * 1.32 * k, r * 0.5, -r * 1.12 * k, r * 1.25, -r * 0.26 * k, bottom);
        ctx.lineTo(r * 0.26 * k, bottom);
        ctx.bezierCurveTo(r * 1.12 * k, r * 1.25, r * 1.32 * k, r * 0.5, r * 0.34 * k, top);
        ctx.closePath();
    };
    const g = ctx.createRadialGradient(0, r * 0.95, r * 0.1, 0, r * 0.95, r * 1.15);
    g.addColorStop(0, "#FFC46B");
    g.addColorStop(0.5, color);
    g.addColorStop(1, dark);
    ctx.save();
    ctx.shadowColor = "rgba(255,130,50,0.45)";
    ctx.shadowBlur = r * 0.6;
    body(1);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,230,170,0.5)";
    ctx.lineWidth = Math.max(0.8, r * 0.03);
    for (const k of [0.38, 0.72]) {
        body(k);
        ctx.stroke();
    }
    ctx.fillStyle = TET.bark;
    ctx.beginPath();
    ctx.roundRect(-r * 0.4, 0, r * 0.8, r * 0.22, r * 0.05);
    ctx.roundRect(-r * 0.32, bottom - r * 0.04, r * 0.64, r * 0.18, r * 0.05);
    ctx.fill();
    const ty = bottom + r * 0.14;
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1, r * 0.045);
    for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.06, ty);
        ctx.lineTo(i * r * 0.1, ty + r * 0.7);
        ctx.stroke();
    }
    dot(ctx, 0, ty + r * 0.06, r * 0.12, gold);
    ctx.restore();
}

/** Mặt trống đồng: ngôi sao 14 cánh + vành răng cưa, chấm, sóng */
function drawBronzeDrum(ctx, cx, cy, r, { color = TET.gold, alpha = 1 } = {}) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, r * 0.009);
    for (const k of [0.33, 0.4, 0.52, 0.58, 0.8, 0.86, 1]) {
        ctx.beginPath();
        ctx.arc(0, 0, r * k, 0, TAU);
        ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
        const a = (i * TAU) / 28;
        const rr = r * (i % 2 ? 0.12 : 0.31);
        ctx.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 48; i++) {
        ctx.save();
        ctx.rotate((i * TAU) / 48);
        ctx.beginPath(); // răng cưa
        ctx.moveTo(-r * 0.05, -r * 0.87);
        ctx.lineTo(0, -r * 0.985);
        ctx.lineTo(r * 0.05, -r * 0.87);
        ctx.fill();
        dot(ctx, 0, -r * 0.55, r * 0.012, color);
        ctx.restore();
    }
    for (let i = 0; i < 28; i++) dot(ctx, Math.sin((i * TAU) / 28) * r * 0.365, Math.cos((i * TAU) / 28) * r * 0.365, r * 0.014, color);
    // Đàn chim Lạc bay ngược chiều kim đồng hồ
    for (let i = 0; i < 9; i++) {
        ctx.save();
        ctx.rotate((i * TAU) / 9);
        ctx.translate(0, -r * 0.69);
        const u = r * 0.011;
        ctx.beginPath();
        ctx.moveTo(-17 * u, -1 * u);
        ctx.lineTo(-7 * u, -3 * u);
        ctx.quadraticCurveTo(-4 * u, -3 * u, -1 * u, -1.5 * u);
        ctx.lineTo(3 * u, -8 * u);
        ctx.lineTo(8 * u, -7 * u);
        ctx.lineTo(6 * u, 0);
        ctx.lineTo(16 * u, 3 * u);
        ctx.lineTo(15 * u, 5.5 * u);
        ctx.lineTo(3 * u, 3 * u);
        ctx.quadraticCurveTo(-4 * u, 3 * u, -7 * u, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}

/** Dây pháo tết treo dọc, (x, y) = đỉnh dây, n = số cặp pháo */
function drawFirecrackers(ctx, x, y, { n = 6, size = 34, angle = 0 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    const step = size * 0.62;
    ctx.strokeStyle = TET.goldDark;
    ctx.lineWidth = size * 0.09;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, step * (n + 1));
    ctx.stroke();
    for (let i = 0; i < n; i++) {
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(0, step * (i + 0.7));
            ctx.rotate(side * 0.95);
            const w = size * 0.36;
            const h = size;
            const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
            g.addColorStop(0, "#A3151A");
            g.addColorStop(0.4, "#E8403A");
            g.addColorStop(1, "#A3151A");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.roundRect(-w / 2, size * 0.06, w, h, size * 0.05);
            ctx.fill();
            ctx.fillStyle = TET.gold;
            ctx.fillRect(-w / 2, size * 0.16, w, size * 0.1);
            ctx.fillRect(-w / 2, size * 0.86, w, size * 0.1);
            ctx.restore();
        }
    }
    dot(ctx, 0, 0, size * 0.16, TET.gold);
    const ty = step * (n + 1);
    ctx.lineWidth = size * 0.05;
    ctx.strokeStyle = TET.gold;
    for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(0, ty);
        ctx.lineTo(i * size * 0.12, ty + size * 0.7);
        ctx.stroke();
    }
    ctx.restore();
}

/** Chậu quất, (x, y) = giữa đáy chậu, h = chiều cao tổng */
function drawKumquat(ctx, x, y, h, { pot = TET.red } = {}) {
    const rand = seededRandom("tet-quat");
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = TET.bark;
    ctx.fillRect(-h * 0.018, -h * 0.42, h * 0.036, h * 0.2);
    // Tán hình búp: nhiều cụm lá chồng nhau, hẹp dần lên ngọn
    const inside = () => {
        const t = rand();
        const half = h * 0.3 * Math.sin(Math.PI * (0.18 + t * 0.78)) * (1.12 - t * 0.5);
        return [(rand() * 2 - 1) * half, -h * 0.34 - t * h * 0.62];
    };
    for (let i = 0; i < 420; i++) {
        const [lx, ly] = inside();
        const a = rand() * TAU;
        const len = h * 0.095;
        drawLeaf(ctx, lx - (Math.cos(a) * len) / 2, ly - (Math.sin(a) * len) / 2, len, a, ["#1F5B2C", "#2F7D3B", "#4C9A45"][Math.floor((i / 420) * 3)]);
    }
    for (let i = 0; i < 26; i++) {
        const [ox, oy] = inside();
        const r = h * 0.026;
        const g = ctx.createRadialGradient(ox - r * 0.3, oy - r * 0.3, r * 0.1, ox, oy, r);
        g.addColorStop(0, "#FFD27A");
        g.addColorStop(1, "#F07F13");
        dot(ctx, ox, oy, r, g);
    }
    ctx.beginPath();
    ctx.moveTo(-h * 0.17, -h * 0.23);
    ctx.lineTo(h * 0.17, -h * 0.23);
    ctx.lineTo(h * 0.12, 0);
    ctx.lineTo(-h * 0.12, 0);
    ctx.closePath();
    ctx.fillStyle = pot;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-h * 0.195, -h * 0.265, h * 0.39, h * 0.06, h * 0.015);
    ctx.fillStyle = TET.gold;
    ctx.fill();
    drawBlossom(ctx, 0, -h * 0.1, h * 0.055, { kind: "gold" });
    ctx.restore();
}

/** Chùm pháo hoa nở, (x, y) = tâm */
function drawFirework(ctx, x, y, r, { color = TET.mai, color2 = "#FFFFFF", rays = 18, seed = "fw", alpha = 1 } = {}) {
    const rand = seededRandom(`tet-${seed}`);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    glow.addColorStop(0, `${color}55`);
    glow.addColorStop(1, `${color}00`);
    dot(ctx, 0, 0, r, glow);
    ctx.lineCap = "round";
    for (let ring = 0; ring < 2; ring++) {
        const n = ring ? Math.round(rays * 0.6) : rays;
        for (let i = 0; i < n; i++) {
            const a = (i * TAU) / n + ring * 0.2;
            const len = r * (ring ? 0.52 : 0.84 + rand() * 0.16);
            const c = ring ? color2 : color;
            ctx.save();
            ctx.rotate(a);
            const g = ctx.createLinearGradient(r * 0.12, 0, len, 0);
            g.addColorStop(0, `${c}00`);
            g.addColorStop(1, c);
            ctx.strokeStyle = g;
            ctx.lineWidth = Math.max(1.2, r * 0.018);
            ctx.beginPath();
            ctx.moveTo(r * 0.12, 0);
            ctx.quadraticCurveTo(len * 0.6, 0, len, r * 0.04);
            ctx.stroke();
            dot(ctx, len, r * 0.04, Math.max(1.6, r * 0.026), c);
            ctx.restore();
        }
    }
    ctx.restore();
}

/** Mây cuộn kiểu hoa văn đình chùa, (x, y) = giữa đáy, w = bề ngang */
function drawCloud(ctx, x, y, w, { color = TET.gold, fill = null, lineWidth = Math.max(1.5, w * 0.014) } = {}) {
    ctx.save();
    ctx.translate(x, y);
    const lobes = [
        [-0.31, 0.13],
        [0.31, 0.13],
        [-0.12, 0.2],
        [0.13, 0.17],
    ];
    ctx.lineCap = "round";
    for (const [lx, lr] of lobes) {
        const cx = lx * w;
        const r = lr * w;
        ctx.beginPath();
        ctx.arc(cx, -r, r, 0, TAU);
        if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
        }
        // Xoắn ốc 1.6 vòng
        const dir = lx < 0 ? 1 : -1;
        ctx.beginPath();
        for (let t = 0; t <= 1; t += 0.02) {
            const a = Math.PI / 2 + dir * t * TAU * 1.6;
            const rr = r * (1 - t * 0.82);
            const px = cx + Math.cos(a) * rr;
            const py = -r + Math.sin(a) * rr;
            if (t === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(w * 0.5, 0);
    ctx.stroke();
    ctx.restore();
}

/** Đầu dê (năm Mùi) nhìn thẳng, nét đơn giản kiểu tranh dân gian */
function drawGoat(ctx, cx, cy, s, { face = TET.paper, horn = TET.gold, ink = TET.ink, accent = TET.red } = {}) {
    const u = s / 100;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const lw = 2.6 * u;
    const shape = (fill, path) => {
        ctx.beginPath();
        path();
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.stroke();
    };
    for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d, 1);
        // Sừng cong ra ngoài
        shape(horn, () => {
            ctx.moveTo(5 * u, -22 * u);
            ctx.bezierCurveTo(8 * u, -46 * u, 26 * u, -54 * u, 42 * u, -42 * u);
            ctx.bezierCurveTo(30 * u, -44 * u, 21 * u, -36 * u, 19 * u, -17 * u);
        });
        for (const [a, b, c, e] of [[8, -33, 20, -27], [14, -42, 23, -36], [23, -48, 28, -42]]) {
            ctx.beginPath();
            ctx.moveTo(a * u, b * u);
            ctx.lineTo(c * u, e * u);
            ctx.lineWidth = lw * 0.6;
            ctx.stroke();
        }
        // Tai
        shape(face, () => {
            ctx.moveTo(20 * u, -10 * u);
            ctx.bezierCurveTo(32 * u, -20 * u, 46 * u, -14 * u, 48 * u, -2 * u);
            ctx.bezierCurveTo(38 * u, 4 * u, 26 * u, 2 * u, 19 * u, -2 * u);
        });
        ctx.restore();
    }
    // Râu
    shape(face, () => {
        ctx.moveTo(-7 * u, 30 * u);
        ctx.quadraticCurveTo(-6 * u, 44 * u, 2 * u, 52 * u);
        ctx.quadraticCurveTo(7 * u, 42 * u, 7 * u, 30 * u);
    });
    // Mặt
    shape(face, () => {
        ctx.moveTo(0, -24 * u);
        ctx.bezierCurveTo(20 * u, -24 * u, 25 * u, -8 * u, 20 * u, 8 * u);
        ctx.bezierCurveTo(17 * u, 22 * u, 13 * u, 35 * u, 0, 35 * u);
        ctx.bezierCurveTo(-13 * u, 35 * u, -17 * u, 22 * u, -20 * u, 8 * u);
        ctx.bezierCurveTo(-25 * u, -8 * u, -20 * u, -24 * u, 0, -24 * u);
    });
    for (const d of [-1, 1]) {
        dot(ctx, d * 10.5 * u, 2 * u, 3 * u, ink);
        dot(ctx, d * 9.6 * u, 1 * u, 1 * u, "#FFFFFF");
        ctx.save();
        ctx.globalAlpha = 0.55;
        dot(ctx, d * 13 * u, 13 * u, 4 * u, accent);
        ctx.restore();
        dot(ctx, d * 3.4 * u, 22 * u, 1.4 * u, ink);
    }
    ctx.beginPath();
    ctx.moveTo(-6 * u, 27 * u);
    ctx.quadraticCurveTo(0, 32 * u, 6 * u, 27 * u);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.75;
    ctx.stroke();
    drawBlossom(ctx, 0, -14 * u, 8.5 * u, { kind: "dao" });
    ctx.restore();
}

/** Con dấu tròn đỏ: năm Mùi thì có đầu dê, năm khác thì bông mai */
function drawYearSeal(ctx, cx, cy, r, { isGoatYear = true, bg = TET.red, ring = TET.gold } = {}) {
    dot(ctx, cx, cy, r, bg);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.9, 0, TAU);
    ctx.strokeStyle = ring;
    ctx.lineWidth = Math.max(1.5, r * 0.04);
    ctx.stroke();
    if (isGoatYear) drawGoat(ctx, cx, cy + r * 0.03, r * 1.35);
    else drawBlossom(ctx, cx, cy, r * 0.68, { kind: "mai" });
}

/** Góc khung kiểu triện gấp khúc, (x, y) = góc, sx/sy = hướng vào trong (1 | -1) */
function drawFretCorner(ctx, x, y, s, { sx = 1, sy = 1, color = TET.gold, lineWidth = 3 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((sx * s) / 10, (sy * s) / 10);
    ctx.beginPath();
    const pts = [[10, 0], [0, 0], [0, 10], [3, 10], [3, 3], [10, 3], [10, 6], [6, 6], [6, 8.5]];
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "miter";
    ctx.stroke();
}

module.exports = {
    TET,
    dot,
    drawBlossom,
    drawBud,
    drawLeaf,
    drawBranch,
    drawSprig,
    drawPetals,
    drawBanhChung,
    drawLiXi,
    drawLantern,
    drawBronzeDrum,
    drawFirecrackers,
    drawKumquat,
    drawFirework,
    drawCloud,
    drawGoat,
    drawYearSeal,
    drawFretCorner,
};
