import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './cauhinh.css';

const CauHinhNgayLe = () => {
    const [danhSachNgayLe, setDanhSachNgayLe] = useState([]);
    const [nam, setNam] = useState(2026);
    const [modalOpen, setModalOpen] = useState(false);
    const [newNgayLe, setNewNgayLe] = useState({ ten_le: '', ngay: '', mo_ta: '' });
    const [fetching, setFetching] = useState(true);

    const taiDanhSachNgayLe = async () => {
        try {
            setFetching(true);
            const res = await axios.get(`http://127.0.0.1:8000/api/ngayle/danhsach`, { params: { nam } });
            setDanhSachNgayLe(res.data);
        } catch (err) {
            console.error("Lỗi tải lịch ngày lễ", err);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        taiDanhSachNgayLe();
    }, [nam]);

    const luuNgayLeMoi = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://127.0.0.1:8000/api/ngayle/them`, newNgayLe);
            alert("Hệ thống đã ghi nhận ngày lễ nghỉ quy chuẩn!");
            setModalOpen(false);
            setNewNgayLe({ ten_le: '', ngay: '', mo_ta: '' });
            taiDanhSachNgayLe();
        } catch (err) {
            alert("Lưu thất bại! Ngày đăng ký có thể bị trùng lặp hệ thống.");
        }
    };

    const xoaNgayLe = async (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn hủy bỏ ngày nghỉ lễ này khỏi quy ước hệ thống?")) return;
        try {
            await axios.delete(`http://127.0.0.1:8000/api/ngayle/xoa/${id}`);
            taiDanhSachNgayLe();
        } catch (err) {
            alert("Xóa ngày lễ thất bại!");
        }
    };

    if (fetching) {
        return (
            <div className="loading-cauhinh">
                <div className="spinner-cauhinh"></div>
                <p>Đang tải danh sách ngày lễ...</p>
            </div>
        );
    }

    return (
        <div className="card-bangcong-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="tieude-cauhinh">
                <h2>Cấu Hình Danh Sách Ngày Lễ Nghỉ</h2>
                <p>Khai báo và quản lý các ngày lễ nghỉ quy định trong năm để tự động tính lương hành chính và lương trực lễ cho nhân sự.</p>
            </div>

            <div className="form-cauhinh-caocap">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <label style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Lọc theo năm:</label>
                        <select 
                            value={nam} 
                            onChange={e => setNam(Number(e.target.value))}
                            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                        >
                            {Array.from({ length: 5 }, (_, i) => <option key={2024+i} value={2024+i}>Năm {2024+i}</option>)}
                        </select>
                    </div>
                    <button 
                        className="btn-action-primary" 
                        style={{ background: '#2563eb' }}
                        onClick={() => setModalOpen(true)}
                    >
                        + Đăng ký ngày lễ
                    </button>
                </div>

                <div className="khung-cuon-bang" style={{ overflowX: 'auto' }}>
                    <table className="grid-bangcong" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ width: '80px', padding: '12px', textAlign: 'left' }}>STT</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Tên Sự Kiện Nghỉ Lễ / Tết</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Ngày Áp Dụng Thực Tế</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Quy Định Vận Hành</th>
                                <th style={{ width: '120px', padding: '12px', textAlign: 'center' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {danhSachNgayLe.map((nl, index) => (
                                <tr key={nl.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '12px' }}>{index + 1}</td>
                                    <td style={{ padding: '12px' }}><strong>{nl.ten_le}</strong></td>
                                    <td style={{ padding: '12px', color: '#2563eb', fontWeight: '700' }}>{nl.ngay}</td>
                                    <td style={{ padding: '12px', color: '#64748b', fontSize: '13px' }}>
                                        {nl.mo_ta || 'Nghỉ hưởng nguyên lương / Trực lễ nhân hệ số làm thêm giờ quy chuẩn.'}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <button 
                                            onClick={() => xoaNgayLe(nl.id)} 
                                            style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '600', cursor: 'pointer', outline: 'none' }}
                                        >
                                            Gỡ bỏ
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {danhSachNgayLe.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                                        Chưa đăng ký lịch trình ngày nghỉ lễ cho chu kỳ năm {nam}.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* POPUP MODAL ĐĂNG KÝ NGÀY LỄ */}
            {modalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <form onSubmit={luuNgayLeMoi} style={{ background: '#fff', padding: '28px', borderRadius: '16px', width: '420px', display: 'flex', flexDirection: 'column', gap: '18px', boxHighlight: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '700' }}>Thiết Lập Lịch Trình Ngày Lễ</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Tên Ngày Lễ Quy Định</label>
                            <input 
                                type="text" 
                                value={newNgayLe.ten_le} 
                                onChange={e => setNewNgayLe({...newNgayLe, ten_le: e.target.value})} 
                                style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} 
                                placeholder="Ví dụ: Quốc Khánh 2/9" 
                                required 
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Mốc Ngày Cố Định</label>
                            <input 
                                type="date" 
                                value={newNgayLe.ngay} 
                                onChange={e => setNewNgayLe({...newNgayLe, ngay: e.target.value})} 
                                style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} 
                                required 
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Ghi chú chính sách</label>
                            <input 
                                type="text" 
                                value={newNgayLe.mo_ta} 
                                onChange={e => setNewNgayLe({...newNgayLe, mo_ta: e.target.value})} 
                                style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} 
                                placeholder="Nghỉ hưởng nguyên lương..." 
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                            <button 
                                type="button" 
                                className="btn-action-outline" 
                                style={{ padding: '8px 16px' }} 
                                onClick={() => setModalOpen(false)}
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                type="submit" 
                                className="btn-action-primary" 
                                style={{ padding: '8px 16px', background: '#2563eb' }}
                            >
                                Kích hoạt lưu lịch
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default CauHinhNgayLe;
