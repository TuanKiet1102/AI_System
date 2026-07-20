import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PhanTrang from '../cncomponents/phantrang';

const DuyetDonNghi = () => {
    const [donNghiPhep, setDonNghiPhep] = useState([]);
    const [loading, setLoading] = useState(false);

    const API_URL = 'http://127.0.0.1:8000/api';
    const user = JSON.parse(localStorage.getItem('user'));
    const [empInfo, setEmpInfo] = useState(null);

    const [trangHienTai, setTrangHienTai] = useState(1);
    const dongMoiTrang = 10;
    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = donNghiPhep.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(donNghiPhep.length / dongMoiTrang) || 1;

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

    const taiDonNghiPhep = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const params = {
                vaitroid: Number(user.vaitroid),
                nhanvienid: empInfo ? empInfo.id : 0,
                phongbanid: empInfo ? empInfo.phongbanid : 0
            };
            const res = await axios.get(`${API_URL}/donnghi/danhsach`, { params });
            setDonNghiPhep(res.data);
            setTrangHienTai(1);
        } catch (err) {
            console.error("Lỗi tải đơn nghỉ phép:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        taiDonNghiPhep();
    }, [empInfo]);

    const xuLyDuyetNghiPhep = async (id, statusMoi) => {
        const actionText = statusMoi === 'DaDuyet' ? 'phê duyệt' : 'từ chối';
        if (!window.confirm(`Bạn có chắc chắn muốn ${actionText} đơn nghỉ phép này?`)) return;
        try {
            await axios.put(`${API_URL}/donnghi/duyet/${id}`, { status: statusMoi });
            alert("Cập nhật trạng thái đơn nghỉ phép thành công!");
            taiDonNghiPhep();
        } catch (err) {
            alert(err?.response?.data?.message || "Thao tác phê duyệt thất bại.");
        }
    };

    const hienNutDuyetNghiPhep = (don) => {
        if (!user) return false;
        const role = Number(user.vaitroid);
        if (don.status === 'ChoQuanLyDuyet' && (role === 2 || role === 1)) {
            return true;
        }
        if (don.status === 'ChoAdminDuyet' && role === 1) {
            return true;
        }
        return false;
    };

    return (
        <div className="card-bangcong-container" style={{ marginTop: '25px' }}>
            <h2 style={{ color: '#0f172a', marginBottom: '15px' }}>Phê duyệt đơn xin nghỉ phép</h2>
            <div className="khung-cuon-bang">
                <table className="grid-bangcong">
                    <thead>
                        <tr>
                            <th>Mã NV</th>
                            <th>Họ Tên</th>
                            <th>Loại Nghỉ</th>
                            <th>Từ Ngày</th>
                            <th>Đến Ngày</th>
                            <th>Số Ngày</th>
                            <th>Lý Do</th>
                            <th>Trạng Thái</th>
                            <th>Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '15px' }}>Đang tải danh sách đơn nghỉ phép...</td>
                            </tr>
                        ) : donNghiPhep.length === 0 ? (
                            <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '15px' }}>Không có đơn nghỉ phép nào cần xử lý.</td>
                            </tr>
                        ) : (
                            duLieuTrang.map(don => (
                                <tr key={don.id}>
                                    <td><strong>{don.nhanvien?.manhanvien}</strong></td>
                                    <td><strong>{don.nhanvien?.hoten}</strong></td>
                                    <td style={{ fontWeight: '600' }}>{don.loainghi}</td>
                                    <td>{new Date(don.tungay).toLocaleDateString('vi-VN')}</td>
                                    <td>{new Date(don.denngay).toLocaleDateString('vi-VN')}</td>
                                    <td style={{ fontWeight: '600' }}>{don.songay} ngày</td>
                                    <td>{don.lydo}</td>
                                    <td>
                                        <span className={`nhantrangthai ${
                                            don.status === 'DaDuyet' ? 'hoatdong' : 
                                            don.status === 'TuChoi' ? 'ngung' : ''
                                        }`} style={{
                                            backgroundColor: 
                                                don.status === 'ChoQuanLyDuyet' ? '#fef9e7' : 
                                                don.status === 'ChoAdminDuyet' ? '#eff6ff' : '',
                                            color: 
                                                don.status === 'ChoQuanLyDuyet' ? '#d97706' : 
                                                don.status === 'ChoAdminDuyet' ? '#2563eb' : ''
                                        }}>
                                            {don.status === 'ChoQuanLyDuyet' ? 'Chờ QL duyệt' : 
                                             don.status === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 
                                             don.status === 'DaDuyet' ? 'Đã duyệt' : 'Từ chối'}
                                        </span>
                                    </td>
                                    <td>
                                        {hienNutDuyetNghiPhep(don) && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="btn-action-primary"
                                                    style={{ backgroundColor: '#10b981', borderColor: '#10b981', padding: '4px 8px', fontSize: '12px' }}
                                                    onClick={() => xuLyDuyetNghiPhep(don.id, 'DaDuyet')}
                                                >
                                                    Duyệt
                                                </button>
                                                <button
                                                    className="btn-action-primary"
                                                    style={{ backgroundColor: '#ef4444', borderColor: '#ef4444', padding: '4px 8px', fontSize: '12px' }}
                                                    onClick={() => xuLyDuyetNghiPhep(don.id, 'TuChoi')}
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

export default DuyetDonNghi;
