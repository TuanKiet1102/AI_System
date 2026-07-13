import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

export const getNhanVien = async (filters = {}) => {
    const response = await axios.get(`${API_URL}/nhanvien`, { params: filters });
    return response.data;
};

const buildDanhMucFromNhanVien = (nhanViens = []) => {
    const phongBanMap = new Map();
    const chucVuMap = new Map();

    nhanViens.forEach((nv) => {
        const phongBan = nv.phongBan || nv.phongban || nv.phong_ban;
        const chucVu = nv.chucVu || nv.chucvu || nv.chuc_vu;

        if (phongBan?.id) {
            phongBanMap.set(phongBan.id, phongBan.tenphongban);
        }
        if (chucVu?.id) {
            chucVuMap.set(chucVu.id, chucVu.tenchucvu);
        }
    });

    return {
        phongBan: Array.from(phongBanMap, ([id, tenphongban]) => ({ id, tenphongban })),
        chucVu: Array.from(chucVuMap, ([id, tenchucvu]) => ({ id, tenchucvu })),
    };
};

export const getDanhMuc = async () => {
    const nhanViens = await getNhanVien();
    return buildDanhMucFromNhanVien(Array.isArray(nhanViens) ? nhanViens : []);
};