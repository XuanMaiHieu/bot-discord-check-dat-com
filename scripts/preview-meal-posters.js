/**
 * Vẽ thử poster báo cơm cho mọi layout x theme x vài tình huống để xem trước.
 *   node scripts/preview-meal-posters.js <thư mục ra> [layout1,layout2] [default,christmas,tet]
 * Mỗi ảnh: <layout>-<theme>-<tình huống>.png
 */
const fs = require("fs");
const path = require("path");

const outDir = process.argv[2] || "preview-posters";
const onlyLayouts = process.argv[3] ? process.argv[3].split(",") : null;
const onlyThemes = process.argv[4] ? process.argv[4].split(",") : null;

// Nạp layout riêng lẻ để layout đang làm dở không chặn các layout khác
const { THEME_IDS: THEMES } = require("../utils/meal-poster/schedule");
const { createCanvas } = require("@napi-rs/canvas");
const { buildView } = require("../utils/meal-poster/kit");

const SCENARIOS = {
    combo: {
        dish: "Gà rang muối + Thịt kho củ cải",
        name: "Mai Xuân Hiếu",
        date: new Date(2026, 10, 16),
        tomorrow: { date: new Date(2026, 10, 17), value: "Bê xào xả ớt+ thịt sốt đậu" },
    },
    single: {
        dish: "BÚN BÒ SỐT VANG",
        name: "Nguyễn Thị Quỳnh Trang",
        date: new Date(2026, 10, 20),
        tomorrow: null,
        weekendGreeting: true,
    },
    long: {
        dish: "Bê xào xả ớt+ nem thịt chiên giòn",
        name: "Lưu Văn Việt Đăng",
        date: new Date(2026, 10, 18),
        tomorrow: { date: new Date(2026, 10, 19), value: "" },
    },
};

(async () => {
    fs.mkdirSync(outDir, { recursive: true });
    const dir = path.join(__dirname, "../utils/meal-poster/layouts");
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
    for (const id of files) {
        if (onlyLayouts && !onlyLayouts.includes(id)) continue;
        let layout;
        try {
            layout = require(path.join(dir, id));
        } catch (error) {
            console.log(`❌ ${id}: không nạp được - ${error.message}`);
            continue;
        }
        for (const theme of THEMES) {
            if (onlyThemes && !onlyThemes.includes(theme)) continue;
            for (const [name, job] of Object.entries(SCENARIOS)) {
                try {
                    const canvas = createCanvas(layout.width, layout.height);
                    await layout.draw(canvas.getContext("2d"), buildView(job), { theme });
                    const file = path.join(outDir, `${id}-${theme}-${name}.png`);
                    fs.writeFileSync(file, await canvas.encode("png"));
                    console.log(`✅ ${file}`);
                } catch (error) {
                    console.log(`❌ ${id}/${theme}/${name}: ${error.stack}`);
                }
            }
        }
    }
})();
