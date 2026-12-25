/**
 * Đồ nghề chung cho các layout poster báo cơm: font, chia chữ cho vừa khung,
 * hình bo góc, xoay, icon món, và "view" - dữ liệu đã chuẩn bị sẵn cho layout vẽ.
 *
 * Font (SIL OFL, xem assets/fonts/OFL.txt), tên đăng ký:
 *   "BVP Medium|SemiBold|Bold|ExtraBold"  - Be Vietnam Pro (đăng ký trong poster-kit.js)
 *   "PF Black|BlackItalic|BoldItalic"     - Playfair Display
 *   "JBM Medium|Bold|ExtraBold"           - JetBrains Mono
 */
const path = require("path");
const { GlobalFonts } = require("@napi-rs/canvas");
const { loadEmojiImage, truncateToWidth } = require("../poster-kit");
const { WEEKDAY_LONG, WEEKDAY_SHORT, formatDayMonth, isWeekend } = require("../workdays");
const { isEmptyMeal } = require("../meal-sheet");
const { formatDishText } = require("../dish-emoji");
const { seededRandom, hashString } = require("./schedule");
const { tetTexts } = require("../tet/lunar");

const FONT_DIR = path.join(__dirname, "../../assets/fonts");
for (const style of ["Black", "BlackItalic", "BoldItalic"]) {
    GlobalFonts.registerFromPath(path.join(FONT_DIR, `PlayfairDisplay-${style}.ttf`), `PF ${style}`);
}
for (const weight of ["Medium", "Bold", "ExtraBold"]) {
    GlobalFonts.registerFromPath(path.join(FONT_DIR, `JetBrainsMono-${weight}.ttf`), `JBM ${weight}`);
}

const WEEKEND_GREETING = "Chúc cuối tuần vui vẻ, thứ 2 gặp lại!";
const EMPTY_TOMORROW_TEXT = "Chưa đặt cơm — nhớ đặt nhé!";

function font(size, family) {
    return `${Math.round(size)}px "${family}"`;
}

// ---------- Chữ ----------

// Chia chữ theo từ cho vừa maxWidth với font đang đặt trên ctx
function wrapWords(ctx, text, maxWidth) {
    const lines = [];
    let current = "";
    for (const word of String(text).split(/\s+/).filter(Boolean)) {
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

// Nhiều dòng thì thu hẹp bề ngang tới mức vẫn giữ nguyên số dòng, để các dòng
// dài đều nhau (tránh "Thịt kho củ / cải" mồ côi 1 từ)
function balanceLines(ctx, value, lines, maxWidth) {
    if (lines.length < 2) return lines;
    let lo = 0;
    let hi = maxWidth;
    let best = lines;
    while (hi - lo > 4) {
        const mid = (lo + hi) / 2;
        const tryLines = wrapWords(ctx, value, mid);
        if (tryLines.length === lines.length && tryLines.every((l) => ctx.measureText(l).width <= mid)) {
            best = tryLines;
            hi = mid;
        } else {
            lo = mid;
        }
    }
    return best;
}

/**
 * Tìm cỡ chữ lớn nhất để `text` vừa tối đa `maxLines` dòng rộng `maxWidth`.
 * Không vừa kể cả cỡ nhỏ nhất thì dồn phần thừa vào dòng cuối và cắt "…".
 * Luôn trả về { size, lines } và để sẵn ctx.font ở cỡ đó.
 */
function fitText(ctx, text, { maxWidth, maxLines = 1, maxSize, minSize, family, step = 2 }) {
    const value = String(text ?? "").trim();
    for (let size = maxSize; size >= minSize; size -= step) {
        ctx.font = font(size, family);
        const lines = wrapWords(ctx, value, maxWidth);
        if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) {
            return { size, lines: balanceLines(ctx, value, lines, maxWidth) };
        }
    }
    ctx.font = font(minSize, family);
    const words = wrapWords(ctx, value, maxWidth);
    const lines = words.slice(0, maxLines - 1);
    lines.push(words.slice(maxLines - 1).join(" "));
    return { size: minSize, lines: lines.map((l) => truncateToWidth(ctx, l, maxWidth)) };
}

/**
 * Vẽ các dòng đã fit. `y` là mép TRÊN của khối chữ.
 * @returns {number} chiều cao khối chữ
 */
function drawLines(ctx, fit, x, y, { family, color, align = "left", lineHeight = 1.12 } = {}) {
    if (family) ctx.font = font(fit.size, family);
    if (color) ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    const step = fit.size * lineHeight;
    fit.lines.forEach((line, i) => ctx.fillText(line, x, y + fit.size * 0.9 + i * step));
    ctx.textAlign = "left";
    return fit.size + (fit.lines.length - 1) * step;
}

function blockHeight(fit, lineHeight = 1.12) {
    return fit.size + (fit.lines.length - 1) * fit.size * lineHeight;
}

// 1 dòng chữ, y = đường giữa dòng
function text(ctx, value, x, y, { size, family, color, align = "left", maxWidth, letterSpacing = 0 } = {}) {
    ctx.font = font(size, family);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.letterSpacing = `${letterSpacing}px`;
    const content = maxWidth ? truncateToWidth(ctx, String(value), maxWidth) : String(value);
    ctx.fillText(content, x, y);
    ctx.letterSpacing = "0px";
    ctx.textAlign = "left";
    return ctx.measureText(content).width;
}

function measure(ctx, value, size, family, letterSpacing = 0) {
    ctx.font = font(size, family);
    ctx.letterSpacing = `${letterSpacing}px`;
    const width = ctx.measureText(String(value)).width;
    ctx.letterSpacing = "0px";
    return width;
}

// ---------- Hình ----------

function roundRectPath(ctx, x, y, w, h, r = 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
}

function fillRoundRect(ctx, x, y, w, h, r, color) {
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, color, lineWidth = 2, dash = null) {
    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
}

function fillCircle(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

function strokeCircle(ctx, x, y, r, color, lineWidth = 2) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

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

// Vẽ trong hệ tọa độ xoay quanh (cx, cy), angle tính bằng độ
function rotated(ctx, cx, cy, angleDeg, drawFn) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);
    drawFn();
    ctx.restore();
}

function withShadow(ctx, { color = "rgba(0,0,0,0.18)", blur = 24, x = 0, y = 10 }, drawFn) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = x;
    ctx.shadowOffsetY = y;
    drawFn();
    ctx.restore();
}

// Mã vạch trang trí, độ rộng vạch cố định theo seed để ngày nào cũng giống nhau
function drawBarcode(ctx, x, y, w, h, color, seed = "abc") {
    const rand = seededRandom(seed);
    ctx.fillStyle = color;
    let cx = x;
    while (cx < x + w) {
        const bar = 2 + Math.floor(rand() * 4) * 2;
        if (cx + bar > x + w) break;
        ctx.fillRect(cx, y, bar, h);
        cx += bar + 2 + Math.floor(rand() * 3) * 2;
    }
}

// ---------- Icon món ----------

let dishIcons = null;
function loadDishIcons() {
    if (dishIcons === null) {
        try {
            dishIcons = require("../dish-icons");
        } catch (error) {
            console.log(`⚠️ Chưa có bộ icon món (utils/dish-icons.js): ${error.message}`);
            dishIcons = false;
        }
    }
    return dishIcons;
}

/** Icon nét cho 1 món (tên món hoặc key icon), vẽ trong ô vuông (x, y, size) */
function drawIcon(ctx, dish, { x, y, size, color, lineWidth } = {}) {
    const icons = loadDishIcons();
    if (icons) {
        icons.drawDishIcon(ctx, dish, { x, y, size, color, lineWidth });
        return;
    }
    strokeCircle(ctx, x + size / 2, y + size / 2, size * 0.36, color, Math.max(2, size / 18));
}

// ---------- Món ăn kèm (món chung trong ngày) ----------

// Cỡ chữ chung để mọi tên món ăn kèm đều vừa ô (các ô cùng 1 cỡ cho đều mắt)
function fitSides(ctx, sides, { maxWidth, maxLines, maxSize, minSize, family }) {
    const size = Math.min(...sides.map((s) => fitText(ctx, s.name, { maxWidth, maxLines, maxSize, minSize, family, step: 1 }).size));
    return sides.map((s) => fitText(ctx, s.name, { maxWidth, maxLines, maxSize: size, minSize: size, family }));
}

/** Lưới món ăn kèm: icon bên trái, tên bên phải, căn giữa từng ô theo chiều dọc */
function drawSideGrid(ctx, sides, { x, y, w, h, cols = 2, gap = 24, icon = 40, maxSize = 26, minSize = 16, family = "BVP Bold", color, iconColor }) {
    const rows = Math.ceil(sides.length / cols);
    const cellW = (w - gap * (cols - 1)) / cols;
    const cellH = h / rows;
    const textX = icon ? icon + 12 : 0;
    // Chọn 1 dòng hay 2 dòng, bên nào cho chữ to hơn mà vẫn nằm gọn trong ô
    const opts = { maxWidth: cellW - textX, minSize, family };
    const one = fitSides(ctx, sides, { ...opts, maxLines: 1, maxSize: Math.max(minSize, Math.min(maxSize, Math.floor(cellH * 0.7))) });
    const two = fitSides(ctx, sides, { ...opts, maxLines: 2, maxSize: Math.max(minSize, Math.min(maxSize, Math.floor(cellH * 0.33))) });
    const cut = (fits) => fits.some((f) => f.lines.some((l) => l.endsWith("…")));
    const fits = two[0].size > one[0].size || (cut(one) && !cut(two)) ? two : one;
    sides.forEach((side, i) => {
        const cx = x + (i % cols) * (cellW + gap);
        const cy = y + Math.floor(i / cols) * cellH + cellH / 2;
        if (icon) drawIcon(ctx, side.name, { x: cx, y: cy - icon / 2, size: icon, color: iconColor || color });
        drawLines(ctx, fits[i], cx + textX, cy - blockHeight(fits[i], 1.12) / 2, { family, color });
    });
}

/** Dãy ô món ăn kèm: icon trên, tên dưới căn giữa. boxes = [{ x, y, w, h }] theo thứ tự món */
function drawSideCells(ctx, sides, boxes, { icon = 56, pad = 10, gap = 8, maxLines = 2, maxSize = 24, minSize = 15, family = "BVP Bold", color, iconColor }) {
    const fits = fitSides(ctx, sides, { maxWidth: Math.min(...boxes.map((b) => b.w)) - pad * 2, maxLines, maxSize, minSize, family });
    const textH = Math.max(...fits.map((f) => blockHeight(f, 1.12)));
    sides.forEach((side, i) => {
        const b = boxes[i];
        const top = b.y + (b.h - icon - gap - textH) / 2;
        drawIcon(ctx, side.name, { x: b.x + (b.w - icon) / 2, y: top, size: icon, color: b.iconColor || iconColor || color });
        drawLines(ctx, fits[i], b.x + b.w / 2, top + icon + gap + (textH - blockHeight(fits[i], 1.12)) / 2, { family, color: b.color || color, align: "center" });
    });
}

/** Chia 1 hàng thành n ô bằng nhau */
function splitRow(n, x, y, w, h, gap) {
    const cw = (w - gap * (n - 1)) / n;
    return Array.from({ length: n }, (_, i) => ({ x: x + i * (cw + gap), y, w: cw, h }));
}

// ---------- View ----------

const MAX_SIDES = 6;

function splitDishes(dishText) {
    const parts = dishText
        .split("+")
        .map((p) => p.trim())
        .filter(Boolean);
    if (parts.length <= 2) return parts.length ? parts : [dishText];
    // Hiếm khi có 3 món: gộp từ món 2 trở đi
    return [parts[0], parts.slice(1).join(" + ")];
}

// Viết hoa chữ cái đầu ("nem thịt chiên giòn" -> "Nem thịt chiên giòn").
// HR hay gõ món nước IN HOA ("BÚN BÒ SỐT VANG"): đưa về chữ thường trước, vì
// chữ in hoa có dấu chồng dễ đè lên dòng trên và không hợp nhiều layout
function capitalize(value) {
    let s = String(value ?? "").trim();
    if (/\p{Lu}{2}/u.test(s) && s === s.toLocaleUpperCase("vi-VN")) s = s.toLocaleLowerCase("vi-VN");
    return s ? s[0].toLocaleUpperCase("vi-VN") + s.slice(1) : s;
}

/**
 * Chuẩn bị dữ liệu cho layout.
 * @param {object} job - { dish, name, date, sides: [{role, name}], tomorrow: {date, value}|null, weekendGreeting }
 */
function buildView({ dish, name, date, sides = [], tomorrow = null, weekendGreeting = false }) {
    const dishText = formatDishText(dish);
    const dishes = splitDishes(dishText).map(capitalize);
    const fullName = String(name ?? "").trim();
    const nameWords = fullName.split(/\s+/).filter(Boolean);

    let footer = { kind: "none" };
    if (tomorrow) {
        const empty = isEmptyMeal(tomorrow.value);
        const tomorrowDishes = empty ? [] : splitDishes(formatDishText(tomorrow.value)).map(capitalize);
        footer = {
            kind: "tomorrow",
            empty,
            date: tomorrow.date,
            label: `${WEEKDAY_SHORT[tomorrow.date.getDay()]} ${formatDayMonth(tomorrow.date)}`,
            text: empty ? EMPTY_TOMORROW_TEXT : tomorrowDishes.join(" + "),
            dishes: tomorrowDishes,
        };
    } else if (weekendGreeting) {
        footer = { kind: "weekend", text: WEEKEND_GREETING };
    }

    return {
        dishText: dishes.join(" + "),
        dishes,
        isCombo: dishes.length > 1,
        // Món chung ăn kèm, chỉ vẽ khi 1 món (combo 2 món đã kín chỗ, thẻ sẽ ghi chữ dưới ảnh)
        sides: dishes.length > 1 ? [] : (sides || []).slice(0, MAX_SIDES).map((s) => ({ ...s, name: capitalize(s.name) })),
        name: fullName,
        firstName: nameWords[nameWords.length - 1] || fullName,
        date,
        weekday: date.getDay(),
        weekdayLong: WEEKDAY_LONG[date.getDay()],
        weekdayShort: WEEKDAY_SHORT[date.getDay()],
        dayMonth: formatDayMonth(date),
        isMakeup: isWeekend(date),
        tet: tetTexts(date), // âm lịch + lời nhắn Tết theo ngày (theme "tet")
        footer,
    };
}

module.exports = {
    WEEKEND_GREETING,
    font,
    wrapWords,
    fitText,
    drawLines,
    blockHeight,
    text,
    measure,
    truncateToWidth,
    roundRectPath,
    fillRoundRect,
    strokeRoundRect,
    fillCircle,
    strokeCircle,
    line,
    rotated,
    withShadow,
    drawBarcode,
    drawIcon,
    loadEmojiImage,
    seededRandom,
    hashString,
    drawSideGrid,
    drawSideCells,
    splitRow,
    fitSides,
    buildView,
    splitDishes,
};
