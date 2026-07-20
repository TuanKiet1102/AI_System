export const dinhDangTien = (val) => {
    if (typeof val === 'string') return val;
    return Math.round(val || 0).toLocaleString('vi-VN') + 'đ';
};
