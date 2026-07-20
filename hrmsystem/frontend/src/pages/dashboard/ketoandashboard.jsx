import React from 'react';

const KetoanDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Đơn Vị Tài Chính - Kế Toán Dashboard</h1>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '25px' }}>
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #fae8ff, #f5d0fe)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#86198f', margin: 0 }}>Chào mừng kế toán,</h3>
                    <p style={{ fontSize: '24px', fontWeight: '800', color: '#701a75', margin: '5px 0 15px 0' }}>
                        {user?.tendangnhap || 'Kế toán'}
                    </p>
                    <p style={{ fontSize: '14px', color: '#701a75', lineHeight: '1.6' }}>
                        Bạn có quyền quản lý quỹ tài chính, phân bổ KPI, kết toán lương tháng và phê duyệt tạm ứng lương cho nhân sự. Hãy chọn các danh mục tương ứng trên thanh Sidebar để bắt đầu làm việc.
                    </p>
                </div>
                
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#166534', margin: 0 }}>Quy trình kết toán lương & Khóa sổ</h3>
                    <ol style={{ fontSize: '14px', color: '#15803d', paddingLeft: '20px', marginTop: '10px', lineHeight: '1.8' }}>
                        <li>Tính lương tự động (Lưu trạng thái Nháp)</li>
                        <li>Rà soát điều chỉnh KPI / Truy lĩnh / Truy thu</li>
                        <li>Trình duyệt lên ban giám đốc (Chuyển Admin duyệt)</li>
                        <li>Admin ký duyệt và khóa sổ cứng dữ liệu tháng</li>
                    </ol>
                </div>
            </div>
        </div>
    );
};

export default KetoanDashboard;
