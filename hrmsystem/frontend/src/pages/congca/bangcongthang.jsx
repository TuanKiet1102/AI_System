import React, { useState, useEffect } from 'react';
import { getPhongBanList, getBangCongTongHop, getChiTietNgay } from '../chamcong/dichvubangcong';
import { exportBangCongToExcel } from '../../utils/xuatexcel';
import BoLocBangCong from '../chamcong/chucnang/bolocbangcong';
import BangCongHang from '../chamcong/chucnang/bangconghang';
import ChiTietNgayModal from '../chamcong/chucnang/chitietngaymodal';
import PhanTrang from '../cncomponents/phantrang';
import '../chamcong/bangcong.css';

const BangCongThang = () => {
    const [danhSachCong, setDanhSachCong] = useState([]);
    const [danhSachPhongBan, setDanhSachPhongBan] = useState([]);
    const [thang, setThang] = useState(new Date().getMonth() + 1); // Mặc định tháng hiện tại
    const [nam, setNam] = useState(new Date().getFullYear()); // Mặc định năm hiện tại
    const [phongBanId, setPhongBanId] = useState('');
    const [tuKhoa, setTuKhoa] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedNgay, setSelectedNgay] = useState(null);
    const [loading, setLoading] = useState(false);

    const [trangHienTai, setTrangHienTai] = useState(1);
    const dongMoiTrang = 10;
    const chiSoCuoi = trangHienTai * dongMoiTrang;
    const chiSoDau = chiSoCuoi - dongMoiTrang;
    const duLieuTrang = danhSachCong.slice(chiSoDau, chiSoCuoi);
    const tongSoTrang = Math.ceil(danhSachCong.length / dongMoiTrang) || 1;

    const soNgayTrongThang = new Date(nam, thang, 0).getDate();
    const cacNgayTrongThang = Array.from({ length: soNgayTrongThang }, (_, i) => i + 1);

    const layDataKhoiDau = async () => {
        try {
            const data = await getPhongBanList();
            setDanhSachPhongBan(data);
        } catch (err) { 
            console.error("Lỗi tải danh sách phòng ban:", err); 
        }
    };

    const layBangCongTongHop = async () => {
        setLoading(true);
        try {
            const data = await getBangCongTongHop({ 
                thang, 
                nam, 
                phongban_id: phongBanId, 
                search: tuKhoa 
            });
            setDanhSachCong(data);
        } catch (err) { 
            console.error("Lỗi tải bảng công tổng hợp:", err); 
            setDanhSachCong([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        layDataKhoiDau(); 
    }, []);

    useEffect(() => { 
        layBangCongTongHop(); 
        setTrangHienTai(1);
    }, [thang, nam, phongBanId, tuKhoa]);

    const laNgayTuongLai = (ngayCheck) => {
        const homNay = new Date();
        const homNayMidnight = new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate());
        const ngayDangCheck = new Date(nam, thang - 1, ngayCheck);
        return ngayDangCheck > homNayMidnight;
    };

    const xemChiTietO = async (nhanvienId, ngayFormat) => {
        try {
            const data = await getChiTietNgay(nhanvienId, ngayFormat);
            setSelectedNgay(data);
            setModalOpen(true);
        } catch (err) {
            console.error("Lỗi tải chi tiết ngày công:", err);
            const dayParts = ngayFormat.split('-');
            setSelectedNgay({
                ngay: `${dayParts[2]}/${dayParts[1]}/${dayParts[0]}`,
                comat: 'Khong',
                giocheckin: '',
                giocheckout: '',
                sogio: 0,
                sophutdimuon: 0,
                sophutvesom: 0,
                gio_tangca: 0,
                lydo_tangca: ''
            });
            setModalOpen(true);
        }
    };

    const handleChotCong = () => {
        if (window.confirm(`Bạn có chắc chắn muốn chốt công của Tháng ${thang}/${nam} không?`)) {
            alert(`Chốt công Tháng ${thang}/${nam} thành công!`);
        }
    };

    const handleXuatExcel = () => {
        if (danhSachCong.length === 0) {
            alert("Không có dữ liệu công để xuất!");
            return;
        }
        exportBangCongToExcel(danhSachCong, thang, nam);
    };

    return (
        <div className="card-bangcong-container">
            <BoLocBangCong
                tuKhoa={tuKhoa}
                setTuKhoa={setTuKhoa}
                phongBanId={phongBanId}
                setPhongBanId={setPhongBanId}
                thang={thang}
                setThang={setThang}
                nam={nam}
                setNam={setNam}
                danhSachPhongBan={danhSachPhongBan}
                onXuatExcel={handleXuatExcel}
                onChotCong={handleChotCong}
            />

            <div className="khung-cuon-bang">
                <table className="grid-bangcong">
                    <thead>
                        <tr>
                            <th>Mã NV</th>
                            <th>Họ Tên</th>
                            {cacNgayTrongThang.map(ngay => (
                                <th key={ngay}>{ngay < 10 ? `0${ngay}` : ngay}</th>
                            ))}
                            <th style={{ backgroundColor: '#f0fdf4', color: '#166534', minWidth: '90px' }}>Tổng Công</th>
                            <th style={{ backgroundColor: '#fffbeb', color: '#92400e', minWidth: '80px' }}>Tổng OT</th>
                            <th style={{ backgroundColor: '#fef2f2', color: '#991b1b', minWidth: '80px' }}>Đi Muộn</th>
                            <th style={{ backgroundColor: '#fef2f2', color: '#991b1b', minWidth: '80px' }}>Về Sớm</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={cacNgayTrongThang.length + 6} className="loadingText" style={{ padding: '40px 0', textAlign: 'center' }}>
                                    Đang tải dữ liệu bảng công...
                                </td>
                            </tr>
                        ) : danhSachCong.length === 0 ? (
                            <tr>
                                <td colSpan={cacNgayTrongThang.length + 6} className="trongTable" style={{ padding: '40px 0', textAlign: 'center' }}>
                                    Không có dữ liệu nhân sự phù hợp.
                                </td>
                            </tr>
                        ) : (
                            duLieuTrang.map(nv => (
                                <BangCongHang
                                    key={nv.id}
                                    nv={nv}
                                    cacNgayTrongThang={cacNgayTrongThang}
                                    thang={thang}
                                    nam={nam}
                                    laNgayTuongLai={laNgayTuongLai}
                                    onXemChiTiet={xemChiTietO}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <PhanTrang
                trangHienTai={trangHienTai}
                tongSoTrang={tongSoTrang}
                onTrangChange={setTrangHienTai}
            />

            <ChiTietNgayModal isOpen={modalOpen} onClose={() => setModalOpen(false)} duLieuNgay={selectedNgay} />
        </div>
    );
};

export default BangCongThang;
