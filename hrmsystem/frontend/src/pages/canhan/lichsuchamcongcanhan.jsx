import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, Image, AlertTriangle } from 'lucide-react';
import '../chamcong/bangcong.css';

const API_URL = 'http://127.0.0.1:8000/api';

const LichSuCaNhan = () => {
    const [lichSu, setLichSu] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ tungay: '', denngay: '' });
    const [selectedImage, setSelectedImage] = useState(null);

    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user && Number(user.vaitroid) === 1;

    const loadLichSu = async () => {
        if (isAdmin) return;
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/chamcong/ca-nhan`, {
                params: {
                    tungay: filters.tungay,
                    denngay: filters.denngay,
                }
            });
            if (Array.isArray(response.data)) {
                setLichSu(response.data);
            }
        } catch (error) {
            console.error("Lỗi khi tải lịch sử chấm công cá nhân:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLichSu();
    }, [filters.tungay, filters.denngay]);

    const formatNgay = (dateStr) => {
        if (!dateStr) return 'N/A';
        try {
            const d = new Date(dateStr);
            const ngay = String(d.getDate()).padStart(2, '0');
            const thang = String(d.getMonth() + 1).padStart(2, '0');
            const nam = d.getFullYear();
            return `${ngay}/${thang}/${nam}`;
        } catch (err) {
            return dateStr;
        }
    };

    if (isAdmin) {
        return (
            <div className="cardtrang" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', textAlign: 'center', padding: '40px' }}>
                <div style={{ backgroundColor: '#fef3c7', padding: '24px', borderRadius: '50%', marginBottom: '16px', color: '#d97706' }}>
                    <AlertTriangle size={48} />
                </div>
                <h2 style={{ color: '#1e293b', marginBottom: '8px' }}>Thông báo hệ thống</h2>
                <p style={{ color: '#475569', fontSize: '16px', maxWidth: '400px' }}>
                    Tài khoản của Ban quản trị thuộc diện miễn ca chấm công
                </p>
            </div>
        );
    }

    return (
        <div className="cardtrang">
            <div className="tieudehanhdong">
                <h2>Lịch sử chấm công cá nhân</h2>
            </div>

            {/* Khung bộ lọc Khoảng Thời Gian */}
            <div className="khungboloc" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div className="oNgayLoc" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Từ ngày:</label>
                    <input
                        type="date"
                        value={filters.tungay}
                        onChange={(e) => setFilters({ ...filters, tungay: e.target.value })}
                    />
                </div>
                <div className="oNgayLoc" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Đến ngày:</label>
                    <input
                        type="date"
                        value={filters.denngay}
                        onChange={(e) => setFilters({ ...filters, denngay: e.target.value })}
                    />
                </div>
            </div>

            {/* Bảng dữ liệu */}
            <table className="bangnhanvien">
                <thead>
                    <tr>
                        <th style={{ width: '60px' }}>STT</th>
                        <th>Ngày quét</th>
                        <th>Giờ Check-in</th>
                        <th>Giờ Check-out</th>
                        <th>Đi muộn (phút)</th>
                        <th>Về sớm (phút)</th>
                        <th>Trạng thái</th>
                        <th>Ảnh minh chứng</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan="8" className="loadingText">Đang tải dữ liệu...</td>
                        </tr>
                    ) : lichSu.length === 0 ? (
                        <tr>
                            <td colSpan="8" className="trongTable">Không có dữ liệu lịch sử chấm công trong khoảng thời gian này.</td>
                        </tr>
                    ) : (
                        lichSu.map((row) => (
                            <tr key={row.stt}>
                                <td>{row.stt}</td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                                        <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                                        {formatNgay(row.ngay)}
                                    </div>
                                </td>
                                <td>
                                    <span style={{ color: row.giocheckin !== 'N/A' ? '#0f172a' : '#94a3b8', fontWeight: 500 }}>
                                        {row.giocheckin}
                                    </span>
                                </td>
                                <td>
                                    <span style={{ color: row.giocheckout !== 'N/A' ? '#0f172a' : '#94a3b8', fontWeight: 500 }}>
                                        {row.giocheckout}
                                    </span>
                                </td>
                                <td>
                                    {row.sophutdimuon > 0 ? (
                                        <span style={{ color: '#dc2626', fontWeight: 600 }}>+{row.sophutdimuon}</span>
                                    ) : (
                                        <span style={{ color: '#64748b' }}>0</span>
                                    )}
                                </td>
                                <td>
                                    {row.sophutvesom > 0 ? (
                                        <span style={{ color: '#d97706', fontWeight: 600 }}>+{row.sophutvesom}</span>
                                    ) : (
                                        <span style={{ color: '#64748b' }}>0</span>
                                    )}
                                </td>
                                <td>
                                    <span className={`nhanLoaiCa ${row.comat === 'Có mặt' ? 'checkin' : 'checkout'}`} style={{ textTransform: 'none' }}>
                                        {row.comat}
                                    </span>
                                </td>
                                <td>
                                    {row.anhquet ? (
                                        <img
                                            src={row.anhquet}
                                            alt="Ảnh quét xác thực"
                                            className="anhThuNho"
                                            onClick={() => setSelectedImage(row.anhquet)}
                                            style={{ cursor: 'pointer', borderRadius: '6px', border: '1px solid #e2e8f0', width: '45px', height: '45px', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <span className="chuaCoAnh" style={{ color: '#94a3b8' }}>Không có ảnh</span>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Modal phóng to ảnh */}
            {selectedImage && (
                <div className="modalXemAnh" onClick={() => setSelectedImage(null)}>
                    <div className="khungModalAnh" onClick={(e) => e.stopPropagation()}>
                        <span className="nutDongModal" onClick={() => setSelectedImage(null)}>&times;</span>
                        <img src={selectedImage} alt="Ảnh xác thực lớn" className="anhXuatLon" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default LichSuCaNhan;
