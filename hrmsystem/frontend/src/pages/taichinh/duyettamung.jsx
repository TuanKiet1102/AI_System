import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PhanTrang from '../cncomponents/phantrang';

const PheDuyetTamUng = () => {
    const [danhSachUng, setDanhSachUng] = useState([]);
    const [loading, setLoading] = useState(false);

    const API_URL = 'http://127.0.0.1:8000/api';
    const user = JSON.parse(localStorage.getItem('user'));
    const [empInfo, setEmpInfo] = useState(null);

    const [trangHienTai, setTrangHienTai] = useState(1);
    const dongMoiTrang = 10;
    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = danhSachUng.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(danhSachUng.length / dongMoiTrang) || 1;

    // Tải thông tin nhân viên để lấy phongbanid và nhanvienid
    useEffect(() => {
        const taiThongTinNhanVien = async () => {
            if (!user) return;
            try {
                const res = await axios.get(`${API_URL}/nhanvien`);
                const matched = res.data.find(nv => nv.taikhoanid === user.id);
                if (matched) {
                    setEmpInfo(matched);
                }
            } catch (err) {
                console.error("Lỗi tải thông tin nhân viên liên kết:", err);
            }
        };
        taiThongTinNhanVien();
    }, []);

    const taiDanhSach = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const params = {
                vaitroid: Number(user.vaitroid),
                nhanvienid: empInfo ? empInfo.id : 0,
                phongbanid: empInfo ? empInfo.phongbanid : 0
            };
            const res = await axios.get(`${API_URL}/tamung/danhsach`, { params });
            setDanhSachUng(res.data);
            setTrangHienTai(1);
        } catch (err) {
            console.error("Lỗi tải danh sách tạm ứng:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        taiDanhSach();
    }, [empInfo]);

    const handleDuyet = async (id, trangThai) => {
        const actionText = trangThai === 'DaDuyet' ? 'duyệt' : 'từ chối';
        if (!window.confirm(`Bạn có chắc chắn muốn ${actionText} yêu cầu tạm ứng này?`)) return;
        try {
            await axios.put(`${API_URL}/tamung/duyet/${id}`, {
                trangthaiDuyet: trangThai,
                vaitroid: Number(user.vaitroid),
                taikhoanid: user.id
            });
            alert("Cập nhật trạng thái tạm ứng thành công!");
            taiDanhSach();
        } catch (err) {
            alert(err?.response?.data?.message || "Có lỗi xảy ra trong quá trình cập nhật trạng thái.");
        }
    };

    const hienNutDuyet = (item) => {
        if (!user) return false;
        const role = Number(user.vaitroid);
        if (item.trangthaiDuyet === 'ChoQuanLyDuyet' && (role === 2 || role === 1)) {
            return true;
        }
        if (item.trangthaiDuyet === 'ChoKeToanDuyet' && (role === 3 || role === 1)) {
            // Chống tự phê duyệt đơn của chính mình
            if (role === 3 && item.nhanvienid === (empInfo ? empInfo.id : 0)) {
                return false;
            }
            return true;
        }
        if (item.trangthaiDuyet === 'ChoAdminDuyet' && role === 1) {
            return true;
        }
        return false;
    };

    return (
        <div className="card-bangcong-container" style={{ marginTop: '25px' }}>
            <h2 style={{ color: '#0f172a', marginBottom: '15px' }}>Phê duyệt tạm ứng lương</h2>
            <div className="khung-cuon-bang">
                <table className="grid-bangcong">
                    <thead>
                        <tr>
                            <th>Mã NV</th>
                            <th>Họ Tên</th>
                            <th>Số Tiền Ứng</th>
                            <th>Lý Do</th>
                            <th>Ngày Yêu Cầu</th>
                            <th>Trạng Thái</th>
                            <th>Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Đang tải danh sách tạm ứng...</td>
                            </tr>
                        ) : danhSachUng.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Không có yêu cầu tạm ứng nào.</td>
                            </tr>
                        ) : (
                            duLieuTrang.map(item => (
                                <tr key={item.id}>
                                    <td><strong>{item.nhanvien?.manhanvien}</strong></td>
                                    <td><strong>{item.nhanvien?.hoten}</strong></td>
                                    <td style={{ color: '#0284c7', fontWeight: '600' }}>
                                        {Number(item.sotienung).toLocaleString()}đ
                                    </td>
                                    <td>{item.lydo}</td>
                                    <td>{new Date(item.created_at).toLocaleDateString('vi-VN')}</td>
                                    <td>
                                        <span className={`nhantrangthai ${
                                            item.trangthaiDuyet === 'DaDuyet' ? 'hoatdong' : 
                                            item.trangthaiDuyet === 'TuChoi' ? 'ngung' : ''
                                        }`} style={{
                                            backgroundColor: 
                                                item.trangthaiDuyet === 'ChoQuanLyDuyet' ? '#fef9e7' : 
                                                item.trangthaiDuyet === 'ChoKeToanDuyet' ? '#eff6ff' : 
                                                item.trangthaiDuyet === 'ChoAdminDuyet' ? '#faf5ff' : '',
                                            color: 
                                                item.trangthaiDuyet === 'ChoQuanLyDuyet' ? '#d97706' : 
                                                item.trangthaiDuyet === 'ChoKeToanDuyet' ? '#2563eb' : 
                                                item.trangthaiDuyet === 'ChoAdminDuyet' ? '#7c3aed' : ''
                                        }}>
                                            {item.trangthaiDuyet === 'ChoQuanLyDuyet' ? 'Chờ QL duyệt' : 
                                             item.trangthaiDuyet === 'ChoKeToanDuyet' ? 'Chờ Kế toán chi' : 
                                             item.trangthaiDuyet === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 
                                             item.trangthaiDuyet === 'DaDuyet' ? 'Đã duyệt' : 'Từ chối'}
                                        </span>
                                    </td>
                                    <td>
                                        {hienNutDuyet(item) && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button 
                                                    className="btn-action-primary" 
                                                    style={{ backgroundColor: '#10b981', borderColor: '#10b981', padding: '4px 8px', fontSize: '12px' }}
                                                    onClick={() => handleDuyet(item.id, 'DaDuyet')}
                                                >
                                                    Duyệt
                                                </button>
                                                <button 
                                                    className="btn-action-primary" 
                                                    style={{ backgroundColor: '#ef4444', borderColor: '#ef4444', padding: '4px 8px', fontSize: '12px' }}
                                                    onClick={() => handleDuyet(item.id, 'TuChoi')}
                                                >
                                                    Từ chối
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <PhanTrang
                trangHienTai={trangHienTai}
                tongSoTrang={tongSoTrang}
                onTrangChange={setTrangHienTai}
            />
        </div>
    );
};

export default PheDuyetTamUng;
