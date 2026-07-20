import React from 'react';
import PhieuLuongNhanVien from '../canhan/phieuluongcanhan';

const NhanvienDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Tra Cứu Thông Tin - Nhân Viên Dashboard</h1>
            
            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', marginBottom: '25px' }}>
                <div style={{ flex: 1, minWidth: '300px', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#1e40af', margin: 0 }}>Chào mừng trở lại,</h3>
                    <p style={{ fontSize: '24px', fontWeight: '800', color: '#1e3a8a', margin: '5px 0 15px 0' }}>
                        {user?.tendangnhap || 'Nhân viên'}
                    </p>
                    <p style={{ fontSize: '14px', color: '#1e40af', lineHeight: '1.6' }}>
                        Chào mừng bạn đến với hệ thống quản trị nhân sự HRM K&N. Sử dụng thanh công cụ bên trái để nộp các đơn tạm ứng lương, đăng ký làm thêm giờ (OT), và đơn xin nghỉ phép.
                    </p>
                </div>
            </div>

            {/* Xem phiếu lương cá nhân */}
            <div style={{ marginTop: '20px' }}>
                <PhieuLuongNhanVien />
            </div>
        </div>
    );
};

export default NhanvienDashboard;
