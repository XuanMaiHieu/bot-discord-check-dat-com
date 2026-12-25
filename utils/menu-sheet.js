/**
 * Đọc tab "Thực đơn" (cùng file sheet đăng ký cơm): món được chọn và các món chung
 * cả công ty cùng ăn mỗi ngày.
 *
 * Bố cục tab: mỗi tuần 1 khối, bắt đầu bằng ô "Từ ngày DD/MM/YYYY đến ngày DD/MM/YYYY",
 * rồi dòng "THỨ 2 ... THỨ 6", rồi mỗi dòng 1 loại món (cột nhóm - cột loại - món từng thứ).
 * HR hay thêm / bớt dòng và đổi tên dòng nên đọc theo nhãn + khoảng ngày, không theo vị trí ô.
 */
const { normalizeName, isEmptyMeal } = require("./meal-sheet");
const { addDays, getWeekRange, toDateKey } = require("./workdays");

const MENU_TAB_NAME = "thuc don"; // so sau khi bỏ dấu
const MENU_TIMEOUT_MS = 10 * 1000;

const cellText = (value) => String(value ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
const plain = (value) => normalizeName(cellText(value));

// Loại món theo nhãn dòng. null = dòng không phải món
function rowRole(label, group) {
    if (/^com\b/.test(label)) return "rice";
    if (/\bcanh\b/.test(label)) return "soup";
    if (/\brau\b/.test(label)) return "veg";
    if (/\bphu\b/.test(label)) return "side";
    if (/\bchinh\b/.test(label)) return /\bchung\b/.test(label) || /\bchung\b/.test(group) ? "main" : "choice";
    return null;
}

/**
 * @param {string[][]} rows - Toàn bộ tab "Thực đơn"
 * @returns {Map<string, { choices: string[], shared: Array<{ role: string, name: string }> }>}
 *          Khóa = toDateKey(ngày). `shared` không gồm cơm trắng.
 */
function parseMenu(rows) {
    const days = new Map();
    let monday = null;
    let columns = [];
    let group = "";

    for (const row of rows || []) {
        const cells = (row || []).map(cellText);
        const range = cells.join(" ").match(/từ ngày\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
        if (range) {
            const [, d, m, y] = range.map(Number);
            monday = getWeekRange(new Date(y, m - 1, d)).monday;
            columns = [];
            group = "";
            continue;
        }
        if (!monday) continue;

        const header = cells
            .map((text, index) => ({ index, day: Number(plain(text).match(/^thu ([2-7])$/)?.[1]) }))
            .filter((c) => c.day);
        if (header.length >= 2) {
            columns = header.map(({ index, day }) => ({ index, key: toDateKey(addDays(monday, day - 2)) }));
            continue;
        }
        if (columns.length === 0) continue;

        // Các ô trước cột thứ 2: [nhóm (ô gộp, chỉ có ở dòng đầu), loại món]
        const labels = cells.slice(0, columns[0].index).filter(Boolean).map(plain);
        if (labels.length === 0) continue;
        if (labels.length > 1) group = labels[0];
        const role = rowRole(labels[labels.length - 1], group);
        if (!role || role === "rice") continue;

        for (const { index, key } of columns) {
            const name = cells[index];
            if (isEmptyMeal(name)) continue;
            if (!days.has(key)) days.set(key, { choices: [], shared: [] });
            const day = days.get(key);
            if (role === "choice") day.choices.push(name);
            else day.shared.push({ role, name });
        }
    }
    return days;
}

/** Thực đơn 1 ngày, null = sheet chưa có */
function getMenuForDate(days, date) {
    return days?.get(toDateKey(date)) || null;
}

/** Món ăn kèm của 1 người: các món chung trừ món trùng với món người đó đã chọn */
function getSides(days, date, dish) {
    const own = String(dish ?? "").split("+").map(plain);
    return (getMenuForDate(days, date)?.shared || []).filter((s) => !own.includes(plain(s.name)));
}

/**
 * Đọc + phân tích tab "Thực đơn". Đây là phần thêm nên không bao giờ ném lỗi:
 * lỗi / chưa có tab / quá lâu thì trả Map rỗng để tin báo cơm vẫn gửi như thường.
 * @param {object} deps - { findSheetName, readSheetGrid } (utils/google-sheets.js)
 */
async function loadMenu({ findSheetName, readSheetGrid } = require("./google-sheets")) {
    let timer;
    try {
        const load = async () => {
            const sheetName = await findSheetName((title) => plain(title) === MENU_TAB_NAME);
            if (!sheetName) throw new Error('không có tab "Thực đơn"');
            const grid = await readSheetGrid(sheetName);
            if (grid.error) throw new Error(grid.error);
            return parseMenu(grid.rows);
        };
        const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(`quá ${MENU_TIMEOUT_MS / 1000}s không phản hồi`)), MENU_TIMEOUT_MS);
        });
        return await Promise.race([load(), timeout]);
    } catch (error) {
        console.error(`⚠️ Không đọc được thực đơn (bỏ qua món ăn kèm): ${error.message}`);
        return new Map();
    } finally {
        clearTimeout(timer);
    }
}

module.exports = { parseMenu, getMenuForDate, getSides, loadMenu };
