import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Briefcase, Clock3 } from 'lucide-react';
import SidebarDropdown from '../../cncomponents/sosidebar';
import './sidebar.css';

const Sidebar = ({ collapsed }) => {
    const location = useLocation();
    const isQuanLyNhanSuActive = location.pathname.startsWith('/nhan-vien') || location.pathname.startsWith('/phong-ban');

    return (
        <div className={`thanhBen ${collapsed ? 'thuNho' : ''}`}>
            <nav className="danhMuc">
                <NavLink to="/dashboard" className={({ isActive }) => `nutMenu ${isActive ? 'activeMenu' : ''}`}>
                    <span className="iconMenu"><LayoutDashboard size={20} /></span>
                    <span className="chuMenu">Màn hình chính</span>
                </NavLink>

                <SidebarDropdown
                    title="Quản lý nhân sự"
                    icon={<Users size={20} />}
                    collapsed={collapsed}
                    active={isQuanLyNhanSuActive}
                >
                    <NavLink to="/nhanvien" className={({ isActive }) => `nutCon ${isActive ? 'activeSubMenu' : ''}`}>
                        <span className="iconNutCon"><Briefcase size={18} /></span>
                        <span>Nhân viên</span>
                    </NavLink>
                    <NavLink to="/phong-ban" className={({ isActive }) => `nutCon ${isActive ? 'activeSubMenu' : ''}`}>
                        <span className="iconNutCon"><FileText size={18} /></span>
                        <span>Phòng ban</span>
                    </NavLink>
                </SidebarDropdown>

                <NavLink to="/bang-cong" className={({ isActive }) => `nutMenu ${isActive ? 'activeMenu' : ''}`}>
                    <span className="iconMenu"><Clock3 size={20} /></span>
                    <span className="chuMenu">Bảng công</span>
                </NavLink>
            </nav>
        </div>
    );
};

export default Sidebar;