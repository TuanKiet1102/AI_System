import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login/login';
import MainLayout from './layouts/mainlayout';
import Dashboard from './pages/dashboard/dashboard';
import DanhSachNhanVien from './pages/nhanvien/danhsachnhanvien';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="nhanvien" element={<DanhSachNhanVien />} />
        </Route>

        
      </Routes>
    </Router>
  );
}

export default App;