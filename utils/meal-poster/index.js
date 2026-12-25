/**
 * Poster báo cơm 12h. Có nhiều layout (xem schedule.js), mỗi người mỗi ngày
 * 1 layout riêng (trong tuần không trùng), và 3 theme: "default" / "christmas" / "tet".
 *
 * Mỗi layout (utils/meal-poster/layouts/<id>.js) export:
 *   { id, title, width, height, draw(ctx, view, { theme }) }
 * `view` lấy từ buildView (kit.js).
 */
const { createCanvas } = require("@napi-rs/canvas");
const { buildView } = require("./kit");
const { LAYOUT_IDS, THEME_IDS, pickLayoutId, currentTheme, fixedLayoutId } = require("./schedule");

const LAYOUT_BY_ID = new Map(LAYOUT_IDS.map((id) => [id, require(`./layouts/${id}`)]));

/**
 * Vẽ poster báo cơm, trả về Buffer PNG.
 * @param {object} p
 * @param {string} p.dish - Món hôm nay (món lẻ hoặc combo "A + B")
 * @param {string} p.name - Tên người đặt
 * @param {Date} p.date - Ngày hôm nay
 * @param {{date: Date, value: string}|null} p.tomorrow - null = không có dòng Ngày mai
 * @param {boolean} p.weekendGreeting - Không có ngày mai thì chúc cuối tuần
 * @param {string} [p.layout] - Ép dùng layout này (test)
 * @param {string} [p.theme] - Ép dùng theme này (test)
 */
async function renderMealPoster(job) {
    const layoutId = LAYOUT_IDS.includes(job.layout) ? job.layout : fixedLayoutId() || pickLayoutId(job.date, job.name);
    const layout = LAYOUT_BY_ID.get(layoutId);
    const theme = THEME_IDS.includes(job.theme) ? job.theme : currentTheme();

    const canvas = createCanvas(layout.width, layout.height);
    await layout.draw(canvas.getContext("2d"), buildView(job), { theme });
    return canvas.encode("png");
}

module.exports = { renderMealPoster };
