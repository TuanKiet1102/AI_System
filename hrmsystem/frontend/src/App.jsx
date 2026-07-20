import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login/login';
import MainLayout from './layouts/mainlayout';
import Dashboard from './pages/dashboard/dashboard';
import ProtectedRoute from './pages/components/protectedroute';

// Khối Nhân sự (Chữ thường viết liền)
import DanhSachNhanVien from './pages/nhansu/nhanvien';
import PhongBan from './pages/nhansu/phongban';
import ChucVu from './pages/nhansu/chucvu';

// Khối Công & Ca (Chữ thường viết liền)
import QuanLyChamCong from './pages/congca/quanlychamcong';
import BangCongThang from './pages/congca/bangcongthang';
import DuyetDonNghi from './pages/congca/duyetnghiphep';
import DuyetTangCa from './pages/congca/duyettangca';

// Khối Tài chính (Chữ thường viết liền)
import BangLuong from './pages/taichinh/tinhtoanluon';
import PheDuyetTamUng from './pages/taichinh/duyettamung';

// Khối Cấu hình (Chữ thường viết liền)
import CaLamViec from './pages/cauhinh/calamviecai';
import DinhMucThuongPhat from './pages/cauhinh/thuongphatot';
import BaoHiem from './pages/cauhinh/baohiemcong';
import NgayLe from './pages/cauhinh/cauhinhingayle';

// Khối Cá nhân (Chữ thường viết liền)
import LichSuCaNhan from './pages/canhan/lichsuchamcongcanhan';
import NhanvienDonNghi from './pages/canhan/donnghitangca';
import NhanvienTamUng from './pages/canhan/tamung';
import PhieuLuongNhanVien from './pages/canhan/phieuluongcanhan';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Bảo vệ toàn bộ hệ thống đăng nhập */}
        <Route element={<ProtectedRoute allowedRoles={['GD', 'TP_HR', 'TP', 'KT', 'NV']} />}>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />

            {/* Vùng Cá Nhân (Không dành cho GD) */}
            <Route element={<ProtectedRoute allowedRoles={['TP_HR', 'TP', 'KT', 'NV']} />}>
              <Route path="lichsucanhan" element={<LichSuCaNhan />} />
              <Route path="donnghi" element={<NhanvienDonNghi />} />
              <Route path="tamung" element={<NhanvienTamUng />} />
              <Route path="phieuluongcanhan" element={<PhieuLuongNhanVien />} />
            </Route>

            {/* Vùng Quản lý Nhân sự */}
            <Route element={<ProtectedRoute allowedRoles={['GD', 'TP_HR']} />}>
              <Route path="nhanvien" element={<DanhSachNhanVien />} />
              <Route path="phongban" element={<PhongBan />} />
              <Route path="chucvu" element={<ChucVu />} />
            </Route>

            {/* Vùng Quản lý Công & Tăng ca */}
            <Route element={<ProtectedRoute allowedRoles={['GD', 'TP_HR', 'KT']} />}>
              <Route path="bangcong" element={<BangCongThang />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={['GD', 'TP_HR', 'TP']} />}>
              <Route path="duyet/nghiphep" element={<DuyetDonNghi />} />
              <Route path="duyet/tangca" element={<DuyetTangCa />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={['GD', 'TP_HR', 'TP', 'KT']} />}>
              <Route path="lichsuchamcong" element={<QuanLyChamCong />} />
            </Route>

            {/* Vùng Quản lý Tài chính & Lương */}
            <Route element={<ProtectedRoute allowedRoles={['GD', 'KT']} />}>
              <Route path="luong" element={<BangLuong />} />
              <Route path="duyet/tamung" element={<PheDuyetTamUng />} />
            </Route>

            {/* Vùng Cấu hình Hệ thống */}
            <Route element={<ProtectedRoute allowedRoles={['GD']} />}>
              <Route path="cauhinh/calam" element={<CaLamViec />} />
              <Route path="cauhinh/thuongphat" element={<DinhMucThuongPhat />} />
              <Route path="cauhinh/baohiem" element={<BaoHiem />} />
              <Route path="cauhinh/ngayle" element={<NgayLe />} />
              <Route path="cauhinh" element={<Navigate to="/cauhinh/calam" replace />} />
            </Route>
          </Route>
        </Route>

        {/* Điều hướng mặc định */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;