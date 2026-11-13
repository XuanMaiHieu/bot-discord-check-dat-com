/** Render nhanh toàn bộ icon món ăn để kiểm tra bằng mắt. */
const fs = require("fs");
const path = require("path");
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
const { ICONS, getDishIconKey, splitDishParts, drawDishIcon } = require("../utils/dish-icons");

const input = process.argv[2];
const output = process.argv[3] || path.join(process.cwd(), "dish-icons.png");
if (!input) throw new Error("Dùng: node scripts/preview-dish-icons.js dish-list.txt output.png");

GlobalFonts.registerFromPath(path.join(__dirname, "../assets/fonts/BeVietnamPro-SemiBold.ttf"), "Be Vietnam Pro");
const entries = Object.entries(ICONS);
const cols = 5;
const cellW = 240;
const cellH = 170;
const canvas = createCanvas(cols * cellW, Math.ceil(entries.length / cols) * cellH);
const ctx = canvas.getContext("2d");
ctx.fillStyle = "#fffaf2";
ctx.fillRect(0, 0, canvas.width, canvas.height);
entries.forEach(([key, icon], index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = col * cellW;
    const y = row * cellH;
    ctx.strokeStyle = "#eadfce";
    ctx.strokeRect(x + 8, y + 8, cellW - 16, cellH - 16);
    drawDishIcon(ctx, key, { x: x + 84, y: y + 14, size: 72, color: "#3a2a20" });
    // The production card uses 40px icons; keep that size visible in every cell.
    drawDishIcon(ctx, key, { x: x + 100, y: y + 88, size: 40, color: "#3a2a20" });
    ctx.fillStyle = "#3a2a20";
    ctx.font = "15px 'Be Vietnam Pro'";
    ctx.textAlign = "center";
    ctx.fillText(key, x + cellW / 2, y + 140);
    ctx.font = "13px 'Be Vietnam Pro'";
    ctx.fillStyle = "#78685b";
    ctx.fillText(icon.label, x + cellW / 2, y + 158);
});
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, canvas.toBuffer("image/png"));

const dishes = fs.readFileSync(input, "utf8").split(/\r?\n/).map((line) => line.replace(/^\s*\d+\s+/, "").trim()).filter(Boolean);
const parts = dishes.flatMap(splitDishParts);
const plate = [...new Set(parts.filter((dish) => getDishIconKey(dish) === "plate"))];
for (const dish of parts) console.log(`${dish} -> ${getDishIconKey(dish)}`);
console.log(`\n${entries.length} icons | plate: ${plate.length}/${parts.length}`);
if (plate.length) console.log(`Plate: ${plate.join(" | ")}`);
