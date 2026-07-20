import React from 'react';

const AdminDashboard = () => {
    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Ban Điều Hành - Admin Dashboard</h1>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#3730a3', margin: 0 }}>Vai trò của bạn</h3>
                    <p style={{ fontSize: '24px', fontWeight: '800', color: '#1e1b4b', margin: '10px 0 0 0' }}>Administrator</p>
                </div>
                <div style={{ flex: 1, minWidth: '250px', background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                    <h3 style={{ color: '#065f46', margin: 0 }}>Quyền kiểm soát</h3>
                    <p style={{ fontSize: '15px', color: '#047857', margin: '10px 0 0 0' }}>Toàn quyền cấu hình hệ thống, phê duyệt nhân sự, duyệt quỹ KPI và xem toàn bộ kết toán tiền lương.</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
