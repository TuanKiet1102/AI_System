import { useState, useEffect } from 'react';
import axios from 'axios';
import PhanTrang from '../cncomponents/phantrang';
import ThemChucVu from '../tochuc/chucnang/themchucvu';
import SuaChucVu from '../tochuc/chucnang/suachucvu';

const API_URL = 'http://127.0.0.1:8000/api';

const DanhSachChucVu = () => {
    const [chucVus, setChucVus] = useState([]);
    const [trangHienTai, setTrangHienTai] = useState(1);
    const dongMoiTrang = 5;

    const [showModal, setShowModal] = useState(false);
    const [showSuaModal, setShowSuaModal] = useState(false);
    const [selectedCv, setSelectedCv] = useState(null);

    const loadChucVu = async () => {
        try {
            const res = await axios.get(`${API_URL}/chucvu`);
            setChucVus(res.data);
            setTrangHienTai(1);
        } catch (err) {
            console.error("Lỗi lấy danh sách chức vụ", err);
        }
    };

    useEffect(() => {
        loadChucVu();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa chức vụ này không?')) {
            try {
                await axios.delete(`${API_URL}/chucvu/xoa/${id}`);
                loadChucVu();
            } catch (err) {
                alert(err?.response?.data?.message || 'Xóa thất bại.');
            }
        }
    };

    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = chucVus.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(chucVus.length / dongMoiTrang) || 1;

    const user = JSON.parse(localStorage.getItem('user'));
    const roleCode = user?.nhanvien?.chucvu?.machucvu || (Number(user?.vaitroid) === 1 ? 'GD' : '');
    const isGD = roleCode === 'GD';

    return (
        <div className="cardtrang" style={{ padding: '20px' }}>
            <div className="tieudehanhdong">
                <h2>Danh mục Chức vụ</h2>
                {isGD && <button className="nutthem" onClick={() => setShowModal(true)}>+ Thêm chức vụ</button>}
            </div>

            <table className="bangnhanvien" style={{ marginTop: '20px' }}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Mã Chức Vụ</th>
                        <th>Tên Chức Vụ</th>
                        {isGD && <th>Thao tác</th>}
                    </tr>
                </thead>
                <tbody>
                    {duLieuTrang.length === 0 ? (
                        <tr>
                            <td colSpan={isGD ? 4 : 3} className="dongtrong">Chưa có dữ liệu chức vụ.</td>
                        </tr>
                    ) : (
                        duLieuTrang.map((cv) => (
                            <tr key={cv.id}>
                                <td>{cv.id}</td>
                                <td><strong style={{ color: '#2c3e50' }}>{cv.machucvu}</strong></td>
                                <td>{cv.tenchucvu}</td>
                                {isGD && (
                                    <td>
                                        <button 
                                            className="nutsua" 
                                            onClick={() => {
                                                setSelectedCv(cv);
                                                setShowSuaModal(true);
                                            }}
                                        >
                                            Sửa
                                        </button>
                                        <button className="nutsua" style={{ backgroundColor: '#e74c3c', marginLeft: '10px' }} onClick={() => handleDelete(cv.id)}>Xóa</button>
                                    </td>
                                )}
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

            {/* Modal Popup Thêm Chức Vụ */}
            {showModal && (
                <ThemChucVu 
                    onClose={() => setShowModal(false)} 
                    refreshData={loadChucVu} 
                />
            )}

            {/* Modal Popup Sửa Chức Vụ */}
            {showSuaModal && selectedCv && (
                <SuaChucVu 
                    cvData={selectedCv} 
                    onClose={() => {
                        setShowSuaModal(false);
                        setSelectedCv(null);
                    }} 
                    refreshData={loadChucVu} 
                />
            )}
        </div>
    );
};

export default DanhSachChucVu;
