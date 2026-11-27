/**
 * Tiến trình con vẽ Quote Poster (thoát ngay sau khi vẽ xong để OS thu hồi RAM của @napi-rs/canvas).
 */
const { createCanvas } = require("@napi-rs/canvas");
const { WIDTH, HEIGHT, ALL_LAYOUT_IDS, pickLayoutId } = require("./palettes");
const { drawLayout } = require("./layouts");

async function renderOne(job) {
    const layoutId = ALL_LAYOUT_IDS.includes(job.layout)
        ? job.layout
        : pickLayoutId(job.date, { isRestDay: job.isRestDay });
    const canvas = createCanvas(WIDTH, HEIGHT);
    await drawLayout(canvas.getContext("2d"), layoutId, { ...job, date: new Date(job.date || Date.now()) });
    return canvas.encode("png");
}

process.once("message", async ({ jobs }) => {
    const results = [];
    for (const job of jobs) {
        try {
            results.push(await renderOne(job));
        } catch (error) {
            console.error(`❌ Không vẽ được Quote Poster (${job?.layout || "auto"}): ${error.message}`);
            results.push(null);
        }
    }
    process.send({ results }, () => process.exit(0));
});
