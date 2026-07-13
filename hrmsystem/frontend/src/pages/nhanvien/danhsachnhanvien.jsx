import { useState, useEffect } from 'react';
import { getNhanVien, getDanhMuc } from './nhanvienservice';
import PhanTrang from '../cncomponents/phantrang';
import ThemNhanVien from './chucnang/themnhanvien';
import './danhsachnhanvien.css';

const DanhSachNhanVien = () => {
    const [nhanViens, setNhanViens] = useState([]);
    const [filters, setFilters] = useState({ search: '', phongbanid: '', chucvuid: '' });
    const [danhMuc, setDanhMuc] = useState({ phongBan: [], chucVu: [] });
    const [trangHienTai, setTrangHienTai] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const dongMoiTrang = 5;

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

            <div className="thanhloc">
                <input
                    placeholder="Tìm theo tên hoặc mã NV..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />

                <select onChange={(e) => setFilters({ ...filters, phongbanid: e.target.value })} value={filters.phongbanid}>
                    <option value="">Tất cả phòng ban</option>
                    {danhMuc.phongBan.map((pb) => (
                        <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                    ))}
                </select>

                <select onChange={(e) => setFilters({ ...filters, chucvuid: e.target.value })} value={filters.chucvuid}>
                    <option value="">Tất cả chức vụ</option>
                    {danhMuc.chucVu.map((cv) => (
                        <option key={cv.id} value={cv.id}>{cv.tenchucvu}</option>
                    ))}
                </select>
            </div>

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
                                    <button className="nutsua">Sửa</button>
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