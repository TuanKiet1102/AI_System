import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

/** Lấy taikhoanid của user đang đăng nhập từ localStorage */
const getTaiKhoanId = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        return user?.id ?? null;
    } catch {
        return null;
    }
};

/**
 * Lấy danh sách phòng ban làm bộ lọc
 */
export const getPhongBanList = async () => {
    const response = await axios.get(`${API_URL}/phongban`);
    return response.data;
};

/**
 * Lấy dữ liệu bảng công tổng hợp theo bộ lọc
 */
export const getBangCongTongHop = async (params) => {
    const taikhoanid = getTaiKhoanId();
    const response = await axios.get(`${API_URL}/bangcong/tonghop`, {
        params: { ...params, taikhoanid }
    });
    return response.data;
};

/**
 * Lấy thông tin chấm công chi tiết ngày cụ thể của nhân viên
 */
export const getChiTietNgay = async (nhanvienId, ngayFormat) => {
    const taikhoanid = getTaiKhoanId();
    const response = await axios.get(`${API_URL}/bangcong/chitiet-ngay`, {
        params: { nhanvienId, ngay: ngayFormat, taikhoanid }
    });
    return response.data;
};
