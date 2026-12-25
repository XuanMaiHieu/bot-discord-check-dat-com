/**
 * 6 layout vẽ Quote Poster (4 ngày làm việc + 2 ngày nghỉ cuối tuần).
 * Kích thước khổ dọc Mobile (4:5): 1080 x 1350.
 * Theme "tet": job.tet có dữ liệu (xem utils/tet/lunar.js), trang trí nằm ở ./tet.js.
 */
const K = require("./kit");
const { WIDTH, HEIGHT, getPalette } = require("./palettes");
const { tetTexts } = require("../../../utils/tet/lunar");
const { DECOR, drawTetStampArt, drawBlossom } = require("./tet");

const WEEKDAY_LONG = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const WEEKDAY_UPPER = ["CHỦ NHẬT", "THỨ HAI", "THỨ BA", "THỨ TƯ", "THỨ NĂM", "THỨ SÁU", "THỨ BẢY"];

function formatDateUpper(date, tet = null) {
    const d = new Date(date);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const lunar = tet ? ` · ${tet.lunarText.toLocaleUpperCase("vi-VN")}` : "";
    return `${WEEKDAY_UPPER[d.getDay()]} · ${dd}/${mm}/${yyyy}${lunar}`;
}

function formatDayMonth(date) {
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function badgeLabel({ isRestDay, isMakeup, tet = null }) {
    if (tet && !isMakeup) return tet.short.toLocaleUpperCase("vi-VN");
    if (isRestDay) return "NGÀY NGHỈ CUỐI TUẦN";
    if (isMakeup) return "NGÀY LÀM BÙ";
    return "09:00 · KHỞI ĐẦU NGÀY MỚI";
}

async function drawSymbol(ctx, symbol, cx, cy, size, fallbackColor) {
    const img = await K.loadEmojiImage(symbol, size);
    if (img) {
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
        return;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.36, 0, Math.PI * 2);
    ctx.strokeStyle = fallbackColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
}

// ---------------------------------------------------------------------------
// 1. Editorial (Trang sách cổ điển): giấy kem hạt mịn, khung đôi, chữ căn giữa
// ---------------------------------------------------------------------------
async function drawEditorial(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    ctx.fillStyle = p.paper;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    K.drawPaperGrain(ctx, WIDTH, HEIGHT, `ed-${quote.id || "q"}`, 0.035);

    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, WIDTH - 72, HEIGHT - 72);
    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(52, 52, WIDTH - 104, HEIGHT - 104);
    if (tet) DECOR.editorial.back(ctx);

    const cx = WIDTH / 2;
    K.text(ctx, badgeLabel({ isRestDay, isMakeup, tet }), cx, 116, {
        size: 17,
        family: "BVP Bold",
        color: p.accent,
        align: "center",
        letterSpacing: 5,
    });
    K.text(ctx, formatDateUpper(date, tet), cx, 154, {
        size: 18,
        family: "BVP SemiBold",
        color: p.muted,
        align: "center",
        letterSpacing: 3,
    });
    K.drawOrnamentDiamond(ctx, cx, 198, p.accent, 140);
    if (tet) drawBlossom(ctx, cx, 198, 15, { kind: "mai" });

    // Dấu ngoặc kép trang trí lớn mờ phía sau
    ctx.save();
    ctx.globalAlpha = 0.08;
    K.text(ctx, "“", cx, 330, { size: 240, family: "PF Black", color: p.accent, align: "center" });
    ctx.restore();

    const contentW = WIDTH - 190; // 890px
    const top = 248;
    const bottom = HEIGHT - 170;
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: contentW,
        maxHeight: bottom - top,
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.62,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;
    K.drawFittedQuote(ctx, fitted, cx, startY, {
        align: "center",
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        authorFamily: "Lora SemiBold",
        viColor: p.ink,
        enColor: p.muted,
        authorColor: p.accent,
        noteColor: p.muted,
    });

    if (tet) DECOR.editorial.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
    K.line(ctx, 140, HEIGHT - 128, WIDTH - 140, HEIGHT - 128, p.rule, 1);
    await drawSymbol(ctx, quote.symbol, cx, HEIGHT - 86, 38, p.accent);
}

// ---------------------------------------------------------------------------
// 2. Monolith (Khắc kỷ đêm trầm): nền tối sang trọng, quầng sáng nhẹ, mạ vàng
// ---------------------------------------------------------------------------
async function drawMonolith(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    ctx.fillStyle = p.darkBg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.42, 60, WIDTH * 0.5, HEIGHT * 0.44, 640);
    glow.addColorStop(0, p.darkGlow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = p.goldRule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 40, WIDTH - 80, HEIGHT - 80);
    if (tet) DECOR.monolith.back(ctx);

    const padX = 96;
    await drawSymbol(ctx, quote.symbol, padX + 22, 126, 42, p.gold);
    K.text(ctx, formatDateUpper(date, tet), padX + 62, 116, {
        size: 17,
        family: "JBM Bold",
        color: p.gold,
        letterSpacing: 3,
    });
    K.text(ctx, badgeLabel({ isRestDay, isMakeup, tet }), padX + 62, 146, {
        size: 15,
        family: "BVP SemiBold",
        color: p.darkMuted,
        letterSpacing: 3,
    });
    K.line(ctx, padX, 190, WIDTH - padX, 190, p.goldRule, 1);

    const top = 244;
    const bottom = HEIGHT - 170;
    const textX = padX + 36;
    const contentW = WIDTH - padX - textX; // 852px
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: contentW,
        maxHeight: bottom - top,
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.60,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;

    // Thanh nhấn dọc bên trái khối quote
    K.line(ctx, padX + 6, startY + 6, padX + 6, startY + fitted.viH - 4, p.gold, 4);

    K.drawFittedQuote(ctx, fitted, textX, startY, {
        align: "left",
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        authorFamily: "Spectral SemiBold",
        viColor: p.darkInk,
        enColor: p.darkMuted,
        authorColor: p.gold,
        noteColor: p.darkMuted,
    });

    if (tet) DECOR.monolith.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
    K.line(ctx, padX, HEIGHT - 128, WIDTH - padX, HEIGHT - 128, p.goldRule, 1);
    K.text(ctx, tet ? `XUÂN ${tet.yearUpper}` : "MORNING REFLECTION", padX, HEIGHT - 88, {
        size: 14,
        family: "JBM Medium",
        color: p.darkMuted,
        letterSpacing: 4,
    });
    K.text(ctx, `09:00 · ${formatDayMonth(date)}`, WIDTH - padX, HEIGHT - 88, {
        size: 14,
        family: "JBM Bold",
        color: p.gold,
        align: "right",
        letterSpacing: 2,
    });
}

// ---------------------------------------------------------------------------
// 3. Gazette (Nhật báo 09:00): phong cách tạp chí, măng-sét đôi, mã vạch
// ---------------------------------------------------------------------------
async function drawGazette(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    ctx.fillStyle = p.paper;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    K.drawPaperGrain(ctx, WIDTH, HEIGHT, `gz-${quote.id || "q"}`, 0.03);

    const pad = 72;
    ctx.fillStyle = p.ink;
    ctx.fillRect(pad, 60, WIDTH - pad * 2, 5);
    ctx.fillRect(pad, 69, WIDTH - pad * 2, 1.5);

    if (tet) DECOR.gazette.back(ctx);
    K.text(ctx, tet ? "BÁO XUÂN BUỔI SÁNG" : "ẤN BẢN BUỔI SÁNG", pad, 114, { size: 32, family: "BVP ExtraBold", color: p.ink, letterSpacing: 2 });
    K.text(ctx, "09:00", WIDTH - pad, 114, { size: 32, family: "JBM ExtraBold", color: p.accent, align: "right" });

    K.line(ctx, pad, 152, WIDTH - pad, 152, p.ink, 1.5);
    K.text(ctx, formatDateUpper(date, tet), pad, 180, { size: 16, family: "BVP Bold", color: p.muted, letterSpacing: 2 });
    K.text(ctx, isMakeup ? "PHIÊN BẢN LÀM BÙ" : tet ? `SỐ XUÂN ${tet.yearUpper}` : isRestDay ? "ẤN BẢN CUỐI TUẦN" : "CHUYÊN MỤC TRUYỀN CẢM HỨNG", WIDTH - pad, 180, {
        size: 16,
        family: "BVP Bold",
        color: p.accent,
        align: "right",
        letterSpacing: 2,
    });
    K.line(ctx, pad, 208, WIDTH - pad, 208, p.ink, 1.5);

    const top = 256;
    const bottom = HEIGHT - 168;
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: WIDTH - pad * 2 - 16, // 920px
        maxHeight: bottom - top,
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.60,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;
    K.drawFittedQuote(ctx, fitted, pad + 8, startY, {
        align: "left",
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        authorFamily: "Spectral SemiBold",
        viColor: p.ink,
        enColor: p.muted,
        authorColor: p.accent,
        noteColor: p.muted,
    });

    if (tet) DECOR.gazette.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
    K.line(ctx, pad, HEIGHT - 130, WIDTH - pad, HEIGHT - 130, p.ink, 2);
    K.drawBarcode(ctx, pad, HEIGHT - 104, 150, 34, p.ink, quote.id || "gazette");
    await drawSymbol(ctx, quote.symbol, WIDTH - pad - 20, HEIGHT - 86, 36, p.accent);
    K.text(ctx, "BOT CHECK ĐẶT CƠM · QUOTE", WIDTH - pad - 56, HEIGHT - 86, {
        size: 14,
        family: "JBM Bold",
        color: p.muted,
        align: "right",
        letterSpacing: 2,
    });
}

// ---------------------------------------------------------------------------
// 4. Swiss (Thẻ lưu trữ hiện đại): nền xám/giấy nhẹ + thẻ trắng nổi có dải màu
// ---------------------------------------------------------------------------
async function drawSwiss(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    ctx.fillStyle = p.accentSoft;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (tet) DECOR.swiss.back(ctx);

    const cardX = 54;
    const cardY = 60;
    const cardW = WIDTH - cardX * 2;
    const cardH = HEIGHT - cardY * 2;

    K.withShadow(ctx, { color: "rgba(20, 20, 20, 0.14)", blur: 36, y: 18 }, () => {
        K.fillRoundRect(ctx, cardX, cardY, cardW, cardH, 26, p.card);
    });

    // Dải đầu thẻ màu nhấn
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, 124, [26, 26, 0, 0]);
    ctx.clip();
    ctx.fillStyle = p.accent;
    ctx.fillRect(cardX, cardY, cardW, 124);
    ctx.restore();
    if (tet) DECOR.swiss.band(ctx, [cardX, cardY, cardW, 124]);

    K.text(ctx, formatDateUpper(date, tet), cardX + 52, cardY + 46, {
        size: 17,
        family: "JBM Bold",
        color: "#FFFFFF",
        letterSpacing: 2,
    });
    K.text(ctx, badgeLabel({ isRestDay, isMakeup, tet }), cardX + 52, cardY + 80, {
        size: 16,
        family: "BVP SemiBold",
        color: "rgba(255,255,255,0.88)",
        letterSpacing: 2,
    });
    await drawSymbol(ctx, quote.symbol, cardX + cardW - 60, cardY + 62, 46, "#FFFFFF");

    const pad = cardX + 56;
    const top = cardY + 174;
    const bottom = cardY + cardH - 116;
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: cardW - 112, // 860px
        maxHeight: bottom - top,
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.60,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;
    K.drawFittedQuote(ctx, fitted, pad, startY, {
        align: "left",
        viFamily: "Spectral SemiBold",
        enFamily: "Spectral Italic",
        authorFamily: "Spectral SemiBold",
        viColor: p.ink,
        enColor: p.muted,
        authorColor: p.accent,
        noteColor: p.muted,
    });

    if (tet) DECOR.swiss.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
    K.line(ctx, pad, cardY + cardH - 86, cardX + cardW - 56, cardY + cardH - 86, p.rule, 1.5);
    K.text(ctx, `MOOD · ${String(quote.mood || "sunrise").toUpperCase()}`, pad, cardY + cardH - 46, {
        size: 14,
        family: "JBM Bold",
        color: p.muted,
        letterSpacing: 2,
    });
    K.text(ctx, tet ? `XUÂN ${tet.yearUpper}` : "DAILY QUOTE", cardX + cardW - 56, cardY + cardH - 46, {
        size: 14,
        family: "JBM Bold",
        color: p.accent,
        align: "right",
        letterSpacing: 2,
    });
}

// ---------------------------------------------------------------------------
// 5. Postcard (Bưu thiếp cuối tuần): giấy ấm, tem răng cưa + dấu bưu điện tròn
// ---------------------------------------------------------------------------
async function drawPerforatedStamp(ctx, x, y, w, h, p, symbol, tet) {
    ctx.save();
    K.withShadow(ctx, { color: "rgba(40,30,20,0.18)", blur: 12, y: 5 }, () => {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x, y, w, h);
    });
    ctx.fillStyle = p.paper;
    for (let i = x; i <= x + w; i += 16) {
        for (const cy of [y, y + h]) {
            ctx.beginPath();
            ctx.arc(i, cy, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    for (let i = y; i <= y + h; i += 16) {
        for (const cx of [x, x + w]) {
            ctx.beginPath();
            ctx.arc(cx, i, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    if (tet) {
        drawTetStampArt(ctx, x + 12, y + 12, w - 24, h - 24, tet);
    } else {
        ctx.fillStyle = p.accentSoft;
        ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
        await drawSymbol(ctx, symbol, x + w / 2, y + h / 2, 56, p.accent);
    }
    ctx.restore();
}

function drawPostmark(ctx, cx, cy, date, p, { isRestDay = true, isMakeup = false, tet = null } = {}) {
    const d = new Date(date);
    const stampText = isMakeup ? "LÀM BÙ" : tet ? "XUÂN" : isRestDay ? "CUỐI TUẦN" : "BUỔI SÁNG";
    ctx.save();
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 2;
    for (const r of [52, 43]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
    }
    K.text(ctx, stampText, cx, cy - 13, { size: 12, family: "BVP ExtraBold", color: p.accent, align: "center", letterSpacing: 1.5 });
    K.text(ctx, formatDayMonth(d), cx, cy + 12, { size: 16, family: "JBM Bold", color: p.accent, align: "center" });

    for (let row = 0; row < 3; row++) {
        ctx.beginPath();
        for (let x = cx - 145; x < cx - 60; x += 4) {
            const y = cy - 12 + row * 12 + Math.sin(x / 10) * 4;
            x === cx - 145 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    ctx.restore();
}

async function drawPostcard(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    ctx.fillStyle = p.paper;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    K.drawPaperGrain(ctx, WIDTH, HEIGHT, `pc-${quote.id || "q"}`, 0.035);

    K.strokeRoundRect(ctx, 38, 38, WIDTH - 76, HEIGHT - 76, 18, p.rule, 2);

    // Tem & dấu bưu điện góc phải trên
    await drawPerforatedStamp(ctx, WIDTH - 202, 74, 120, 140, p, quote.symbol, tet);
    drawPostmark(ctx, WIDTH - 252, 148, date, p, { isRestDay, isMakeup, tet });
    if (tet) DECOR.postcard.back(ctx);

    const d = new Date(date);
    const subtitle = isMakeup ? "BƯU THIẾP NGÀY LÀM BÙ" : tet ? `BƯU THIẾP XUÂN ${tet.yearUpper}` : isRestDay ? "BƯU THIẾP NGÀY NGHỈ" : "BƯU THIẾP BUỔI SÁNG";
    K.text(ctx, subtitle, 86, 112, {
        size: 17,
        family: "BVP Bold",
        color: p.accent,
        letterSpacing: 3,
    });
    K.text(ctx, `${WEEKDAY_LONG[d.getDay()]}, ${formatDayMonth(d)}`, 86, 162, {
        size: 40,
        family: "PF BoldItalic",
        color: p.ink,
    });
    K.line(ctx, 86, 218, WIDTH - 290, 218, p.rule, 1.5);

    const top = 266;
    const bottom = HEIGHT - 154;
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: WIDTH - 172, // 908px
        maxHeight: bottom - top,
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.62,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;
    K.drawFittedQuote(ctx, fitted, 86, startY, {
        align: "left",
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        authorFamily: "Lora SemiBold",
        viColor: p.ink,
        enColor: p.muted,
        authorColor: p.accent,
        noteColor: p.muted,
    });

    const closingLine = tet
        ? `${tet.short} Chúc bạn một mùa xuân thật an yên.`
        : isRestDay
        ? "Chúc bạn một ngày cuối tuần thật nhẹ lòng và bình yên."
        : quote?.category === "weekend"
          ? "Dành một nhịp thở chậm giữa ngày để lòng thêm bình yên."
          : "Chúc bạn một ngày mới thật vững vàng và nhiều cảm hứng.";
    if (tet) DECOR.postcard.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
    K.line(ctx, 86, HEIGHT - 118, WIDTH - 86, HEIGHT - 118, p.rule, 1);
    K.text(ctx, closingLine, 86, HEIGHT - 78, {
        size: 20,
        family: "Lora Italic",
        color: p.muted,
    });
}

// ---------------------------------------------------------------------------
// 6. Botanical (Nắng sớm chữa lành): gradient pastel dịu, thẻ nổi thoáng rộng
// ---------------------------------------------------------------------------
async function drawBotanical(ctx, { quote, date, isRestDay, isMakeup, tet }, p) {
    const grad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    grad.addColorStop(0, p.pastelTop);
    grad.addColorStop(1, p.pastelBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.arc(WIDTH * 0.14, HEIGHT * 0.15, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(WIDTH * 0.88, HEIGHT * 0.85, 280, 0, Math.PI * 2);
    ctx.fill();

    if (tet) DECOR.botanical.back(ctx);

    const cardX = 62;
    const cardY = 68;
    const cardW = WIDTH - cardX * 2;
    const cardH = HEIGHT - cardY * 2;
    K.withShadow(ctx, { color: "rgba(30, 40, 35, 0.08)", blur: 34, y: 14 }, () => {
        K.fillRoundRect(ctx, cardX, cardY, cardW, cardH, 32, "rgba(255, 255, 255, 0.88)");
    });
    K.strokeRoundRect(ctx, cardX, cardY, cardW, cardH, 32, "rgba(255, 255, 255, 0.96)", 2);

    const cx = WIDTH / 2;
    await drawSymbol(ctx, quote.symbol, cx, cardY + 76, 50, p.accent);
    K.text(ctx, isRestDay && !tet ? "SỐNG CHẬM CUỐI TUẦN" : badgeLabel({ isRestDay, isMakeup, tet }), cx, cardY + 134, {
        size: 16,
        family: "BVP Bold",
        color: p.accent,
        align: "center",
        letterSpacing: 4,
    });
    K.text(ctx, formatDateUpper(date, tet), cx, cardY + 166, {
        size: 16,
        family: "BVP Medium",
        color: p.muted,
        align: "center",
        letterSpacing: 2,
    });

    const top = cardY + 216;
    const bottom = cardY + cardH - 108;
    const fitted = K.fitQuoteBlock(ctx, quote, {
        maxWidth: cardW - 116, // 840px
        maxHeight: bottom - top,
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        maxViSize: 50,
        minViSize: 27,
        viLineHeight: 1.62,
    });
    const startY = top + (bottom - top - fitted.totalH) / 2;
    K.drawFittedQuote(ctx, fitted, cx, startY, {
        align: "center",
        viFamily: "Lora SemiBold",
        enFamily: "Lora Italic",
        authorFamily: "Lora SemiBold",
        viColor: p.ink,
        enColor: p.muted,
        authorColor: p.accent,
        noteColor: p.muted,
    });

    K.drawOrnamentDiamond(ctx, cx, cardY + cardH - 60, p.rule, 110);
    if (tet) DECOR.botanical.front(ctx, tet, { textBottom: startY + fitted.totalH, bottom });
}

const LAYOUT_DRAWERS = {
    editorial: drawEditorial,
    monolith: drawMonolith,
    gazette: drawGazette,
    swiss: drawSwiss,
    postcard: drawPostcard,
    botanical: drawBotanical,
};

async function drawLayout(ctx, layoutId, job) {
    const drawer = LAYOUT_DRAWERS[layoutId] || LAYOUT_DRAWERS.editorial;
    const tet = job.theme === "tet" ? tetTexts(new Date(job.date)) : null;
    await drawer(ctx, { ...job, tet }, getPalette(job.quote?.mood, job.theme));
}

module.exports = { drawLayout };
