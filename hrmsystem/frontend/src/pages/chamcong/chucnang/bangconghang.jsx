import React from 'react';
import OManHinhNgay from './omanhinhngay';

const BangCongHang = ({ nv, cacNgayTrongThang, thang, nam, laNgayTuongLai, onXemChiTiet }) => {
    return (
        <tr>
            <td><strong>{nv.manhanvien}</strong></td>
            <td><strong>{nv.hoten}</strong></td>
            {cacNgayTrongThang.map(ngay => {
                const duLieuNgay = nv.chi_tiet_cong?.find(c => {
                    const d = new Date(c.ngay);
                    return d.getDate() === ngay && (d.getMonth() + 1) === thang;
                });

                const formatNgay = `${nam}-${String(thang).padStart(2, '0')}-${String(ngay).padStart(2, '0')}`;
                const tuongLai = laNgayTuongLai(ngay);
                const trangThaiMacDinh = tuongLai ? '-' : 'Khong';

                return (
                    <td key={ngay} style={{ padding: '2px' }}>
                        <OManHinhNgay 
                            trangThai={duLieuNgay ? duLieuNgay.comat : trangThaiMacDinh} 
                            gioTangCa={duLieuNgay ? duLieuNgay.gio_tangca : 0}
                            phutDiMuon={duLieuNgay ? duLieuNgay.sophut_dimuon : 0}
                            phutVeSom={duLieuNgay ? duLieuNgay.sophut_vesom : 0}
                            onClick={tuongLai ? null : () => onXemChiTiet(nv.id, formatNgay)}
                        />
                    </td>
                );
            })}
            <td style={{ backgroundColor: '#f0fdf4', fontWeight: '800', color: '#166534' }}>{nv.tongngaycong}</td>
            <td style={{ backgroundColor: '#fffbeb', fontWeight: '800', color: '#92400e' }}>{nv.tonggiotangca || 0}h</td>
            <td style={{ backgroundColor: '#fef2f2', fontWeight: '600', color: '#991b1b' }}>{nv.tongphuttre || 0}m</td>
            <td style={{ backgroundColor: '#fef2f2', fontWeight: '600', color: '#991b1b' }}>{nv.tongphutsom || 0}m</td>
        </tr>
    );
};

export default BangCongHang;
