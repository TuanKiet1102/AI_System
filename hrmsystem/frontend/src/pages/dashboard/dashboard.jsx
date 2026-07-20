import React from 'react';
import AdminDashboard from './admindashboard';
import QuanlyDashboard from './quanlydashboard';
import KetoanDashboard from './ketoandashboard';
import NhanvienDashboard from './nhanviendashboard';
import './dashboard.css';

const Dashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const vaitroid = user ? Number(user.vaitroid) : 4; // Mặc định là nhân viên (4) nếu chưa login

    switch (vaitroid) {
        case 1:
            return <AdminDashboard />;
        case 2:
            return <QuanlyDashboard />;
        case 3:
            return <KetoanDashboard />;
        case 4:
        default:
            return <NhanvienDashboard />;
    }
};

export default Dashboard;
