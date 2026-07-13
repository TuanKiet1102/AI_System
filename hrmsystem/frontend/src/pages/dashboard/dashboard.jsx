import React from 'react';
import './dashboard.css'; // Nếu bạn muốn thêm style riêng

const Dashboard = () => {
    return (
        <div className="dashboard-content">
            <h1>Bảng điều khiển</h1>
            <div className="stats-container">
                <div className="stat-card">Tổng nhân viên: 150</div>
                <div className="stat-card">Phòng ban: 10</div>
                <div className="stat-card">Chờ duyệt: 5</div>
            </div>
        </div>
    );
};

export default Dashboard;