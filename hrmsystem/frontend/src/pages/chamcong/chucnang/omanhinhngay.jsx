import React from 'react';

const OManHinhNgay = ({ trangThai, gioTangCa, phutDiMuon, phutVeSom, onClick }) => {
    let kyHieu = '-';
    let lopCss = '';
    
    if (trangThai === 'Co') { 
        kyHieu = 'X'; 
        lopCss = 'cong-du'; 
    } else if (trangThai === 'Nua') { 
        kyHieu = '0.5'; 
        lopCss = 'cong-nua'; 
    } else if (trangThai === 'NghiPhep') { 
        kyHieu = 'P'; 
        lopCss = 'cong-phep'; 
    } else if (trangThai === 'Khong') { 
        kyHieu = 'N'; 
        lopCss = 'cong-vong'; 
    }

    return (
        <div className="wrapper-o-ngay" onClick={onClick} style={{ padding: '6px 2px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50px', cursor: onClick ? 'pointer' : 'default' }}>
            {/* Ký hiệu công chính */}
            <span className={`o-ngay-cong ${lopCss}`} style={{ fontWeight: 'bold' }}>{kyHieu}</span>
            
            {/* Dữ liệu vi phạm phút hiển thị trực quan */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginTop: '2px', fontSize: '9px', fontWeight: '600' }}>
                {phutDiMuon > 0 && <span style={{ color: '#ef4444' }}>M:{phutDiMuon}p</span>}
                {phutVeSom > 0 && <span style={{ color: '#f59e0b' }}>S:{phutVeSom}p</span>}
            </div>

            {/* Giờ tăng ca */}
            {gioTangCa > 0 && (
                <span className="nhan-tangca" style={{ fontSize: '10px', color: '#e67e22', fontWeight: 'bold', marginTop: '2px' }}>
                    +{Number(gioTangCa)}h
                </span>
            )}
        </div>
    );
};

export default OManHinhNgay;
