import React from 'react';

const ChiTietNgayModal = ({ isOpen, onClose, duLieuNgay }) => {
    if (!isOpen || !duLieuNgay) return null;

    const getTrangThaiText = (status) => {
        if (status === 'Co') return 'Có mặt';
        if (status === 'Nua') return 'Nửa ngày công (0.5)';
        if (status === 'NghiPhep') return 'Nghỉ phép (P)';
        if (status === 'Khong') return 'Vắng mặt (N)';
        return status || 'N/A';
    };

    return (
        <div className="phunenmo" onClick={onClose}>
            <div className="noidungmodal" style={{ maxWidth: '450px', width: '95%' }} onClick={(e) => e.stopPropagation()}>
                <h2 style={{ marginBottom: '15px', color: 'var(--primary-color)' }}>
                    Chi tiết ngày {duLieuNgay.ngay}
                </h2>
                
                <div style={{ width: '100%', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Trạng thái công:</strong> 
                        <span style={{ fontWeight: 'bold' }}>{getTrangThaiText(duLieuNgay.comat)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Giờ Check-in:</strong> 
                        <span>{duLieuNgay.giocheckin || '--:--'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Giờ Check-out:</strong> 
                        <span>{duLieuNgay.giocheckout || '--:--'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Số giờ làm ca chính:</strong> 
                        <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{duLieuNgay.sogio} giờ</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Đi muộn:</strong> 
                        <span style={{ color: duLieuNgay.sophutdimuon > 0 ? 'var(--danger-color)' : 'inherit', fontWeight: duLieuNgay.sophutdimuon > 0 ? 'bold' : 'normal' }}>
                            {duLieuNgay.sophutdimuon || 0} phút
                        </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <strong>Về sớm:</strong> 
                        <span style={{ color: duLieuNgay.sophutvesom > 0 ? 'var(--danger-color)' : 'inherit', fontWeight: duLieuNgay.sophutvesom > 0 ? 'bold' : 'normal' }}>
                            {duLieuNgay.sophutvesom || 0} phút
                        </span>
                    </div>
                    
                    {/* Bổ sung phần hiện tăng ca */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', color: '#e67e22' }}>
                        <strong>Giờ tăng ca (OT):</strong> 
                        <span style={{ fontWeight: 'bold' }}>{duLieuNgay.gio_tangca ? `${duLieuNgay.gio_tangca} giờ` : 'Không tăng ca'}</span>
                    </div>
                    {duLieuNgay.lydo_tangca && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                            <strong>Lý do OT:</strong> 
                            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{duLieuNgay.lydo_tangca}</span>
                        </div>
                    )}
                </div>

                <div className="hanhdongmodal" style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="nutphu" onClick={onClose}>Đóng</button>
                </div>
            </div>
        </div>
    );
};

export default ChiTietNgayModal;
