import React, { useState, useEffect } from 'react';
import axios from 'axios';

const NhanvienTamUng = () => {
    const API_URL = 'http://127.0.0.1:8000/api';
    const user = JSON.parse(localStorage.getItem('user'));

    const [sotienung, setSotienung] = useState('');
    const [lydoTamUng, setLydoTamUng] = useState('');
    const [hTamUng, setHTamUng] = useState([]);
    const [empInfo, setEmpInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    const taiThongTinNhanVien = async () => {
        if (!user) return;
        try {
            const res = await axios.get(`${API_URL}/nhanvien`);
            const matched = res.data.find(nv => nv.taikhoanid === user.id);
            if (matched) {
                setEmpInfo(matched);
            }
        } catch (err) {
            console.error("Lỗi tải thông tin nhân viên:", err);
        }
    };

    const taiLichSuTamUng = async () => {
        if (!user || !empInfo) return;
        try {
            const res = await axios.get(`${API_URL}/tamung/danhsach`, {
                params: { vaitroid: Number(user.vaitroid), nhanvienid: empInfo.id, phongbanid: empInfo.phongbanid }
            });
            const personal = res.data.filter(item => Number(item.nhanvienid) === Number(empInfo.id));
            setHTamUng(personal);
        } catch (err) {
            console.error("Lỗi tải lịch sử tạm ứng:", err);
        }
    };

    useEffect(() => {
        taiThongTinNhanVien();
    }, []);

    useEffect(() => {
        if (empInfo) {
            taiLichSuTamUng();
        }
    }, [empInfo]);

    const handleGuiTamUng = async (e) => {
        e.preventDefault();
        if (!empInfo) {
            alert("Không tìm thấy thông tin nhân sự liên kết!");
            return;
        }
        setLoading(true);
        try {
            await axios.post(`${API_URL}/tamung/gui`, {
                nhanvienid: empInfo.id,
                sotienung: Number(sotienung),
                lydo: lydoTamUng,
                vaitroid: Number(user.vaitroid)
            });
            alert("Gửi đề xuất tạm ứng thành công!");
            setSotienung('');
            setLydoTamUng('');
            taiLichSuTamUng();
        } catch (err) {
            alert(err?.response?.data?.message || "Gửi yêu cầu tạm ứng thất bại!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Đề xuất Tạm ứng Lương</h1>
            
            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
                {/* Form nộp đơn */}
                <div className="card-bangcong-container" style={{ flex: 1, minWidth: '320px', margin: 0, padding: '20px' }}>
                    <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Đăng ký tạm ứng lương</h3>
                    <form onSubmit={handleGuiTamUng} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div>
                            <label className="nhanruong" style={{ display: 'block', marginBottom: '6px' }}>Số tiền tạm ứng (VND)</label>
                            <input
                                type="number"
                                className="oform"
                                value={sotienung}
                                onChange={e => setSotienung(e.target.value)}
                                placeholder="Ví dụ: 1000000"
                                required
                            />
                        </div>
                        <div>
                            <label className="nhanruong" style={{ display: 'block', marginBottom: '6px' }}>Lý do tạm ứng</label>
                            <textarea
                                className="oform"
                                style={{ minHeight: '100px', fontFamily: 'inherit' }}
                                value={lydoTamUng}
                                onChange={e => setLydoTamUng(e.target.value)}
                                placeholder="Ghi rõ lý do cần tạm ứng chi tiết..."
                                required
                            />
                        </div>
                        <button type="submit" className="nutchinh" disabled={loading}>
                            {loading ? 'Đang gửi...' : 'Gửi yêu cầu tạm ứng'}
                        </button>
                    </form>
                </div>

                {/* Bảng lịch sử */}
                <div className="card-bangcong-container" style={{ flex: 1.5, minWidth: '320px', margin: 0, padding: '20px' }}>
                    <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Lịch sử tạm ứng</h3>
                    <div className="khung-cuon-bang">
                        <table className="grid-bangcong">
                            <thead>
                                <tr>
                                    <th>Số Tiền</th>
                                    <th>Lý Do</th>
                                    <th>Ngày Gửi</th>
                                    <th>Trạng Thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {hTamUng.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '15px' }}>Chưa có yêu cầu tạm ứng nào.</td>
                                    </tr>
                                ) : (
                                    hTamUng.map(item => (
                                        <tr key={item.id}>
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
                                                        item.trangthaiDuyet === 'ChoKeToanDuyet' ? '#eff6ff' : 
                                                        item.trangthaiDuyet === 'ChoAdminDuyet' ? '#faf5ff' : '',
                                                    color: 
                                                        item.trangthaiDuyet === 'ChoKeToanDuyet' ? '#2563eb' : 
                                                        item.trangthaiDuyet === 'ChoAdminDuyet' ? '#7c3aed' : ''
                                                }}>
                                                    {item.trangthaiDuyet === 'ChoKeToanDuyet' ? 'Chờ Kế toán duyệt' : 
                                                     item.trangthaiDuyet === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 
                                                     item.trangthaiDuyet === 'DaDuyet' ? 'Đã duyệt' : 'Từ chối'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NhanvienTamUng;
