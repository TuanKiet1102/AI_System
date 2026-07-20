import React from 'react';

const QuanlyDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));

    const roleCode = user?.nhanvien?.chucvu?.machucvu || '';
    const title = roleCode === 'TP_HR' ? 'Quản Lý Nhân Sự - HR Dashboard' : 'Hệ Thống Điều Hành - Phòng Ban Dashboard';

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>{title}</h1>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '25px' }}>
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#92400e', margin: 0 }}>Chào mừng quản lý,</h3>
                    <p style={{ fontSize: '24px', fontWeight: '800', color: '#78350f', margin: '5px 0 15px 0' }}>
                        {user?.tendangnhap || 'Quản lý'}
                    </p>
                    <p style={{ fontSize: '14px', color: '#78350f', lineHeight: '1.6' }}>
                        Bạn có quyền hạn quản lý công, ca làm việc, phê duyệt đơn từ của nhân sự trong phòng ban trực thuộc. Hãy chọn các danh mục tương ứng trên thanh Sidebar để làm việc.
                    </p>
                </div>
                
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #e0f2fe, #bae6fd)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#0369a1', margin: 0 }}>Nhiệm vụ trọng tâm</h3>
                    <ul style={{ fontSize: '14px', color: '#0369a1', paddingLeft: '20px', marginTop: '10px', lineHeight: '1.8' }}>
                        <li>Theo dõi danh sách và thông tin nhân sự phòng ban</li>
                        <li>Xem lịch sử chấm công & Bảng công tháng chi tiết</li>
                        <li>Duyệt nhanh đơn xin nghỉ phép & đăng ký làm thêm giờ (OT)</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default QuanlyDashboard;
