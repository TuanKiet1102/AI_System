import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import PhanTrang from '../../cncomponents/phantrang';
import BoLocNhanVien from '../../cncomponents/bolocnhanvien';


const API_URL = 'http://127.0.0.1:8000/api';

const DanhSachNhanVienPB = ({ phongBan, onBack, danhMuc }) => {
    const [employeesList, setEmployeesList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [trangNV, setTrangNV] = useState(1);
    const [nvFilters, setNvFilters] = useState({ search: '', phongbanid: phongBan.id, chucvuid: '' });
    const dongMoiTrangNV = 5;

    useEffect(() => {
        const loadEmployees = async () => {
            setLoading(true);
            setTrangNV(1);
            setNvFilters({ search: '', phongbanid: phongBan.id, chucvuid: '' });
            try {
                const res = await axios.get(`${API_URL}/nhanvien`);
                setEmployeesList(res.data);
            } catch (err) {
                console.error("Lỗi lấy danh sách nhân viên", err);
            } finally {
                setLoading(false);
            }
        };
        loadEmployees();
    }, [phongBan.id]);

    // Lọc danh sách nhân viên theo phòng ban hiện tại và các bộ lọc tìm kiếm/chức vụ
    const employeesLoc = employeesList.filter(nv => {
        const matchPb = Number(nv.phongbanid) === Number(phongBan.id);
        const matchSearch = !nvFilters.search ||
            (nv.hoten || '').toLowerCase().includes(nvFilters.search.toLowerCase()) ||
            (nv.manhanvien || '').toLowerCase().includes(nvFilters.search.toLowerCase());
        const matchCv = !nvFilters.chucvuid || Number(nv.chucvuid) === Number(nvFilters.chucvuid);
        return matchPb && matchSearch && matchCv;
    });

    // Phân trang nhân viên
    const chiSoCuoiNV = trangNV * dongMoiTrangNV;
    const chiSoDauNV = chiSoCuoiNV - dongMoiTrangNV;
    const duLieuTrangNV = employeesLoc.slice(chiSoDauNV, chiSoCuoiNV);
    const tongSoTrangNV = Math.ceil(employeesLoc.length / dongMoiTrangNV) || 1;

    return (
        <div className="cardtrang" style={{ padding: '20px' }}>
            {/* Header hành động quay lại */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <button 
                    type="button" 
                    onClick={onBack}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--primary-color)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        transition: 'background-color 0.2s, transform 0.2s',
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor = '#f1f5f9';
                        e.currentTarget.style.transform = 'translateX(-3px)';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.transform = 'translateX(0)';
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '20px', color: 'var(--primary-color)', margin: 0, fontWeight: '600' }}>
                    Nhân viên phòng ban: {phongBan.tenphongban}
                </h2>
            </div>

            {/* Gọi bộ lọc dùng chung */}
            <div className="bolocinlinepb" style={{ marginBottom: '16px' }}>
                <BoLocNhanVien 
                    filters={nvFilters} 
                    setFilters={(newFilters) => {
                        setNvFilters(newFilters);
                        setTrangNV(1);
                    }} 
                    danhMuc={danhMuc} 
                />
            </div>

            {loading ? (
                <div className="dongtrong" style={{ padding: '40px' }}>
                    Đang tải danh sách nhân viên...
                </div>
            ) : (
                <>
                    <table className="bangnhanvien">
                        <thead>
                            <tr>
                                <th>Mã NV</th>
                                <th>Họ tên</th>
                                <th>Số điện thoại</th>
                                <th>Chức vụ</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {duLieuTrangNV.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="dongtrong">Không có nhân viên nào phù hợp.</td>
                                </tr>
                            ) : (
                                duLieuTrangNV.map((nv) => (
                                    <tr key={nv.id}>
                                        <td>{nv.manhanvien}</td>
                                        <td>{nv.hoten}</td>
                                        <td>{nv.dienthoai || 'N/A'}</td>
                                        <td>{nv.chuc_vu?.tenchucvu || 'N/A'}</td>
                                        <td>
                                            <span className={`nhantrangthai ${nv.trangthai ? 'hoatdong' : 'ngung'}`}>
                                                {nv.trangthai ? 'Hoạt động' : 'Ngừng'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    <PhanTrang
                        trangHienTai={trangNV}
                        tongSoTrang={tongSoTrangNV}
                        onTrangChange={setTrangNV}
                    />
                </>
            )}
        </div>
    );
};

export default DanhSachNhanVienPB;
