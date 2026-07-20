import { useState, useEffect } from 'react';
import axios from 'axios';
import { getNhanVien, getDanhMuc } from '../nhanvien/dichvunhanvien';
import PhanTrang from '../cncomponents/phantrang';
import BoLocNhanVien from '../cncomponents/bolocnhanvien';
import ThemNhanVien from '../nhanvien/chucnang/themnhanvien';
import SuaNhanVien from '../nhanvien/chucnang/suanhanvien';
import { useDeleteAdmin } from '../cncomponents/deleteadmin';


const API_URL = 'http://127.0.0.1:8000/api';

const DanhSachNhanVien = () => {
    const [nhanViens, setNhanViens] = useState([]);
    const [filters, setFilters] = useState({ search: '', phongbanid: '', chucvuid: '' });
    const [danhMuc, setDanhMuc] = useState({ phongBan: [], chucVu: [] });
    const [trangHienTai, setTrangHienTai] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [showSuaModal, setShowSuaModal] = useState(false);
    const [selectedNhanVien, setSelectedNhanVien] = useState(null);
    const dongMoiTrang = 10;

    // Sử dụng custom hook để lắng nghe tổ hợp phím tắt Ctrl + Shift + D mở khóa chức năng xóa
    const isXoaDuoc = useDeleteAdmin();

    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = nhanViens.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(nhanViens.length / dongMoiTrang) || 1;

    const loadNhanVien = async () => {
        const data = await getNhanVien(filters);
        setNhanViens(Array.isArray(data) ? data : []);
        setTrangHienTai(1);
    };

    useEffect(() => {
        loadNhanVien();
    }, [filters]);

    useEffect(() => {
        const loadDanhMuc = async () => {
            const data = await getDanhMuc();
            setDanhMuc(data);
        };
        loadDanhMuc();
    }, []);

    const handleDeleteNhanVien = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa nhân viên này khỏi hệ thống không? Hành động này sẽ dọn dẹp cả dữ liệu ảnh xác thực.")) {
            try {
                await axios.delete(`${API_URL}/nhanvien/xoa/${id}`);
                alert("Xóa nhân viên thành công!");
                loadNhanVien();
            } catch (err) {
                alert(err?.response?.data?.message || "Xóa nhân viên thất bại!");
            }
        }
    };

    return (
        <div className="cardtrang">
            <div className="tieudehanhdong">
                <h2>Danh sách nhân viên</h2>
                <button className="nutthem" onClick={() => setShowModal(true)}>+ Thêm nhân viên</button>
            </div>
            {showModal && (
                <ThemNhanVien
                    onClose={() => setShowModal(false)}
                    refreshData={loadNhanVien}
                    danhMuc={danhMuc}
                />
            )}
            {showSuaModal && selectedNhanVien && (
                <SuaNhanVien
                    nhanVienData={selectedNhanVien}
                    onClose={() => {
                        setShowSuaModal(false);
                        setSelectedNhanVien(null);
                    }}
                    refreshData={loadNhanVien}
                    danhMuc={danhMuc}
                />
            )}

            <BoLocNhanVien 
                filters={filters} 
                setFilters={setFilters} 
                danhMuc={danhMuc} 
            />

            <table className="bangnhanvien">
                <thead>
                    <tr>
                        <th>Mã NV</th>
                        <th>Họ tên</th>
                        <th>Phòng ban</th>
                        <th>Chức vụ</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {duLieuTrang.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="empty-row">Không có nhân viên phù hợp.</td>
                        </tr>
                    ) : (
                        duLieuTrang.map((nv) => (
                            <tr key={nv.id}>
                                <td>{nv.manhanvien}</td>
                                <td>{nv.hoten}</td>
                                <td>{nv.phong_ban?.tenphongban || 'N/A'}</td>
                                <td>{nv.chuc_vu?.tenchucvu || 'N/A'}</td>
                                <td>
                                    <span className={`nhantrangthai ${nv.trangthai ? 'hoatdong' : 'ngung'}`}>
                                        {nv.trangthai ? 'Hoạt động' : 'Ngừng'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="nutsua"
                                        onClick={() => {
                                            setSelectedNhanVien(nv);
                                            setShowSuaModal(true);
                                        }}
                                    >
                                        Sửa
                                    </button>
                                    {isXoaDuoc && (
                                        <button
                                            className="nutsua"
                                            style={{ backgroundColor: 'var(--danger-color)', marginLeft: '10px' }}
                                            onClick={() => handleDeleteNhanVien(nv.id)}
                                        >
                                            Xóa
                                        </button>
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
        </div>
    );
};

export default DanhSachNhanVien;