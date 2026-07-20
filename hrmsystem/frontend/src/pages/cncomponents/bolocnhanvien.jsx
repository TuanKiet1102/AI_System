import React from 'react';

const BoLocNhanVien = ({ filters, setFilters, danhMuc }) => {
    return (
        <div className="thanhloc">
            <input
                placeholder="Tìm theo tên hoặc mã NV..."
                value={filters.search || ''}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />

            <select 
                onChange={(e) => setFilters({ ...filters, phongbanid: e.target.value })} 
                value={filters.phongbanid || ''}
            >
                <option value="">Tất cả phòng ban</option>
                {danhMuc.phongBan.map((pb) => (
                    <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                ))}
            </select>

            <select 
                onChange={(e) => setFilters({ ...filters, chucvuid: e.target.value })} 
                value={filters.chucvuid || ''}
            >
                <option value="">Tất cả chức vụ</option>
                {danhMuc.chucVu.map((cv) => (
                    <option key={cv.id} value={cv.id}>{cv.tenchucvu}</option>
                ))}
            </select>
        </div>
    );
};

export default BoLocNhanVien;
