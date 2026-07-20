import React from 'react';
import BangDuLieuChamCong from '../../components/bangdulieuchamcong';

const QuanLyChamCong = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const roleCode = user?.nhanvien?.chucvu?.machucvu || (Number(user?.vaitroid) === 1 ? 'GD' : '');
    const phongbanId = user?.nhanvien?.phongbanid;

    return (
        <div className="cardtrang">
            <div className="tieudehanhdong">
                <h2>{roleCode === 'TP' ? "Quản Lý Chấm Công Phòng Ban" : "Quản Lý Chấm Công Toàn Công Ty"}</h2>
            </div>
            <BangDuLieuChamCong roleCode={roleCode} phongbanId={phongbanId} />
        </div>
    );
};

export default QuanLyChamCong;
