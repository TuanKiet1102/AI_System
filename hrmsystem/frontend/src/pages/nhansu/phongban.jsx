import { useState, useEffect } from 'react';
import axios from 'axios';

import PhanTrang from '../cncomponents/phantrang';
import DanhSachNhanVienPB from '../tochuc/danhsachnhanvienpb/danhsachnhanvienpb';
import ThemPhongBan from '../tochuc/chucnang/themphongban';
import SuaPhongBan from '../tochuc/chucnang/suaphongban';
import { getDanhMuc } from '../nhanvien/dichvunhanvien';

const API_URL = 'http://127.0.0.1:8000/api';

const DanhSachPhongBan = () => {
    const [phongBans, setPhongBans] = useState([]);
    const [trangHienTai, setTrangHienTai] = useState(1);
    const dongMoiTrang = 5;

    const [showModal, setShowModal] = useState(false);
    const [showSuaModal, setShowSuaModal] = useState(false);
    const [selectedPb, setSelectedPb] = useState(null);

    // State xem danh sách nhân viên trong phòng
    const [viewingPb, setViewingPb] = useState(null);
    const [danhMuc, setDanhMuc] = useState({ phongBan: [], chucVu: [] });

    const loadPhongBan = async () => {
        try {
            const res = await axios.get(`${API_URL}/phongban`);
            setPhongBans(res.data);
            setTrangHienTai(1);
        } catch (err) {
            console.error("Lỗi lấy danh sách phòng ban", err);
        }
    };

    useEffect(() => {
        loadPhongBan();
        const loadDanhMuc = async () => {
            const data = await getDanhMuc();
            setDanhMuc(data);
        };
        loadDanhMuc();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa phòng ban này không?')) {
            try {
                await axios.delete(`${API_URL}/phongban/xoa/${id}`);
                loadPhongBan();
            } catch (err) {
                alert(err?.response?.data?.message || 'Xóa thất bại.');
            }
        }
    };

    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = phongBans.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(phongBans.length / dongMoiTrang) || 1;

    // Render danh sách nhân viên phòng ban kiểu inline thông qua component con
    if (viewingPb) {
        return (
            <DanhSachNhanVienPB 
                phongBan={viewingPb} 
                onBack={() => setViewingPb(null)} 
                danhMuc={danhMuc} 
            />
        );
    }

    return (
        <div className="cardtrang" style={{ padding: '20px' }}>
            <div className="tieudehanhdong">
                <h2>Danh mục Phòng ban</h2>
                <button className="nutthem" onClick={() => setShowModal(true)}>+ Thêm phòng ban</button>
            </div>

            <table className="bangnhanvien" style={{ marginTop: '20px' }}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Mã Phòng Ban</th>
                        <th>Tên Phòng Ban</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {duLieuTrang.length === 0 ? (
                        <tr>
                            <td colSpan="4" className="dongtrong">Chưa có dữ liệu phòng ban.</td>
                        </tr>
                    ) : (
                        duLieuTrang.map((pb) => (
                            <tr key={pb.id}>
                                <td>{pb.id}</td>
                                <td><strong style={{ color: '#2c3e50' }}>{pb.maphongban}</strong></td>
                                <td>
                                    <span 
                                        className="tenphongbanlink"
                                        onClick={() => setViewingPb(pb)}
                                        title="Click để xem danh sách nhân viên thuộc phòng"
                                    >
                                        {pb.tenphongban}
                                    </span>
                                </td>
                                <td>
                                    <button 
                                        className="nutsua" 
                                        onClick={() => {
                                            setSelectedPb(pb);
                                            setShowSuaModal(true);
                                        }}
                                    >
                                        Sửa
                                    </button>
                                    <button className="nutsua" style={{ backgroundColor: '#e74c3c', marginLeft: '10px' }} onClick={() => handleDelete(pb.id)}>Xóa</button>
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

            {/* Modal Popup Thêm phòng ban */}
            {showModal && (
                <ThemPhongBan 
                    onClose={() => setShowModal(false)} 
                    refreshData={loadPhongBan} 
                />
            )}

            {/* Modal Popup Sửa phòng ban */}
            {showSuaModal && selectedPb && (
                <SuaPhongBan 
                    pbData={selectedPb} 
                    onClose={() => {
                        setShowSuaModal(false);
                        setSelectedPb(null);
                    }} 
                    refreshData={loadPhongBan} 
                />
            )}
        </div>
    );
};

export default DanhSachPhongBan;
