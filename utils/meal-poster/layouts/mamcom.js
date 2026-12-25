/**
 * Mâm Cơm Việt (1000x1160, thiết kế bởi agy): góc nhìn từ trên xuống một mâm cơm tròn đặt giữa bàn,
 * đi kèm đôi đũa gác sứ, đồ ăn kèm ở các góc và thẻ thực đơn ngày mai ở đáy.
 * - default: bàn gỗ lanh ấm, mâm gốm men lam Bát Tràng, chén trà xanh, chén nước chấm + chanh, đũa tre.
 * - christmas: khăn bàn xanh thông phủ tuyết, mâm sứ tiệc viền đỏ rượu vang & sao vàng, tầm gửi, quả châu, cây thông, hộp quà.
 * - tet: bàn sơn mài đỏ son hoa văn gấm, mâm sơn mài viền cánh sen vàng kim, Bắc đào phai - Nam mai vàng,
 *        bánh chưng xanh buộc lạt giang, chùm quất chín, khánh treo Đinh Mùi 2027, đũa gỗ mun bọc vàng.
 */
const K = require("../kit");
const X = require("../christmas");

const W = 1000;
const H = 1160;
const OUTER = 24;
const INNER = 36;
const CX = W / 2;
const TRAY_CY = 564;
const TRAY_R = 352;
const WELL_R = 300;
const INNER_RING_R = 290;

const WEEKDAY_WORDS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

const PALETTES = {
    default: {
        bgCenter: "#F3ECE0",
        bgEdge: "#DFD3C0",
        frameOuter: "#BFA98B",
        frameInner: "#1F4E79",
        headerKicker: "#1F4E79",
        headerInk: "#221D18",
        headerMuted: "#6B5E50",
        headerName: "#173D61",
        rimOuterHi: "#356FA3",
        rimOuterLo: "#12314F",
        rimMid: "#1B4973",
        rimDark: "#123454",
        rimPattern: "#BDD9F0",
        rimLine: "#8FBCE0",
        wellCenter: "#FFFDF9",
        wellEdge: "#F3EDE0",
        wellShade: "rgba(44, 34, 22, 0.14)",
        innerRing: "#2A5F8F",
        dishInk: "#1F1B16",
        dishAccent: "#1F4E79",
        dishKicker: "#2B6294",
        saucerBg: "#EEF4FA",
        saucerRing: "#B9D1E6",
        iconColor: "#1B4973",
        divider: "#C8B89E",
        ampBg: "#1F4E79",
        ampInk: "#FFFDF9",
        footerBg: "#FAF6EE",
        footerBorder: "#1F4E79",
        footerInnerBorder: "#CBB89D",
        footerLabel: "#1F4E79",
        footerInk: "#221D18",
        footerEmpty: "#9B4B1E",
        kicker: "MÂM CƠM TRƯA · VP ABC",
        recipientPrefix: "Phần cơm của ",
        singleKicker: "MÓN CHÍNH HÔM NAY",
        singleSub: "Cơm nhà nóng hổi · Đủ đầy năng lượng",
        chopstickBody: "#B6864C",
        chopstickDark: "#825A2B",
        chopstickTip: "#D9B382",
        chopstickBand: "#1F4E79",
        restBg: "#F7F3EA",
        restBorder: "#2A5F8F",
    },
    christmas: {
        bgCenter: "#195239",
        bgEdge: "#0B261A",
        frameOuter: "#E5BA58",
        frameInner: "#A8822E",
        headerKicker: "#F0CB6E",
        headerInk: "#FFF8EB",
        headerMuted: "#CBE0D4",
        headerName: "#FFE49E",
        rimOuterHi: "#F6D983",
        rimOuterLo: "#A6771C",
        rimMid: "#9B182B",
        rimDark: "#690E1C",
        rimPattern: "#F0CB6E",
        rimLine: "#E6BC57",
        wellCenter: "#FFFDF7",
        wellEdge: "#F3E7D2",
        wellShade: "rgba(58, 28, 14, 0.17)",
        innerRing: "#B68932",
        dishInk: "#2B1418",
        dishAccent: "#A61B2E",
        dishKicker: "#18593A",
        saucerBg: "#F7EFE0",
        saucerRing: "#DFC48C",
        iconColor: "#9B182B",
        divider: "#D9BC84",
        ampBg: "#9B182B",
        ampInk: "#FFE596",
        footerBg: "#FFF8EB",
        footerBorder: "#9B182B",
        footerInnerBorder: "#D9AF4E",
        footerLabel: "#9B182B",
        footerInk: "#231917",
        footerEmpty: "#18593A",
        kicker: "TIỆC TRƯA GIÁNG SINH · VP ABC",
        recipientPrefix: "Phần tiệc gửi ",
        singleKicker: "MÓN CHÍNH GIÁNG SINH",
        singleSub: "Mùa lễ hội ấm áp · Chúc ngon miệng",
        chopstickBody: "#9B182B",
        chopstickDark: "#5F0B18",
        chopstickTip: "#C8283E",
        chopstickBand: "#E6BC57",
        restBg: "#FFF8EB",
        restBorder: "#C99A3B",
    },
    tet: {
        bgCenter: "#84151B",
        bgEdge: "#44070B",
        frameOuter: "#ECC462",
        frameInner: "#B5862A",
        headerKicker: "#F7D47A",
        headerInk: "#FFF7E6",
        headerMuted: "#F0CEBC",
        headerName: "#FFE394",
        rimOuterHi: "#FAD97E",
        rimOuterLo: "#9F6F18",
        rimMid: "#A3181E",
        rimDark: "#690B10",
        rimPattern: "#F4CF72",
        rimLine: "#E5B952",
        wellCenter: "#FFFDF6",
        wellEdge: "#F4E7CE",
        wellShade: "rgba(74, 34, 10, 0.18)",
        innerRing: "#C49130",
        dishInk: "#361113",
        dishAccent: "#B31B22",
        dishKicker: "#A3181E",
        saucerBg: "#FBF1DC",
        saucerRing: "#E4C178",
        iconColor: "#9C161C",
        divider: "#DFBE78",
        ampBg: "#A3181E",
        ampInk: "#FFE28A",
        footerBg: "#FFF8EA",
        footerBorder: "#E5B952",
        footerInnerBorder: "#B52026",
        footerLabel: "#A3181E",
        footerInk: "#2D1213",
        footerEmpty: "#B34B0C",
        kicker: "MÂM CƠM NGÀY XUÂN", // năm + lời nhắn điền theo ngày trong tetPalette
        recipientPrefix: "Mâm xuân dành cho ",
        singleKicker: "MÓN CHÍNH NGÀY XUÂN",
        singleSub: "Ấm no sum vầy",
        chopstickBody: "#2E1A12",
        chopstickDark: "#140A06",
        chopstickTip: "#4B2B1E",
        chopstickBand: "#ECC462",
        restBg: "#FFF6E3",
        restBorder: "#C8952F",
    },
};

// ---------- Nền & khung ----------

function drawBackground(ctx, theme, p) {
    const grad = ctx.createRadialGradient(CX, TRAY_CY - 40, 80, CX, TRAY_CY, H * 0.78);
    grad.addColorStop(0, p.bgCenter);
    grad.addColorStop(1, p.bgEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (theme === "tet") {
        // Ánh sáng vàng ấm nhẹ tỏa sau mâm sơn mài
        const glow = ctx.createRadialGradient(CX, TRAY_CY, 220, CX, TRAY_CY, 510);
        glow.addColorStop(0, "rgba(248, 206, 104, 0.20)");
        glow.addColorStop(0.6, "rgba(248, 206, 104, 0.05)");
        glow.addColorStop(1, "rgba(248, 206, 104, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Hoa văn gấm lục giác - cánh hoa mờ (chất lụa gấm Việt)
        ctx.save();
        ctx.strokeStyle = "rgba(245, 207, 114, 0.065)";
        ctx.lineWidth = 1.2;
        const step = 72;
        for (let y = 0; y <= H + step; y += step) {
            const offset = Math.floor(y / step) % 2 === 0 ? 0 : step / 2;
            for (let x = -step; x <= W + step; x += step) {
                const cx = x + offset;
                ctx.beginPath();
                ctx.arc(cx, y, step * 0.36, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(cx, y - 10);
                ctx.lineTo(cx + 10, y);
                ctx.lineTo(cx, y + 10);
                ctx.lineTo(cx - 10, y);
                ctx.closePath();
                ctx.stroke();
            }
        }
        ctx.restore();
    } else if (theme === "default") {
        // Vân chiếu / vải lanh đan nhẹ
        ctx.save();
        ctx.strokeStyle = "rgba(122, 97, 68, 0.045)";
        ctx.lineWidth = 1;
        for (let y = 12; y < H; y += 16) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W, y);
            ctx.stroke();
        }
        ctx.strokeStyle = "rgba(122, 97, 68, 0.028)";
        for (let x = 12; x < W; x += 24) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }
        ctx.restore();
    } else if (theme === "christmas") {
        X.drawSnowflakes(ctx, W, H, {
            count: 10,
            seed: "mamcom-flakes",
            color: "rgba(255, 248, 235, 0.07)",
            minSize: 42,
            maxSize: 96,
            area: [40, 40, W - 80, H - 80],
        });
        X.drawSnowfall(ctx, W, H, {
            count: 64,
            seed: "mamcom-snow",
            color: "rgba(255, 248, 235, 0.24)",
            minR: 1.5,
            maxR: 4,
        });
    }
}

// Khung viền kép có góc hồi văn Việt (tet) hoặc góc khuyết thanh lịch
function drawFrame(ctx, theme, p) {
    const drawNotchedRect = (pad, notch, color, width) => {
        const l = pad;
        const t = pad;
        const r = W - pad;
        const b = H - pad;
        ctx.beginPath();
        ctx.moveTo(l + notch, t);
        ctx.lineTo(r - notch, t);
        ctx.lineTo(r - notch, t + notch);
        ctx.lineTo(r, t + notch);
        ctx.lineTo(r, b - notch);
        ctx.lineTo(r - notch, b - notch);
        ctx.lineTo(r - notch, b);
        ctx.lineTo(l + notch, b);
        ctx.lineTo(l + notch, b - notch);
        ctx.lineTo(l, b - notch);
        ctx.lineTo(l, t + notch);
        ctx.lineTo(l + notch, t + notch);
        ctx.closePath();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    };

    if (theme === "tet") {
        drawNotchedRect(OUTER, 18, p.frameOuter, 2.5);
        drawNotchedRect(INNER, 12, p.frameInner, 1.2);
        // Chấm thoi vàng tại 4 góc khuyết
        for (const [gx, gy] of [
            [OUTER + 9, OUTER + 9],
            [W - OUTER - 9, OUTER + 9],
            [OUTER + 9, H - OUTER - 9],
            [W - OUTER - 9, H - OUTER - 9],
        ]) {
            K.rotated(ctx, gx, gy, 45, () => {
                ctx.fillStyle = p.frameOuter;
                ctx.fillRect(-4, -4, 8, 8);
            });
        }
    } else if (theme === "default") {
        K.strokeRoundRect(ctx, OUTER, OUTER, W - OUTER * 2, H - OUTER * 2, 16, p.frameOuter, 2);
        K.strokeRoundRect(ctx, INNER, INNER, W - INNER * 2, H - INNER * 2, 10, p.frameInner, 1.2);
    } else {
        drawNotchedRect(OUTER, 14, p.frameOuter, 2);
        K.strokeRoundRect(ctx, INNER, INNER, W - INNER * 2, H - INNER * 2, 8, p.frameInner, 1.2);
        for (const [gx, gy] of [
            [OUTER + 7, OUTER + 7],
            [W - OUTER - 7, OUTER + 7],
            [OUTER + 7, H - OUTER - 7],
            [W - OUTER - 7, H - OUTER - 7],
        ]) {
            X.drawStar(ctx, gx, gy, 6, p.frameOuter);
        }
    }
}

// ---------- Mâm tròn trung tâm ----------

function drawTray(ctx, theme, p) {
    // 1. Bóng đổ 3D dưới mâm
    K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.36)", blur: 44, x: 0, y: 18 }, () => {
        K.fillCircle(ctx, CX, TRAY_CY, TRAY_R, p.rimDark);
    });

    // 2. Mép vát ánh kim / men bóng ngoài cùng
    const bevel = ctx.createLinearGradient(CX - TRAY_R, TRAY_CY - TRAY_R, CX + TRAY_R, TRAY_CY + TRAY_R);
    bevel.addColorStop(0, p.rimOuterHi);
    bevel.addColorStop(0.5, p.rimOuterLo);
    bevel.addColorStop(1, p.rimOuterHi);
    K.fillCircle(ctx, CX, TRAY_CY, TRAY_R, bevel);

    // 3. Vành mâm chính có sắc độ ánh sáng từ trên trái xuống dưới phải
    const rimGrad = ctx.createLinearGradient(CX - TRAY_R, TRAY_CY - TRAY_R, CX + TRAY_R, TRAY_CY + TRAY_R);
    rimGrad.addColorStop(0, p.rimMid);
    rimGrad.addColorStop(1, p.rimDark);
    K.fillCircle(ctx, CX, TRAY_CY, TRAY_R - 6, rimGrad);

    // Đường chỉ mảnh trên vành
    K.strokeCircle(ctx, CX, TRAY_CY, TRAY_R - 11, p.rimLine, 1.4);
    K.strokeCircle(ctx, CX, TRAY_CY, WELL_R + 7, p.rimLine, 1.4);

    // 4. Họa tiết chạy 360 độ quanh vành mâm
    const bandR = (TRAY_R - 11 + WELL_R + 7) / 2;
    if (theme === "tet") {
        // Cánh sen vàng xen chấm ngọc quanh vành mâm sơn mài
        const count = 36;
        for (let i = 0; i < count; i++) {
            const angle = (i * Math.PI * 2) / count - Math.PI / 2;
            const px = CX + Math.cos(angle) * bandR;
            const py = TRAY_CY + Math.sin(angle) * bandR;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle + Math.PI / 2);
            if (i % 2 === 0) {
                // Cánh sen cách điệu
                ctx.beginPath();
                ctx.moveTo(0, -11);
                ctx.quadraticCurveTo(8, -2, 0, 11);
                ctx.quadraticCurveTo(-8, -2, 0, -11);
                ctx.closePath();
                ctx.fillStyle = "rgba(244, 207, 114, 0.85)";
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(0, -6);
                ctx.quadraticCurveTo(3.5, 0, 0, 6);
                ctx.quadraticCurveTo(-3.5, 0, 0, -6);
                ctx.closePath();
                ctx.fillStyle = p.rimDark;
                ctx.fill();
            } else {
                // Chấm ngọc + 2 chấm nhỏ hai bên
                K.fillCircle(ctx, 0, 0, 4.2, p.rimPattern);
                K.fillCircle(ctx, 0, -9, 1.8, "rgba(244, 207, 114, 0.7)");
                K.fillCircle(ctx, 0, 9, 1.8, "rgba(244, 207, 114, 0.7)");
            }
            ctx.restore();
        }
    } else if (theme === "default") {
        // Hoa văn sóng thủy ba & chấm men lam Bát Tràng
        const count = 32;
        ctx.save();
        for (let i = 0; i < count; i++) {
            const a0 = (i * Math.PI * 2) / count;
            const aMid = ((i + 0.5) * Math.PI * 2) / count;
            const px = CX + Math.cos(aMid) * bandR;
            const py = TRAY_CY + Math.sin(aMid) * bandR;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(aMid + Math.PI / 2);
            ctx.beginPath();
            ctx.arc(0, 6, 12, Math.PI * 1.12, Math.PI * 1.88);
            ctx.strokeStyle = p.rimPattern;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 6, 6.5, Math.PI * 1.15, Math.PI * 1.85);
            ctx.strokeStyle = "rgba(189, 217, 240, 0.65)";
            ctx.lineWidth = 1.4;
            ctx.stroke();
            K.fillCircle(ctx, 0, -10, 2.2, p.rimPattern);
            ctx.restore();
            // Chấm phân nhịp
            const dx = CX + Math.cos(a0) * bandR;
            const dy = TRAY_CY + Math.sin(a0) * bandR;
            K.fillCircle(ctx, dx, dy, 2.5, "rgba(255, 253, 249, 0.75)");
        }
        ctx.restore();
    } else {
        // Giáng sinh: sao vàng xen chấm kem ngọc
        const count = 24;
        for (let i = 0; i < count; i++) {
            const angle = (i * Math.PI * 2) / count - Math.PI / 2;
            const px = CX + Math.cos(angle) * bandR;
            const py = TRAY_CY + Math.sin(angle) * bandR;
            if (i % 2 === 0) {
                X.drawStar(ctx, px, py, 8.5, p.rimPattern);
            } else {
                K.fillCircle(ctx, px, py, 3.8, "rgba(255, 248, 235, 0.85)");
            }
        }
    }

    // 5. Lòng mâm sứ lõm (ceramic concave well)
    const wellGrad = ctx.createRadialGradient(CX - 45, TRAY_CY - 60, 25, CX, TRAY_CY, WELL_R);
    wellGrad.addColorStop(0, p.wellCenter);
    wellGrad.addColorStop(0.76, p.wellCenter);
    wellGrad.addColorStop(1, p.wellEdge);
    K.fillCircle(ctx, CX, TRAY_CY, WELL_R, wellGrad);

    // Đổ bóng lòng chảo tạo chiều sâu lõm xuống
    const innerShadow = ctx.createRadialGradient(CX, TRAY_CY, WELL_R * 0.78, CX, TRAY_CY, WELL_R);
    innerShadow.addColorStop(0, "rgba(0,0,0,0)");
    innerShadow.addColorStop(0.7, "rgba(0,0,0,0.03)");
    innerShadow.addColorStop(1, p.wellShade);
    K.fillCircle(ctx, CX, TRAY_CY, WELL_R, innerShadow);

    // Đường chỉ mảnh trong lòng mâm
    K.strokeCircle(ctx, CX, TRAY_CY, INNER_RING_R, p.innerRing, 1.5);
    K.strokeCircle(ctx, CX, TRAY_CY, INNER_RING_R - 5, "rgba(180, 145, 85, 0.35)", 0.8);

    // 4 điểm nhấn nhỏ ở 4 hướng Đông-Tây-Nam-Bắc trên chỉ lòng mâm
    for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
        const px = CX + Math.cos(angle) * INNER_RING_R;
        const py = TRAY_CY + Math.sin(angle) * INNER_RING_R;
        K.fillCircle(ctx, px, py, 3.6, p.innerRing);
    }
}

// ---------- Họa tiết Tết Việt Nam (tự vẽ hình học có chiều sâu) ----------

// Một bông hoa mai vàng 5 cánh (miền Nam)
function drawApricotBlossom(ctx, x, y, r, angle = 0) {
    K.rotated(ctx, x, y, angle, () => {
        ctx.save();
        ctx.shadowColor = "rgba(38, 6, 8, 0.28)";
        ctx.shadowBlur = r * 0.35;
        ctx.shadowOffsetY = r * 0.14;

        for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            const g = ctx.createRadialGradient(0, -r * 0.25, r * 0.08, 0, -r * 0.58, r * 0.72);
            g.addColorStop(0, "#E59800");
            g.addColorStop(0.45, "#F9C72E");
            g.addColorStop(1, "#FFE97D");
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-r * 0.52, -r * 0.24, -r * 0.54, -r * 0.92, 0, -r * 1.02);
            ctx.bezierCurveTo(r * 0.54, -r * 0.92, r * 0.52, -r * 0.24, 0, 0);
            ctx.closePath();
            ctx.fillStyle = g;
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 248, 200, 0.45)";
            ctx.lineWidth = Math.max(0.8, r * 0.035);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        // Đài nhị & tia nhị vàng cam
        K.fillCircle(ctx, 0, 0, r * 0.2, "#C96A00");
        const stamens = 11;
        for (let i = 0; i < stamens; i++) {
            const a = (i * Math.PI * 2) / stamens + 0.15;
            const len = r * (0.34 + (i % 2) * 0.09);
            const sx = Math.cos(a) * len;
            const sy = Math.sin(a) * len;
            K.line(ctx, 0, 0, sx, sy, "#FDE68A", Math.max(1, r * 0.04));
            K.fillCircle(ctx, sx, sy, Math.max(1.6, r * 0.075), "#D95D00");
        }
        K.fillCircle(ctx, 0, 0, r * 0.1, "#FFE97D");
    });
}

// Một bông hoa đào phai 5 cánh (miền Bắc)
function drawPeachBlossom(ctx, x, y, r, angle = 0) {
    K.rotated(ctx, x, y, angle, () => {
        ctx.save();
        ctx.shadowColor = "rgba(38, 6, 8, 0.26)";
        ctx.shadowBlur = r * 0.35;
        ctx.shadowOffsetY = r * 0.14;

        for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            const g = ctx.createRadialGradient(0, -r * 0.18, r * 0.05, 0, -r * 0.58, r * 0.78);
            g.addColorStop(0, "#D94872");
            g.addColorStop(0.5, "#F69AB5");
            g.addColorStop(1, "#FFE4EC");
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-r * 0.44, -r * 0.28, -r * 0.42, -r * 0.88, 0, -r * 1.05);
            ctx.bezierCurveTo(r * 0.42, -r * 0.88, r * 0.44, -r * 0.28, 0, 0);
            ctx.closePath();
            ctx.fillStyle = g;
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 240, 246, 0.5)";
            ctx.lineWidth = Math.max(0.8, r * 0.035);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        K.fillCircle(ctx, 0, 0, r * 0.19, "#B3224D");
        const stamens = 10;
        for (let i = 0; i < stamens; i++) {
            const a = (i * Math.PI * 2) / stamens;
            const len = r * (0.33 + (i % 2) * 0.08);
            const sx = Math.cos(a) * len;
            const sy = Math.sin(a) * len;
            K.line(ctx, 0, 0, sx, sy, "#FBCFE8", Math.max(1, r * 0.04));
            K.fillCircle(ctx, sx, sy, Math.max(1.5, r * 0.07), "#FDE047");
        }
        K.fillCircle(ctx, 0, 0, r * 0.09, "#F9A8D4");
    });
}

// Lá xanh non có gân giữa
function drawSpringLeaf(ctx, x, y, len, angle, colorA = "#4E9454", colorB = "#2C6335") {
    K.rotated(ctx, x, y, angle, () => {
        const g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, colorB);
        g.addColorStop(1, colorA);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -len * 0.3, len, 0);
        ctx.quadraticCurveTo(len * 0.45, len * 0.3, 0, 0);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        K.line(ctx, 2, 0, len * 0.86, 0, "rgba(255, 250, 220, 0.4)", 1);
    });
}

// Nụ hoa đào / hoa mai
function drawBud(ctx, x, y, r, angle, color, tipColor) {
    K.rotated(ctx, x, y, angle, () => {
        // Đài xanh
        ctx.beginPath();
        ctx.ellipse(0, r * 0.45, r * 0.45, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#3E7A42";
        ctx.fill();
        // Nụ
        const g = ctx.createLinearGradient(0, r * 0.3, 0, -r * 1.1);
        g.addColorStop(0, color);
        g.addColorStop(1, tipColor);
        ctx.beginPath();
        ctx.moveTo(0, r * 0.3);
        ctx.bezierCurveTo(-r * 0.72, 0, -r * 0.55, -r * 0.9, 0, -r * 1.15);
        ctx.bezierCurveTo(r * 0.55, -r * 0.9, r * 0.72, 0, 0, r * 0.3);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
    });
}

// Cánh hoa rơi nhẹ
function drawFallingPetal(ctx, x, y, r, angle, color) {
    K.rotated(ctx, x, y, angle, () => {
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(r * 0.7, -r * 0.5, r * 0.6, r * 0.7, 0, r);
        ctx.bezierCurveTo(-r * 0.6, r * 0.7, -r * 0.7, -r * 0.5, 0, -r);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    });
}

// Cành đào phai góc trên trái (dir = 1) và cành mai vàng góc trên phải (dir = -1)
function drawTetCornerBranch(ctx, side) {
    const isPeach = side === "left";
    ctx.save();
    if (!isPeach) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
    }

    // Thân cành gỗ uốn cong nhiều nhánh
    const drawTwig = (pts, width) => {
        ctx.save();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
        ctx.strokeStyle = "#3B1B0E";
        ctx.lineWidth = width;
        ctx.stroke();
        // Highlight ánh sáng trên vỏ cành
        ctx.strokeStyle = "rgba(148, 92, 56, 0.55)";
        ctx.lineWidth = Math.max(1.2, width * 0.32);
        ctx.stroke();
        ctx.restore();
    };

    // Nhánh chính vươn từ góc trên trái dọc theo mép trái
    drawTwig([34, 42, 74, 118, 92, 220, 128, 338], 8.5);
    // Nhánh phụ vươn ngang sang phải (dừng trước x=220 để không đụng chữ header)
    drawTwig([68, 98, 122, 92, 168, 118, 212, 152], 5.5);
    // Nhánh nhỏ rủ xuống bên trái
    drawTwig([96, 198, 72, 232, 66, 266, 76, 304], 4.2);
    // Nhánh mảnh gần gốc
    drawTwig([58, 74, 112, 54, 156, 56, 188, 72], 3.8);

    // Lá non
    drawSpringLeaf(ctx, 134, 100, 32, -28);
    drawSpringLeaf(ctx, 186, 136, 26, 22);
    drawSpringLeaf(ctx, 98, 224, 30, 152);
    drawSpringLeaf(ctx, 114, 294, 28, 38);
    drawSpringLeaf(ctx, 152, 60, 24, -18);

    // Nụ hoa
    const budA = isPeach ? "#D94872" : "#E59800";
    const budB = isPeach ? "#FFD9E5" : "#FFF099";
    drawBud(ctx, 212, 152, 10, 118, budA, budB);
    drawBud(ctx, 190, 72, 9, 80, budA, budB);
    drawBud(ctx, 74, 306, 9, 192, budA, budB);
    drawBud(ctx, 134, 342, 8.5, 160, budA, budB);

    // Các bông hoa nhiều kích cỡ tạo chiều sâu
    const flowerFn = isPeach ? drawPeachBlossom : drawApricotBlossom;
    flowerFn(ctx, 94, 118, 30, 14);
    flowerFn(ctx, 162, 112, 24, -22);
    flowerFn(ctx, 108, 206, 28, 32);
    flowerFn(ctx, 124, 282, 22, -12);
    flowerFn(ctx, 64, 172, 19, 44);
    flowerFn(ctx, 132, 68, 17, 8);

    // Vài cánh hoa rơi lất phất quanh góc trên
    const petalColor = isPeach ? "rgba(252, 188, 208, 0.85)" : "rgba(255, 224, 102, 0.88)";
    drawFallingPetal(ctx, 196, 204, 7, 35, petalColor);
    drawFallingPetal(ctx, 166, 248, 5.5, -28, petalColor);
    drawFallingPetal(ctx, 74, 356, 6.5, 62, petalColor);
    drawFallingPetal(ctx, 224, 116, 5, -45, petalColor);

    ctx.restore();
}

// Bánh chưng xanh buộc lạt giang + nhãn giấy đỏ vuông (góc dưới trái)
function drawBanhChung(ctx, cx, cy, size = 104, angle = -11) {
    K.rotated(ctx, cx, cy, angle, () => {
        const half = size / 2;

        // Bóng đổ mềm
        K.withShadow(ctx, { color: "rgba(20, 4, 5, 0.42)", blur: 18, x: 4, y: 10 }, () => {
            K.fillRoundRect(ctx, -half, -half, size, size, 12, "#1C492A");
        });

        // Thân bánh bọc lá dong (gradient xanh ngọc - xanh lá đậm)
        ctx.save();
        K.roundRectPath(ctx, -half, -half, size, size, 12);
        ctx.clip();

        const leafGrad = ctx.createLinearGradient(-half, -half, half, half);
        leafGrad.addColorStop(0, "#438E53");
        leafGrad.addColorStop(0.5, "#2C6B3D");
        leafGrad.addColorStop(1, "#1A4626");
        ctx.fillStyle = leafGrad;
        ctx.fillRect(-half, -half, size, size);

        // Nếp gấp chéo của lá dong gói tay
        ctx.fillStyle = "rgba(15, 42, 22, 0.22)";
        ctx.beginPath();
        ctx.moveTo(-half, -half);
        ctx.lineTo(half, -half);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(-half, -half);
        ctx.lineTo(-half, half);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        // Gân lá dong song song mảnh
        ctx.strokeStyle = "rgba(182, 230, 174, 0.14)";
        ctx.lineWidth = 1;
        for (let i = -half + 8; i < half; i += 8) {
            ctx.beginPath();
            ctx.moveTo(-half, i);
            ctx.lineTo(half, i);
            ctx.stroke();
        }
        ctx.restore();

        // Viền mép lá bánh
        K.strokeRoundRect(ctx, -half, -half, size, size, 12, "rgba(160, 214, 152, 0.35)", 1.5);

        // 4 sợi lạt giang buộc hình chữ # (2 dọc, 2 ngang) có bóng ấn nhẹ
        const offsets = [-size * 0.21, size * 0.21];
        const latW = 7;

        const drawLatV = (x) => {
            ctx.fillStyle = "rgba(14, 38, 18, 0.35)";
            ctx.fillRect(x - latW / 2 + 2, -half + 1, latW, size - 2);
            const lg = ctx.createLinearGradient(x - latW / 2, 0, x + latW / 2, 0);
            lg.addColorStop(0, "#C9A860");
            lg.addColorStop(0.45, "#F5E2A6");
            lg.addColorStop(1, "#B69148");
            ctx.fillStyle = lg;
            ctx.fillRect(x - latW / 2, -half - 1, latW, size + 2);
        };

        const drawLatH = (y) => {
            ctx.fillStyle = "rgba(14, 38, 18, 0.35)";
            ctx.fillRect(-half + 1, y - latW / 2 + 2, size - 2, latW);
            const lg = ctx.createLinearGradient(0, y - latW / 2, 0, y + latW / 2);
            lg.addColorStop(0, "#C9A860");
            lg.addColorStop(0.45, "#F5E2A6");
            lg.addColorStop(1, "#B69148");
            ctx.fillStyle = lg;
            ctx.fillRect(-half - 1, y - latW / 2, size + 2, latW);
        };

        offsets.forEach(drawLatV);
        offsets.forEach(drawLatH);

        // Nhãn giấy đỏ hình thoi dán giữa bánh (nét rất Việt)
        K.rotated(ctx, 0, 0, 45, () => {
            K.fillRoundRect(ctx, -13, -13, 26, 26, 2, "#C91C22");
            K.strokeRoundRect(ctx, -10.5, -10.5, 21, 21, 1, "#F4CF72", 1.2);
            K.fillCircle(ctx, 0, 0, 3.2, "#F4CF72");
        });
    });
}

// Chùm quất (tắc) chín vàng cam + lá xanh bóng (góc dưới phải)
function drawKumquatCluster(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);

    // Cành nhỏ
    ctx.strokeStyle = "#3E2412";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(26, -42);
    ctx.quadraticCurveTo(6, -16, -8, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.lineTo(28, 2);
    ctx.stroke();

    // Lá quất xanh đậm bóng
    drawSpringLeaf(ctx, 18, -32, 46, -152, "#3E8E4C", "#1C5428");
    drawSpringLeaf(ctx, 22, -26, 44, -22, "#469955", "#1F5B2C");
    drawSpringLeaf(ctx, -12, 8, 40, 148, "#3B8648", "#1B4E25");
    drawSpringLeaf(ctx, 14, 16, 38, 36, "#469955", "#1F5B2C");

    // 3 quả quất chín căng mọng có khối cầu 3D
    const fruits = [
        { x: -16, y: 14, r: 22 },
        { x: 24, y: 14, r: 20 },
        { x: 4, y: -10, r: 23 },
    ];
    for (const f of fruits) {
        K.withShadow(ctx, { color: "rgba(25, 5, 5, 0.35)", blur: 12, x: 2, y: 6 }, () => {
            const g = ctx.createRadialGradient(f.x - f.r * 0.32, f.y - f.r * 0.34, f.r * 0.1, f.x, f.y, f.r);
            g.addColorStop(0, "#FFE47A");
            g.addColorStop(0.38, "#F89B1C");
            g.addColorStop(0.82, "#DC650A");
            g.addColorStop(1, "#9E3B04");
            K.fillCircle(ctx, f.x, f.y, f.r, g);
        });
        // Đốm sáng bóng trên vỏ quả
        ctx.save();
        ctx.translate(f.x - f.r * 0.32, f.y - f.r * 0.32);
        ctx.rotate(-0.6);
        ctx.beginPath();
        ctx.ellipse(0, 0, f.r * 0.24, f.r * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 252, 230, 0.65)";
        ctx.fill();
        ctx.restore();
        // Cuống sao xanh nhỏ trên đỉnh quả
        K.fillCircle(ctx, f.x, f.y - f.r + 3, 4.2, "#2B6A36");
    }

    ctx.restore();
}

// Khánh treo Đinh Mùi 2027 (biểu tượng sừng dê cách điệu + tua rua vàng kim) ở hành lang trái
function drawDinhMuiMedallion(ctx, cx, cy, year) {
    ctx.save();

    // Dây lụa treo từ trên xuống
    K.line(ctx, cx, cy - 84, cx, cy - 36, "#ECC462", 2.4);
    K.fillCircle(ctx, cx, cy - 84, 4.5, "#ECC462");
    // Nút thắt nhỏ
    K.rotated(ctx, cx, cy - 52, 45, () => {
        ctx.fillStyle = "#C91C22";
        ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeStyle = "#ECC462";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-7, -7, 14, 14);
    });

    // Mặt khánh tròn viền vàng kim kép
    K.withShadow(ctx, { color: "rgba(18, 2, 4, 0.42)", blur: 16, y: 8 }, () => {
        K.fillCircle(ctx, cx, cy, 35, "#9E161C");
    });
    K.strokeCircle(ctx, cx, cy, 35, "#F2CA68", 2.6);
    K.strokeCircle(ctx, cx, cy, 29, "rgba(242, 202, 104, 0.65)", 1);

    // Hình cách điệu con Dê Đinh Mùi (cặp sừng uốn cong + mặt gọn tinh tế)
    ctx.save();
    ctx.translate(cx, cy - 5);
    ctx.strokeStyle = "#FFE394";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    // Cặp sừng uốn xoắn đối xứng
    for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 3, -3);
        ctx.bezierCurveTo(dir * 12, -18, dir * 24, -12, dir * 18, 0);
        ctx.stroke();
        // Tai nhỏ
        ctx.beginPath();
        ctx.moveTo(dir * 7, 1);
        ctx.lineTo(dir * 14, 5);
        ctx.stroke();
    }
    // Khuôn mặt dê hình khiên mảnh + chòm râu nhỏ
    ctx.beginPath();
    ctx.moveTo(-7, -1);
    ctx.quadraticCurveTo(0, -4, 7, -1);
    ctx.lineTo(4.5, 11);
    ctx.quadraticCurveTo(0, 15, -4.5, 11);
    ctx.closePath();
    ctx.fillStyle = "#FFE394";
    ctx.fill();
    K.line(ctx, 0, 14, 0, 18, "#FFE394", 2);
    ctx.restore();

    // Chữ 2027 nhỏ sắc nét dưới biểu tượng
    K.text(ctx, String(year), cx, cy + 20, { size: 11, family: "JBM ExtraBold", color: "#FFE394", align: "center", letterSpacing: 1 });

    // Chuỗi hạt ngọc + tua rua lụa vàng phía dưới
    K.line(ctx, cx, cy + 35, cx, cy + 56, "#ECC462", 2);
    K.fillCircle(ctx, cx, cy + 45, 5, "#F4CF72");
    // Chụp tua rua đỏ viền vàng
    K.fillRoundRect(ctx, cx - 8, cy + 54, 16, 10, 4, "#C91C22");
    K.strokeRoundRect(ctx, cx - 8, cy + 54, 16, 10, 4, "#ECC462", 1.2);
    // Các sợi tua rua mềm rủ xuống
    const strands = [-6, -3.5, -1.2, 1.2, 3.5, 6];
    strands.forEach((dx, idx) => {
        const len = 54 + (idx === 2 || idx === 3 ? 6 : 0);
        K.line(ctx, cx + dx * 0.7, cy + 64, cx + dx * 1.45, cy + 64 + len, idx % 2 === 0 ? "#F2CA68" : "#D49B35", 1.6);
    });

    ctx.restore();
}

// ---------- Họa tiết thường ngày ("default") & đôi đũa dùng chung ----------

// Đôi đũa + gác đũa sứ ở hành lang phải (dùng cho cả 3 theme theo chất liệu bảng màu)
function drawChopsticks(ctx, cx, cy, p) {
    ctx.save();
    ctx.translate(cx, cy);

    // Gác đũa sứ đặt ngang ở 2/3 thân đũa
    K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.24)", blur: 10, x: 2, y: 6 }, () => {
        K.fillRoundRect(ctx, -28, 72, 56, 18, 9, p.restBg);
    });
    K.strokeRoundRect(ctx, -28, 72, 56, 18, 9, p.restBorder, 1.6);
    K.line(ctx, -18, 81, 18, 81, p.restBorder, 1);

    // Vẽ 1 chiếc đũa thuôn đầu (topY = đầu gắp nhỏ, botY = chuôi đũa to hơn)
    const drawOne = (offsetX, tiltDeg) => {
        K.rotated(ctx, offsetX, 0, tiltDeg, () => {
            const topY = -148;
            const botY = 148;
            const topW = 2.6;
            const botW = 6.2;

            K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.28)", blur: 8, x: 4, y: 6 }, () => {
                const g = ctx.createLinearGradient(-botW, 0, botW, 0);
                g.addColorStop(0, p.chopstickDark);
                g.addColorStop(0.4, p.chopstickBody);
                g.addColorStop(0.75, p.chopstickTip);
                g.addColorStop(1, p.chopstickDark);
                ctx.beginPath();
                ctx.moveTo(-topW, topY);
                ctx.lineTo(topW, topY);
                ctx.lineTo(botW, botY);
                ctx.lineTo(-botW, botY);
                ctx.closePath();
                ctx.fillStyle = g;
                ctx.fill();
            });

            // Đai trang trí gần chuôi đũa
            ctx.fillStyle = p.chopstickBand;
            ctx.fillRect(-5.6, botY - 34, 11.2, 6);
            ctx.fillRect(-5.9, botY - 22, 11.8, 3);
        });
    };

    drawOne(-10, 0.8);
    drawOne(10, -1.6);

    ctx.restore();
}

// Họa tiết nhánh lá men lam Bát Tràng ở 2 góc trên ("default")
function drawDefaultCornerSprig(ctx, side) {
    ctx.save();
    if (side === "right") {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
    }
    ctx.strokeStyle = "rgba(31, 78, 121, 0.55)";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(56, 56);
    ctx.bezierCurveTo(96, 76, 130, 112, 152, 154);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(88, 80);
    ctx.quadraticCurveTo(132, 68, 174, 78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(106, 102);
    ctx.quadraticCurveTo(84, 148, 86, 198);
    ctx.stroke();

    const leaf = (x, y, len, ang) => {
        K.rotated(ctx, x, y, ang, () => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
            ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
            ctx.closePath();
            ctx.fillStyle = "rgba(31, 78, 121, 0.22)";
            ctx.fill();
            ctx.strokeStyle = "rgba(31, 78, 121, 0.65)";
            ctx.lineWidth = 1.4;
            ctx.stroke();
        });
    };
    leaf(126, 74, 28, -28);
    leaf(160, 76, 24, 18);
    leaf(132, 122, 26, -15);
    leaf(94, 144, 26, 142);
    leaf(86, 184, 24, 108);
    K.fillCircle(ctx, 154, 156, 4.5, "#1F4E79");
    K.fillCircle(ctx, 176, 78, 3.8, "#1F4E79");
    ctx.restore();
}

// Chén trà xanh trên đế lót gốm (hành lang trái của "default")
function drawTeaCup(ctx, cx, cy) {
    ctx.save();
    K.withShadow(ctx, { color: "rgba(36, 26, 14, 0.2)", blur: 14, y: 6 }, () => {
        K.fillCircle(ctx, cx, cy, 40, "#EFE7D8");
    });
    K.strokeCircle(ctx, cx, cy, 40, "#BFA98B", 1.5);
    K.strokeCircle(ctx, cx, cy, 34, "rgba(31, 78, 121, 0.35)", 1);

    // Thành chén gốm trắng
    K.fillCircle(ctx, cx, cy, 30, "#FFFDF9");
    K.strokeCircle(ctx, cx, cy, 30, "#1F4E79", 2);

    // Nước trà xanh vàng óng
    const tea = ctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, 24);
    tea.addColorStop(0, "#D9D26C");
    tea.addColorStop(0.65, "#A4A83E");
    tea.addColorStop(1, "#707827");
    K.fillCircle(ctx, cx, cy, 24, tea);

    // Vệt ánh sáng cong trên mặt trà
    ctx.beginPath();
    ctx.arc(cx, cy, 17, Math.PI * 1.15, Math.PI * 1.58);
    ctx.strokeStyle = "rgba(255, 255, 240, 0.65)";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.stroke();

    // 2 lá trà nhỏ dưới đáy chén
    drawSpringLeaf(ctx, cx - 5, cy + 4, 12, -25, "#5A6B22", "#3E4D14");
    ctx.restore();
}

// Chén nước chấm + lát ớt + múi chanh (góc dưới trái của "default")
function drawDippingBowl(ctx, cx, cy) {
    ctx.save();
    K.withShadow(ctx, { color: "rgba(36, 26, 14, 0.22)", blur: 16, y: 8 }, () => {
        K.fillCircle(ctx, cx, cy, 44, "#FFFDF9");
    });
    K.strokeCircle(ctx, cx, cy, 44, "#1F4E79", 2.4);
    K.strokeCircle(ctx, cx, cy, 38, "rgba(31, 78, 121, 0.35)", 1);

    // Nước mắm hổ phách
    const sauce = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 33);
    sauce.addColorStop(0, "#E38B2C");
    sauce.addColorStop(0.65, "#BA5614");
    sauce.addColorStop(1, "#7A2F07");
    K.fillCircle(ctx, cx, cy, 33, sauce);

    // 3 lát ớt đỏ tươi & 2 chấm tỏi
    for (const [dx, dy, r] of [
        [-10, -6, 6.5],
        [10, 4, 6],
        [-2, 12, 5.5],
    ]) {
        K.fillCircle(ctx, cx + dx, cy + dy, r, "#D92323");
        K.fillCircle(ctx, cx + dx, cy + dy, r * 0.45, "#F9C784");
    }
    K.fillCircle(ctx, cx + 6, cy - 12, 2.5, "#FFF4D6");
    K.fillCircle(ctx, cx - 14, cy + 8, 2.2, "#FFF4D6");

    // Vệt bóng mặt nước chấm
    ctx.beginPath();
    ctx.arc(cx, cy, 24, Math.PI * 1.12, Math.PI * 1.48);
    ctx.strokeStyle = "rgba(255, 245, 220, 0.5)";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();

    // Lát chanh xanh đặt kế bên
    K.rotated(ctx, cx + 42, cy + 34, -22, () => {
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = "#3E893E";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = "#EAF4C8";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0.15, Math.PI - 0.15);
        ctx.closePath();
        ctx.fillStyle = "#B5DC5A";
        ctx.fill();
        for (const a of [Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75]) {
            K.line(ctx, 0, 0, Math.cos(a) * 15, Math.sin(a) * 15, "#EAF4C8", 1.6);
        }
    });
    ctx.restore();
}

// Nhánh rau thơm + quả ớt nhỏ (góc dưới phải của "default")
function drawHerbGarnish(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    K.line(ctx, -28, 22, 24, -24, "#3D6E3B", 3);
    drawSpringLeaf(ctx, -12, 8, 38, -125, "#5DA856", "#2E6A32");
    drawSpringLeaf(ctx, -4, 2, 42, -30, "#68B560", "#327337");
    drawSpringLeaf(ctx, 8, -10, 36, -108, "#5DA856", "#2E6A32");
    drawSpringLeaf(ctx, 4, 8, 36, 22, "#4F994A", "#2B622F");
    // Quả ớt chỉ thiên đỏ tươi nằm chéo
    K.rotated(ctx, -6, 24, -18, () => {
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.quadraticCurveTo(0, -10, 26, -2);
        ctx.quadraticCurveTo(4, 10, -24, 0);
        ctx.closePath();
        ctx.fillStyle = "#D62424";
        ctx.fill();
        K.line(ctx, 24, -2, 34, -6, "#3C7A3B", 2.4);
    });
    ctx.restore();
}

// ---------- Trang trí theo theme ----------

// Bát món ăn kèm đặt quanh mâm (nửa đầu bên trái, nửa sau bên phải)
function drawSideBowls(ctx, sides, p) {
    const half = Math.ceil(sides.length / 2);
    const r = half > 2 ? 94 : 112;
    const step = half > 2 ? 200 : 260;
    const boxes = [];
    [[154, half], [W - 154, sides.length - half]].forEach(([cx, n]) => {
        for (let i = 0; i < n; i++) {
            const cy = 610 + (i - (n - 1) / 2) * step;
            K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.38)", blur: 24, y: 10 }, () => K.fillCircle(ctx, cx, cy, r, p.saucerBg));
            K.strokeCircle(ctx, cx, cy, r - 3, p.saucerRing, 5);
            K.strokeCircle(ctx, cx, cy, r - 13, "rgba(180, 155, 115, 0.35)", 1.5);
            const w = r * 1.56;
            boxes.push({ x: cx - w / 2, y: cy - r + 14, w, h: r * 2 - 32 });
        }
    });
    K.drawSideCells(ctx, sides, boxes, { icon: r * 0.56, pad: 2, gap: 6, maxLines: 3, maxSize: 25, minSize: 16, family: "BVP ExtraBold", color: p.dishInk, iconColor: p.iconColor });
}

function drawThemeDecor(ctx, theme, p, withSides = false) {
    if (withSides && theme !== "christmas") {
        // Chỗ 2 bên mâm dành cho bát món ăn kèm, chỉ giữ hoa 2 góc trên
        for (const side of ["left", "right"]) (theme === "tet" ? drawTetCornerBranch : drawDefaultCornerSprig)(ctx, side);
        return;
    }
    if (theme === "tet") {
        drawTetCornerBranch(ctx, "left");
        drawTetCornerBranch(ctx, "right");
        drawDinhMuiMedallion(ctx, 92, 536, p.year);
        drawChopsticks(ctx, 908, 558, p);
        drawBanhChung(ctx, 130, 834, 106, -11);
        drawKumquatCluster(ctx, 872, 836);
    } else if (theme === "default") {
        drawDefaultCornerSprig(ctx, "left");
        drawDefaultCornerSprig(ctx, "right");
        drawTeaCup(ctx, 92, 564);
        drawChopsticks(ctx, 908, 558, p);
        drawDippingBowl(ctx, 126, 834);
        drawHerbGarnish(ctx, 874, 838);
    } else if (theme === "christmas") {
        // Quả châu treo + tầm gửi 2 góc trên
        X.drawOrnament(ctx, 94, 170, 26, X.XMAS.red, { string: 108, capColor: X.XMAS.gold, stringColor: "rgba(240, 203, 110, 0.7)" });
        X.drawOrnament(ctx, 152, 228, 20, X.XMAS.gold, { string: 172, capColor: X.XMAS.snow, stringColor: "rgba(240, 203, 110, 0.6)" });
        X.drawOrnament(ctx, W - 94, 170, 26, X.XMAS.red, { string: 108, capColor: X.XMAS.gold, stringColor: "rgba(240, 203, 110, 0.7)" });
        X.drawOrnament(ctx, W - 152, 228, 20, X.XMAS.gold, { string: 172, capColor: X.XMAS.snow, stringColor: "rgba(240, 203, 110, 0.6)" });
        X.drawHolly(ctx, 92, 74, 78, { angle: -34, leaf: "#2F965D" });
        X.drawHolly(ctx, W - 92, 74, 78, { angle: 34, leaf: "#2F965D" });

        if (withSides) return;
        // Kẹo gậy bên trái, đũa tiệc bên phải
        X.drawCandyCane(ctx, 84, 646, 158, { angle: -12 });
        X.drawStar(ctx, 108, 456, 10, X.XMAS.gold);
        X.drawStar(ctx, 74, 488, 6.5, X.XMAS.cream);
        drawChopsticks(ctx, 908, 558, p);

        // Cây thông góc dưới trái & hộp quà góc dưới phải
        X.drawPineTree(ctx, 126, 768, 128, { color: "#227A48", star: X.XMAS.gold });
        X.drawGift(ctx, 804, 818, 76, 70, { box: X.XMAS.red, ribbon: X.XMAS.gold });
        X.drawGift(ctx, 868, 840, 62, 50, { box: X.XMAS.cream, ribbon: X.XMAS.red });
    }
}

// ---------- Đầu trang & nhãn LÀM BÙ ----------

function drawHeader(ctx, view, theme, p) {
    // Dòng tiêu đề nhỏ kèm 2 gạch mảnh đối xứng
    const kickerText = p.kicker;
    const kw = Math.min(540, K.measure(ctx, kickerText, 15, "BVP Bold", 3.5));
    K.text(ctx, kickerText, CX, 66, {
        size: 15,
        family: "BVP Bold",
        color: p.headerKicker,
        align: "center",
        letterSpacing: 3.5,
        maxWidth: 540,
    });
    const ruleHalf = kw / 2 + 16;
    if (ruleHalf + 26 < 310) {
        K.line(ctx, CX - ruleHalf - 26, 66, CX - ruleHalf, 66, p.headerKicker, 1.4);
        K.line(ctx, CX + ruleHalf, 66, CX + ruleHalf + 26, 66, p.headerKicker, 1.4);
    }

    // Thứ + ngày (Playfair BoldItalic - không viết hoa toàn bộ)
    const [dd, mm] = String(view.dayMonth || "").split("/");
    const weekdayName = WEEKDAY_WORDS[view.weekday] || view.weekdayLong || "";
    const dateStr = dd && mm ? `${weekdayName}, ${Number(dd)} tháng ${Number(mm)}` : `${weekdayName}, ${view.dayMonth}`;
    const dateFit = K.fitText(ctx, dateStr, { maxWidth: 540, maxLines: 1, maxSize: 38, minSize: 26, family: "PF BoldItalic" });
    K.drawLines(ctx, dateFit, CX, 84 + (44 - dateFit.size) / 2, { family: "PF BoldItalic", color: p.headerInk, align: "center" });

    // Tên người nhận (BVP ExtraBold an toàn cả chữ hoa lẫn thường)
    const prefix = p.recipientPrefix;
    const maxLineW = 540;
    let nameSize = 24;
    let prefixSize = 20;
    while (nameSize > 17) {
        const total = K.measure(ctx, prefix, prefixSize, "BVP Medium") + K.measure(ctx, view.name, nameSize, "BVP ExtraBold");
        if (total <= maxLineW) break;
        nameSize -= 1;
        prefixSize = Math.max(16, prefixSize - 1);
    }
    const prefixW = K.measure(ctx, prefix, prefixSize, "BVP Medium");
    const maxNameW = Math.max(120, maxLineW - prefixW);
    ctx.font = K.font(nameSize, "BVP ExtraBold");
    const safeName = K.truncateToWidth(ctx, view.name, maxNameW);
    const nameW = ctx.measureText(safeName).width;
    const startX = CX - (prefixW + nameW) / 2;

    K.text(ctx, prefix, startX, 158, { size: prefixSize, family: "BVP Medium", color: p.headerMuted });
    K.text(ctx, safeName, startX + prefixW, 157, { size: nameSize, family: "BVP ExtraBold", color: p.headerName });
}

// Huy hiệu trên đỉnh vành mâm (hoặc con dấu LÀM BÙ nổi bật khi view.isMakeup)
function drawTopRimEmblem(ctx, view, theme, p) {
    const y = TRAY_CY - TRAY_R + 4;
    if (view.isMakeup) {
        const bw = 154;
        const bh = 38;
        K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.35)", blur: 14, y: 5 }, () => {
            K.fillRoundRect(ctx, CX - bw / 2, y - bh / 2, bw, bh, 19, "#FFF8EA");
        });
        K.fillRoundRect(ctx, CX - bw / 2 + 3, y - bh / 2 + 3, bw - 6, bh - 6, 16, "#C8102E");
        K.strokeRoundRect(ctx, CX - bw / 2, y - bh / 2, bw, bh, 19, "#ECC462", 2);
        K.text(ctx, "LÀM BÙ", CX, y + 1, {
            size: 18,
            family: "BVP ExtraBold",
            color: "#FFFFFF",
            align: "center",
            letterSpacing: 3.5,
        });
        return;
    }

    // Huy hiệu nhỏ trên vành mâm khi ngày thường
    K.fillCircle(ctx, CX, y, 18, p.rimDark);
    K.strokeCircle(ctx, CX, y, 18, p.rimLine, 2);
    if (theme === "tet") {
        drawApricotBlossom(ctx, CX, y, 11.5, 0);
    } else if (theme === "christmas") {
        X.drawStar(ctx, CX, y, 10, p.rimPattern);
    } else {
        K.fillCircle(ctx, CX, y, 8, p.rimPattern);
        K.fillCircle(ctx, CX, y, 4, p.rimDark);
    }
}

// ---------- Nội dung món ăn trong lòng mâm ----------

function drawDishSaucer(ctx, dish, cx, cy, r, p) {
    K.fillCircle(ctx, cx, cy, r, p.saucerBg);
    K.strokeCircle(ctx, cx, cy, r, p.saucerRing, 1.8);
    K.strokeCircle(ctx, cx, cy, r - 5, "rgba(180, 155, 115, 0.28)", 1);
    const iconSize = Math.round(r * 1.24);
    K.drawIcon(ctx, dish, {
        x: cx - iconSize / 2,
        y: cy - iconSize / 2,
        size: iconSize,
        color: p.iconColor,
        lineWidth: Math.max(2.2, iconSize / 20),
    });
}

function dishFontFamily(text) {
    const s = String(text ?? "").trim();
    const isAllCaps = /\p{Lu}{2}/u.test(s) && s === s.toLocaleUpperCase("vi-VN");
    return isAllCaps ? "BVP ExtraBold" : "PF Black";
}

function drawTrayContent(ctx, view, p) {
    if (view.dishes.length === 1) {
        // Bố cục 1 món: icon đĩa sứ phía trên, tên món cực lớn căn giữa, câu nhấn phía dưới
        const dish = view.dishes[0];
        const fam = dishFontFamily(dish);
        drawDishSaucer(ctx, dish, CX, 356, 46, p);

        K.text(ctx, p.singleKicker, CX, 426, {
            size: 15,
            family: "BVP Bold",
            color: p.dishKicker,
            align: "center",
            letterSpacing: 3.5,
        });

        const fit = K.fitText(ctx, dish, {
            maxWidth: view.sides.length ? 410 : 452,
            maxLines: 3,
            maxSize: 80,
            minSize: 38,
            family: fam,
        });
        const th = K.blockHeight(fit, 1.08);
        const topY = 448;
        const botY = 736;
        K.drawLines(ctx, fit, CX, topY + (botY - topY - th) / 2, {
            family: fam,
            color: p.dishInk,
            align: "center",
            lineHeight: 1.08,
        });

        // Đường ngăn tinh tế + dòng kết nhỏ dưới lòng mâm
        K.line(ctx, CX - 90, 756, CX - 16, 756, p.divider, 1.5);
        K.line(ctx, CX + 16, 756, CX + 90, 756, p.divider, 1.5);
        K.rotated(ctx, CX, 756, 45, () => {
            ctx.fillStyle = p.dishAccent;
            ctx.fillRect(-4.5, -4.5, 9, 9);
        });
        K.text(ctx, p.singleSub, CX, 788, {
            size: 19,
            family: "PF BoldItalic",
            color: p.dishAccent,
            align: "center",
            maxWidth: 340,
        });
        return;
    }

    // Bố cục 2 món: đối xứng dọc trong lòng mâm — đĩa icon món 1 trên, tên món 1,
    // đường chia với huy hiệu "&", tên món 2, đĩa icon món 2 dưới.
    const [dish1, dish2] = view.dishes;
    const fam1 = dishFontFamily(dish1);
    const fam2 = dishFontFamily(dish2);

    drawDishSaucer(ctx, dish1, CX, 336, 28, p);

    const fit1 = K.fitText(ctx, dish1, {
        maxWidth: 416,
        maxLines: 2,
        maxSize: 60,
        minSize: 30,
        family: fam1,
    });
    const h1 = K.blockHeight(fit1, 1.06);
    K.drawLines(ctx, fit1, CX, 376 + (142 - h1) / 2, {
        family: fam1,
        color: p.dishInk,
        align: "center",
        lineHeight: 1.06,
    });

    // Đường ngăn giữa mâm + huy hiệu "&"
    K.line(ctx, CX - 242, TRAY_CY, CX - 38, TRAY_CY, p.divider, 1.6);
    K.line(ctx, CX + 38, TRAY_CY, CX + 242, TRAY_CY, p.divider, 1.6);
    K.fillCircle(ctx, CX - 242, TRAY_CY, 3, p.divider);
    K.fillCircle(ctx, CX + 242, TRAY_CY, 3, p.divider);
    K.fillCircle(ctx, CX, TRAY_CY, 26, p.ampBg);
    K.strokeCircle(ctx, CX, TRAY_CY, 22, "rgba(255, 240, 200, 0.45)", 1.2);
    K.text(ctx, "&", CX, TRAY_CY + 2, {
        size: 32,
        family: "PF BlackItalic",
        color: p.ampInk,
        align: "center",
    });

    const fit2 = K.fitText(ctx, dish2, {
        maxWidth: 416,
        maxLines: 2,
        maxSize: 60,
        minSize: 30,
        family: fam2,
    });
    const h2 = K.blockHeight(fit2, 1.06);
    K.drawLines(ctx, fit2, CX, 610 + (142 - h2) / 2, {
        family: fam2,
        color: p.dishInk,
        align: "center",
        lineHeight: 1.06,
    });

    drawDishSaucer(ctx, dish2, CX, 792, 28, p);
}

// ---------- Thẻ chân trang (tomorrow / weekend / none) ----------

function drawFooter(ctx, view, theme, p) {
    const f = view.footer;
    let label;
    let value;
    let isEmptyHint = false;

    if (f.kind === "tomorrow") {
        label = `MÂM CƠM NGÀY MAI · ${f.label}`;
        value = f.empty || !Array.isArray(f.dishes) || !f.dishes.length ? f.text : f.dishes.join(" & ");
        isEmptyHint = f.empty;
    } else if (f.kind === "weekend") {
        if (theme === "tet") {
            label = "LỜI CHÚC NGÀY XUÂN";
            value = view.tet.weekend;
        } else if (theme === "christmas") {
            label = "LỜI CHÚC GIÁNG SINH";
            value = "Giáng sinh an lành, cuối tuần thật ấm áp nhé!";
        } else {
            label = "CUỐI TUẦN VUI VẺ";
            value = f.text;
        }
    } else {
        if (theme === "tet") {
            label = `XUÂN ${view.tet.yearUpper}`;
            value = view.tet.wish;
        } else if (theme === "christmas") {
            label = "MERRY CHRISTMAS";
            value = "Giáng sinh an lành, chúc bạn ăn ngon miệng!";
        } else {
            label = "CHÚC NGON MIỆNG";
            value = "Ăn ngon nhé, chiều làm việc thật năng suất!";
        }
    }

    const x = 92;
    const y = 948;
    const w = W - x * 2;
    const h = 152;

    K.withShadow(ctx, { color: "rgba(0, 0, 0, 0.24)", blur: 22, y: 10 }, () => {
        K.fillRoundRect(ctx, x, y, w, h, 18, p.footerBg);
    });
    K.strokeRoundRect(ctx, x, y, w, h, 18, p.footerBorder, 2.4);
    K.strokeRoundRect(ctx, x + 7, y + 7, w - 14, h - 14, 12, p.footerInnerBorder, 1.1);

    // Chấm trang trí hai bên thẻ
    for (const dx of [x + 24, x + w - 24]) {
        K.rotated(ctx, dx, y + h / 2, 45, () => {
            ctx.fillStyle = p.footerLabel;
            ctx.fillRect(-4, -4, 8, 8);
        });
    }

    K.text(ctx, label, CX, y + 36, {
        size: 15,
        family: "BVP Bold",
        color: p.footerLabel,
        align: "center",
        letterSpacing: 3.5,
        maxWidth: w - 80,
    });

    const fit = K.fitText(ctx, value, {
        maxWidth: w - 96,
        maxLines: 2,
        maxSize: 30,
        minSize: 20,
        family: "PF BoldItalic",
    });
    const th = K.blockHeight(fit, 1.15);
    K.drawLines(ctx, fit, CX, y + 54 + (82 - th) / 2, {
        family: "PF BoldItalic",
        color: isEmptyHint ? p.footerEmpty : p.footerInk,
        align: "center",
        lineHeight: 1.15,
    });
}

// ---------- Entry point ----------

function tetPalette(p, { yearUpper, year, short }) {
    return { ...p, kicker: `${p.kicker} · ${yearUpper} ${year}`, singleSub: short, year };
}

async function draw(ctx, view, { theme = "default" } = {}) {
    const activeTheme = PALETTES[theme] ? theme : "default";
    const p = activeTheme === "tet" ? tetPalette(PALETTES.tet, view.tet) : PALETTES[activeTheme];

    drawBackground(ctx, activeTheme, p);
    drawFrame(ctx, activeTheme, p);
    drawThemeDecor(ctx, activeTheme, p, view.sides.length > 0);
    drawTray(ctx, activeTheme, p);
    drawHeader(ctx, view, activeTheme, p);
    drawTopRimEmblem(ctx, view, activeTheme, p);
    drawTrayContent(ctx, view, p);
    if (view.sides.length) drawSideBowls(ctx, view.sides, p);
    drawFooter(ctx, view, activeTheme, p);
}

module.exports = { id: "mamcom", title: "Mâm Cơm Việt", width: W, height: H, draw };
