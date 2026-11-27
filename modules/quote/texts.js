// Toàn bộ câu chữ của module Quote buổi sáng, sửa chữ ở đây

const WEEKDAY_LONG = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

// "Thứ 6, 27/11"
function formatLongDay(date) {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${WEEKDAY_LONG[d.getDay()]}, ${day}/${month}`;
}

/**
 * Lời chào ngắn đầu thẻ lúc 9h sáng, đổi sắc thái theo ngày làm việc / làm bù / cuối tuần nghỉ.
 */
function morningIntro(date, { isRestDay = false, isMakeup = false } = {}) {
    const dow = new Date(date).getDay();
    if (isRestDay) {
        return dow === 0
            ? "☕ Chủ nhật thảnh thơi rồi! Hít thở sâu, sạc lại pin trước khi bước vào tuần mới nha."
            : "🌿 Thứ 7 rồi, gác lại deadline một chút và tận hưởng ngày nghỉ cuối tuần nhé!";
    }
    if (isMakeup) {
        return "🛠️ Cuối tuần đi làm bù — gửi bạn chút năng lượng tích cực để chạy mượt cả ngày nha!";
    }
    if (dow === 1) return "🚀 Đầu tuần mới đầy năng lượng! Gửi bạn một câu hay để khởi động tuần này:";
    if (dow === 5) return "🎉 Thứ 6 rồi, cố thêm một nhịp nữa thôi là tới cuối tuần!";
    return "☀️ Chào buổi sáng! Gửi bạn một trích dẫn truyền cảm hứng cho ngày làm việc hôm nay:";
}

const BUTTONS = {
    like: "Tâm đắc",
    liked: "Đã lưu",
    another: "Câu khác",
    swap: "Đổi câu khác",
    settings: "Cài đặt",
    subscribe: "Đăng ký",
    unsubscribe: "Tắt nhận quote",
    decline: "Không, cảm ơn",
    random: "Xem 1 câu ngẫu nhiên",
};

const SETTINGS = {
    title: "## ✨ Quote truyền cảm hứng 9h sáng",
    on: "✅ **Đang bật** · gửi lúc **9:00 sáng** mỗi ngày",
    stats: "-# Đã nhận **{sent} câu** · đã lưu tâm đắc **{liked} câu**",
    off: "⏸️ **Đang tắt**",
    schedule:
        "-# Gửi cả tuần lúc 9:00 sáng (Thứ 2–Thứ 6 là quote công việc; Thứ 7, Chủ nhật là quote thư giãn ngày nghỉ). Trích dẫn tiếng Anh kèm bản dịch tiếng Việt chuẩn xác.",
    subscribed: "✨ Đã bật nhận quote 9h sáng! Hẹn gặp bạn vào 9:00 sáng mai nhé.",
    unsubscribed: "⏸️ Đã tắt nhận quote buổi sáng. Muốn bật lại thì gõ `/quote` bất cứ lúc nào.",
    declined: "Oke, bot không làm phiền bạn nhé. Khi nào muốn nhận thì gõ `/quote` để bật nha.",
};

const INVITE = {
    title: "## ✨ Bot có tính năng Quote truyền cảm hứng 9h sáng!",
    body:
        "Mỗi sáng lúc **9:00**, bot gửi bạn một câu trích dẫn chọn lọc để khởi đầu ngày mới tích cực hơn:\n" +
        "• **Ngày làm việc (T2–T6):** truyền động lực, tập trung, sáng tạo và bền bỉ.\n" +
        "• **Cuối tuần (T7–CN):** nhẹ nhàng, sống chậm, tái tạo năng lượng cho ngày nghỉ.\n" +
        "• **Song ngữ Anh – Việt:** dịch chuẩn xác, giữ nguyên tinh thần bản gốc.\n\n" +
        "Bấm **Đăng ký** để bắt đầu nhận từ sáng mai, tắt lúc nào cũng được bằng `/quote`.",
};

// Dòng giới thiệu chèn vào thẻ báo cơm 12h, mỗi người thấy tối đa PROMO_DAYS ngày
const PROMO = "✨ **Mới:** 9h mỗi sáng bot gửi 1 trích dẫn truyền cảm hứng (cuối tuần có câu riêng cho ngày nghỉ)";
const PROMO_DAYS = 3;

module.exports = {
    formatLongDay,
    morningIntro,
    BUTTONS,
    SETTINGS,
    INVITE,
    PROMO,
    PROMO_DAYS,
};
