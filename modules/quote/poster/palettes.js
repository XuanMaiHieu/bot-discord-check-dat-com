/**
 * Bảng màu 6 mood & lịch xoay vòng 6 layout cho Quote Poster.
 * Không phụ thuộc @napi-rs/canvas để commands.js đọc trực tiếp trong tiến trình chính.
 */

const WIDTH = 1080;
const HEIGHT = 1350;

const WORKDAY_LAYOUTS = [
    { id: "editorial", title: "Trang sách cổ điển" },
    { id: "monolith", title: "Khắc kỷ đêm trầm" },
    { id: "gazette", title: "Nhật báo 09:00" },
    { id: "swiss", title: "Thẻ lưu trữ Swiss" },
];

const WEEKEND_LAYOUTS = [
    { id: "postcard", title: "Bưu thiếp cuối tuần" },
    { id: "botanical", title: "Nắng sớm chữa lành" },
];

const ALL_LAYOUTS = [...WORKDAY_LAYOUTS, ...WEEKEND_LAYOUTS];
const ALL_LAYOUT_IDS = ALL_LAYOUTS.map((l) => l.id);

const PALETTES = {
    sunrise: {
        paper: "#FBF5EA",
        card: "#FFFDF8",
        ink: "#231B12",
        muted: "#705D46",
        accent: "#D97706",
        accentSoft: "#FDE8C8",
        rule: "#E3CFAF",
        pastelTop: "#FFF3DA",
        pastelBottom: "#FDE2C8",
        darkBg: "#1F1812",
        darkGlow: "rgba(245, 158, 11, 0.16)",
        darkInk: "#FAF3E7",
        darkMuted: "#C7B79F",
        gold: "#F59E0B",
        goldRule: "#6E522B",
        discordColor: 0xf59e0b,
    },
    stoic: {
        paper: "#F4F1EA",
        card: "#FAF8F3",
        ink: "#1B1E23",
        muted: "#5A606B",
        accent: "#9B6B2F",
        accentSoft: "#E9DFCF",
        rule: "#CFC7B8",
        pastelTop: "#ECE9E1",
        pastelBottom: "#DFDAD0",
        darkBg: "#14181F",
        darkGlow: "rgba(212, 168, 83, 0.14)",
        darkInk: "#F3EFE6",
        darkMuted: "#A9B0BC",
        gold: "#D4A853",
        goldRule: "#594A2F",
        discordColor: 0xd4a853,
    },
    forest: {
        paper: "#F2F5F0",
        card: "#F9FBF7",
        ink: "#16261E",
        muted: "#4F6659",
        accent: "#1E6F4E",
        accentSoft: "#DCECE2",
        rule: "#C2D7C9",
        pastelTop: "#E7F3EA",
        pastelBottom: "#D5E9DC",
        darkBg: "#11221B",
        darkGlow: "rgba(52, 211, 153, 0.13)",
        darkInk: "#EEF6F1",
        darkMuted: "#9EC0AE",
        gold: "#6EE7B7",
        goldRule: "#2E5947",
        discordColor: 0x10b981,
    },
    ocean: {
        paper: "#EFF4F8",
        card: "#F8FBFE",
        ink: "#132236",
        muted: "#4C627D",
        accent: "#1D5F9E",
        accentSoft: "#D9E8F7",
        rule: "#C0D4E8",
        pastelTop: "#E4F0FA",
        pastelBottom: "#D2E5F6",
        darkBg: "#101B2B",
        darkGlow: "rgba(96, 165, 250, 0.15)",
        darkInk: "#EDF4FB",
        darkMuted: "#9AB3CF",
        gold: "#60A5FA",
        goldRule: "#2D4B73",
        discordColor: 0x3b82f6,
    },
    coffee: {
        paper: "#F4EDE3",
        card: "#FBF7F1",
        ink: "#2A1F18",
        muted: "#6F5B4D",
        accent: "#8C4A27",
        accentSoft: "#EADAD0",
        rule: "#D7C4B4",
        pastelTop: "#F6ECE1",
        pastelBottom: "#EBD8C5",
        darkBg: "#211712",
        darkGlow: "rgba(217, 149, 102, 0.14)",
        darkInk: "#F6EDE4",
        darkMuted: "#C2AEA0",
        gold: "#E09F67",
        goldRule: "#664633",
        discordColor: 0xb45309,
    },
    terracotta: {
        paper: "#F8F0EB",
        card: "#FDF9F6",
        ink: "#291815",
        muted: "#72534D",
        accent: "#B8422C",
        accentSoft: "#F3DCD6",
        rule: "#DFC3BC",
        pastelTop: "#FCECE7",
        pastelBottom: "#F5D9D1",
        darkBg: "#241412",
        darkGlow: "rgba(248, 113, 113, 0.14)",
        darkInk: "#FAF0ED",
        darkMuted: "#C9ABA6",
        gold: "#F28B6B",
        goldRule: "#6E3A30",
        discordColor: 0xe11d48,
    },
};

// Theme Tết: giữ sắc thái từng mood, chỉ đổi màu nhấn sang đỏ son / vàng mai / hồng đào / lá dong
const TET_GOLD = { gold: "#F3C45E", goldRule: "#7A5528" };
const TET_OVERRIDES = {
    sunrise: { ...TET_GOLD, accent: "#C62022", accentSoft: "#FFDF94", rule: "#EBCB95", pastelTop: "#FFF0C9", pastelBottom: "#FFD3C2", darkBg: "#2B0D12" },
    stoic: { ...TET_GOLD, accent: "#A3181C", accentSoft: "#F1DDBD", rule: "#DCC6A2", pastelTop: "#FBE6D2", pastelBottom: "#F3CFC0", darkBg: "#160F2C" },
    forest: { ...TET_GOLD, accent: "#1E6F4E", accentSoft: "#FBD9DF", rule: "#D9CFA8", pastelTop: "#FDE3E6", pastelBottom: "#FFECC0", darkBg: "#0F261C" },
    ocean: { ...TET_GOLD, paper: "#FFF7EC", card: "#FFFDF8", accent: "#B3222A", accentSoft: "#FBD0D9", rule: "#EBCFC0", pastelTop: "#FFE1E7", pastelBottom: "#FFE9B8", darkBg: "#101B38" },
    coffee: { ...TET_GOLD, accent: "#A3301C", accentSoft: "#F6D9BC", rule: "#E0C3A2", pastelTop: "#FBE7CF", pastelBottom: "#F6CDBB", darkBg: "#2A120E" },
    terracotta: { ...TET_GOLD, accent: "#B81D24", accentSoft: "#FBCFD8", rule: "#EDC2BC", pastelTop: "#FDDDE3", pastelBottom: "#FFE3AE", darkBg: "#300C14" },
};

function getPalette(mood, theme = "default") {
    const key = PALETTES[mood] ? mood : "sunrise";
    return theme === "tet" ? { ...PALETTES[key], ...TET_OVERRIDES[key] } : PALETTES[key];
}

function dayNumber(date) {
    const d = new Date(date);
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/**
 * Xoay vòng layout theo ngày:
 * - Ngày nghỉ cuối tuần: luân phiên `postcard` <-> `botanical` giữa T7/CN và qua các tuần.
 * - Ngày làm việc: xoay qua 4 layout workday và dịch pha theo tuần để không lặp thứ.
 */
function pickLayoutId(date = new Date(), { isRestDay = false } = {}) {
    const d = new Date(date);
    const day = dayNumber(d);
    const week = Math.floor((day + 3) / 7);
    if (isRestDay) {
        const idx = (week + (d.getDay() === 0 ? 1 : 0)) % WEEKEND_LAYOUTS.length;
        return WEEKEND_LAYOUTS[idx].id;
    }
    const idx = (day + week) % WORKDAY_LAYOUTS.length;
    return WORKDAY_LAYOUTS[idx].id;
}

function layoutTitle(id) {
    return ALL_LAYOUTS.find((l) => l.id === id)?.title || id;
}

module.exports = {
    WIDTH,
    HEIGHT,
    WORKDAY_LAYOUTS,
    WEEKEND_LAYOUTS,
    ALL_LAYOUTS,
    ALL_LAYOUT_IDS,
    PALETTES,
    getPalette,
    pickLayoutId,
    layoutTitle,
};
