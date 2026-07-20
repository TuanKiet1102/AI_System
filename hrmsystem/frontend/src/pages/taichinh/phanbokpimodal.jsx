import React from 'react';

const PhanBoKpiModal = ({
    show,
    onClose,
    kpiTongQuy,
    onKpiTongQuyChange,
    kpiPhongBanId,
    onKpiPhongBanChange,
    danhSachPhongBan,
    kpiNhanViens,
    kpiDistribution,
    onKpiDistValueChange,
    kpiReasons,
    onKpiReasonChange,
    kpiConLai,
    onChiaDeu,
    onGuiDeXuat
}) => {
    if (!show) return null;
    return (
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '750px', width: '90%' }}>
                <h2>Phân bổ quỹ thưởng KPI</h2>
                <div style={{ marginTop: '15px' }}>
                    <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                        <div style={{ flex: 1 }}>
                            <label className="nhanruong" style={{ display: 'block', marginBottom: '5px' }}>Tổng quỹ thưởng (VND)</label>
                            <input
                                type="number"
                                className="oform"
                                value={kpiTongQuy}
                                onChange={e => onKpiTongQuyChange(e.target.value)}
                                placeholder="Nhập tổng số tiền thưởng"
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="nhanruong" style={{ display: 'block', marginBottom: '5px' }}>Phòng ban nhận thưởng</label>
                            <select
                                className="oform"
                                value={kpiPhongBanId}
                                onChange={e => onKpiPhongBanChange(e.target.value)}
                            >
                                <option value="">Chọn phòng ban</option>
                                {danhSachPhongBan.map(pb => (
                                    <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {kpiNhanViens.length > 0 && (
                        <div style={{ maxHeight: '250px', overflowY: 'auto', marginBottom: '15px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#f8fafc', position: 'sticky', top: 0 }}>
                                    <tr>
                                        <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>Nhân viên</th>
                                        <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', width: '150px' }}>Số tiền (VND)</th>
                                        <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>Lý do / Mô tả</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {kpiNhanViens.map((nv) => (
                                        <tr key={nv.id}>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0' }}>
                                                <strong>{nv.manhanvien}</strong> - {nv.hoten}
                                            </td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0' }}>
                                                <input
                                                    type="number"
                                                    className="oform"
                                                    style={{ padding: '4px 8px' }}
                                                    value={kpiDistribution[nv.id] || 0}
                                                    onChange={e => onKpiDistValueChange(nv.id, Number(e.target.value))}
                                                />
                                            </td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0' }}>
                                                <input
                                                    type="text"
                                                    className="oform"
                                                    style={{ padding: '4px 8px' }}
                                                    value={kpiReasons[nv.id] || ''}
                                                    onChange={e => onKpiReasonChange(nv.id, e.target.value)}
                                                    placeholder="Lý do thưởng"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <span style={{ fontWeight: '600', color: kpiConLai < 0 ? '#ef4444' : '#10b981' }}>
                            Còn lại chưa chia: {kpiConLai.toLocaleString()}đ
                        </span>
                        <button
                            type="button"
                            className="btn-action-outline"
                            style={{ padding: '4px 10px', fontSize: '12px' }}
                            onClick={onChiaDeu}
                        >
                            Chia đều quỹ thưởng
                        </button>
                    </div>

                    <div className="hanhdongmodal">
                        <button type="button" className="nutphu" onClick={onClose}>Đóng</button>
                        <button type="button" className="nutchinh" onClick={onGuiDeXuat}>Gửi đề xuất phân bổ</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PhanBoKpiModal;
