import React, { useState, useEffect } from 'react';
import axios from 'axios';

const NhanvienDonNghi = () => {
    const API_URL = 'http://127.0.0.1:8000/api';
    const user = JSON.parse(localStorage.getItem('user'));

    const [formType, setFormType] = useState('nghiphep'); // 'nghiphep' hoặc 'tangca'
    const [empInfo, setEmpInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    // Leave states
    const [loainghi, setLoainghi] = useState('Nghỉ phép năm');
    const [tungay, setTungay] = useState('');
    const [denngay, setDenngay] = useState('');
    const [songay, setSongay] = useState('');
    const [lydoNghi, setLydoNghi] = useState('');
    const [hNghiPhep, setHNghiPhep] = useState([]);

    // OT states
    const [ngayTangCa, setNgayTangCa] = useState('');
    const [sogioTangCa, setSogioTangCa] = useState('');
    const [lydoTangCa, setLydoTangCa] = useState('');
    const [hTangCa, setHTangCa] = useState([]);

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

    const taiLichSuNghiPhep = async () => {
        if (!empInfo) return;
        try {
            const res = await axios.get(`${API_URL}/donnghi/danhsach`, {
                params: { vaitroid: Number(user.vaitroid), nhanvienid: empInfo.id, phongbanid: empInfo.phongbanid }
            });
            const personal = res.data.filter(item => Number(item.nhanvienid) === Number(empInfo.id));
            setHNghiPhep(personal);
        } catch (err) {
            console.error("Lỗi tải lịch sử nghỉ phép:", err);
        }
    };

    const taiLichSuTangCa = async () => {
        if (!user || !empInfo) return;
        try {
            const res = await axios.get(`${API_URL}/tangca/danhsach`, {
                params: { vaitroid: Number(user.vaitroid), nhanvienid: empInfo.id, phongbanid: empInfo.phongbanid }
            });
            const personal = res.data.filter(item => Number(item.nhanvienid) === Number(empInfo.id));
            setHTangCa(personal);
        } catch (err) {
            console.error("Lỗi tải lịch sử tăng ca:", err);
        }
    };

    useEffect(() => {
        taiThongTinNhanVien();
    }, []);

    useEffect(() => {
        if (empInfo) {
            taiLichSuNghiPhep();
            taiLichSuTangCa();
        }
    }, [empInfo]);

    // Tự động tính số ngày nghỉ
    useEffect(() => {
        if (tungay && denngay) {
            const d1 = new Date(tungay);
            const d2 = new Date(denngay);
            const diff = d2 - d1;
            if (diff >= 0) {
                setSongay(Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
            } else {
                setSongay(0);
            }
        }
    }, [tungay, denngay]);

    const handleGuiNghiPhep = async (e) => {
        e.preventDefault();
        if (!empInfo) return;
        setLoading(true);
        try {
            await axios.post(`${API_URL}/donnghi/them`, {
                nhanvienid: empInfo.id,
                loainghi: loainghi,
                tungay: tungay,
                denngay: denngay,
                songay: Number(songay),
                lydo: lydoNghi,
                vaitroid: Number(user.vaitroid)
            });
            alert("Gửi đơn nghỉ phép thành công!");
            setTungay('');
            setDenngay('');
            setSongay('');
            setLydoNghi('');
            taiLichSuNghiPhep();
        } catch (err) {
            alert(err?.response?.data?.message || "Gửi đơn nghỉ phép thất bại!");
        } finally {
            setLoading(false);
        }
    };

    const handleGuiTangCa = async (e) => {
        e.preventDefault();
        if (!empInfo) return;
        setLoading(true);
        try {
            await axios.post(`${API_URL}/tangca/gui`, {
                nhanvienid: empInfo.id,
                ngay: ngayTangCa,
                sogio: Number(sogioTangCa),
                lydo: lydoTangCa,
                vaitroid: Number(user.vaitroid)
            });
            alert("Đăng ký tăng ca thành công!");
            setNgayTangCa('');
            setSogioTangCa('');
            setLydoTangCa('');
            taiLichSuTangCa();
        } catch (err) {
            alert(err?.response?.data?.message || "Gửi đăng ký tăng ca thất bại!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Đơn Nghỉ Phép & Tăng Ca</h1>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <button
                    onClick={() => setFormType('nghiphep')}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        border: '1px solid #f59e0b',
                        background: formType === 'nghiphep' ? '#f59e0b' : 'transparent',
                        color: formType === 'nghiphep' ? '#ffffff' : '#f59e0b',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    Đơn xin Nghỉ phép
                </button>
                <button
                    onClick={() => setFormType('tangca')}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        border: '1px solid #10b981',
                        background: formType === 'tangca' ? '#10b981' : 'transparent',
                        color: formType === 'tangca' ? '#ffffff' : '#10b981',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    Đăng ký Tăng ca
                </button>
            </div>

            {formType === 'nghiphep' ? (
                <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
                    <div className="card-bangcong-container" style={{ flex: 1, minWidth: '320px', margin: 0, padding: '20px' }}>
                        <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Đăng ký nghỉ phép</h3>
                        <form onSubmit={handleGuiNghiPhep} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label className="nhanruong">Loại nghỉ phép</label>
                                <select className="oform" value={loainghi} onChange={e => setLoainghi(e.target.value)}>
                                    <option value="Nghỉ phép năm">Nghỉ phép năm (hưởng lương)</option>
                                    <option value="Nghỉ ốm">Nghỉ ốm (hưởng BHXH)</option>
                                    <option value="Việc riêng">Việc riêng (không lương)</option>
                                    <option value="Nghỉ thai sản">Nghỉ thai sản</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label className="nhanruong">Từ ngày</label>
                                    <input type="date" className="oform" value={tungay} onChange={e => setTungay(e.target.value)} required />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label className="nhanruong">Đến ngày</label>
                                    <input type="date" className="oform" value={denngay} onChange={e => setDenngay(e.target.value)} required />
                                </div>
                            </div>
                            <div>
                                <label className="nhanruong">Tổng số ngày nghỉ</label>
                                <input type="number" className="oform" value={songay} onChange={e => setSongay(e.target.value)} required readOnly />
                            </div>
                            <div>
                                <label className="nhanruong">Lý do xin nghỉ</label>
                                <textarea className="oform" style={{ minHeight: '80px', fontFamily: 'inherit' }} value={lydoNghi} onChange={e => setLydoNghi(e.target.value)} required />
                            </div>
                            <button type="submit" className="nutchinh" style={{ backgroundColor: '#f59e0b', borderColor: '#f59e0b' }} disabled={loading}>
                                {loading ? 'Đang gửi...' : 'Nộp đơn xin nghỉ'}
                            </button>
                        </form>
                    </div>

                    <div className="card-bangcong-container" style={{ flex: 1.5, minWidth: '320px', margin: 0, padding: '20px' }}>
                        <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Lịch sử nghỉ phép</h3>
                        <div className="khung-cuon-bang">
                            <table className="grid-bangcong">
                                <thead>
                                    <tr>
                                        <th>Loại Nghỉ</th>
                                        <th>Thời Gian</th>
                                        <th>Số Ngày</th>
                                        <th>Lý Do</th>
                                        <th>Trạng Thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hNghiPhep.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '15px' }}>Chưa có đơn nghỉ nào.</td>
                                        </tr>
                                    ) : (
                                        hNghiPhep.map(item => (
                                            <tr key={item.id}>
                                                <td style={{ fontWeight: '600' }}>{item.loainghi}</td>
                                                <td>{new Date(item.tungay).toLocaleDateString('vi-VN')} - {new Date(item.denngay).toLocaleDateString('vi-VN')}</td>
                                                <td>{item.songay} ngày</td>
                                                <td>{item.lydo}</td>
                                                <td>
                                                    <span className={`nhantrangthai ${item.status === 'DaDuyet' ? 'hoatdong' : item.status === 'TuChoi' ? 'ngung' : ''}`} style={{
                                                        backgroundColor: 
                                                            item.status === 'ChoQuanLyDuyet' ? '#fef9e7' : 
                                                            item.status === 'ChoAdminDuyet' ? '#eff6ff' : '',
                                                        color: 
                                                            item.status === 'ChoQuanLyDuyet' ? '#d97706' : 
                                                            item.status === 'ChoAdminDuyet' ? '#2563eb' : ''
                                                    }}>
                                                        {item.status === 'ChoQuanLyDuyet' ? 'Chờ QL duyệt' : 
                                                         item.status === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 
                                                         item.status === 'DaDuyet' ? 'Đã duyệt' : 'Từ chối'}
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
            ) : (
                <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
                    <div className="card-bangcong-container" style={{ flex: 1, minWidth: '320px', margin: 0, padding: '20px' }}>
                        <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Đăng ký làm thêm giờ (OT)</h3>
                        <form onSubmit={handleGuiTangCa} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label className="nhanruong">Ngày tăng ca</label>
                                <input type="date" className="oform" value={ngayTangCa} onChange={e => setNgayTangCa(e.target.value)} required />
                            </div>
                            <div>
                                <label className="nhanruong">Số giờ tăng ca</label>
                                <input type="number" step="0.5" className="oform" value={sogioTangCa} onChange={e => setSogioTangCa(e.target.value)} placeholder="Ví dụ: 2" required />
                            </div>
                            <div>
                                <label className="nhanruong">Nội dung công việc</label>
                                <textarea className="oform" style={{ minHeight: '80px', fontFamily: 'inherit' }} value={lydoTangCa} onChange={e => setLydoTangCa(e.target.value)} required />
                            </div>
                            <button type="submit" className="nutchinh" style={{ backgroundColor: '#10b981', borderColor: '#10b981' }} disabled={loading}>
                                {loading ? 'Đang gửi...' : 'Gửi đăng ký tăng ca'}
                            </button>
                        </form>
                    </div>

                    <div className="card-bangcong-container" style={{ flex: 1.5, minWidth: '320px', margin: 0, padding: '20px' }}>
                        <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Lịch sử tăng ca</h3>
                        <div className="khung-cuon-bang">
                            <table className="grid-bangcong">
                                <thead>
                                    <tr>
                                        <th>Ngày Tăng Ca</th>
                                        <th>Số Giờ</th>
                                        <th>Lý Do</th>
                                        <th>Trạng Thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hTangCa.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" style={{ textAlign: 'center', padding: '15px' }}>Chưa có đơn tăng ca nào.</td>
                                        </tr>
                                    ) : (
                                        hTangCa.map(item => (
                                            <tr key={item.id}>
                                                <td>{new Date(item.ngay).toLocaleDateString('vi-VN')}</td>
                                                <td style={{ fontWeight: '600' }}>{item.sogio} giờ</td>
                                                <td>{item.lydo}</td>
                                                <td>
                                                    <span className={`nhantrangthai ${item.status === 'DaDuyet' ? 'hoatdong' : item.status === 'TuChoi' ? 'ngung' : ''}`} style={{
                                                        backgroundColor: 
                                                            item.status === 'ChoQuanLyDuyet' ? '#fef9e7' : 
                                                            item.status === 'ChoAdminDuyet' ? '#eff6ff' : '',
                                                        color: 
                                                            item.status === 'ChoQuanLyDuyet' ? '#d97706' : 
                                                            item.status === 'ChoAdminDuyet' ? '#2563eb' : ''
                                                    }}>
                                                        {item.status === 'ChoQuanLyDuyet' ? 'Chờ QL duyệt' : 
                                                         item.status === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 
                                                         item.status === 'DaDuyet' ? 'Đã duyệt' : 'Từ chối'}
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
            )}
        </div>
    );
};

export default NhanvienDonNghi;
