/**
 * Đồ nghề vẽ Quote Poster (chỉ chạy trong tiến trình con poster/worker.js):
 * - Font Be Vietnam Pro, Playfair Display, JetBrains Mono (SIL OFL trong assets/fonts/)
 * - Twemoji SVG tải từ jsDelivr (cache theo process, lỗi mạng tự trả null)
 * - fitQuoteBlock: tự co giãn cỡ chữ tiếng Việt + tiếng Anh + tác giả vừa khít khung
 *
 * Lưu ý tiếng Việt: KHÔNG dùng font Playfair cho chữ IN HOA tiếng Việt (dễ chồng dấu),
 * mọi nhãn IN HOA dùng Be Vietnam Pro hoặc JetBrains Mono.
 */
const path = require("path");
const { GlobalFonts, Image } = require("@napi-rs/canvas");

const FONT_DIR = path.join(__dirname, "../../../assets/fonts");
for (const weight of ["Medium", "SemiBold", "Bold", "ExtraBold"]) {
    GlobalFonts.registerFromPath(path.join(FONT_DIR, `BeVietnamPro-${weight}.ttf`), `BVP ${weight}`);
}
for (const style of ["Black", "BlackItalic", "BoldItalic"]) {
    GlobalFonts.registerFromPath(path.join(FONT_DIR, `PlayfairDisplay-${style}.ttf`), `PF ${style}`);
}
for (const weight of ["Medium", "Bold", "ExtraBold"]) {
    GlobalFonts.registerFromPath(path.join(FONT_DIR, `JetBrainsMono-${weight}.ttf`), `JBM ${weight}`);
}
GlobalFonts.registerFromPath(path.join(FONT_DIR, "Lora-SemiBold.ttf"), "Lora SemiBold");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "Lora-MediumItalic.ttf"), "Lora Italic");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "Spectral-SemiBold.ttf"), "Spectral SemiBold");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "Spectral-MediumItalic.ttf"), "Spectral Italic");

const TWEMOJI_BASE_URL = "https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/svg";
const EMOJI_TIMEOUT_MS = 4000;
const emojiCache = new Map();

function font(size, family) {
    return `${Math.round(size)}px "${family}"`;
}

function truncateToWidth(ctx, str, maxWidth) {
    if (ctx.measureText(str).width <= maxWidth) return str;
    let out = str;
    while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
        out = out.slice(0, -1);
    }
    return `${out.trimEnd()}…`;
}

function wrapWords(ctx, value, maxWidth) {
    const lines = [];
    let current = "";
    for (const word of String(value ?? "").split(/\s+/).filter(Boolean)) {
        const candidate = current ? `${current} ${word}` : word;
        if (!current || ctx.measureText(candidate).width <= maxWidth) {
            current = candidate;
        } else {
            lines.push(current);
            current = word;
        }
    }
    if (current) lines.push(current);
    return lines;
}

function balanceLines(ctx, value, lines, maxWidth) {
    if (lines.length < 2) return lines;
    let lo = maxWidth * 0.78;
    let hi = maxWidth;
    let best = lines;
    while (hi - lo > 4) {
        const mid = (lo + hi) / 2;
        const candidate = wrapWords(ctx, value, mid);
        if (candidate.length === lines.length && candidate.every((l) => ctx.measureText(l).width <= mid)) {
            best = candidate;
            hi = mid;
        } else {
            lo = mid;
        }
    }
    return best;
}

function fitLines(ctx, value, { maxWidth, maxLines, maxSize, minSize, family, step = 2 }) {
    const clean = String(value ?? "").trim();
    for (let size = maxSize; size >= minSize; size -= step) {
        ctx.font = font(size, family);
        const lines = wrapWords(ctx, clean, maxWidth);
        if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) {
            return { size, lines: balanceLines(ctx, clean, lines, maxWidth) };
        }
    }
    ctx.font = font(minSize, family);
    const words = wrapWords(ctx, clean, maxWidth);
    const lines = words.slice(0, maxLines - 1);
    lines.push(words.slice(maxLines - 1).join(" "));
    return { size: minSize, lines: lines.map((l) => truncateToWidth(ctx, l, maxWidth)) };
}

function blockHeight(fit, lineHeight) {
    if (!fit || !fit.lines.length) return 0;
    return fit.size + (fit.lines.length - 1) * fit.size * lineHeight;
}

function drawLines(ctx, fit, x, y, { family, color, align = "left", lineHeight = 1.62, letterSpacing = 0 } = {}) {
    if (!fit || !fit.lines.length) return 0;
    ctx.font = font(fit.size, family);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.letterSpacing = `${letterSpacing}px`;
    const drawX = align === "center" ? x + letterSpacing / 2 : x;
    const step = fit.size * lineHeight;
    fit.lines.forEach((lineStr, i) => ctx.fillText(lineStr, drawX, y + fit.size * 0.88 + i * step));
    ctx.letterSpacing = "0px";
    ctx.textAlign = "left";
    return blockHeight(fit, lineHeight);
}

function text(ctx, value, x, y, { size, family, color, align = "left", maxWidth, letterSpacing = 0 } = {}) {
    ctx.font = font(size, family);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.letterSpacing = `${letterSpacing}px`;
    const content = maxWidth ? truncateToWidth(ctx, String(value ?? ""), maxWidth) : String(value ?? "");
    ctx.fillText(content, align === "center" ? x + letterSpacing / 2 : x, y);
    ctx.letterSpacing = "0px";
    ctx.textAlign = "left";
    return ctx.measureText(content).width;
}

/**
 * Đo và chia khối Quote (tiếng Việt + tiếng Anh + tác giả + note) vừa khít maxWidth x maxHeight.
 * Trả về layout đã đo sẵn để hàm vẽ căn giữa theo chiều dọc mà không bao giờ tràn khung.
 */
function fitQuoteBlock(
    ctx,
    { vi, en, author, note },
    {
        maxWidth,
        maxHeight,
        viFamily = "Lora SemiBold",
        enFamily = "Lora Italic",
        maxViSize = 50,
        minViSize = 27,
        viLineHeight = 1.62,
        enLineHeight = 1.58,
        enScale = 0.58,
        gapViToEn = 40,
        gapToAuthor = 44,
        authorSize = 27,
        noteSize = 20,
    }
) {
    const viText = `“${String(vi ?? "").trim()}”`;
    const enText = en ? `“${String(en).trim()}”` : null;
    const authorText = `— ${String(author ?? "").trim()}`;
    const noteText = note ? String(note).trim() : null;
    const authorBlockH = authorSize + (noteText ? noteSize + 12 : 0);

    for (let viSize = maxViSize; viSize >= minViSize; viSize -= 2) {
        ctx.font = font(viSize, viFamily);
        const rawVi = wrapWords(ctx, viText, maxWidth);
        if (!rawVi.every((l) => ctx.measureText(l).width <= maxWidth)) continue;
        const viFit = { size: viSize, lines: balanceLines(ctx, viText, rawVi, maxWidth) };
        const viH = blockHeight(viFit, viLineHeight);

        let enFit = null;
        let enH = 0;
        if (enText) {
            const enSize = Math.max(22, Math.min(29, Math.round(viSize * enScale)));
            ctx.font = font(enSize, enFamily);
            const rawEn = wrapWords(ctx, enText, maxWidth);
            if (!rawEn.every((l) => ctx.measureText(l).width <= maxWidth)) continue;
            enFit = { size: enSize, lines: balanceLines(ctx, enText, rawEn, maxWidth) };
            enH = blockHeight(enFit, enLineHeight);
        }

        const totalH = viH + (enFit ? gapViToEn + enH : 0) + gapToAuthor + authorBlockH;
        if (totalH <= maxHeight) {
            return { viFit, viH, enFit, enH, totalH, gapViToEn, gapToAuthor, authorText, noteText, authorSize, noteSize, viLineHeight, enLineHeight };
        }
    }

    // Fallback khi câu quá dài: ép vừa ở minViSize
    const viFit = fitLines(ctx, viText, { maxWidth, maxLines: 9, maxSize: minViSize, minSize: minViSize, family: viFamily });
    const viH = blockHeight(viFit, viLineHeight);
    let enFit = null;
    let enH = 0;
    if (enText) {
        enFit = fitLines(ctx, enText, { maxWidth, maxLines: 6, maxSize: 22, minSize: 22, family: enFamily });
        enH = blockHeight(enFit, enLineHeight);
    }
    const totalH = viH + (enFit ? gapViToEn + enH : 0) + gapToAuthor + authorBlockH;
    return { viFit, viH, enFit, enH, totalH, gapViToEn, gapToAuthor, authorText, noteText, authorSize, noteSize, viLineHeight, enLineHeight };
}

function drawFittedQuote(
    ctx,
    fitted,
    x,
    y,
    {
        align = "left",
        viFamily = "Lora SemiBold",
        enFamily = "Lora Italic",
        authorFamily = "Lora SemiBold",
        noteFamily = "BVP Medium",
        viColor,
        enColor,
        authorColor,
        noteColor,
        viLetterSpacing = 0.2,
    }
) {
    let cursorY = y;
    drawLines(ctx, fitted.viFit, x, cursorY, {
        family: viFamily,
        color: viColor,
        align,
        lineHeight: fitted.viLineHeight,
        letterSpacing: viLetterSpacing,
    });
    cursorY += fitted.viH;

    if (fitted.enFit) {
        cursorY += fitted.gapViToEn;
        drawLines(ctx, fitted.enFit, x, cursorY, { family: enFamily, color: enColor, align, lineHeight: fitted.enLineHeight });
        cursorY += fitted.enH;
    }

    cursorY += fitted.gapToAuthor;
    text(ctx, fitted.authorText, x, cursorY + fitted.authorSize * 0.5, {
        size: fitted.authorSize,
        family: authorFamily,
        color: authorColor,
        align,
    });

    if (fitted.noteText) {
        text(ctx, fitted.noteText, x, cursorY + fitted.authorSize + 12 + fitted.noteSize * 0.5, {
            size: fitted.noteSize,
            family: noteFamily,
            color: noteColor,
            align,
        });
    }
}

// ---------- Hình học & trang trí ----------

function line(ctx, x1, y1, x2, y2, color, lineWidth = 2, dash = null) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
}

function fillRoundRect(ctx, x, y, w, h, r, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, color, lineWidth = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

function withShadow(ctx, { color = "rgba(0,0,0,0.16)", blur = 26, x = 0, y = 12 }, drawFn) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = x;
    ctx.shadowOffsetY = y;
    drawFn();
    ctx.restore();
}

function seededRandom(seed) {
    let a = 2166136261;
    for (const ch of String(seed)) {
        a ^= ch.codePointAt(0);
        a = Math.imul(a, 16777619);
    }
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function drawPaperGrain(ctx, w, h, seed = "paper", alpha = 0.035) {
    const rand = seededRandom(seed);
    const count = Math.floor((w * h) / 260);
    for (let i = 0; i < count; i++) {
        ctx.fillStyle = `rgba(90, 70, 45, ${rand() * alpha})`;
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
}

function drawOrnamentDiamond(ctx, cx, y, color, span = 110) {
    line(ctx, cx - span, y, cx - 18, y, color, 1.5);
    line(ctx, cx + 18, y, cx + span, y, color, 1.5);
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
}

function drawBarcode(ctx, x, y, w, h, color, seed = "quote") {
    const rand = seededRandom(seed);
    ctx.fillStyle = color;
    let cx = x;
    while (cx < x + w) {
        const bar = 2 + Math.floor(rand() * 3) * 2;
        if (cx + bar > x + w) break;
        ctx.fillRect(cx, y, bar, h);
        cx += bar + 3 + Math.floor(rand() * 3) * 2;
    }
}

// ---------- Twemoji ----------

function emojiCodepoints(emoji) {
    return [...String(emoji || "")]
        .map((ch) => ch.codePointAt(0).toString(16))
        .filter((hex) => hex !== "fe0f")
        .join("-");
}

async function loadEmojiImage(emoji, size) {
    const code = emojiCodepoints(emoji);
    if (!code) return null;
    try {
        let svg = emojiCache.get(code);
        if (!svg) {
            const res = await fetch(`${TWEMOJI_BASE_URL}/${code}.svg`, {
                signal: AbortSignal.timeout(EMOJI_TIMEOUT_MS),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            svg = Buffer.from(await res.arrayBuffer());
            emojiCache.set(code, svg);
        }
        const image = new Image();
        image.width = size;
        image.height = size;
        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
            image.src = svg;
        });
        return image;
    } catch (error) {
        return null;
    }
}

module.exports = {
    font,
    text,
    line,
    fillRoundRect,
    strokeRoundRect,
    withShadow,
    drawPaperGrain,
    drawOrnamentDiamond,
    drawBarcode,
    fitQuoteBlock,
    drawFittedQuote,
    loadEmojiImage,
};
