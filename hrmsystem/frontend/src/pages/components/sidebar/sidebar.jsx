import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Briefcase, Clock3, Award, CalendarClock, Settings, Coins, Wallet, Landmark } from 'lucide-react';
import SidebarDropdown from '../../cncomponents/sosidebar';
import './sidebar.css';

const Sidebar = ({ collapsed, onExpandSidebar }) => {
    const location = useLocation();
    
    const user = JSON.parse(localStorage.getItem('user'));
    const roleCode = user?.nhanvien?.chucvu?.machucvu || (Number(user?.vaitroid) === 1 ? 'GD' : 'NV');

    // Trạng thái active của các dropdown menu nhóm
    const isQuanLyNhanSuActive = location.pathname.startsWith('/nhanvien') || location.pathname.startsWith('/phongban') || location.pathname.startsWith('/chucvu');
    const isQuanLyCongActive = location.pathname.startsWith('/lichsuchamcong') || location.pathname.startsWith('/bangcong') || location.pathname.startsWith('/duyet/nghiphep') || location.pathname.startsWith('/duyet/tangca');
    const isTaiChinhActive = location.pathname.startsWith('/luong') || location.pathname.startsWith('/duyet/tamung');
    const isDeXuatActive = location.pathname.startsWith('/tamung') || location.pathname.startsWith('/donnghi') || location.pathname.startsWith('/phieuluongcanhan') || location.pathname.startsWith('/lichsucanhan');
    const isCauHinhActive = location.pathname.startsWith('/cauhinh');

    return (
        <div className={`thanhBen ${collapsed ? 'thuNho' : ''}`}>
            <nav className="danhMuc">
                {/* 1. Màn hình chính */}
                <NavLink to="/dashboard" className={({ isActive }) => `nutMenu ${isActive ? 'menuhoatdong' : ''}`}>
                    <span className="bieutuongmenu"><LayoutDashboard size={20} /></span>
                    <span className="chuMenu">Màn hình chính</span>
                </NavLink>

                {/* 2. Khối Quản lý nhân sự (GD, TP_HR) */}
                {(roleCode === 'GD' || roleCode === 'TP_HR') && (
                    <SidebarDropdown
                        title="Quản lý nhân sự"
                        icon={<Users size={20} />}
                        collapsed={collapsed}
                        active={isQuanLyNhanSuActive}
                        onExpandSidebar={onExpandSidebar}
                    >
                        <NavLink to="/nhanvien" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Briefcase size={18} /></span>
                            <span>Nhân viên</span>
                        </NavLink>
                        <NavLink to="/phongban" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><FileText size={18} /></span>
                            <span>Phòng ban</span>
                        </NavLink>
                        <NavLink to="/chucvu" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Award size={18} /></span>
                            <span>Chức vụ</span>
                        </NavLink>
                    </SidebarDropdown>
                )}

                {/* 3. Khối Công & ca (GD, TP_HR, TP, KT) */}
                {(roleCode === 'GD' || roleCode === 'TP_HR' || roleCode === 'TP' || roleCode === 'KT') && (
                    <SidebarDropdown
                        title={roleCode === 'TP' ? "Quản lý công & ca PB" : "Quản lý công & ca"}
                        icon={<CalendarClock size={20} />}
                        collapsed={collapsed}
                        active={isQuanLyCongActive}
                        onExpandSidebar={onExpandSidebar}
                    >
                        <NavLink to="/lichsuchamcong" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Clock3 size={18} /></span>
                            <span>{roleCode === 'TP' ? "Chấm Công Phòng Ban" : "Chấm Công Toàn C.Ty"}</span>
                        </NavLink>
                        {(roleCode === 'GD' || roleCode === 'TP_HR' || roleCode === 'KT') && (
                            <NavLink to="/bangcong" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                                <span className="bieutuongcon"><FileText size={18} /></span>
                                <span>Bảng công tháng</span>
                            </NavLink>
                        )}
                        {(roleCode === 'GD' || roleCode === 'TP_HR' || roleCode === 'TP') && (
                            <NavLink to="/duyet/nghiphep" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                                <span className="bieutuongcon"><FileText size={18} /></span>
                                <span>Duyệt nghỉ phép</span>
                            </NavLink>
                        )}
                        {(roleCode === 'GD' || roleCode === 'TP_HR' || roleCode === 'TP') && (
                            <NavLink to="/duyet/tangca" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                                <span className="bieutuongcon"><CalendarClock size={18} /></span>
                                <span>Duyệt tăng ca</span>
                            </NavLink>
                        )}
                    </SidebarDropdown>
                )}

                {/* 4. Khối Quản lý tài chính (GD, KT) */}
                {(roleCode === 'GD' || roleCode === 'KT') && (
                    <SidebarDropdown
                        title="Quản lý tài chính"
                        icon={<Coins size={20} />}
                        collapsed={collapsed}
                        active={isTaiChinhActive}
                        onExpandSidebar={onExpandSidebar}
                    >
                        <NavLink to="/luong" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Coins size={18} /></span>
                            <span>Tính toán lương</span>
                        </NavLink>
                        <NavLink to="/duyet/tamung" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Wallet size={18} /></span>
                            <span>Duyệt tạm ứng</span>
                        </NavLink>
                    </SidebarDropdown>
                )}

                {/* 5. Khối Cấu hình hệ thống (GD) */}
                {roleCode === 'GD' && (
                    <SidebarDropdown
                        title="Cấu hình hệ thống"
                        icon={<Settings size={20} />}
                        collapsed={collapsed}
                        active={isCauHinhActive}
                        onExpandSidebar={onExpandSidebar}
                    >
                        <NavLink to="/cauhinh/calam" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Clock3 size={18} /></span>
                            <span>Ca làm việc & AI</span>
                        </NavLink>
                        <NavLink to="/cauhinh/thuongphat" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Award size={18} /></span>
                            <span>Thưởng phạt & OT</span>
                        </NavLink>
                        <NavLink to="/cauhinh/baohiem" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><FileText size={18} /></span>
                            <span>Bảo hiểm & Công</span>
                        </NavLink>
                        <NavLink to="/cauhinh/ngayle" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><CalendarClock size={18} /></span>
                            <span>Cấu hình ngày lễ</span>
                        </NavLink>
                    </SidebarDropdown>
                )}

                {/* 6. Khối Cá nhân (Ẩn hoàn toàn đối với GD) */}
                {roleCode !== 'GD' && (
                    <SidebarDropdown
                        title="Cá nhân"
                        icon={<Wallet size={20} />}
                        collapsed={collapsed}
                        active={isDeXuatActive}
                        onExpandSidebar={onExpandSidebar}
                    >
                        <NavLink to="/lichsucanhan" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Clock3 size={18} /></span>
                            <span>Lịch sử cá nhân</span>
                        </NavLink>
                        <NavLink to="/tamung" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><Landmark size={18} /></span>
                            <span>Đăng ký tạm ứng</span>
                        </NavLink>
                        <NavLink to="/donnghi" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><FileText size={18} /></span>
                            <span>Đơn nghỉ & Tăng ca</span>
                        </NavLink>
                        <NavLink to="/phieuluongcanhan" className={({ isActive }) => `nutCon ${isActive ? 'menuconhoatdong' : ''}`}>
                            <span className="bieutuongcon"><FileText size={18} /></span>
                            <span>Phiếu lương cá nhân</span>
                        </NavLink>
                    </SidebarDropdown>
                )}
            </nav>
        </div>
    );
};

export default Sidebar;