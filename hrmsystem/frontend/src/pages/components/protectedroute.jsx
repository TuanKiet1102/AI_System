import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
        return <Navigate to="/login" replace />;
    }

    try {
        const user = JSON.parse(userStr);
        const roleCode = user.nhanvien?.chucvu?.machucvu || (Number(user.vaitroid) === 1 ? 'GD' : '');

        if (allowedRoles && !allowedRoles.includes(roleCode)) {
            // Chuyển hướng về màn hình chính nếu không đủ quyền
            return <Navigate to="/dashboard" replace />;
        }

        return <Outlet />;
    } catch (err) {
        console.error("Lỗi xác thực người dùng trong ProtectedRoute:", err);
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
