/**
 * Vẽ Quote Poster trong tiến trình con ngắn hạn (tránh rò rỉ RAM của @napi-rs/canvas).
 */
const path = require("path");
const { fork } = require("child_process");
const { ALL_LAYOUT_IDS, pickLayoutId } = require("./palettes");
const { currentTheme, THEME_IDS } = require("../../../utils/meal-poster/schedule");

const WORKER_PATH = path.join(__dirname, "worker.js");
const RENDER_TIMEOUT_MS = 30 * 1000;

function resolveLayoutId(job) {
    if (ALL_LAYOUT_IDS.includes(job?.layout)) return job.layout;
    return pickLayoutId(job?.date || new Date(), { isRestDay: Boolean(job?.isRestDay) });
}

// Quote dùng chung theme với poster báo cơm (/poster-theme). Chỉ "tet" có trang trí
// riêng, các theme khác vẽ như bình thường.
function resolveTheme(job) {
    return THEME_IDS.includes(job?.theme) ? job.theme : currentTheme();
}

function renderQuotePosters(jobs) {
    if (!jobs || jobs.length === 0) return Promise.resolve([]);

    return new Promise((resolve) => {
        const child = fork(WORKER_PATH, [], {
            serialization: "advanced",
            stdio: ["ignore", "inherit", "inherit", "ipc"],
        });

        let settled = false;
        const finish = (value) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(value);
        };

        const timer = setTimeout(() => {
            child.kill();
            console.error("⚠️ Vẽ Quote Poster quá 30s, dùng thẻ chữ thay thế.");
            finish(jobs.map(() => null));
        }, RENDER_TIMEOUT_MS);

        child.once("message", ({ results }) => {
            finish(
                results.map((png) => (png ? Buffer.from(png.buffer, png.byteOffset, png.byteLength) : null))
            );
        });
        child.once("error", (error) => {
            console.error(`⚠️ Lỗi tiến trình vẽ Quote Poster: ${error.message}`);
            finish(jobs.map(() => null));
        });
        child.once("exit", (code) => {
            if (!settled) {
                console.error(`⚠️ Tiến trình vẽ Quote Poster thoát bất thường (code ${code})`);
                finish(jobs.map(() => null));
            }
        });

        child.send({ jobs });
    });
}

async function renderQuotePoster(job) {
    const layoutId = resolveLayoutId(job);
    const [png] = await renderQuotePosters([{ ...job, layout: layoutId, theme: resolveTheme(job) }]);
    return { png, layoutId };
}

module.exports = {
    resolveLayoutId,
    resolveTheme,
    renderQuotePosters,
    renderQuotePoster,
};
