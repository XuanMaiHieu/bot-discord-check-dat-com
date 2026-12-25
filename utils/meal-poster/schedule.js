/**
 * Danh sách layout / theme poster báo cơm và cách chọn layout theo ngày.
 * Không phụ thuộc thư viện vẽ, nên tiến trình chính (slash command) dùng được
 * mà không phải nạp @napi-rs/canvas.
 *
 * Cấu hình qua .env (đọc lúc vẽ nên đổi được khi bot đang chạy, xem /poster-theme):
 *   MEAL_POSTER_THEME  = default | christmas | tet   (mặc định default, dùng chung cho poster quote)
 *   MEAL_POSTER_LAYOUT = <id layout>           (bỏ trống = tự chọn theo ngày)
 */

// id = tên file trong utils/meal-poster/layouts/. Thêm / bớt layout ở đây
// sẽ đổi thứ tự xoay vòng từ hôm đó
const LAYOUTS = [
    { id: "classic", title: "Gốc (gradient)" },
    { id: "bento", title: "Bento Pair" },
    { id: "receipt", title: "Hóa đơn bếp" },
    { id: "bistro", title: "Bistro Editorial" },
    { id: "split", title: "Split Screen" },
    { id: "brutal", title: "Neo-Brutal" },
    { id: "pass", title: "Meal Pass" },
    { id: "news", title: "Nhật báo 12h" },
    { id: "wrapped", title: "Lunch Wrapped" },
    { id: "transit", title: "Tuyến tàu cơm trưa" },
    { id: "chalk", title: "Bảng phấn" },
    { id: "polaroid", title: "Polaroid" },
    { id: "lichbloc", title: "Lịch bloc" },
    { id: "lixi", title: "Bao lì xì / Phong thư" },
    { id: "caudoi", title: "Câu đối / Liễn treo" },
    { id: "mamcom", title: "Mâm cơm Việt" },
];
const LAYOUT_IDS = LAYOUTS.map((layout) => layout.id);

const THEMES = [
    { id: "default", title: "Mặc định" },
    { id: "christmas", title: "Giáng sinh" },
    { id: "tet", title: "Tết Nguyên Đán" },
];
const THEME_IDS = THEMES.map((theme) => theme.id);

function hashString(value) {
    let h = 2166136261;
    for (const ch of String(value)) {
        h ^= ch.codePointAt(0);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

// mulberry32: cùng seed -> cùng dãy số
function seededRandom(seed) {
    let a = hashString(seed);
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function dayNumber(date) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// Chuẩn hóa tên người để làm seed (bỏ dấu, viết thường)
function personKey(name) {
    return String(name ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/gi, "d")
        .toLowerCase()
        .trim();
}

// Hoán vị LAYOUT_IDS cố định theo seed
function shuffledIds(seed) {
    const rand = seededRandom(seed);
    const ids = [...LAYOUT_IDS];
    for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
}

// Tuần tính từ thứ 2. 1/1/1970 là thứ 5 nên lệch 3 ngày
const weekNumber = (day) => Math.floor((day + 3) / 7);

// Thứ tự layout cả tuần (T2..CN) của 1 người, lấy từ 1 hoán vị các layout:
// - T6, T7 luôn là 2 layout cuối hoán vị (không phụ thuộc tuần trước)
// - T2, T3 là 2 layout đầu hoán vị KHÔNG trùng T6, T7 tuần trước
// - các ngày còn lại lấy tiếp từ phần chưa dùng
// Có hơn 7 layout nên trong tuần không bao giờ trùng
function weekOrder(person, week) {
    const ids = shuffledIds(`meal-layout-${person}-${week}`);
    const lastWeekEnd = shuffledIds(`meal-layout-${person}-${week - 1}`).slice(-2);
    const friSat = ids.slice(-2);
    const pool = ids.slice(0, -2);
    const monTue = pool.filter((id) => !lastWeekEnd.includes(id)).slice(0, 2);
    const rest = pool.filter((id) => !monTue.includes(id));
    // [T2, T3, T4, T5, T6, T7, CN]
    return [monTue[0], monTue[1], rest[0], rest[1], friSat[0], friSat[1], rest[2]];
}

/**
 * Layout của 1 người trong 1 ngày: mỗi người một kiểu, trong tuần không trùng,
 * gửi lại cùng ngày vẫn ra đúng layout đó.
 */
function pickLayoutId(date, name = "") {
    const day = dayNumber(date);
    const weekday = (day + 3) % 7; // 0 = thứ 2 ... 6 = chủ nhật
    return weekOrder(personKey(name), weekNumber(day))[weekday];
}

/** Theme đang bật trong .env */
function currentTheme() {
    const theme = (process.env.MEAL_POSTER_THEME || "").trim().toLowerCase();
    return THEME_IDS.includes(theme) ? theme : "default";
}

/** Layout ép cố định trong .env, null = tự chọn theo ngày */
function fixedLayoutId() {
    const id = (process.env.MEAL_POSTER_LAYOUT || "").trim();
    return LAYOUT_IDS.includes(id) ? id : null;
}

module.exports = {
    LAYOUTS,
    LAYOUT_IDS,
    THEMES,
    THEME_IDS,
    hashString,
    seededRandom,
    pickLayoutId,
    currentTheme,
    fixedLayoutId,
};
