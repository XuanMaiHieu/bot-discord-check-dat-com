/**
 * Âm lịch Việt Nam (múi giờ +7) theo thuật toán Hồ Ngọc Đức, và lời nhắn Tết
 * theo ngày cho theme "tet" của các poster.
 *
 * KHÔNG dùng Intl (lịch "chinese"): ICU tính sai năm 2027, ra mùng 1 Tết là 7/2
 * trong khi đúng là 6/2/2027. Không phụ thuộc thư viện vẽ.
 */
const TZ = 7;
const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const MONTH_NAMES = ["Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Một", "Chạp"];

// Số ngày Julius của 1 ngày dương lịch
function julianDay(d, m, y) {
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
}

// Ngày (Julius, giờ VN) có trăng mới thứ k tính từ 1/1/1900
function newMoonDay(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = Math.PI / 180;
    let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * dr;
    const Mpr = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * dr;
    const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * dr;
    let c = (0.1734 - 0.000393 * T) * Math.sin(M) + 0.0021 * Math.sin(2 * M);
    c += -0.4068 * Math.sin(Mpr) + 0.0161 * Math.sin(2 * Mpr) - 0.0004 * Math.sin(3 * Mpr);
    c += 0.0104 * Math.sin(2 * F) - 0.0051 * Math.sin(M + Mpr) - 0.0074 * Math.sin(M - Mpr);
    c += 0.0004 * Math.sin(2 * F + M) - 0.0004 * Math.sin(2 * F - M) - 0.0006 * Math.sin(2 * F + Mpr);
    c += 0.001 * Math.sin(2 * F - Mpr) + 0.0005 * Math.sin(2 * Mpr + M);
    const deltaT =
        T < -11
            ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
            : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Math.floor(jd + c - deltaT + 0.5 + TZ / 24);
}

// Cung hoàng đạo (0..11) của mặt trời lúc 0h ngày đó, để xác định tháng nhuận
function sunSector(dayNumber) {
    const T = (dayNumber - 0.5 - TZ / 24 - 2451545) / 36525;
    const T2 = T * T;
    const dr = Math.PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let dl = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    dl += (0.019993 - 0.000101 * T) * Math.sin(2 * dr * M) + 0.00029 * Math.sin(3 * dr * M);
    const L = (L0 + dl) * dr;
    return Math.floor(((L - Math.PI * 2 * Math.floor(L / (Math.PI * 2))) / Math.PI) * 6);
}

// Ngày bắt đầu tháng 11 âm của năm dương y
function lunarMonth11(y) {
    const k = Math.floor((julianDay(31, 12, y) - 2415021) / 29.530588853);
    const nm = newMoonDay(k);
    return sunSector(nm) >= 9 ? newMoonDay(k - 1) : nm;
}

function leapMonthOffset(a11) {
    const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last;
    let i = 1;
    let arc = sunSector(newMoonDay(k + i));
    do {
        last = arc;
        i++;
        arc = sunSector(newMoonDay(k + i));
    } while (arc !== last && i < 14);
    return i - 1;
}

/** Date -> { day, month, year, leap } âm lịch */
function toLunar(date) {
    const y = date.getFullYear();
    const jd = julianDay(date.getDate(), date.getMonth() + 1, y);
    const k = Math.floor((jd - 2415021.076998695) / 29.530588853);
    let monthStart = newMoonDay(k + 1);
    if (monthStart > jd) monthStart = newMoonDay(k);
    let a11 = lunarMonth11(y);
    let b11 = a11;
    let year;
    if (a11 >= monthStart) {
        year = y;
        a11 = lunarMonth11(y - 1);
    } else {
        year = y + 1;
        b11 = lunarMonth11(y + 1);
    }
    const diff = Math.floor((monthStart - a11) / 29);
    let leap = false;
    let month = diff + 11;
    if (b11 - a11 > 365) {
        const leapDiff = leapMonthOffset(a11);
        if (diff >= leapDiff) {
            month = diff + 10;
            leap = diff === leapDiff;
        }
    }
    if (month > 12) month -= 12;
    if (month >= 11 && diff < 4) year -= 1;
    return { day: jd - monthStart + 1, month, year, leap };
}

/** Năm âm lịch -> "Đinh Mùi" */
function canChi(year) {
    return `${CAN[(year + 6) % 10]} ${CHI[(year + 8) % 12]}`;
}

/** "18 tháng Chạp", "mùng 3 tháng Giêng" */
function lunarLabel(date) {
    const l = toLunar(date);
    const day = l.day <= 10 ? `mùng ${l.day}` : `${l.day}`;
    return `${day} tháng ${MONTH_NAMES[l.month - 1]}${l.leap ? " nhuận" : ""}`;
}

/**
 * Tình hình Tết quanh 1 ngày. Từ tháng Mười âm thì hướng tới Tết sắp đến,
 * còn lại tính là đã qua Tết của năm âm hiện tại.
 * daysLeft: số ngày còn lại tới mùng 1 (0 = đã qua Tết)
 */
function tetInfo(date) {
    const lunar = toLunar(date);
    const before = lunar.month >= 10;
    const year = before ? lunar.year + 1 : lunar.year;
    let daysLeft = 0;
    if (before) {
        const cursor = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
        do {
            cursor.setDate(cursor.getDate() + 1);
            daysLeft++;
        } while (toLunar(cursor).month >= 10);
    }
    return { lunar, before, daysLeft, year, yearName: canChi(year), isGoatYear: CHI[(year + 8) % 12] === "Mùi" };
}

/** Lời nhắn theo ngày: đếm ngược trước Tết, chúc xuân sau Tết */
function tetTexts(date) {
    const info = tetInfo(date);
    const { lunar, before, daysLeft, yearName } = info;
    let short; // câu ngắn, dùng làm lời nhắn
    if (before && daysLeft === 1) short = "Mai là mùng 1 Tết rồi!";
    else if (before) short = `Còn ${daysLeft} ngày nữa là Tết!`;
    else if (lunar.month === 1 && lunar.day <= 10) short = `Mùng ${lunar.day} Tết, vạn sự như ý!`;
    else short = "Đầu xuân vạn sự như ý!";

    let weekend = "Cuối tuần vui vẻ, năm mới bình an!";
    if (before) weekend = daysLeft <= 4 ? "Chúc ăn Tết thật vui, năm mới gặp lại!" : "Cuối tuần vui vẻ, thong thả sắm Tết nhé!";

    return {
        ...info,
        short,
        weekend,
        wish: before ? "Ăn ngon, thong thả đón Tết nhé!" : "Ăn ngon, cả năm no đủ nhé!",
        headline: before ? "SẮP TẾT RỒI!" : "XUÂN VỀ RỒI!",
        yearUpper: yearName.toLocaleUpperCase("vi-VN"),
        lunarText: lunarLabel(date),
    };
}

module.exports = { toLunar, canChi, lunarLabel, tetInfo, tetTexts };
