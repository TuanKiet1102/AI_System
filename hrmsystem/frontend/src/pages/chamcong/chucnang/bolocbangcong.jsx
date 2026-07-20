import React from 'react';

const BoLocBangCong = ({ 
    tuKhoa, 
    setTuKhoa, 
    phongBanId, 
    setPhongBanId, 
    thang, 
    setThang, 
    nam, 
    setNam, 
    danhSachPhongBan, 
    onXuatExcel, 
    onChotCong 
}) => {
    return (
        <div className="header-tuychon">
            <h2>Bảng Tổng Hợp Công & Biến Động Giờ</h2>
            <div className="thanh-bo-loc">
                <input 
                    type="text" 
                    placeholder="Tìm nhân viên..." 
                    value={tuKhoa} 
                    onChange={e => setTuKhoa(e.target.value)} 
                />
                <select value={phongBanId} onChange={e => setPhongBanId(e.target.value)}>
                    <option value="">Tất cả phòng ban</option>
                    {danhSachPhongBan.map(pb => (
                        <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                    ))}
                </select>
                <select value={thang} onChange={e => setThang(parseInt(e.target.value))}>
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i+1} value={i+1}>Tháng {i+1}</option>
                    ))}
                </select>
                <select value={nam} onChange={e => setNam(parseInt(e.target.value))}>
                    <option value={2025}>2025</option>
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                </select>
                <button className="btn-action-outline" onClick={onXuatExcel}>Xuất Excel</button>
                <button className="btn-action-primary" onClick={onChotCong}>Chốt công tháng</button>
            </div>
        </div>
    );
};

export default BoLocBangCong;
