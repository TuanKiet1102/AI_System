import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../chamcong/bangcong.css';
import { exportBangLuongToExcel, exportAuditReportToExcel, exportExceptionReportToExcel } from '../../utils/xuatexcel';
import { dinhDangTien } from '../../utils/dinhdanghienthi';
import PhanTrang from '../cncomponents/phantrang';
import PhanBoKpiModal from './phanbokpimodal';
import DuyetKpiModal from './duyetkpimodal';

const BangLuongThang = () => {
    const [danhSachLuong, setDanhSachLuong] = useState([]);
    const [thang, setThang] = useState(7);
    const [nam, setNam] = useState(2026);
    const [dangXuLy, setDangXuLy] = useState(false);

    const [cheDoDoiSoat, setCheDoDoiSoat] = useState(false);
    const [danhSachDoiSoat, setDanhSachDoiSoat] = useState([]);
    const [dangTaiDoiSoat, setDangTaiDoiSoat] = useState(false);

    const [trangHienTaiLuong, setTrangHienTaiLuong] = useState(1);
    const [trangHienTaiDoiSoat, setTrangHienTaiDoiSoat] = useState(1);
    const dongMoiTrang = 10;

    const chiSoCuoiLuong = trangHienTaiLuong * dongMoiTrang;
    const chiSoDauLuong = chiSoCuoiLuong - dongMoiTrang;
    const duLieuTrangLuong = danhSachLuong.slice(chiSoDauLuong, chiSoCuoiLuong);
    const tongSoTrangLuong = Math.ceil(danhSachLuong.length / dongMoiTrang) || 1;

    const chiSoCuoiDoiSoat = trangHienTaiDoiSoat * dongMoiTrang;
    const chiSoDauDoiSoat = chiSoCuoiDoiSoat - dongMoiTrang;
    const duLieuTrangDoiSoat = danhSachDoiSoat.slice(chiSoDauDoiSoat, chiSoCuoiDoiSoat);
    const tongSoTrangDoiSoat = Math.ceil(danhSachDoiSoat.length / dongMoiTrang) || 1;

    const taiDoiSoat = async () => {
        setDangTaiDoiSoat(true);
        try {
            const res = await axios.get(`http://127.0.0.1:8000/api/bangluong/xuat-doi-soat`, {
                params: { thang, nam }
            });
            setDanhSachDoiSoat(res.data);
        } catch (err) {
            console.error("Lỗi tải báo cáo đối soát lương", err);
        } finally {
            setDangTaiDoiSoat(false);
        }
    };

    const handleXuatDoiSoatExcel = () => {
        if (danhSachDoiSoat.length === 0) {
            alert("Chưa có dữ liệu đối soát để xuất!");
            return;
        }
        exportAuditReportToExcel(danhSachDoiSoat, thang, nam);
    };

    const handleXuatExceptionReportExcel = () => {
        if (danhSachDoiSoat.length === 0) {
            alert("Chưa có dữ liệu đối soát để xuất báo cáo đối chiếu chéo!");
            return;
        }
        exportExceptionReportToExcel(danhSachDoiSoat, thang, nam);
    };

    // States cho phân bổ KPI
    const [showKpiModal, setShowKpiModal] = useState(false);
    const [kpiTongQuy, setKpiTongQuy] = useState(0);
    const [kpiPhongBanId, setKpiPhongBanId] = useState('');
    const [kpiNhanViens, setKpiNhanViens] = useState([]);
    const [kpiDistribution, setKpiDistribution] = useState({});
    const [kpiReasons, setKpiReasons] = useState({});
    const [danhSachPhongBan, setDanhSachPhongBan] = useState([]);

    // States cho Admin phê duyệt hàng loạt
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [approvalPhongBanId, setApprovalPhongBanId] = useState('');
    const [danhSachKpiChoDuyet, setDanhSachKpiChoDuyet] = useState([]);

    // Kiểm tra tài khoản đăng nhập là Admin
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user && Number(user.vaitroid) === 1;

    const taiKpiChoDuyet = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/dieuchinhluong/danh-sach-cho-duyet', {
                params: { thang, nam, phongbanid: approvalPhongBanId }
            });
            setDanhSachKpiChoDuyet(res.data);
        } catch (err) {
            console.error("Lỗi tải danh sách KPI chờ duyệt", err);
        }
    };

    const taiBangLuong = async () => {
        try {
            const res = await axios.get(`http://127.0.0.1:8000/api/bangluong/tonghop`, { 
                params: { thang, nam, vaitroid: user?.vaitroid } 
            });
            setDanhSachLuong(res.data);
        } catch (err) { 
            console.error("Lỗi tải dữ liệu bảng lương", err); 
        }
    };

    const trangThaiBangLuong = danhSachLuong.length > 0 ? danhSachLuong[0].trangthai : 'Nhap';
    const isDaChot = trangThaiBangLuong === 'DaChot';

    const chayTinhLuong = async () => {
        if (isDaChot) {
            alert("Bảng lương tháng này đã khóa sổ, không thể tính toán lại!");
            return;
        }
        setDangXuLy(true);
        try {
            await axios.post(`http://127.0.0.1:8000/api/bangluong/tinh-toan`, { thang, nam });
            alert("Bộ máy kết toán tự động đã xuất bảng lương nháp thành công!");
            taiBangLuong();
        } catch (err) { 
            alert(err?.response?.data?.message || "Kết toán bảng lương thất bại, vui lòng kiểm tra lại data."); 
        } finally {
            setDangXuLy(false);
        }
    };

    const trinhDuyetBangLuong = async () => {
        if (!window.confirm("Bạn có chắc chắn muốn trình duyệt bảng lương tháng này lên Admin?")) return;
        try {
            const res = await axios.post(`http://127.0.0.1:8000/api/bangluong/trinh-duyet`, { thang, nam });
            alert(res.data.message);
            taiBangLuong();
        } catch (err) {
            alert(err?.response?.data?.message || "Trình duyệt bảng lương thất bại.");
        }
    };

    const pheDuyetVaKhoaSoBangLuong = async () => {
        if (!window.confirm("⚠️ CẢNH BÁO CỨNG: Phê duyệt & Khóa sổ bảng lương sẽ đóng băng toàn bộ đơn từ, bảng công và check-in/out của tháng này sang chế độ chỉ đọc. Bạn có chắc chắn muốn tiếp tục?")) return;
        try {
            const res = await axios.post(`http://127.0.0.1:8000/api/bangluong/khoa-so`, { thang, nam });
            alert(res.data.message);
            taiBangLuong();
        } catch (err) {
            alert(err?.response?.data?.message || "Phê duyệt & khóa sổ thất bại.");
        }
    };

    const handleXuatExcel = () => {
        if (danhSachLuong.length === 0) {
            alert("Chưa có dữ liệu lương để xuất!");
            return;
        }
        exportBangLuongToExcel(danhSachLuong, thang, nam);
    };

    // Tải danh sách phòng ban
    useEffect(() => {
        const fetchPhongBan = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:8000/api/phongban');
                setDanhSachPhongBan(res.data);
            } catch (err) {
                console.error("Lỗi fetch phòng ban", err);
            }
        };
        fetchPhongBan();
    }, []);

    useEffect(() => {
        taiBangLuong();
        if (cheDoDoiSoat) {
            taiDoiSoat();
        }
        setTrangHienTaiLuong(1);
        setTrangHienTaiDoiSoat(1);
    }, [thang, nam, cheDoDoiSoat]);

    useEffect(() => {
        if (showApprovalModal) {
            taiKpiChoDuyet();
        }
    }, [showApprovalModal, approvalPhongBanId, thang, nam]);

    // Xử lý thay đổi phòng ban khi phân bổ KPI
    const handleKpiPhongBanChange = async (pbId) => {
        setKpiPhongBanId(pbId);
        if (!pbId) {
            setKpiNhanViens([]);
            return;
        }
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/nhanvien', {
                params: { phongbanid: pbId }
            });
            setKpiNhanViens(res.data);
            
            // Khởi tạo giá trị ban đầu
            const initialDist = {};
            const initialReasons = {};
            res.data.forEach(nv => {
                initialDist[nv.id] = 0;
                initialReasons[nv.id] = '';
            });
            setKpiDistribution(initialDist);
            setKpiReasons(initialReasons);
        } catch (err) {
            console.error("Lỗi fetch nhân viên theo phòng ban", err);
        }
    };

    const handleKpiTongQuyChange = (value) => {
        const val = Number(value) || 0;
        setKpiTongQuy(val);
    };

    const handleKpiDistValueChange = (nvId, value) => {
        setKpiDistribution(prev => ({
            ...prev,
            [nvId]: value
        }));
    };

    const handleKpiReasonChange = (nvId, value) => {
        setKpiReasons(prev => ({
            ...prev,
            [nvId]: value
        }));
    };

    const chiaDeuKpi = () => {
        if (kpiNhanViens.length === 0 || kpiTongQuy <= 0) return;
        const average = Math.floor(kpiTongQuy / kpiNhanViens.length);
        const newDist = {};
        kpiNhanViens.forEach(nv => {
            newDist[nv.id] = average;
        });
        setKpiDistribution(newDist);
    };

    const sumDistribution = Object.values(kpiDistribution).reduce((a, b) => a + b, 0);
    const kpiConLai = kpiTongQuy - sumDistribution;

    const guiDeXuatKpi = async () => {
        if (isDaChot) {
            alert("Bảng lương đã khóa sổ, không thể phân bổ KPI!");
            return;
        }
        if (!kpiPhongBanId) {
            alert("Vui lòng chọn phòng ban!");
            return;
        }
        if (kpiTongQuy <= 0) {
            alert("Vui lòng nhập tổng quỹ thưởng!");
            return;
        }

        const phanBoPayload = kpiNhanViens.map(nv => ({
            nhanvienid: nv.id,
            sotien: kpiDistribution[nv.id] || 0,
            lydo: kpiReasons[nv.id] || `Thưởng KPI tháng ${thang}/${nam}`
        }));

        try {
            await axios.post('http://127.0.0.1:8000/api/dieuchinhluong/phan-bo-kpi', {
                thang,
                nam,
                phongbanid: Number(kpiPhongBanId),
                tong_quy: kpiTongQuy,
                phan_bo: phanBoPayload
            });
            alert("Gửi đề xuất phân bổ quỹ thưởng KPI thành công!");
            setShowKpiModal(false);
            taiBangLuong();
        } catch (err) {
            alert(err?.response?.data?.message || "Gửi đề xuất phân bổ KPI thất bại!");
        }
    };

    const thucHienDuyetKpi = async () => {
        if (isDaChot) {
            alert("Bảng lương đã khóa sổ, không thể duyệt KPI!");
            return;
        }
        if (!approvalPhongBanId) {
            alert("Vui lòng chọn phòng ban phê duyệt!");
            return;
        }
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/dieuchinhluong/duyet-kpi-hang-loat', {
                thang,
                nam,
                phongbanid: Number(approvalPhongBanId)
            });
            alert(res.data.message);
            setShowApprovalModal(false);
            // Sau khi duyệt, kích hoạt tính toán lại lương để ghi nhận tiền thưởng đã phê duyệt
            await chayTinhLuong();
        } catch (err) {
            alert(err?.response?.data?.message || "Phê duyệt thưởng KPI thất bại!");
        }
    };

    return (
        <div className="card-bangcong-container">
            {isDaChot && (
                <div style={{ backgroundColor: '#fee2e2', borderLeft: '4px solid #ef4444', color: '#991b1b', padding: '12px', borderRadius: '6px', marginBottom: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>⚠️ Bảng lương tháng {thang}/{nam} đã được KHÓA SỔ. Toàn bộ thông tin chấm công, đơn từ nghỉ phép, tăng ca, tạm ứng của kỳ này đã được chuyển sang trạng thái đọc cứng (chỉ xem).</span>
                </div>
            )}

            <div className="header-tuychon">
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, color: '#0f172a' }}>Kết Toán Bảng Lương Nhân Sự</h2>
                    <span className="nhantrangthai" style={{
                        backgroundColor: 
                            trangThaiBangLuong === 'Nhap' ? '#f1f5f9' : 
                            trangThaiBangLuong === 'ChoAdminDuyet' ? '#fef9e7' : 
                            trangThaiBangLuong === 'DaChot' ? '#dcfce7' : '',
                        color: 
                            trangThaiBangLuong === 'Nhap' ? '#475569' : 
                            trangThaiBangLuong === 'ChoAdminDuyet' ? '#d97706' : 
                            trangThaiBangLuong === 'DaChot' ? '#15803d' : '',
                        fontWeight: '700',
                        fontSize: '13px'
                    }}>
                        {trangThaiBangLuong === 'Nhap' ? 'Bản nháp' : 
                         trangThaiBangLuong === 'ChoAdminDuyet' ? 'Chờ Admin duyệt' : 'Đã chốt (Khóa sổ) 🔒'}
                    </span>
                </div>
                
                <div className="thanh-bo-loc">
                    <select value={thang} onChange={e => setThang(Number(e.target.value))}>
                        {Array.from({ length: 12 }, (_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
                    </select>
                    <select value={nam} onChange={e => setNam(Number(e.target.value))} style={{ marginLeft: '8px' }}>
                        {Array.from({ length: 5 }, (_, i) => <option key={2024+i} value={2024+i}>Năm {2024+i}</option>)}
                    </select>
                    
                    <button 
                        className={`btn-action-outline`}
                        onClick={() => setCheDoDoiSoat(!cheDoDoiSoat)}
                        style={{ marginLeft: '12px', backgroundColor: cheDoDoiSoat ? '#475569' : '', color: cheDoDoiSoat ? '#fff' : '', borderColor: '#475569' }}
                    >
                        {cheDoDoiSoat ? 'Xem bảng tổng hợp' : 'Đối soát chi tiết'}
                    </button>
                    
                    <button 
                        className="btn-action-outline" 
                        onClick={chayTinhLuong} 
                        disabled={dangXuLy || isDaChot}
                        style={{ marginLeft: '8px', opacity: isDaChot ? 0.5 : 1 }}
                    >
                        {dangXuLy ? 'Đang kết toán...' : 'Kích hoạt tính lương'}
                    </button>
                    
                    <button 
                        className="btn-action-outline" 
                        onClick={() => setShowKpiModal(true)}
                        disabled={isDaChot}
                        style={{ marginLeft: '8px', borderColor: '#818cf8', color: '#4f46e5', opacity: isDaChot ? 0.5 : 1 }}
                    >
                        Phân bổ KPI
                    </button>

                    {isAdmin && (
                        <button 
                            className="btn-action-primary" 
                            onClick={() => setShowApprovalModal(true)}
                            disabled={isDaChot}
                            style={{ marginLeft: '8px', backgroundColor: '#a7f3d0', borderColor: '#86efac', color: '#065f46', opacity: isDaChot ? 0.5 : 1 }}
                        >
                            Phê duyệt thưởng KPI
                        </button>
                    )}

                    {/* Nút Trình duyệt bảng lương dành riêng cho Kế toán (vaitroid = 3) */}
                    {trangThaiBangLuong === 'Nhap' && Number(user.vaitroid) === 3 && (
                        <button 
                            className="btn-action-primary"
                            onClick={trinhDuyetBangLuong}
                            style={{ marginLeft: '8px', backgroundColor: '#fde047', borderColor: '#eab308', color: '#854d0e' }}
                        >
                            Trình duyệt
                        </button>
                    )}

                    {/* Nút Phê duyệt & Khóa sổ bảng lương dành riêng cho Admin tối cao */}
                    {trangThaiBangLuong === 'ChoAdminDuyet' && isAdmin && (
                        <button 
                            className="btn-action-primary"
                            onClick={pheDuyetVaKhoaSoBangLuong}
                            style={{ marginLeft: '8px', backgroundColor: '#4f46e5', borderColor: '#4338ca', color: '#ffffff' }}
                        >
                            Phê duyệt & Khóa sổ
                        </button>
                    )}

                    {cheDoDoiSoat ? (
                        <>
                        <button className="btn-action-primary" onClick={handleXuatDoiSoatExcel} style={{ marginLeft: '8px', backgroundColor: '#059669', borderColor: '#059669', color: '#fff' }}>
                            Tải file Excel đối soát
                        </button>
                        <button className="btn-action-primary" onClick={handleXuatExceptionReportExcel} style={{ marginLeft: '8px', backgroundColor: '#dc2626', borderColor: '#dc2626', color: '#fff' }}>
                            Báo cáo đối chiếu chéo (Exception)
                        </button>
                        <button className="btn-action-primary" onClick={() => window.open(`http://127.0.0.1:8000/api/bangluong/xuat-doi-soat-excel?thang=${thang}&nam=${nam}`)} style={{ marginLeft: '8px', backgroundColor: '#0284c7', borderColor: '#0284c7', color: '#fff' }}>
                            Xuất đối soát Server (.csv)
                        </button>
                        </>
                    ) : (
                        <button className="btn-action-primary" onClick={handleXuatExcel} style={{ marginLeft: '8px' }}>
                            Kết xuất Excel tổng
                        </button>
                    )}
                </div>
            </div>

            {cheDoDoiSoat ? (
                /* PHẦN BÁO CÁO ĐỐI SOÁT CHI TIẾT LƯƠNG */
                <>
                <div className="khung-cuon-bang" style={{ overflowX: 'auto' }}>
                    <table className="grid-bangcong" style={{ minWidth: '3300px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc' }}>
                                <th colSpan="3" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#e2e8f0', color: '#1e293b', fontWeight: 'bold' }}>1. Thông tin cơ bản</th>
                                <th colSpan="2" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#f1f5f9', color: '#1e293b', fontWeight: 'bold' }}>2. Quy đổi đơn giá</th>
                                <th colSpan="6" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#e2e8f0', color: '#1e293b', fontWeight: 'bold' }}>3. Ngày công & Chấm công</th>
                                <th colSpan="8" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#f1f5f9', color: '#1e293b', fontWeight: 'bold' }}>4. Tăng ca (OT)</th>
                                <th colSpan="2" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#e2e8f0', color: '#1e293b', fontWeight: 'bold' }}>5. Điều chỉnh tăng</th>
                                <th colSpan="6" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#fef2f2', color: '#991b1b', fontWeight: 'bold' }}>6. Các khoản giảm trừ / khấu trừ</th>
                                <th colSpan="3" style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'center', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 'bold' }}>7. Thực nhận & Biên an toàn</th>
                            </tr>
                            <tr>
                                <th>Mã nhân viên</th>
                                <th>Họ và tên</th>
                                <th>Phòng ban</th>
                                
                                <th>Lương cơ bản</th>
                                <th>Hệ số bậc lương</th>
                                
                                <th>Đơn giá công ngày</th>
                                <th>Đơn giá công giờ</th>
                                
                                <th>Ngày công chuẩn</th>
                                <th>Ngày công thực tế</th>
                                <th>Ngày nghỉ phép năm</th>
                                <th>Ngày nghỉ Lễ/Tết</th>
                                <th>Tổng ngày tính lương</th>
                                <th>Tổng tiền công ngày</th>
                                
                                <th>Giờ làm thêm ngày thường</th>
                                <th>Tiền làm thêm ngày thường</th>
                                <th>Giờ làm thêm Chủ Nhật</th>
                                <th>Tiền làm thêm Chủ Nhật</th>
                                <th>Giờ làm thêm Ngày Lễ</th>
                                <th>Tiền làm thêm Ngày Lễ</th>
                                <th>Tổng tiền làm thêm giờ</th>
                                
                                <th>Thưởng & Điều chỉnh tăng</th>
                                <th>Tổng thu nhập (Gross)</th>
                                
                                <th>Phút đi muộn/về sớm</th>
                                <th>Trừ đi muộn, về sớm</th>
                                <th>Khấu trừ bảo hiểm (10.5%)</th>
                                <th>Tạm ứng trong tháng</th>
                                <th>Phạt & Khấu trừ giảm</th>
                                <th>Tổng các khoản giảm trừ</th>
                                
                                <th>Thực lĩnh nháp</th>
                                <th style={{ backgroundColor: '#dcfce7', color: '#15803d', fontWeight: '800' }}>Thực lĩnh cuối tháng</th>
                                <th>Nợ gối đầu chuyển tháng sau</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dangTaiDoiSoat ? (
                                <tr>
                                    <td colSpan="31" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                                        Đang tải và phân tích dữ liệu đối soát bảng lương...
                                    </td>
                                </tr>
                            ) : danhSachDoiSoat.length === 0 ? (
                                <tr>
                                    <td colSpan="31" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                                        Không có dữ liệu đối soát lương trong tháng này.
                                    </td>
                                </tr>
                            ) : (
                                duLieuTrangDoiSoat.map(r => (
                                    <tr key={r.maNhanvien}>
                                        <td><strong>{r.maNhanvien}</strong></td>
                                        <td><strong>{r.hoTen}</strong></td>
                                        <td>{r.tenPhongBan}</td>
                                        
                                        <td>{dinhDangTien(r.luongCoban)}</td>
                                        <td>x{r.heSoLuong}</td>
                                        
                                        <td>{dinhDangTien(r.luongNgay)}</td>
                                        <td>{dinhDangTien(r.luongGio)}</td>
                                        
                                        <td>{r.ngayCongChuan}</td>
                                        <td>{r.ngayDiLamThucTe}</td>
                                        <td>{r.ngayNghiPhep}</td>
                                        <td>{r.ngayNghiLe}</td>
                                        <td style={{ fontWeight: '600' }}>{r.tongNgayTinhLuong}</td>
                                        <td>{dinhDangTien(r.tienNgayCong)}</td>
                                        
                                        <td>{r.tangcangaythuong}h</td>
                                        <td>{dinhDangTien(r.tientangcangaythuong)}</td>
                                        <td>{r.tangcachunhat}h</td>
                                        <td>{dinhDangTien(r.tientangcachunhat)}</td>
                                        <td>{r.tangcangayle}h</td>
                                        <td>{dinhDangTien(r.tientangcangayle)}</td>
                                        <td style={{ fontWeight: '600' }}>{dinhDangTien(r.tientangca)}</td>
                                        
                                        <td style={{ color: '#16a34a' }}>+{dinhDangTien(r.thucThuongKPI)}</td>
                                        <td style={{ fontWeight: '600', color: '#1e293b' }}>{dinhDangTien(r.tongThuNhapGross)}</td>
                                        
                                        <td>{r.tongPhutTreSom} phút</td>
                                        <td style={{ color: '#dc2626' }}>-{dinhDangTien(r.giamtruThoigian)}</td>
                                        <td>-{dinhDangTien(r.tienBaohiem)}</td>
                                        <td>-{dinhDangTien(r.khautruTamung)}</td>
                                        <td>-{dinhDangTien(r.tienTruyThu)}</td>
                                        <td style={{ fontWeight: '600', color: '#dc2626' }}>-{dinhDangTien(r.tongCacKhoanGiamTru)}</td>
                                        
                                        <td style={{ color: r.thucLinhNhaphienTai < 0 ? '#dc2626' : '#1e293b' }}>
                                            {dinhDangTien(r.thucLinhNhaphienTai)}
                                        </td>
                                        <td style={{ backgroundColor: '#f0fdf4', fontWeight: '800', color: '#166534', fontSize: '14px' }}>
                                            {dinhDangTien(r.thucLinhChinhThuc)}
                                        </td>
                                        <td style={{ color: r.noGoiDauThangSau > 0 ? '#dc2626' : '#64748b', fontWeight: r.noGoiDauThangSau > 0 ? '600' : 'normal' }}>
                                            {Math.round(r.noGoiDauThangSau).toLocaleString()}đ
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <PhanTrang
                    trangHienTai={trangHienTaiDoiSoat}
                    tongSoTrang={tongSoTrangDoiSoat}
                    onTrangChange={setTrangHienTaiDoiSoat}
                />
                </>
            ) : (
                /* PHẦN LƯỚI BẢNG TÍNH LƯƠNG TỰ ĐỘNG */
                <>
                <div className="khung-cuon-bang">
                    <table className="grid-bangcong">
                        <thead>
                            <tr>
                                <th>Mã NV</th>
                                <th>Họ Tên</th>
                                <th>Mức Lương CB</th>
                                <th>Hệ Số Bậc</th>
                                <th>Lương Ngày Công</th>
                                <th>Tăng Ca (OT)</th>
                                <th>Thưởng & Điều chỉnh tăng</th>
                                <th style={{ backgroundColor: '#fef2f2', color: '#991b1b' }}>Khấu Trừ Thiếu Giờ</th>
                                <th>Khấu Trừ BH</th>
                                <th>Tạm Ứng Khoản</th>
                                <th>Phạt & Khấu trừ giảm</th>
                                <th style={{ backgroundColor: '#f0fdf4', color: '#166534', fontWeight: '800' }}>Thực Lĩnh Cuối Tháng</th>
                            </tr>
                        </thead>
                        <tbody>
                            {duLieuTrangLuong.map(bl => (
                                <tr key={bl.id}>
                                    <td><strong>{bl.manhanvien}</strong></td>
                                    <td><strong>{bl.hoten}</strong></td>
                                    <td>{Number(bl.luongcoban).toLocaleString()}đ</td>
                                    <td>
                                        <span style={{ background: '#f8fafc', padding: '2px 6px', borderRadius: '4px', fontWeight: '600', color: '#475569' }}>
                                            x{bl.hesoluong}
                                        </span>
                                    </td>
                                    <td>{Number(bl.tienngaycong).toLocaleString()}đ</td>
                                    <td style={{ color: '#b45309', fontWeight: '600' }}>
                                        +{Number(bl.tientangca).toLocaleString()}đ
                                    </td>
                                    <td style={{ color: '#16a34a', fontWeight: '600' }}>
                                        +{Number(bl.truylinh || 0).toLocaleString()}đ
                                    </td>
                                    <td style={{ backgroundColor: '#fef2f2', color: '#ef4444', fontWeight: '600' }}>
                                        -{Number(bl.giamtruthoigian).toLocaleString()}đ
                                    </td>
                                    <td style={{ color: '#475569' }}>-{Number(bl.tienbaohiem).toLocaleString()}đ</td>
                                    <td style={{ color: '#475569' }}>-{Number(bl.khautrutamung).toLocaleString()}đ</td>
                                    <td style={{ color: '#dc2626', fontWeight: '600' }}>
                                        -{Number(bl.truythu || 0).toLocaleString()}đ
                                    </td>
                                    <td style={{ backgroundColor: '#f0fdf4', fontWeight: '800', color: '#166534', fontSize: '14px' }}>
                                        {Number(bl.thuclinh).toLocaleString()}đ
                                    </td>
                                </tr>
                            ))}
                            {danhSachLuong.length === 0 && (
                                <tr>
                                    <td colSpan="10" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                                        Chưa có dữ liệu lương. Vui lòng bấm kích hoạt tính lương để bộ máy chạy toán.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <PhanTrang
                    trangHienTai={trangHienTaiLuong}
                    tongSoTrang={tongSoTrangLuong}
                    onTrangChange={setTrangHienTaiLuong}
                />
                </>
            )}

            {/* MODAL PHÂN BỔ KPI */}
            <PhanBoKpiModal
                show={showKpiModal}
                onClose={() => setShowKpiModal(false)}
                kpiTongQuy={kpiTongQuy}
                onKpiTongQuyChange={handleKpiTongQuyChange}
                kpiPhongBanId={kpiPhongBanId}
                onKpiPhongBanChange={handleKpiPhongBanChange}
                danhSachPhongBan={danhSachPhongBan}
                kpiNhanViens={kpiNhanViens}
                kpiDistribution={kpiDistribution}
                onKpiDistValueChange={handleKpiDistValueChange}
                kpiReasons={kpiReasons}
                onKpiReasonChange={handleKpiReasonChange}
                kpiConLai={kpiConLai}
                onChiaDeu={chiaDeuKpi}
                onGuiDeXuat={guiDeXuatKpi}
            />

            {/* MODAL PHÊ DUYỆT KPI HÀNG LOẠT (Dành cho Admin) */}
            <DuyetKpiModal
                show={showApprovalModal}
                onClose={() => setShowApprovalModal(false)}
                approvalPhongBanId={approvalPhongBanId}
                onApprovalPhongBanChange={setApprovalPhongBanId}
                danhSachPhongBan={danhSachPhongBan}
                danhSachKpiChoDuyet={danhSachKpiChoDuyet}
                thang={thang}
                nam={nam}
                onXacNhanPheDuyet={thucHienDuyetKpi}
            />
        </div>
    );
};

export default BangLuongThang;
