import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

export const getNhanVien = async (filters = {}) => {
    const response = await axios.get(`${API_URL}/nhanvien`, { params: filters });
    return response.data;
};

export const getDanhMuc = async () => {
    try {
        const [resPhongBan, resChucVu] = await Promise.all([
            axios.get(`${API_URL}/phongban`),
            // Sau này bạn làm module chức vụ thì gọi API chức vụ ở đây, hiện tại giả lập hoặc gọi endpoint cũ nếu có
            axios.get(`${API_URL}/chucvu`).catch(() => ({ data: [] })) 
        ]);

        return {
            phongBan: Array.isArray(resPhongBan.data) ? resPhongBan.data : [],
            chucVu: Array.isArray(resChucVu.data) ? resChucVu.data : []
        };
    } catch (error) {
        console.error("Lỗi lấy danh mục:", error);
        return { phongBan: [], chucVu: [] };
    }
};

export const updateNhanVien = async (id, payload) => {
    const response = await axios.put(`${API_URL}/nhanvien/${id}`, payload);
    return response.data;
};