/**
 * Icon món ăn cho poster báo cơm: nét tròn đều + lớp tô nhạt bên trong (duotone),
 * khung vẽ chuẩn 64 x 64. Chọn icon theo nguyên liệu chính của món:
 * có "gà" -> gà, "thịt" -> thịt lợn, "bò" -> bò, bún/phở/miến -> bát bún...
 *
 * Mỗi icon là danh sách nét:
 *   "d"                  - chỉ vẽ viền
 *   { d, fill: true }    - tô nhạt rồi vẽ viền
 *   { d, solid: true }   - tô đặc (mắt, chấm nhỏ), không viền
 */
const { Path2D } = require("@napi-rs/canvas");

// ---------- Hình cơ bản -> chuỗi path ----------

const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const ellipse = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const rrect = (x, y, w, h, r) =>
    `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
// Thanh bo tròn 2 đầu nối 2 điểm (cuốn, que, củ...)
function capsule(x1, y1, x2, y2, r) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const nx = (-(y2 - y1) / len) * r;
    const ny = ((x2 - x1) / len) * r;
    const f = (v) => +v.toFixed(2);
    return (
        `M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}` +
        `A${r} ${r} 0 0 0 ${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}` +
        `A${r} ${r} 0 0 0 ${f(x1 + nx)} ${f(y1 + ny)}Z`
    );
}
const F = (d) => ({ d, fill: true });
const DOT = (cx, cy, r = 1.8) => ({ d: circle(cx, cy, r), solid: true });

// Bát (miệng ở y, rộng từ x1 tới x2) + chân bát
const bowl = (y = 32, x1 = 10, x2 = 54) => [
    F(`M${x1} ${y}h${x2 - x1}c0 13-9 22-${(x2 - x1) / 2} 22S${x1} ${y + 13} ${x1} ${y}Z`),
    `M24 ${y + 22}h16`,
];

// ---------- Bộ icon ----------

const ICONS = {
    chicken: {
        label: "Gà",
        paths: [
            F("M25 39c-3-9 1-19 9-25 7-5 16-5 20 1 5 7 1 17-7 23-7 5-15 6-22 1Z"),
            F(capsule(26, 38, 17, 47, 3)),
            F(circle(12.5, 46.5, 4.5)),
            F(circle(17.5, 51.5, 4.5)),
            "M40 15c4-1 8 0 10 3",
        ],
    },
    duck: {
        label: "Vịt, ngan",
        paths: [
            F("M10 42c0-7 6-11 13-10 5 1 8 2 12 1-4-3-6-7-6-12 0-7 6-12 13-12 6 0 11 5 11 11 0 4-2 7-5 9 4 3 6 7 6 12 0 7-8 12-21 12H22c-7 0-12-4-12-11Z"),
            F("M53 17l8 1-7 5"),
            DOT(45, 16, 2),
            "M20 44c6 3 13 3 19-1",
        ],
    },
    pork: {
        label: "Thịt lợn",
        paths: [
            F("M12 36c0-12 9-21 20-21s20 9 20 21-9 18-20 18-20-6-20-18Z"),
            F("M17 22l-5-11 12 6"),
            F("M47 22l5-11-12 6"),
            F(ellipse(32, 41, 9, 6.5)),
            DOT(28.5, 41, 1.8),
            DOT(35.5, 41, 1.8),
            DOT(24, 30, 2),
            DOT(40, 30, 2),
        ],
    },
    beef: {
        label: "Thịt bò",
        paths: [
            "M21 19c-6-1-10-5-11-11M43 19c6-1 10-5 11-11",
            F("M21 21c-4 0-9-1-12-4 3-3 9-3 12-1ZM43 21c4 0 9-1 12-4-3-3-9-3-12-1Z"),
            F("M20 22c0-5 5-8 12-8s12 3 12 8v13c0 3 3 5 3 10 0 6-7 10-15 10s-15-4-15-10c0-5 3-7 3-10Z"),
            "M22 44c5-3 15-3 20 0",
            DOT(27, 49, 1.8),
            DOT(37, 49, 1.8),
            DOT(26, 30, 2),
            DOT(38, 30, 2),
        ],
    },
    fish: {
        label: "Cá",
        paths: [
            F("M7 32c8-11 22-15 34-9l13-9v36l-13-9c-12 6-26 2-34-9Z"),
            "M27 23c4 5 4 13 0 18",
            "M32 20c2-4 6-6 11-6",
            DOT(17, 30, 2.2),
        ],
    },
    shrimp: {
        label: "Tôm",
        paths: [
            F("M44 14C27 11 11 21 11 37c0 9 8 16 20 16l2-8c-6 0-9-3-9-8 0-8 9-13 18-11 6 1 10-3 9-7-1-3-4-5-7-5Z"),
            "M31 15l2 8M21 21l5 6M14 32l10 3M16 45l9-3",
            F("M31 53l-9 5 1 4 8-4 8 4 1-4Z"),
            "M50 17c4-4 9-5 13-4M50 21c5 0 9 2 11 6",
            DOT(45, 19, 1.8),
        ],
    },
    crab: {
        label: "Cua",
        paths: [
            F(ellipse(32, 38, 16, 11)),
            "M17 40l-8 4M18 46l-7 7M47 40l8 4M46 46l7 7",
            "M20 32 13 24M44 32l7-8",
            F("M13 24c-5-1-8-6-6-11l5 4 2-6c5 1 7 6 4 10Z"),
            F("M51 24c5-1 8-6 6-11l-5 4-2-6c-5 1-7 6-4 10Z"),
            "M27 28v-5M37 28v-5",
            DOT(27, 22, 2.2),
            DOT(37, 22, 2.2),
            "M26 41c4 2 8 2 12 0",
        ],
    },
    squid: {
        label: "Mực",
        paths: [
            F("M32 5l12 23c2 7-4 12-12 12s-14-5-12-12Z"),
            F("M23 18l-9 6 8 3ZM41 18l9 6-8 3Z"),
            "M23 40c-2 6-6 9-8 15M28 41c0 6-3 11-3 17M32 41v17M36 41c0 6 3 11 3 17M41 40c2 6 6 9 8 15",
            DOT(28, 31, 2),
            DOT(36, 31, 2),
        ],
    },
    egg: {
        label: "Trứng",
        paths: [
            F("M10 34c0-11 9-19 19-17 7-7 20-4 23 6 7 6 3 19-8 21-8 6-21 4-25-4-6-1-9-3-9-6Z"),
            F(circle(31, 32, 8)),
            "M27 29c1-2 3-3 5-3",
        ],
    },
    tofu: {
        label: "Đậu phụ",
        paths: [
            F("M10 26 26 18l16 8v16l-16 8-16-8Z"),
            "M10 26l16 8 16-8M26 34v16",
            F("M34 40l12-6 12 6v12l-12 6-12-6Z"),
            "M34 40l12 6 12-6M46 46v12",
        ],
    },
    greens: {
        label: "Rau",
        paths: [
            F("M32 56c-9 0-14-9-14-22 0-11 6-20 14-26 8 6 14 15 14 26 0 13-5 22-14 22Z"),
            "M32 56V20M32 32l-7-6M32 40l7-6M32 47l-8-6",
            F("M30 56c-12 1-20-8-20-20 6 0 12 4 16 10"),
            F("M34 56c12 1 20-8 20-20-6 0-12 4-16 10"),
        ],
    },
    root: {
        label: "Củ",
        paths: [
            F("M13 52c-3-3-2-7 1-10l19-19c4-4 10-4 13 0s3 9-1 13L26 55c-3 3-9 1-13-3Z"),
            "M22 41l4 4M29 34l3 3M35 39l3 3",
            "M45 21c1-6 4-10 9-12M47 23c6-1 10 1 13 4M42 19c-3-5-2-10 1-13",
        ],
    },
    tomato: {
        label: "Quả, cà chua",
        paths: [
            F("M12 36c0-11 9-19 20-19s20 8 20 19-9 19-20 19-20-8-20-19Z"),
            F("M32 19c-3-4-8-5-12-3 3 1 6 3 7 5-3 1-5 3-6 6 4 0 8-2 11-5 3 3 7 5 11 5-1-3-3-5-6-6 1-2 4-4 7-5-4-2-9-1-12 3Z"),
            "M32 18v-7",
            "M20 40c1 4 4 7 8 8",
        ],
    },
    mushroom: {
        label: "Nấm",
        paths: [
            F("M10 32c0-13 10-21 22-21s22 8 22 21c0 2-2 3-4 3H14c-2 0-4-1-4-3Z"),
            F("M25 35h14l2 15c0 4-4 6-9 6s-9-2-9-6Z"),
            F(circle(23, 23, 3)),
            F(circle(38, 20, 2.5)),
            F(circle(44, 28, 2)),
        ],
    },
    fried_rice: {
        label: "Cơm rang",
        paths: [
            F("M14 36c1-8 8-13 16-13s15 5 16 13Z"),
            F("M6 36h44c0 10-8 18-22 18S6 46 6 36Z"),
            "M50 38l12-5",
            "M22 30h2M30 27h2M37 30h2M27 33h2M34 34h2",
            "M24 14l2 2M32 10l1 3M40 14l-2 2",
        ],
    },
    rice_bowl: {
        label: "Cơm",
        paths: [
            F("M14 32c2-10 9-16 18-16s16 6 18 16Z"),
            ...bowl(32),
            "M22 25h2M30 21h2M38 25h2M29 28h2",
        ],
    },
    noodle_bowl: {
        label: "Bún, phở, miến",
        paths: [
            "M38 26 54 8M42 28l16-16",
            "M18 32c0-6 4-8 4-13M26 32c0-6 4-8 4-13M34 32c0-5 3-7 3-10",
            ...bowl(32),
            "M14 39c6 3 30 3 36 0",
        ],
    },
    soup: {
        label: "Cháo, súp, lẩu",
        paths: [
            "M22 22c-3-3 3-6 0-10M32 22c-3-3 3-6 0-10M42 22c-3-3 3-6 0-10",
            ...bowl(32),
            "M44 30l9-11",
            F(ellipse(54.5, 16.5, 3.5, 5)),
        ],
    },
    bread: {
        label: "Bánh mì",
        paths: [F(capsule(12, 46, 52, 18, 10)), "M22 40l5-9M30 35l5-9M38 29l5-9"],
    },
    pizza: {
        label: "Pizza",
        paths: [
            F("M32 58 9 16c14-7 32-7 46 0Z"),
            "M12 22c13-6 27-6 40 0",
            F(circle(26, 28, 3.5)),
            F(circle(38, 31, 3.5)),
            F(circle(32, 43, 3)),
        ],
    },
    burger: {
        label: "Hamburger",
        paths: [
            F("M10 30c0-10 10-16 22-16s22 6 22 16Z"),
            "M8 36c4-3 8 3 12 0s8 3 12 0 8 3 12 0 8 3 12 0",
            F(rrect(10, 41, 44, 7, 3.5)),
            F("M10 52h44c0 4-3 6-7 6H17c-4 0-7-2-7-6Z"),
            "M24 21h2M32 19h2M40 22h2",
        ],
    },
    sticky_rice: {
        label: "Xôi",
        paths: [
            F("M5 46c10-7 44-7 54 0-10 8-44 8-54 0Z"),
            F("M16 45c0-12 7-20 16-20s16 8 16 20"),
            "M24 35h2M31 31h2M38 36h2M29 40h2",
        ],
    },
    plate: {
        label: "Món ăn",
        paths: [F(ellipse(28, 38, 20, 12)), ellipse(28, 38, 12, 6.5), "M50 12l6 30M56 11l6 30"],
    },
};

// ---------- Chọn icon theo tên món ----------

function hasWord(text, word) {
    return new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, "u").test(text);
}

function splitDishParts(dish) {
    return String(dish ?? "")
        .split("+")
        .map((part) => part.trim())
        .filter(Boolean);
}

// Thứ tự quan trọng: món nước / cơm rang / bánh trước, rồi tới nguyên liệu chính
const RULES = [
    ["fried_rice", ["cơm rang", "cơm chiên"]],
    ["noodle_bowl", ["bún", "phở", "miến", "mì", "mỳ", "hủ tiếu", "bánh canh", "cao lầu", "spaghetti"]],
    ["soup", ["cháo", "lẩu", "súp", "canh"]],
    ["pizza", ["pizza"]],
    ["burger", ["hamburger", "burger"]],
    ["bread", ["bánh mì"]],
    ["sticky_rice", ["xôi"]],
    ["shrimp", ["tôm", "tép"]],
    ["crab", ["cua", "ghẹ"]],
    ["squid", ["mực"]],
    ["fish", ["cá"]],
    ["chicken", ["gà"]],
    ["duck", ["vịt", "ngan"]],
    ["beef", ["bò", "bê"]],
    ["pork", ["thịt", "lợn", "heo", "ba chỉ", "sườn", "nem", "chả", "giò", "xá xíu", "xúc xích", "thăn", "nạc", "cốt lết", "lạp xưởng", "tim", "gan", "lòng"]],
    ["egg", ["trứng"]],
    ["tofu", ["đậu phụ", "đậu"]],
    ["mushroom", ["nấm"]],
    ["tomato", ["cà chua", "quả", "trái"]],
    ["root", ["củ", "cà rốt", "khoai", "su hào", "bí"]],
    ["greens", ["rau", "cải", "muống", "ngọn", "măng", "giá", "su su", "dưa", "súp lơ", "bắp cải"]],
    ["rice_bowl", ["cơm"]],
];

/** Key icon cho 1 món (đã tách theo "+"), không khớp -> "plate" */
function getDishIconKey(dishPart) {
    const text = String(dishPart ?? "").normalize("NFC").toLocaleLowerCase("vi-VN");
    for (const [key, words] of RULES) {
        if (words.some((word) => hasWord(text, word))) return key;
    }
    return "plate";
}

/**
 * Vẽ icon vào ô vuông (x, y, size). Nhận key icon hoặc tên món.
 * Lớp tô nhạt dùng chính `color` với độ trong `tint`.
 */
function drawDishIcon(ctx, keyOrDish, { x = 0, y = 0, size = 64, color = "#000", lineWidth = 3.5, tint = 0.2 } = {}) {
    const key = ICONS[keyOrDish] ? keyOrDish : getDishIconKey(keyOrDish);
    const icon = ICONS[key] || ICONS.plate;
    const scale = size / 64;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const item of icon.paths) {
        const d = typeof item === "string" ? item : item.d;
        const path = new Path2D(d);
        if (item.solid) {
            ctx.fill(path);
            continue;
        }
        if (item.fill) {
            ctx.globalAlpha = tint;
            ctx.fill(path);
            ctx.globalAlpha = 1;
        }
        ctx.stroke(path);
    }
    ctx.restore();
}

module.exports = { ICONS, getDishIconKey, splitDishParts, drawDishIcon };
