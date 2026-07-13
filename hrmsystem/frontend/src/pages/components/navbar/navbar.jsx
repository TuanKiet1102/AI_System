import React, { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import './navbar.css';

const Navbar = ({ sidebarCollapsed, onToggleSidebar }) => {
  const [menuOpen, setMenuOpen] = useState(false);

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
            <div className="avatarLon">F</div>
            <span className="muiTenXuoi iconArrow">▾</span>
          </button>

          {menuOpen && (
            <div className="menuNguoiDung">
              <div className="dongAvatar">
                <div className="avatarLon">F</div>
                <div>
                  <div className="chuChao">Xin chào</div>
                  <div className="tenNhanVien">f+ tên nhân viên</div>
                </div>
              </div>
              <button className="nutTaiKhoan">
                <User size={18} />
                Tài khoản
              </button>
              <button className="nutDangXuat">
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
