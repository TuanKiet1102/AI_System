import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Calendar, Coins, UserCheck, BadgeInfo } from 'lucide-react';

const PhieuLuongNhanVien = () => {
    const [payslip, setPayslip] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loi, setLoi] = useState(null);
    const [thang, setThang] = useState(new Date().getMonth() + 1);
    const [nam, setNam] = useState(new Date().getFullYear());

    const user = JSON.parse(localStorage.getItem('user'));
    const API_URL = 'http://127.0.0.1:8000/api';

    const taiPayslip = async () => {
        if (!user) return;
        setLoading(true);
        setLoi(null);
        try {
            const res = await axios.get(`${API_URL}/bangluong/phieu-luong-ca-nhan`, {
                params: { thang, nam, taikhoanid: user.id }
            });
            setPayslip(res.data);
        } catch (err) {
            console.error("Lỗi tải phiếu lương:", err);
            setPayslip(null);
            setLoi(err?.response?.data?.message || "Chưa có dữ liệu phiếu lương cho kỳ này.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        taiPayslip();
    }, [thang, nam]);

    return (
        <div style={{
            maxWidth: '850px',
            margin: '30px auto',
            padding: '0 20px',
            fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        }}>
            {/* Header / Trình chọn kỳ lương */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                flexWrap: 'wrap',
                gap: '15px'
            }}>
                <div>
                    <h2 style={{ color: '#1e293b', fontSize: '24px', fontWeight: '700', margin: 0 }}>
                        Tra Cứu Phiếu Lương
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: '4px 0 0 0' }}>
                        Xem thông tin thu nhập cá nhân an toàn và bảo mật
                    </p>
                </div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor: '#ffffff',
                    padding: '8px 16px',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.025)',
                    border: '1px solid #f1f5f9'
                }}>
                    <Calendar size={18} color="#64748b" />
                    <select 
                        value={thang} 
                        onChange={e => setThang(Number(e.target.value))} 
                        style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: '#f8fafc',
                            color: '#1e293b',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        {Array.from({ length: 12 }, (_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
                    </select>
                    <select 
                        value={nam} 
                        onChange={e => setNam(Number(e.target.value))} 
                        style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: '#f8fafc',
                            color: '#1e293b',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        {Array.from({ length: 5 }, (_, i) => <option key={2024+i} value={2024+i}>Năm {2024+i}</option>)}
                    </select>
                </div>
            </div>

            {/* Trạng thái Loading */}
            {loading ? (
                <div style={{
                    backgroundColor: '#ffffff',
                    padding: '60px',
                    borderRadius: '24px',
                    textAlign: 'center',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                    border: '1px solid #f1f5f9',
                    color: '#64748b',
                    fontSize: '16px',
                    fontWeight: '500'
                }}>
                    <div className="spinner" style={{
                        border: '3px solid #f3f3f3',
                        borderTop: '3px solid #3b82f6',
                        borderRadius: '50%',
                        width: '30px',
                        height: '30px',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 15px auto'
                    }}></div>
                    Đang giải mã và bảo mật thông tin lương...
                    <style>{`
                        @keyframes spin {
                            0% { transform: rotate(0deg); }
                            100% { transform: rotate(360deg); }
                        }
                    `}</style>
                </div>
            ) : loi ? (
                <div style={{
                    backgroundColor: '#ffffff',
                    padding: '40px 20px',
                    borderRadius: '24px',
                    textAlign: 'center',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                    border: '1px solid #f1f5f9',
                    color: '#64748b'
                }}>
                    <BadgeInfo size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '15px', fontWeight: '500' }}>{loi}</p>
                </div>
            ) : !payslip ? (
                <div style={{
                    backgroundColor: '#ffffff',
                    padding: '40px 20px',
                    borderRadius: '24px',
                    textAlign: 'center',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                    border: '1px solid #f1f5f9',
                    color: '#64748b'
                }}>
                    <BadgeInfo size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '15px', fontWeight: '500' }}>Không tìm thấy phiếu lương hợp lệ cho kỳ lương này.</p>
                </div>
            ) : (
                /* GIAO DIỆN INVOICE SOFT UI CAO CẤP */
                <div style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '24px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.025)',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    position: 'relative'
                }}>
                    {/* Header hóa đơn Soft UI */}
                    <div style={{
                        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                        padding: '30px 40px',
                        borderBottom: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '20px'
                    }}>
                        <div>
                            <span style={{
                                backgroundColor: '#dbeafe',
                                color: '#1e40af',
                                padding: '4px 10px',
                                borderRadius: '99px',
                                fontSize: '12px',
                                fontWeight: '700',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                            }}>
                                Phiếu Lương Điện Tử
                            </span>
                            <h3 style={{ margin: '12px 0 4px 0', color: '#1e293b', fontSize: '20px', fontWeight: '800' }}>
                                HRM K&N CORPORATION
                            </h3>
                            <div style={{ fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <FileText size={14} /> Kỳ lương: Tháng {thang} Năm {nam}
                            </div>
                        </div>

                        <div style={{
                            backgroundColor: '#ffffff',
                            padding: '12px 20px',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
                            minWidth: '220px'
                        }}>
                            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: '700', letterSpacing: '0.05em' }}>
                                Nhân viên nhận lương
                            </div>
                            <strong style={{ color: '#0f172a', fontSize: '16px', display: 'block', margin: '4px 0' }}>
                                {payslip.hoten}
                            </strong>
                            <div style={{ fontSize: '13px', color: '#475569', fontWeight: '500' }}>
                                Mã NV: <span style={{ fontFamily: 'monospace', fontWeight: '700' }}>{payslip.manhanvien}</span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                                Phòng ban: {payslip.tenphongban}
                            </div>
                        </div>
                    </div>

                    {/* Chi tiết các khoản thu nhập / giảm trừ */}
                    <div style={{ padding: '30px 40px' }}>
                        <h4 style={{ color: '#475569', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 16px 0', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                            Thông tin chi tiết lương tính
                        </h4>

                        {/* Bảng kê Soft UI */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {/* Lương cơ bản */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#f8fafc' }}>
                                <span style={{ color: '#475569', fontSize: '14px', fontWeight: '500' }}>Mức lương cơ bản</span>
                                <span style={{ color: '#1e293b', fontSize: '15px', fontWeight: '600' }}>
                                    {Number(payslip.luongcoban).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Hệ số lương */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#f8fafc' }}>
                                <span style={{ color: '#475569', fontSize: '14px', fontWeight: '500' }}>Hệ số bậc lương</span>
                                <span style={{ color: '#1e293b', fontSize: '15px', fontWeight: '600' }}>
                                    x{payslip.hesoluong}
                                </span>
                            </div>

                            {/* Lương tính ngày công */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#f0fdf4' }}>
                                <span style={{ color: '#166534', fontSize: '14px', fontWeight: '600' }}>Lương tính ngày công thực tế</span>
                                <span style={{ color: '#15803d', fontSize: '15px', fontWeight: '700' }}>
                                    {Number(payslip.tienngaycong).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Tiền tăng ca */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#f0fdf4' }}>
                                <span style={{ color: '#166534', fontSize: '14px', fontWeight: '600' }}>Làm thêm giờ (OT)</span>
                                <span style={{ color: '#15803d', fontSize: '15px', fontWeight: '700' }}>
                                    +{Number(payslip.tientangca).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Truy lĩnh / KPI Thưởng */}
                            {Number(payslip.truylinh) > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#f0fdf4' }}>
                                    <span style={{ color: '#166534', fontSize: '14px', fontWeight: '600' }}>Quỹ thưởng KPI (Đã duyệt)</span>
                                    <span style={{ color: '#15803d', fontSize: '15px', fontWeight: '700' }}>
                                        +{Number(payslip.truylinh).toLocaleString()}đ
                                    </span>
                                </div>
                            )}

                            {/* Khấu trừ thiếu giờ */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#fef2f2' }}>
                                <span style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500' }}>Phạt đi muộn / về sớm</span>
                                <span style={{ color: '#b91c1c', fontSize: '15px', fontWeight: '600' }}>
                                    -{Number(payslip.giamtruthoigian).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Khấu trừ bảo hiểm */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#fef2f2' }}>
                                <span style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500' }}>Khấu trừ bảo hiểm đóng góp (10.5%)</span>
                                <span style={{ color: '#b91c1c', fontSize: '15px', fontWeight: '600' }}>
                                    -{Number(payslip.tienbaohiem).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Tạm ứng */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#fef2f2' }}>
                                <span style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500' }}>Khoản khấu trừ tạm ứng lương</span>
                                <span style={{ color: '#b91c1c', fontSize: '15px', fontWeight: '600' }}>
                                    -{Number(payslip.khautrutamung).toLocaleString()}đ
                                </span>
                            </div>

                            {/* Truy thu (Nếu có) */}
                            {Number(payslip.truythu) > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#fef2f2' }}>
                                    <span style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500' }}>Khoản truy thu (Dư nợ tháng trước chuyển sang)</span>
                                    <span style={{ color: '#b91c1c', fontSize: '15px', fontWeight: '600' }}>
                                        -{Number(payslip.truythu).toLocaleString()}đ
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer tổng thực lĩnh với phong cách Soft UI đẳng cấp */}
                    <div style={{
                        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                        padding: '30px 40px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        color: '#ffffff',
                        flexWrap: 'wrap',
                        gap: '15px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Coins size={28} color="#fde047" />
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    THỰC LĨNH CUỐI THÁNG
                                </h3>
                                <span style={{ fontSize: '12px', color: '#93c5fd', opacity: '0.9' }}>
                                    Khoản tiền thực nhận chuyển khoản ngân hàng
                                </span>
                            </div>
                        </div>
                        <span style={{
                            fontSize: '28px',
                            fontWeight: '800',
                            color: '#ffffff',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            padding: '8px 20px',
                            borderRadius: '16px',
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            letterSpacing: '0.02em',
                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                            {Number(payslip.thuclinh).toLocaleString()}đ
                        </span>
                    </div>

                    {/* Logo bảo mật Soft UI góc */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '12px',
                        backgroundColor: '#f8fafc',
                        borderTop: '1px solid #f1f5f9',
                        fontSize: '11px',
                        color: '#94a3b8',
                        fontWeight: '600'
                    }}>
                        <UserCheck size={12} color="#10b981" /> Bản quyền bảo mật dữ liệu HRM K&N Corp. Mã hóa an toàn SSL.
                    </div>
                </div>
            )}
        </div>
    );
};

export default PhieuLuongNhanVien;
