import React, { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './navbar.css';

const Navbar = ({ sidebarCollapsed, onToggleSidebar }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Đọc thông tin tài khoản đăng nhập
  const user = JSON.parse(localStorage.getItem('user'));
  const userName = user ? user.tendangnhap : 'Người dùng';
  const displayLetter = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="thanhDieuHuong">
      <div className="thanhTrai">
        <button className="nutMenuThanh" onClick={onToggleSidebar}>
          ☰
        </button>
        <div className="nhomLogo">
          <div className="hinhLogo">
            <img src="/logo/kn.jpg" alt="K&N Logo" />
          </div>
          <div className="tenCongTy">Công Ty K&N</div>
        </div>
      </div>

      <div className="thanhPhai">
        <div className="hanhDong">
          <button
            type="button"
            className="khungAvatar"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <div className="hinhdaidienlon">{displayLetter}</div>
            <span className="muiTenXuoi bieutongmuitenavatar">▾</span>
          </button>

          {menuOpen && (
            <div className="menuNguoiDung">
              <div className="dongAvatar">
                <div className="hinhdaidienlon">{displayLetter}</div>
                <div>
                  <div className="chuChao">Xin chào</div>
                  <div className="tenNhanVien">{userName}</div>
                </div>
              </div>
              <button className="nutTaiKhoan">
                <User size={18} />
                Tài khoản
              </button>
              <button className="nutDangXuat" onClick={handleLogout}>
                <LogOut size={18} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
