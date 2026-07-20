import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Calendar, Clock, Eye, X } from 'lucide-react';
import '../pages/chamcong/bangcong.css';
import PhanTrang from '../pages/cncomponents/phantrang';
import BoLocPhongBan from './boflocphongban';

const API_URL = 'http://127.0.0.1:8000/api';

const BangDuLieuChamCong = ({ roleCode, phongbanId }) => {
    const [lichSu, setLichSu] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ search: '', date: '', phongban_id: '' });
    const [trangHienTai, setTrangHienTai] = useState(1);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [selectedImage, setSelectedImage] = useState(null);

    const user = JSON.parse(localStorage.getItem('user'));

    // Set initial phongban_id if user is TP
    useEffect(() => {
        if (roleCode === 'TP' && phongbanId) {
            setFilters(prev => ({ ...prev, phongban_id: phongbanId }));
        }
    }, [roleCode, phongbanId]);

    const loadLichSu = async () => {
        setLoading(true);
        try {
            // Mapping roleCode to corresponding integer vaitroid for legacy backend compatibility if needed
            let vaitroid = 4;
            if (roleCode === 'GD') vaitroid = 1;
            if (roleCode === 'TP' || roleCode === 'TP_HR') vaitroid = 2;
            if (roleCode === 'KT') vaitroid = 3;

            const response = await axios.get(`${API_URL}/chamcong/lichsu`, {
                params: {
                    page: trangHienTai,
                    search: filters.search,
                    date: filters.date,
                    phongban_id: roleCode === 'TP' ? phongbanId : filters.phongban_id,
                    vaitroid: vaitroid,
                    taikhoanid: user ? user.id : 0
                },
                headers: {
                    'X-Taikhoan-Id': user ? user.id : 0
                }
            });
            
            if (response.data) {
                setLichSu(response.data.data || []);
                setTongSoTrang(response.data.last_page || 1);
            }
        } catch (error) {
            console.error("Lỗi khi tải lịch sử chấm công:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLichSu();
    }, [trangHienTai, filters.date, filters.phongban_id, roleCode, phongbanId]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setTrangHienTai(1);
        loadLichSu();
    };

    const formatThoiGian = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            const gio = String(date.getHours()).padStart(2, '0');
            const phut = String(date.getMinutes()).padStart(2, '0');
            const giay = String(date.getSeconds()).padStart(2, '0');
            const ngay = String(date.getDate()).padStart(2, '0');
            const thang = String(date.getMonth() + 1).padStart(2, '0');
            const nam = date.getFullYear();
            return `${gio}:${phut}:${giay} - ${ngay}/${thang}/${nam}`;
        } catch (err) {
            return dateString;
        }
    };

    return (
        <div>
            {/* Khung bộ lọc */}
            <form onSubmit={handleSearchSubmit} className="khungboloc" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
                <div className="oTimKiem" style={{ display: 'flex', gap: '8px', flex: '1', minWidth: '250px' }}>
                    <input
                        type="text"
                        placeholder={roleCode === 'TP' ? "Tìm nhân viên phòng ban..." : "Tìm theo tên hoặc mã nhân viên..."}
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    />
                    <button type="submit" className="nut-hanhdong" style={{ backgroundColor: 'var(--mau-chu-dao)', color: 'white', padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', border: 'none' }}>
                        <Search size={16} />
                        Tìm
                    </button>
                </div>

                {roleCode !== 'TP' && (
                    <div className="oPhongBanLoc" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <label style={{ fontWeight: 600, color: 'var(--mau-chu-chuandang)' }}>Phòng ban:</label>
                        <BoLocPhongBan
                            value={filters.phongban_id}
                            onChange={(e) => {
                                setFilters({ ...filters, phongban_id: e.target.value });
                                setTrangHienTai(1);
                            }}
                        />
                    </div>
                )}

                <div className="oNgayLoc" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontWeight: 600, color: 'var(--mau-chu-chuandang)' }}>Chọn ngày:</label>
                    <input
                        type="date"
                        value={filters.date}
                        onChange={(e) => {
                            setFilters({ ...filters, date: e.target.value });
                            setTrangHienTai(1);
                        }}
                        style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    />
                </div>
            </form>

            {/* Bảng dữ liệu */}
            <table className="bangnhanvien bangchuan">
                <thead>
                    <tr>
                        <th>Mã NV</th>
                        <th>Họ tên</th>
                        <th>Phòng ban</th>
                        <th>Chức vụ</th>
                        <th>Hành động</th>
                        <th>Thời gian</th>
                        <th>Ảnh xác thực</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan="7" className="loadingText">Đang tải lịch sử chấm công...</td>
                        </tr>
                    ) : lichSu.length === 0 ? (
                        <tr>
                            <td colSpan="7" className="trongTable">Không có dữ liệu chấm công.</td>
                        </tr>
                    ) : (
                        lichSu.map((row) => (
                            <tr key={row.id}>
                                <td>{row.manhanvien}</td>
                                <td>{row.nhanvien?.hoten || 'N/A'}</td>
                                <td>{row.nhanvien?.phongban?.tenphongban || 'N/A'}</td>
                                <td>{row.nhanvien?.chucvu?.tenchucvu || 'N/A'}</td>
                                <td>
                                    <span className={`nhanLoaiCa ${row.type}`}>
                                        {row.type === 'checkin' ? 'Check-in' : 'Check-out'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Clock size={14} style={{ color: 'var(--mau-chu-chuandang)' }} />
                                        {formatThoiGian(row.thoigian)}
                                    </div>
                                </td>
                                <td>
                                    {row.anhquet ? (
                                        <img
                                            src={row.anhquet}
                                            alt="Ảnh quét xác thực"
                                            onClick={() => setSelectedImage(row.anhquet)}
                                            style={{ cursor: 'pointer', borderRadius: '6px', border: '1px solid #e2e8f0', width: '45px', height: '45px', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <span style={{ color: '#94a3b8' }}>Không có ảnh</span>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <PhanTrang
                trangHienTai={trangHienTai}
                tongSoTrang={tongSoTrang}
                onTrangChange={setTrangHienTai}
            />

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

export default BangDuLieuChamCong;
